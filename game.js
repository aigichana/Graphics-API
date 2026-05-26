const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');

const W = canvas.width;   // 400
const H = canvas.height;  // 500

// CONFIGURATION CONSTANTS 
// [GEOMETRY] - X coordinate centers for each of the three lanes
const LANE_X    = [80, 200, 320];
const PLAYER_W  = 40;
const PLAYER_H  = 50;
const OBS_W     = 40;
const OBS_H     = 40;
const COIN_SIZE = 16;

// ENGINE STATE 
// [APPLICATION] - Core gameplay mechanics state tracking
let lane     = 1; // Current lane tracking (0: left, 1: middle, 2: right)
let score    = 0;
let best     = 0;
let speed    = 3;
let frame    = 0;
let gameOver = false;
let started  = false;

// [APPLICATION] - Active game objects arrays (Trains & Coins)
let obstacles = []; 
let coins     = []; 

// ==============
//  USER INPUT 
// ==============

document.addEventListener('keydown', (e) => {
  // [APPLICATION] - Start/Restart screen toggle state logic
  if (!started || gameOver) {
    if (e.key === ' ' || e.code === 'Space') {
      resetGame();
    }
    return;
  }

  // [APPLICATION] - Input handler modifies player lane indices
  if (e.key === 'ArrowLeft'  && lane > 0) lane--;
  if (e.key === 'ArrowRight' && lane < 2) lane++;
});

// ===========================
//  GAME MECHANICS & PHYSICS
// ===========================

// [APPLICATION] - Initializes and clears structural state data
function resetGame() {
  lane      = 1;
  score     = 0;
  speed     = 3;
  frame     = 0;
  gameOver  = false;
  started   = true;
  obstacles = [];
  coins     = [];
}

// [APPLICATION] - Procedural spawning algorithm for obstacles
function spawnObstacle() {
  const randLane = Math.floor(Math.random() * 3);
  obstacles.push({ x: LANE_X[randLane], y: -OBS_H });
}

// [APPLICATION] - Procedural spawning algorithm for coins
function spawnCoin() {
  const randLane = Math.floor(Math.random() * 3);
  coins.push({ x: LANE_X[randLane], y: -COIN_SIZE });
}

// [APPLICATION] - Standard Axis-Aligned Bounding Box (AABB) collision algorithm
function collides(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw &&
         ax + aw > bx &&
         ay < by + bh &&
         ay + ah > by;
}

// [APPLICATION] - Game logic loop processing position steps and collisions
function update() {
  frame++;

  // Dynamic difficulty scaling based on player performance
  speed = 3 + Math.floor(score / 10) * 0.5;

  // Frame scheduler loops
  if (frame % 60 === 0) spawnObstacle();
  if (frame % 45 === 0) spawnCoin();

  // Establish local player bounds
  const playerX = LANE_X[lane] - PLAYER_W / 2;
  const playerY = H - PLAYER_H - 20;

  // Track and update obstacle positions
  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].y += speed;

    // Check collision matrices
    if (collides(
      playerX, playerY, PLAYER_W, PLAYER_H,
      obstacles[i].x - OBS_W / 2, obstacles[i].y, OBS_W, OBS_H
    )) {
      gameOver = true;
      if (score > best) best = score;
    }

    // Handle off-screen cleanup
    if (obstacles[i].y > H) obstacles.splice(i, 1);
  }

  // Track and update coin data
  for (let j = coins.length - 1; j >= 0; j--) {
    coins[j].y += speed * 0.8;

    if (collides(
      playerX, playerY, PLAYER_W, PLAYER_H,
      coins[j].x - COIN_SIZE / 2, coins[j].y, COIN_SIZE, COIN_SIZE
    )) {
      score++;
      coins.splice(j, 1);
      continue;
    }

    if (coins[j].y > H) coins.splice(j, 1);
  }
}

// =============================
//  GRAPHICS RENDERING PIPELINE
// =============================

function drawBackground() {
  // [GEOMETRY] - Definition of background bounding layout bounds
  // [RASTERIZATION] - Fill color mapping to pixel space
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, W, H);

  // [GEOMETRY] - Linear paths mapping out lane separations
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth   = 2;

  ctx.beginPath(); 
  ctx.moveTo(W / 3, 0);     ctx.lineTo(W / 3, H);
  ctx.moveTo((W / 3) * 2, 0); ctx.lineTo((W / 3) * 2, H);
  
  // [RASTERIZATION] - Stroke implementation of dashed paths
  ctx.stroke();
  ctx.setLineDash([]); 
}

function drawLaneLabels() {
  // [RASTERIZATION] - Rendering structural text characters directly onto pixels
  ctx.fillStyle = '#bbb';
  ctx.font      = '13px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Lane 1', LANE_X[0], 20);
  ctx.fillText('Lane 2', LANE_X[1], 20);
  ctx.fillText('Lane 3', LANE_X[2], 20);
}

