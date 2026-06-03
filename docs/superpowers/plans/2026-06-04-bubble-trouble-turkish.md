# Bubble Trouble: Turkish Edition — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable Bubble Trouble clone in the browser — Turkish Chaos style, 3 levels, Eren boss that transforms into Super Ismail at 50% HP.

**Architecture:** All JS files define classes/functions in the global scope and are loaded via `<script>` tags in `index.html`. `game.js` is loaded last and owns the 60fps game loop and global state. Canvas: 800×500px. Ground: y=460.

**Tech Stack:** HTML5 Canvas, Vanilla JavaScript (ES6 classes), no dependencies, no build tool.

---

## File Map

| File | Responsibility |
|------|---------------|
| `bubble-trouble-turkish/index.html` | Canvas element, loads all scripts in order |
| `bubble-trouble-turkish/style.css` | Page styling, canvas centering |
| `bubble-trouble-turkish/js/ui.js` | HUD, game over screen, win screen, transitions |
| `bubble-trouble-turkish/js/bubble.js` | Bubble class: physics, drawing, split logic |
| `bubble-trouble-turkish/js/weapons.js` | Rope class, PowerUp class |
| `bubble-trouble-turkish/js/player.js` | Player class: movement, drawing, shoot |
| `bubble-trouble-turkish/js/levels.js` | Level configs + background draw functions |
| `bubble-trouble-turkish/js/boss.js` | Boss + BossProjectile classes, state machine |
| `bubble-trouble-turkish/js/game.js` | Game loop, state machine, all collision detection |

---

## Task 1: Project Scaffold

**Files:**
- Create: `bubble-trouble-turkish/index.html`
- Create: `bubble-trouble-turkish/style.css`
- Create: `bubble-trouble-turkish/js/ui.js` (stub)
- Create: `bubble-trouble-turkish/js/bubble.js` (stub)
- Create: `bubble-trouble-turkish/js/weapons.js` (stub)
- Create: `bubble-trouble-turkish/js/player.js` (stub)
- Create: `bubble-trouble-turkish/js/levels.js` (stub)
- Create: `bubble-trouble-turkish/js/boss.js` (stub)
- Create: `bubble-trouble-turkish/js/game.js` (stub)

- [ ] **Step 1: Create `bubble-trouble-turkish/index.html`**

```html
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>Bubble Trouble: Turkish Edition</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <canvas id="game-canvas" width="800" height="500"></canvas>

  <!-- Load order matters: each file uses the ones above it -->
  <script src="js/ui.js"></script>
  <script src="js/bubble.js"></script>
  <script src="js/weapons.js"></script>
  <script src="js/player.js"></script>
  <script src="js/levels.js"></script>
  <script src="js/boss.js"></script>
  <script src="js/game.js"></script>
</body>
</html>
```

- [ ] **Step 2: Create `bubble-trouble-turkish/style.css`**

```css
* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  background: #0a0a0a;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  font-family: 'Courier New', monospace;
}

#game-canvas {
  border: 3px solid #cc0000;
  display: block;
}
```

- [ ] **Step 3: Create stub JS files**

`bubble-trouble-turkish/js/ui.js`:
```javascript
// UI: HUD, screens, transitions — defined before game.js
```

`bubble-trouble-turkish/js/bubble.js`:
```javascript
// Bubble: physics, drawing, splitting
```

`bubble-trouble-turkish/js/weapons.js`:
```javascript
// Weapons: Rope and PowerUp classes
```

`bubble-trouble-turkish/js/player.js`:
```javascript
// Player: Eren, movement, drawing
```

`bubble-trouble-turkish/js/levels.js`:
```javascript
// Levels: configs and background drawing functions
```

`bubble-trouble-turkish/js/boss.js`:
```javascript
// Boss: Eren boss + Super Ismail state machine
```

`bubble-trouble-turkish/js/game.js`:
```javascript
// Game: main loop, state machine, collision detection
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#1a1a2e';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#cc0000';
ctx.font = 'bold 22px Courier New';
ctx.textAlign = 'center';
ctx.fillText('BUBBLE TROUBLE: TURKISH EDITION', canvas.width / 2, canvas.height / 2);
ctx.fillStyle = '#aaa';
ctx.font = '14px Courier New';
ctx.fillText('Yükleniyor...', canvas.width / 2, canvas.height / 2 + 40);
```

- [ ] **Step 4: Open in browser and verify**

