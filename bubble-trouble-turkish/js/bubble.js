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
