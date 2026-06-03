// Game: main loop, state machine, collision detection

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const W = canvas.width;    // 800
const H = canvas.height;   // 500
const GROUND_Y = 460;      // y-coordinate of the walking surface

const STATE = {
  PLAYING: 'playing',
  BOSS: 'boss',
  GAME_OVER: 'game_over',
  WIN: 'win',
  TRANSITION: 'transition',
};

let gameState = STATE.PLAYING;
let currentLevelIndex = 0;
let score = 0;
let player = null;
let bubbles = [];
let ropes = [];
let powerUps = [];
let boss = null;
let bossProjectiles = [];
let keys = {};
let canShoot = true;
let transitionTimer = 0;
const TRANSITION_DURATION = 120; // 2 seconds at 60fps

function initLevel(levelIndex) {
  const level = LEVELS[levelIndex];
  player = new Player(W, H, GROUND_Y);
  bubbles = level.bubbles.map(b => new Bubble(b.x, b.y, b.size, b.speedX));
  ropes = [];
  powerUps = [];
  bossProjectiles = [];
  if (levelIndex >= LEVELS.length - 1) {
    boss = new Boss(W, GROUND_Y);
    gameState = STATE.BOSS;
  } else {
    boss = null;
    gameState = STATE.PLAYING;
  }
}

function update() {
  if (gameState === STATE.PLAYING || gameState === STATE.BOSS) {
    player.update(keys, W, GROUND_Y);

    bubbles.forEach(b => b.update(W, GROUND_Y));
    ropes.forEach(r => r.update());
    powerUps.forEach(p => p.update(GROUND_Y));
    ropes = ropes.filter(r => r.active);
    powerUps = powerUps.filter(p => p.active);

    if (gameState === STATE.BOSS) {
      bossProjectiles.forEach(p => p.update());
      bossProjectiles = bossProjectiles.filter(p => p.active);
      boss.update(player, bubbles, bossProjectiles, W, GROUND_Y);
      checkBossCollisions();
      if (boss.hp <= 0) { score += 1000; gameState = STATE.WIN; }
    }

    checkCollisions();
    if (gameState === STATE.PLAYING && bubbles.length === 0) nextLevel();

  } else if (gameState === STATE.TRANSITION) {
    transitionTimer--;
    if (transitionTimer <= 0) initLevel(currentLevelIndex);
  }
}

function checkCollisions() {
  // Rope vs Bubble — collect new child bubbles after splitting
  const newBubbles = [];
  bubbles = bubbles.filter(bubble => {
    for (const rope of ropes) {
      if (rope.hits(bubble)) {
        score += 100;
        newBubbles.push(...bubble.split());
        if (Math.random() < 0.2) {
          const type = Math.random() < 0.5 ? 'nazar' : 'durum';
          powerUps.push(new PowerUp(bubble.x, bubble.y, type));
        }
        return false; // remove this bubble
      }
    }
    return true;
  });
  bubbles.push(...newBubbles);
  ropes = ropes.filter(r => r.active);

  // Player vs Bubble (only when not invincible)
  if (!player.invincibleTimer && bubbles.some(b => playerHitsBubble(player, b))) {
    player.lives--;
    player.invincibleTimer = 120; // 2 sec blink
    if (player.lives <= 0) gameState = STATE.GAME_OVER;
    else respawnPlayer();
  }

  // Player vs PowerUp
  powerUps = powerUps.filter(pu => {
    if (playerHitsPowerUp(player, pu)) {
      applyPowerUp(pu.type);
      return false;
    }
    return true;
  });
}

function checkBossCollisions() {
  // Rope vs Boss
  ropes = ropes.filter(rope => {
    if (rope.hitsBoss(boss)) { boss.takeDamage(); return false; }
    return true;
  });

  // Boss projectile vs Player
  if (!player.invincibleTimer) {
    bossProjectiles = bossProjectiles.filter(proj => {
      if (playerHitsProjectile(player, proj)) {
        player.lives--;
        player.invincibleTimer = 120;
        if (player.lives <= 0) gameState = STATE.GAME_OVER;
        else respawnPlayer();
        return false;
      }
      return true;
    });
  }

  // Boss stomp vs Player (Super Ismail only)
  if (boss.stompActive && !player.invincibleTimer && !boss.stompDamageDealt) {
    const playerOnGround = player.y + player.height >= GROUND_Y - 5;
    if (playerOnGround) {
      player.lives--;
      player.invincibleTimer = 120;
      boss.stompDamageDealt = true;
      if (player.lives <= 0) gameState = STATE.GAME_OVER;
      else respawnPlayer();
    }
  }
  if (!boss.stompActive) boss.stompDamageDealt = false;
}

