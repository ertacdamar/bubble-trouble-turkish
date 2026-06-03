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