Open `bubble-trouble-turkish/index.html` directly in Chrome/Firefox. You should see a dark canvas with red title text. Open the browser console (F12 → Console tab). No red errors = all files loaded correctly.

---

## Task 2: Game Loop + State Machine (game.js)

**Files:**
- Replace: `bubble-trouble-turkish/js/game.js`

- [ ] **Step 1: Write full game.js**

```javascript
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
  if (levelIndex === 3) {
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
```

- [ ] **Step 2: Open browser and verify**

Refresh `index.html`. The console (F12) should show no errors. The canvas is black — `LEVELS`, `Player`, `Bubble` etc. are still stubs so `initLevel(0)` will crash. That's expected. Fix: temporarily comment out `initLevel(0);` at the bottom of game.js, reload, verify no errors, then uncomment it again after all other files are implemented.

---

## Task 3: Player (player.js)

**Files:**
- Replace: `bubble-trouble-turkish/js/player.js`

- [ ] **Step 1: Write Player class**

```javascript
// Player: Eren, movement, drawing

class Player {
  constructor(canvasWidth, canvasHeight, groundY) {
    this.width = 30;
    this.height = 50;
    this.x = canvasWidth / 2 - this.width / 2;
    this.y = groundY - this.height;
    this.speed = 4;
    this.lives = 3;
    this.weaponType = 'yatagan'; // 'yatagan' | 'nazar' | 'durum'
    this.weaponTimer = 0;        // frames remaining for timed power-up
    this.durumCount = 0;         // remaining Dürüm uses
    this.invincibleTimer = 0;    // frames of invincibility after being hit
  }

  update(keys, canvasWidth, groundY) {
    if (keys['ArrowLeft'])  this.x -= this.speed;
    if (keys['ArrowRight']) this.x += this.speed;
    this.x = Math.max(0, Math.min(canvasWidth - this.width, this.x));
    this.y = groundY - this.height;

    if (this.weaponTimer > 0) {
      this.weaponTimer--;
      if (this.weaponTimer === 0) this.weaponType = 'yatagan';
    }
    if (this.invincibleTimer > 0) this.invincibleTimer--;
  }

  shoot() {
    const cx = this.x + this.width / 2;
    const bottomY = this.y;
    if (this.weaponType === 'durum' && this.durumCount > 0) {
      this.durumCount--;
      if (this.durumCount === 0) this.weaponType = 'yatagan';
      return [
        new Rope(cx - 22, bottomY, 'durum'),
        new Rope(cx,      bottomY, 'durum'),
        new Rope(cx + 22, bottomY, 'durum'),
      ];
    }
    return [new Rope(cx, bottomY, this.weaponType)];
  }

  draw(ctx) {
    // Blink when invincible
    if (this.invincibleTimer > 0 && Math.floor(this.invincibleTimer / 6) % 2 === 0) return;

    const x = this.x;
    const y = this.y;
    const w = this.width;

    // Body (red shirt)
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(x, y + 18, w, 32);

    // Head
    ctx.fillStyle = '#f5cba7';
    ctx.fillRect(x + 4, y, w - 8, 20);

    // Eyes
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 7,      y + 5, 5, 5);
    ctx.fillRect(x + w - 12, y + 5, 5, 5);

    // Mustache (Amca style)
    ctx.fillStyle = '#2c1a0e';
    ctx.fillRect(x + 5, y + 13, w - 10, 4);

    // Weapon icon above head
    const icons = { yatagan: '🗡️', nazar: '🧿', durum: '🥙' };
    ctx.font = '13px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(icons[this.weaponType], x + w / 2, y - 3);

    // Name label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('EREN', x + w / 2, y - 16);
  }
}
```

---

## Task 4: Bubbles (bubble.js)

**Files:**
- Replace: `bubble-trouble-turkish/js/bubble.js`

- [ ] **Step 1: Write Bubble class**

