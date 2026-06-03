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