// OBJECT 1: Player Entity 
function drawPlayer() {
  const x = LANE_X[lane];
  const y = H - PLAYER_H - 20;

  // [GEOMETRY] - Rectangular shape configuration for player base torso
  // [RASTERIZATION] - Fills pixel space with standard hex value
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(x - PLAYER_W / 2, y, PLAYER_W, PLAYER_H);

  // [GEOMETRY] - Circular path construction matching primitive arc rules
  ctx.beginPath();
  ctx.arc(x, y - 12, 12, 0, Math.PI * 2);
  // [RASTERIZATION] - Render filling step
  ctx.fillStyle = '#fbbf24';
  ctx.fill();

  // [GEOMETRY] - Multi-point vector paths processing coordinate offsets for eyes
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath(); 
  ctx.arc(x - 4, y - 14, 2.5, 0, Math.PI * 2); 
  ctx.arc(x + 4, y - 14, 2.5, 0, Math.PI * 2); 
  // [RASTERIZATION] - Raster eye points in a single path calculation
  ctx.fill();
}

// OBJECT 2: Obstacles (Trains) 
function drawObstacles() {
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];

    // [GEOMETRY] - Primitive rectangle specifications using dynamic positions
    // [RASTERIZATION] - Paint red train shapes
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(o.x - OBS_W / 2, o.y, OBS_W, OBS_H);

    // [GEOMETRY] - Cluster set mapping 4 distinct sub-windows
    // [RASTERIZATION] - Process yellow texture color layer
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(o.x - 14, o.y + 6,  10, 8);
    ctx.fillRect(o.x + 4,  o.y + 6,  10, 8);
    ctx.fillRect(o.x - 14, o.y + 20, 10, 8);
    ctx.fillRect(o.x + 4,  o.y + 20, 10, 8);
  }
}

// OBJECT 3: Collectible Coins 
function drawCoins() {
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    const centerY = c.y + COIN_SIZE / 2;

    // [GEOMETRY] - Trigonometric mathematical boundary for token edge
    ctx.beginPath();
    ctx.arc(c.x, centerY, COIN_SIZE / 2, 0, Math.PI * 2);
    // [RASTERIZATION] - Paint filling layer and stroke boundary definitions
    ctx.fillStyle   = '#facc15';
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth   = 2;
    ctx.stroke();

    // [RASTERIZATION] - Draws symbol character glyph values
    ctx.fillStyle = '#78350f';
    ctx.font      = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('$', c.x, centerY + 4);
  }
}

function drawHUD() {
  // [RASTERIZATION] - Paint typography vectors onto screen
  ctx.fillStyle = '#111';
  ctx.font      = 'bold 16px Arial';
  ctx.textAlign = 'left';
  ctx.fillText(`Score: ${score}`, 10, 45);
  ctx.fillText(`Best:  ${best}`, 10, 65);
}

function drawStartScreen() {
  // [GEOMETRY] - Overlay structure covering full dimension limits
  // [RASTERIZATION] - Render screen space using semi-transparency values
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#facc15';
  ctx.font      = 'bold 32px Arial';
  ctx.fillText('SUBWAY SURFERS', W / 2, H / 2 - 40);

  ctx.fillStyle = '#22c55e';
  ctx.fillRect(W / 2 - 80, H / 2 - 10, 160, 50);

  ctx.fillStyle = 'white';
  ctx.font      = 'bold 22px Arial';
  ctx.fillText('PRESS SPACE', W / 2, H / 2 + 23);

  ctx.fillStyle = '#aaa';
  ctx.font      = '13px Arial';
  ctx.fillText('Use ← → to switch lanes', W / 2, H / 2 + 70);
}

function drawGameOverScreen() {
  // [GEOMETRY] - Screen layout mask overlay tracking
  // [RASTERIZATION] - Raster alpha overlay and red status indicators
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ef4444';
  ctx.font      = 'bold 36px Arial';
  ctx.fillText('GAME OVER', W / 2, H / 2 - 50);

  ctx.fillStyle = 'white';
  ctx.font      = '20px Arial';
  ctx.fillText(`Score: ${score}`, W / 2, H / 2);
  ctx.fillText(`Best:  ${best}`, W / 2, H / 2 + 30);

  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(W / 2 - 80, H / 2 + 60, 160, 50);

  ctx.fillStyle = 'white';
  ctx.font      = 'bold 20px Arial';
  ctx.fillText('PRESS SPACE', W / 2, H / 2 + 92);
}

// ============================
//  MAIN EXECUTION ENVIRONMENT
// ============================

function gameLoop() {
  // [APPLICATION] - Engine phase processing calculations
  if (started && !gameOver) {
    update();
  }

  // Back-to-front paint order pipeline execution
  drawBackground();
  drawLaneLabels();
  drawObstacles();
  drawCoins();
  drawPlayer();
  drawHUD();

  if (!started) drawStartScreen();
  if (gameOver) drawGameOverScreen();

  requestAnimationFrame(gameLoop);
}

// Initialize environment loop execution
gameLoop();