```javascript
// Bubble: physics, drawing, splitting

const BUBBLE_CONFIG = {
  2: { radius: 40, bounceVy: -9,  speed: 1.5 }, // large
  1: { radius: 24, bounceVy: -11, speed: 2.2 }, // medium
  0: { radius: 12, bounceVy: -13, speed: 3.0 }, // small
};

const BUBBLE_COLORS = {
  2: '#cc0000',
  1: '#e67e22',
  0: '#f1c40f',
};

class Bubble {
  constructor(x, y, size, speedX) {
    this.x = x;
    this.y = y;
    this.size = size; // 2=large, 1=medium, 0=small
    this.radius = BUBBLE_CONFIG[size].radius;
    this.vx = speedX;
    this.vy = BUBBLE_CONFIG[size].bounceVy;
    this.frozen = false;
    this.frozenTimer = 0;
  }

  update(canvasWidth, groundY) {
    if (this.frozen) {
      this.frozenTimer--;
      if (this.frozenTimer <= 0) this.frozen = false;
      return; // don't move while frozen
    }

    this.vy += 0.3; // gravity
    this.x += this.vx;
    this.y += this.vy;

    // Bounce off ground
    if (this.y + this.radius >= groundY) {
      this.y = groundY - this.radius;
      this.vy = BUBBLE_CONFIG[this.size].bounceVy;
    }
    // Bounce off walls
    if (this.x - this.radius <= 0) {
      this.x = this.radius;
      this.vx = Math.abs(this.vx);
    }
    if (this.x + this.radius >= canvasWidth) {
      this.x = canvasWidth - this.radius;
      this.vx = -Math.abs(this.vx);
    }
  }

  split() {
    if (this.size === 0) return []; // small bubbles vanish
    const childSize = this.size - 1;
    const s = BUBBLE_CONFIG[childSize].speed;
    return [
      new Bubble(this.x - this.radius / 2, this.y, childSize,  s),
      new Bubble(this.x + this.radius / 2, this.y, childSize, -s),
    ];
  }

  freeze() {
    this.frozen = true;
    this.frozenTimer = 120; // 2 seconds at 60fps
  }

  draw(ctx) {
    const color = this.frozen ? '#3498db' : BUBBLE_COLORS[this.size];
    const r = this.radius;

    // Circle body
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
    ctx.fillStyle = color + '33'; // very transparent fill
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // ☪ symbol
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(r * 0.75)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('☪', this.x - r * 0.1, this.y + r * 0.05);

    // ★ smaller, offset top-right
    ctx.font = `bold ${Math.round(r * 0.35)}px serif`;
    ctx.fillText('★', this.x + r * 0.38, this.y - r * 0.28);

    ctx.textBaseline = 'alphabetic';
  }
}
```

---

## Task 5: Rope + PowerUp (weapons.js)

**Files:**
- Replace: `bubble-trouble-turkish/js/weapons.js`

- [ ] **Step 1: Write Rope and PowerUp classes**

```javascript
// Weapons: Rope and PowerUp classes

class Rope {
  constructor(x, bottomY, type) {
    this.x = x;
    this.bottomY = bottomY; // stays fixed (player's feet)
    this.topY = bottomY;    // grows upward each frame
    this.speed = 10;
    this.type = type; // 'yatagan' | 'nazar' | 'durum'
    this.active = true;
  }

  update() {
    this.topY -= this.speed;
    if (this.topY <= 0) this.active = false;
  }

  // Returns true if this rope's vertical line intersects the bubble's circle
  hits(bubble) {
    if (!this.active) return false;
    const withinX = Math.abs(bubble.x - this.x) < bubble.radius;
    const withinY = bubble.y + bubble.radius > this.topY &&
                    bubble.y - bubble.radius < this.bottomY;
    if (withinX && withinY) {
      if (this.type === 'nazar') bubble.freeze();
      this.active = false;
      return true;
    }
    return false;
  }

  // Returns true if rope's vertical line passes through the boss rectangle
  hitsBoss(boss) {
    if (!this.active) return false;
    const withinX = this.x >= boss.x && this.x <= boss.x + boss.width;
    const withinY = this.topY <= boss.y + boss.height && this.bottomY >= boss.y;
    if (withinX && withinY) {
      this.active = false;
      return true;
    }
    return false;
  }

  draw(ctx) {
    if (!this.active) return;
    const colors = { yatagan: '#f1c40f', nazar: '#3498db', durum: '#e67e22' };
    const color = colors[this.type] || '#f1c40f';

    ctx.beginPath();
    ctx.moveTo(this.x, this.bottomY);
    ctx.lineTo(this.x, this.topY);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tip
    ctx.beginPath();
    ctx.arc(this.x, this.topY, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

class PowerUp {
  constructor(x, y, type) {
    this.x = x - 15;
    this.y = y;
    this.width = 30;
    this.height = 30;
    this.type = type; // 'nazar' | 'durum'
    this.vy = 1.2;
    this.active = true;
  }

  update(groundY) {
    this.y += this.vy;
    if (this.y + this.height >= groundY) this.active = false;
  }

  draw(ctx) {
    if (!this.active) return;
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.width, this.height);
    ctx.font = '18px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.type === 'nazar' ? '🧿' : '🥙',
      this.x + this.width / 2,
      this.y + this.height / 2
    );
    ctx.textBaseline = 'alphabetic';
  }
}
```