function playerHitsBubble(p, b) {
  const px = p.x + p.width / 2;
  const py = p.y + p.height / 2;
  return Math.hypot(px - b.x, py - b.y) < b.radius + Math.min(p.width, p.height) / 2 - 5;
}

function playerHitsPowerUp(p, pu) {
  return p.x < pu.x + pu.width && p.x + p.width > pu.x &&
         p.y < pu.y + pu.height && p.y + p.height > pu.y;
}

function playerHitsProjectile(p, proj) {
  return p.x < proj.x + proj.radius && p.x + p.width > proj.x - proj.radius &&
         p.y < proj.y + proj.radius && p.y + p.height > proj.y - proj.radius;
}

function respawnPlayer() {
  player.x = W / 2 - player.width / 2;
  player.weaponType = 'yatagan';
  player.weaponTimer = 0;
  player.durumCount = 0;
}

function applyPowerUp(type) {
  if (type === 'nazar') {
    player.weaponType = 'nazar';
    player.weaponTimer = 600; // 10 seconds
  } else if (type === 'durum') {
    player.weaponType = 'durum';
    player.durumCount = 1;
  }
}

function nextLevel() {
  currentLevelIndex++;
  if (currentLevelIndex >= LEVELS.length) {
    gameState = STATE.WIN;
  } else {
    gameState = STATE.TRANSITION;
    transitionTimer = TRANSITION_DURATION;
  }
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  if (gameState === STATE.PLAYING || gameState === STATE.BOSS) {
    const lvl = LEVELS[Math.min(currentLevelIndex, LEVELS.length - 1)];
    // Boss phase 2 gets a different background
    if (boss && boss.state === 'SUPER_ISMAIL' && lvl.drawBackgroundSuperIsmail) {
      lvl.drawBackgroundSuperIsmail(ctx, W, H, GROUND_Y);
    } else {
      lvl.drawBackground(ctx, W, H, GROUND_Y);
    }

    // Ground
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = '#654321';
    ctx.fillRect(0, GROUND_Y, W, 4);

    bubbles.forEach(b => b.draw(ctx));
    ropes.forEach(r => r.draw(ctx));
    powerUps.forEach(p => p.draw(ctx));
    if (boss) {
      bossProjectiles.forEach(p => p.draw(ctx));
      boss.draw(ctx);
    }
    player.draw(ctx);

    drawHUD(ctx, score, player.lives, player.weaponType, player.weaponTimer);
    if (boss) drawBossHP(ctx, boss, W);

    // Boss stomp warning
    if (boss && boss.stompActive) {
      const alpha = Math.sin((boss.stompTimer / 90) * Math.PI) * 0.6;
      ctx.fillStyle = `rgba(255,0,0,${alpha})`;
      ctx.fillRect(0, GROUND_Y - 10, W, H - GROUND_Y + 10);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 24px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('💥 STAMPF! YER KAYIYOR! 💥', W / 2, GROUND_Y - 20);
    }

    // Super Ismail transformation flash
    if (boss && boss.transforming) {
      ctx.fillStyle = `rgba(255,0,0,${boss.flashTimer / 120})`;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 36px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ SUPER ISMAIL GELIYOR! ⚡', W / 2, H / 2);
    }

  } else if (gameState === STATE.TRANSITION) {
    const lvl = LEVELS[currentLevelIndex];
    drawLevelTransition(ctx, lvl.name, lvl.id, W, H);

  } else if (gameState === STATE.GAME_OVER) {
    drawGameOver(ctx, score, W, H);

  } else if (gameState === STATE.WIN) {
    drawWin(ctx, score, W, H);
  }
}

// Keyboard input
window.addEventListener('keydown', e => {
  keys[e.code] = true;

  if (e.code === 'Space') {
    e.preventDefault();
    if (canShoot && ropes.length === 0 &&
        (gameState === STATE.PLAYING || gameState === STATE.BOSS)) {
      ropes.push(...player.shoot());
      canShoot = false;
    }
    if (gameState === STATE.GAME_OVER || gameState === STATE.WIN) {
      currentLevelIndex = 0;
      score = 0;
      initLevel(0);
    }
  }
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') e.preventDefault();
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
  if (e.code === 'Space') canShoot = true;
});

// Kick off
initLevel(0);
requestAnimationFrame(function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
});
