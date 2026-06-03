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