---

## Task 6: Levels (levels.js)

**Files:**
- Replace: `bubble-trouble-turkish/js/levels.js`

- [ ] **Step 1: Write levels.js with all backgrounds and level configs**

```javascript
// Levels: background drawing functions and level configurations

function drawIstanbulBackground(ctx, w, h, groundY) {
  // Deep blue night sky
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#0d0d3b');
  sky.addColorStop(1, '#1a237e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, groundY);

  // Crescent moon
  ctx.fillStyle = '#fffde7';
  ctx.beginPath(); ctx.arc(680, 60, 35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0d0d3b';
  ctx.beginPath(); ctx.arc(696, 54, 29, 0, Math.PI * 2); ctx.fill();

  // Mosque body
  ctx.fillStyle = '#08081a';
  ctx.fillRect(330, groundY - 120, 140, 80);

  // Main dome
  ctx.beginPath();
  ctx.arc(400, groundY - 120, 72, Math.PI, 0);
  ctx.fill();

  // Left minaret
  ctx.fillRect(298, groundY - 190, 22, 130);
  ctx.beginPath();
  ctx.moveTo(298, groundY - 190);
  ctx.lineTo(309, groundY - 220);
  ctx.lineTo(320, groundY - 190);
  ctx.fill();

  // Right minaret
  ctx.fillRect(480, groundY - 190, 22, 130);
  ctx.beginPath();
  ctx.moveTo(480, groundY - 190);
  ctx.lineTo(491, groundY - 220);
  ctx.lineTo(502, groundY - 190);
  ctx.fill();

  // Stars
  ctx.fillStyle = '#fffde7';
  [[80,70],[190,35],[540,85],[160,145],[620,50],[730,120]].forEach(([sx,sy]) => {
    ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI*2); ctx.fill();
  });
}

function drawAnkaraBackground(ctx, w, h, groundY) {
  // Black night sky
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#000000');
  sky.addColorStop(1, '#150a00');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, groundY);

  // Side buildings
  ctx.fillStyle = '#0a0a0a';
  [[0,200,80,200],[55,230,55,170],[95,185,45,215],
   [620,195,65,205],[678,225,48,175],[718,175,82,225]].forEach(([bx,by,bw,bh]) => {
    ctx.fillRect(bx, groundY - bh, bw, bh);
  });

  // Atatürk tower — tall thin tower center
  ctx.fillStyle = '#111';
  ctx.fillRect(373, groundY - 290, 54, 290);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(363, groundY - 310, 74, 28);
  // Red beacon
  ctx.fillStyle = '#cc0000';
  ctx.beginPath(); ctx.arc(400, groundY - 318, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff4444';
  ctx.beginPath(); ctx.arc(400, groundY - 318, 5, 0, Math.PI * 2); ctx.fill();

  // Window lights (fixed positions — no random per frame)
  ctx.fillStyle = '#f1c40f';
  [[0,0],[0,2],[1,1],[1,3],[2,0],[2,2],[0,4],[2,4],[1,6],[0,7]].forEach(([col, row]) => {
    ctx.fillRect(378 + col * 17, groundY - 270 + row * 28, 8, 10);
  });
}

function drawTasraBackground(ctx, w, h, groundY) {
  // Bright daytime sky
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#1565c0');
  sky.addColorStop(1, '#64b5f6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, groundY);

  // Sun
  ctx.fillStyle = '#fff176';
  ctx.beginPath(); ctx.arc(100, 75, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffee58';
  ctx.beginPath(); ctx.arc(100, 75, 30, 0, Math.PI * 2); ctx.fill();

  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  [[300,60,50,28],[500,45,60,30],[650,70,45,25]].forEach(([cx,cy,cw,ch]) => {
    ctx.beginPath(); ctx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx-cw*0.4, cy+5, cw*0.6, ch*0.8, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+cw*0.4, cy+5, cw*0.55, ch*0.75, 0, 0, Math.PI*2); ctx.fill();
  });

  // Rolling hills
  ctx.fillStyle = '#33691e';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.quadraticCurveTo(150, groundY - 90, 350, groundY - 15);
  ctx.quadraticCurveTo(550, groundY + 35, 800, groundY - 55);
  ctx.lineTo(800, groundY); ctx.closePath(); ctx.fill();

  // Farmhouse
  ctx.fillStyle = '#e8d5b7';
  ctx.fillRect(600, groundY - 95, 80, 60);
  ctx.fillStyle = '#cc0000';
  ctx.beginPath();
  ctx.moveTo(594, groundY - 95);
  ctx.lineTo(640, groundY - 138);
  ctx.lineTo(686, groundY - 95);
  ctx.fill();
  // Door
  ctx.fillStyle = '#6d4c41';
  ctx.fillRect(628, groundY - 50, 24, 15);
}

function drawBossBackground(ctx, w, h, groundY) {
  ctx.fillStyle = '#050005';
  ctx.fillRect(0, 0, w, groundY);

  // Stalactites
  ctx.fillStyle = '#1a0015';
  for (let i = 0; i < 9; i++) {
    const sx = 40 + i * 90;
    const sh = 35 + (i % 3) * 18;
    ctx.beginPath();
    ctx.moveTo(sx - 14, 0); ctx.lineTo(sx + 14, 0); ctx.lineTo(sx, sh);
    ctx.fill();
  }

  // Eerie red glow from ground
  const glow = ctx.createRadialGradient(w/2, groundY, 0, w/2, groundY, 220);
  glow.addColorStop(0, 'rgba(180,0,0,0.35)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, groundY);

  // Çay steam particles (static decorative marks)
  ctx.fillStyle = 'rgba(150,100,100,0.2)';
  [[120,300],[380,200],[650,280]].forEach(([px,py]) => {
    ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI*2); ctx.fill();
  });
}

function drawBossBackgroundSuperIsmail(ctx, w, h, groundY) {
  ctx.fillStyle = '#1a0000';
  ctx.fillRect(0, 0, w, groundY);

  const glow = ctx.createRadialGradient(w/2, groundY/2, 0, w/2, groundY/2, 360);
  glow.addColorStop(0, 'rgba(255,0,0,0.45)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, groundY);

  // Chaotic crack lines
  ctx.strokeStyle = 'rgba(255,80,0,0.3)';
  ctx.lineWidth = 2;
  [[0,groundY,200,300],[800,groundY,600,280],[400,groundY,350,200]].forEach(([x1,y1,x2,y2]) => {
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  });
}

const LEVELS = [
  {
    id: 1,
    name: 'İstanbul Sokağı',
    drawBackground: drawIstanbulBackground,
    bubbles: [
      { x: 160, y: 200, size: 2, speedX:  1.5 },
      { x: 600, y: 160, size: 2, speedX: -1.5 },
      { x: 380, y: 260, size: 1, speedX:  2.2 },
    ],
  },
  {
    id: 2,
    name: 'Ankara Gecesi',
    drawBackground: drawAnkaraBackground,
    bubbles: [
      { x: 130, y: 180, size: 2, speedX:  2.0 },
      { x: 400, y: 120, size: 2, speedX: -2.0 },
      { x: 660, y: 200, size: 2, speedX:  1.8 },
    ],
  },
  {
    id: 3,
    name: 'Taşra Kaos',
    drawBackground: drawTasraBackground,
    bubbles: [
      { x: 100, y: 200, size: 2, speedX:  2.5 },
      { x: 280, y: 150, size: 1, speedX: -2.8 },
      { x: 460, y: 180, size: 2, speedX:  2.0 },
      { x: 620, y: 220, size: 1, speedX: -3.0 },
      { x: 740, y: 160, size: 0, speedX:  3.5 },
    ],
  },
  {
    id: 4,
    name: 'EREN BOSS',
    drawBackground: drawBossBackground,
    drawBackgroundSuperIsmail: drawBossBackgroundSuperIsmail,
    bubbles: [], // boss spawns its own
  },
];
```

