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
