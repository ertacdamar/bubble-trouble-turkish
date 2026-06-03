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