- [ ] **Step 2: Open in browser — Level 1 should now be playable**

Refresh `index.html`. You should see:
- İstanbul background with mosque silhouette and crescent moon
- 3 bouncing bubbles with ☪★ symbols
- Eren player at center bottom with Yatağan icon
- `←` `→` to move, `Space` to shoot
- Bubbles split on hit: large→2 medium, medium→2 small, small→gone
- Score increases +100 per pop
- Player blinks and loses a heart on bubble contact
- All bubbles cleared → transition screen → Level 2

If you see a console error mentioning `LEVELS is not defined`, check that `levels.js` loads before `game.js` in `index.html`.

---

## Task 7: UI (ui.js)

**Files:**
- Replace: `bubble-trouble-turkish/js/ui.js`

- [ ] **Step 1: Write ui.js**

```javascript
// UI: HUD, game over screen, win screen, level transition

function drawHUD(ctx, score, lives, weaponType, weaponTimer) {
  // Hearts (lives) top-left
  ctx.font = 'bold 18px Courier New';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e74c3c';
  ctx.fillText('♥'.repeat(lives) + '♡'.repeat(Math.max(0, 3 - lives)), 12, 28);

  // Score top-right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px Courier New';
  ctx.fillText('SKOR: ' + score, ctx.canvas.width - 14, 28);

  // Active weapon (top center, only if not default)
  if (weaponType !== 'yatagan') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 13px Courier New';
    const secs = Math.ceil(weaponTimer / 60);
    const label = weaponType === 'nazar'
      ? `🧿 NAZAR  ${secs}s`
      : `🥙 DÜRÜM  (1×)`;
    ctx.fillText(label, ctx.canvas.width / 2, 28);
  }
}

function drawBossHP(ctx, boss, canvasWidth) {
  const barW = 380;
  const barH = 18;
  const bx = (canvasWidth - barW) / 2;
  const by = 44;

  ctx.fillStyle = '#222';
  ctx.fillRect(bx, by, barW, barH);

  const ratio = Math.max(0, boss.hp / boss.maxHp);
  ctx.fillStyle = boss.state === 'SUPER_ISMAIL' ? '#e74c3c' : '#e67e22';
  ctx.fillRect(bx, by, barW * ratio, barH);

  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, barW, barH);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Courier New';
  ctx.textAlign = 'center';
  const name = boss.state === 'SUPER_ISMAIL' ? '⚡ SUPER ISMAIL ⚡' : 'EREN (BOSS)';
  ctx.fillText(name, canvasWidth / 2, by + 13);
}

function drawGameOver(ctx, score, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.88)';
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#cc0000';
  ctx.font = 'bold 62px Courier New';
  ctx.fillText('GAME OVER', w / 2, h / 2 - 55);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px Courier New';
  ctx.fillText('SKOR: ' + score, w / 2, h / 2 + 10);

  ctx.fillStyle = '#f1c40f';
  ctx.font = '16px Courier New';
  ctx.fillText('[ SPACE ] — Tekrar Oyna', w / 2, h / 2 + 65);
}

function drawWin(ctx, score, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.88)';
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#cc0000';
  ctx.font = 'bold 44px Courier New';
  ctx.fillText('TEBRİKLER EREN!', w / 2, h / 2 - 80);

  ctx.fillStyle = '#fff';
  ctx.font = '26px Courier New';
  ctx.fillText('Super Ismail yenildi! 🎉', w / 2, h / 2 - 20);

  ctx.fillStyle = '#f1c40f';
  ctx.font = 'bold 22px Courier New';
  ctx.fillText('SKOR: ' + score, w / 2, h / 2 + 40);

  ctx.fillStyle = '#aaa';
  ctx.font = '16px Courier New';
  ctx.fillText('[ SPACE ] — Tekrar Oyna', w / 2, h / 2 + 95);
}

function drawLevelTransition(ctx, levelName, levelId, w, h) {
  ctx.fillStyle = '#0a0a2e';
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#cc0000';
  ctx.font = 'bold 20px Courier New';
  ctx.fillText('SEVİYE ' + levelId, w / 2, h / 2 - 45);

  ctx.fillStyle = '#f1c40f';
  ctx.font = 'bold 34px Courier New';
  ctx.fillText(levelName, w / 2, h / 2 + 10);

  ctx.fillStyle = '#aaa';
  ctx.font = '15px Courier New';
  ctx.fillText('Hazır mısın?', w / 2, h / 2 + 58);
}
```

