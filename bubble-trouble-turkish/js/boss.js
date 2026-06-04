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