- [ ] **Step 2: Verify in browser**

Refresh. Verify:
- ♥♥♥ appears top-left, empties as you take damage ✓
- Score ticks up top-right ✓
- GAME OVER screen on 3 deaths, Space restarts ✓
- Level transition screen "SEVİYE 2 — Ankara Gecesi" between levels ✓

---

## Task 8: Boss Fight (boss.js + game.js)

**Files:**
- Replace: `bubble-trouble-turkish/js/boss.js`

- [ ] **Step 1: Write boss.js**

```javascript
// Boss: Eren boss + Super Ismail state machine

class BossProjectile {
  constructor(x, y, targetX) {
    this.x = x;
    this.y = y;
    this.radius = 10;
    const dx = targetX - x;
    const dy = 120;
    const dist = Math.hypot(dx, dy) || 1;
    const spd = 4;
    this.vx = (dx / dist) * spd;
    this.vy = (dy / dist) * spd;
    this.active = true;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.y > 520 || this.x < -20 || this.x > 820) this.active = false;
  }

  draw(ctx) {
    if (!this.active) return;
    // Çay glass shape
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(this.x - 6, this.y - 9, 12, 18);
    ctx.fillStyle = '#f39c12';
    ctx.fillRect(this.x - 4, this.y - 7, 8, 14);
    // steam line
    ctx.strokeStyle = 'rgba(200,200,200,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y - 11);
    ctx.bezierCurveTo(this.x - 4, this.y - 17, this.x + 3, this.y - 21, this.x - 1, this.y - 26);
    ctx.stroke();
  }
}

class Boss {
  constructor(canvasWidth, groundY) {
    this.width = 80;
    this.height = 80;
    this.x = canvasWidth / 2 - this.width / 2;
    this.y = 70;
    this.maxHp = 20;
    this.hp = 20;
    this.state = 'EREN';        // 'EREN' | 'SUPER_ISMAIL'
    this.vx = 1.5;
    this.attackTimer = 0;
    this.attackInterval = 120;  // every 2s in phase 1
    this.attackCount = 0;
    this.flashTimer = 0;
    this.transforming = false;
    this.stompActive = false;
    this.stompTimer = 0;
    this.stompDamageDealt = false;
    this._canvasWidth = canvasWidth;
    this._groundY = groundY;
  }

  takeDamage() {
    if (this.transforming) return; // immune during flash
    this.hp--;
    if (this.hp <= this.maxHp / 2 && this.state === 'EREN') {
      this.state = 'SUPER_ISMAIL';
      this.vx = 3;
      this.attackInterval = 55;
      this.flashTimer = 120;
      this.transforming = true;
    }
  }

  update(player, bubbles, bossProjectiles, canvasWidth, groundY) {
    if (this.flashTimer > 0) {
      this.flashTimer--;
      if (this.flashTimer <= 0) this.transforming = false;
    }
    if (this.stompTimer > 0) {
      this.stompTimer--;
      if (this.stompTimer <= 0) this.stompActive = false;
    }

    // Move
    this.x += this.vx;
    if (this.x <= 0) { this.x = 0; this.vx = Math.abs(this.vx); }
    if (this.x + this.width >= canvasWidth) {
      this.x = canvasWidth - this.width;
      this.vx = -Math.abs(this.vx);
    }

    // Attack cycle
    this.attackTimer++;
    if (this.attackTimer >= this.attackInterval) {
      this.attackTimer = 0;
      this._attack(player, bubbles, bossProjectiles);
    }
  }

  _attack(player, bubbles, bossProjectiles) {
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height;
    const tx = player.x + player.width / 2;

    if (this.state === 'EREN') {
      bossProjectiles.push(new BossProjectile(cx, cy, tx));
      bubbles.push(new Bubble(cx - 20, cy, 0,  2));
      bubbles.push(new Bubble(cx + 20, cy, 0, -2));
    } else {
      this.attackCount++;
      if (this.attackCount % 3 === 0) {
        // Stomp attack every 3rd attack
        this.stompActive = true;
        this.stompTimer = 90;
        this.stompDamageDealt = false;
      } else {
        // 3 projectiles + 3 medium bubbles
        bossProjectiles.push(new BossProjectile(cx - 22, cy, tx - 40));
        bossProjectiles.push(new BossProjectile(cx,      cy, tx));
        bossProjectiles.push(new BossProjectile(cx + 22, cy, tx + 40));
        bubbles.push(new Bubble(cx - 30, cy, 1,  2.5));
        bubbles.push(new Bubble(cx,      cy, 1, -2.5));
        bubbles.push(new Bubble(cx + 30, cy, 1,  2.5));
      }
    }
  }

  draw(ctx) {
    // Flicker during transformation
    if (this.transforming && Math.floor(this.flashTimer / 5) % 2 === 0) return;

    const x = this.x, y = this.y, w = this.width, h = this.height;

    if (this.state === 'EREN') {
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(x, y + 22, w, h - 22);
      ctx.fillStyle = '#f5cba7';
      ctx.fillRect(x + 10, y, w - 20, 28);
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(x + 17, y + 7,  10, 9);
      ctx.fillRect(x + w - 27, y + 7, 10, 9);
      ctx.fillStyle = '#2c1a0e';
      ctx.fillRect(x + 15, y + 19, w - 30, 5);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('EREN', x + w / 2, y - 7);
    } else {
      // SUPER ISMAIL — red glow
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#7b0000';
      ctx.fillRect(x, y + 22, w, h - 22);
      ctx.fillStyle = '#cc0000';
      ctx.fillRect(x + 6, y + 28, w - 12, h - 34);
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#f5cba7';
      ctx.fillRect(x + 8, y, w - 16, 28);

      ctx.fillStyle = '#ff3333';
      ctx.fillRect(x + 12, y + 6,  12, 12);
      ctx.fillRect(x + w - 24, y + 6, 12, 12);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 15, y + 9, 5, 5);
      ctx.fillRect(x + w - 21, y + 9, 5, 5);

      // Evil grin
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 15, 13, 0.1, Math.PI - 0.1);
      ctx.stroke();

      ctx.font = 'bold 18px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡', x - 16, y + h / 2);
      ctx.fillText('⚡', x + w + 16, y + h / 2);
      ctx.textBaseline = 'alphabetic';

      ctx.fillStyle = '#ff4444';
      ctx.font = 'bold 10px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('SUPER ISMAIL', x + w / 2, y - 7);
    }
  }
}
```

- [ ] **Step 2: Verify full game in browser**

Play through all 3 levels to reach the boss. Verify:
- Boss Eren moves left/right, throws çay glasses + spawns small bubbles every 2s ✓
- Shoot boss with rope → HP bar shrinks ✓
- At 50% HP → screen flashes, "SUPER ISMAIL GELIYOR!" text, background turns red ✓
- Super Ismail moves faster, throws 3 projectiles, spawns medium bubbles ✓
- Every 3rd Super Ismail attack: ground turns red + "STAMPF!" warning ✓
- Touching ground during stomp → lose a life ✓
- Boss HP → 0 → "TEBRİKLER EREN! SKOR: XXXXX" win screen ✓
- Space on any end screen → restarts from Level 1 ✓

---

## Self-Review Checklist (implementer)

Before marking implementation complete, verify each spec requirement:

| Requirement | Where implemented | Status |
|---|---|---|
| Browser game, no install | `index.html` opens directly | ✓ |
| Turkish Chaos style | Backgrounds + colors | ✓ |
| Player = Eren (different from boss) | `player.js` + `boss.js` | ✓ |
| Bubbles with ☪★ | `bubble.js` draw() | ✓ |
| 3 bubble sizes, split on hit | `bubble.js` split() | ✓ |
| Yatağan (default rope) | `weapons.js` Rope type 'yatagan' | ✓ |
| Nazar (freeze 2s, 10s timer) | `weapons.js` + `player.js` weaponTimer=600 | ✓ |
| Dürüm (3 ropes, 1 use) | `player.js` shoot() + durumCount | ✓ |
| Power-ups drop from bubbles | `game.js` checkCollisions 20% | ✓ |
| Level 1 İstanbul + 2L+1M bubbles | `levels.js` LEVELS[0] | ✓ |
| Level 2 Ankara + 3L bubbles | `levels.js` LEVELS[1] | ✓ |
| Level 3 Taşra Kaos + mixed | `levels.js` LEVELS[2] | ✓ |
| Boss Phase 1: çay + 2 small bubbles | `boss.js` _attack EREN | ✓ |
| Transformation at 50% HP with flash | `boss.js` takeDamage() + `game.js` draw | ✓ |
| "SUPER ISMAIL GELIYOR!" text | `game.js` draw() transforming block | ✓ |
| Phase 2: 3 projectiles + 3 medium + faster | `boss.js` _attack SUPER_ISMAIL | ✓ |
| Boden-Stampfer (floor hazard) | `boss.js` stomp + `game.js` checkBossCollisions | ✓ |
| Score +100/bubble +1000/boss | `game.js` checkCollisions + boss.hp==0 | ✓ |
| Score shown top-right | `ui.js` drawHUD | ✓ |
| GAME OVER + restart | `ui.js` drawGameOver + `game.js` Space handler | ✓ |
| TEBRİKLER EREN win screen | `ui.js` drawWin | ✓ |
