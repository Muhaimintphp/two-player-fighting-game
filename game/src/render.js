// Ember Clash — everything the player sees, drawn on one canvas:
// the torch-lit forge arena, the two fighters with their weapons,
// health bars, round pips, the timer, floating damage numbers and
// the title / round / match-end screens. All art is drawn in code;
// the game loads no image files.

import { CFG } from './config.js';

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export function drawBackground(ctx, t) {
  const { width, height, floorY } = CFG;
  // Night sky over the forge, warm at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#160b16');
  sky.addColorStop(0.55, '#3a1608');
  sky.addColorStop(1, '#7a2d08');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, floorY + 2);

  // Distant forge glow and chimney silhouettes.
  ctx.fillStyle = '#241016';
  ctx.fillRect(60, 300, 90, 320);
  ctx.fillRect(1130, 260, 90, 360);
  ctx.fillRect(150, 360, 60, 260);
  const glow = ctx.createRadialGradient(640, 470, 20, 640, 470, 420);
  glow.addColorStop(0, 'rgba(255,150,40,0.55)');
  glow.addColorStop(0.5, 'rgba(255,90,20,0.18)');
  glow.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(180, 60, 920, 560);

  // The forge mouth: a bright arch with a dark anvil before it.
  ctx.fillStyle = '#120806';
  ctx.beginPath();
  ctx.moveTo(560, 470);
  ctx.lineTo(560, 380);
  ctx.quadraticCurveTo(640, 310, 720, 380);
  ctx.lineTo(720, 470);
  ctx.closePath();
  ctx.fill();
  const fire = ctx.createRadialGradient(640, 440, 6, 640, 440, 90);
  fire.addColorStop(0, '#fff3b0');
  fire.addColorStop(0.45, '#ffb347');
  fire.addColorStop(1, 'rgba(255,80,10,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(640, 440, 88, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.fillRect(596, 470, 88, 26);
  ctx.fillRect(616, 496, 48, 22);
  ctx.fillRect(588, 518, 104, 12);

  // Torches on both walls, flames that flicker with time.
  drawTorch(ctx, 210, 470, t, 0);
  drawTorch(ctx, 1070, 470, t, 1.7);

  // Stone floor with a worn fighting circle.
  const floor = ctx.createLinearGradient(0, floorY, 0, height);
  floor.addColorStop(0, '#4a3220');
  floor.addColorStop(0.12, '#33241a');
  floor.addColorStop(1, '#17100b');
  ctx.fillStyle = floor;
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.strokeStyle = 'rgba(255,180,90,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, floorY + 62, 470, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    const y = floorY + 14 + i * 14;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawTorch(ctx, x, y, t, phase) {
  ctx.fillStyle = '#241610';
  ctx.fillRect(x - 4, y, 8, 46);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x - 10, y - 6, 20, 10);
  const flick = 1 + Math.sin(t * 9 + phase) * 0.12 + Math.sin(t * 23 + phase * 2) * 0.07;
  const flame = ctx.createRadialGradient(x, y - 22, 2, x, y - 22, 30 * flick);
  flame.addColorStop(0, '#fff6c9');
  flame.addColorStop(0.5, '#ff9d2e');
  flame.addColorStop(1, 'rgba(255,70,10,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(x, y - 24, 15 * flick, 30 * flick, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHealthBar(ctx, x, y, w, hp, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 3, y - 3, w + 6, 26);
  ctx.fillStyle = '#2a0f08';
  ctx.fillRect(x, y, w, 20);
  const frac = clamp(hp / 100, 0, 1);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (flip) {
    grad.addColorStop(0, '#ff5a3c');
    grad.addColorStop(1, '#ffd166');
  } else {
    grad.addColorStop(0, '#ffd166');
    grad.addColorStop(1, '#ff5a3c');
  }
  ctx.fillStyle = grad;
  const bw = w * frac;
  ctx.fillRect(flip ? x + w - bw : x, y, bw, 20);
  // Chunk ticks so damage reads at a glance.
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w * i) / 10, y);
    ctx.lineTo(x + (w * i) / 10, y + 20);
    ctx.stroke();
  }
  // Low health flashes white at the bar's edge.
  if (hp > 0 && hp <= 25) {
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * Math.sin(Date.now() / 130)})`;
    ctx.fillRect(flip ? x + w - bw : x, y, bw, 3);
  }
}

function drawPips(ctx, cx, y, won, color) {
  for (let i = 0; i < CFG.roundsToWin; i++) {
    ctx.beginPath();
    ctx.arc(cx + (i - 0.5) * 26, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// A fighter drawn from simple shapes: cloak, head with crest, torso,
// legs in a fighting stance, and the weapon — a curved blade for Kira,
// a heavy hammer for Bram. The swing angle follows the attack state.
function drawFighter(ctx, f, t) {
  const d = f.def;
  const bob = f.state === 'walk' ? Math.sin(f.walkCycle) * 3 : Math.sin(t * 2 + (f.side === 'p1' ? 0 : 2)) * 1.5;
  const crouch = f.blocking ? 10 : f.state === 'attack' && f.attackKind === 'kick' ? 4 : 0;
  const baseY = f.y - crouch;
  const topY = baseY - CFG.fighterHeight + bob * 0.4;
  const dir = f.facing;
  const down = f.state === 'down';

  ctx.save();
  ctx.translate(f.x, down ? baseY : baseY);
  if (down) {
    // Knocked flat: draw lying along the floor, fading into the dust.
    ctx.rotate(dir * 1.35);
    ctx.translate(0, -14);
  }
  const lean = f.state === 'attack' ? dir * 0.14 : f.blocking ? -dir * 0.06 : dir * 0.03;
  ctx.rotate(lean);

  // Shadow.
  if (!down) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, CFG.floorY - baseY + 8, 52, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Legs: a wide fighting stance, one foot forward.
  ctx.strokeStyle = d.dark;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  const step = f.state === 'walk' ? Math.sin(f.walkCycle) * 12 : 8;
  ctx.beginPath();
  ctx.moveTo(0, -62);
  ctx.lineTo(-14 - step, 0);
  ctx.moveTo(0, -62);
  ctx.lineTo(16 + step, 0);
  ctx.stroke();

  // Cloak / torso.
  ctx.fillStyle = d.body;
  ctx.beginPath();
  ctx.moveTo(-26, -108);
  ctx.quadraticCurveTo(0, -122, 26, -108);
  ctx.lineTo(30, -58);
  ctx.quadraticCurveTo(0, -46, -30, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = d.trim;
  ctx.fillRect(-26, -64, 52, 4);

  // Belt and buckle.
  ctx.fillStyle = d.dark;
  ctx.fillRect(-27, -72, 54, 8);
  ctx.fillStyle = d.trim;
  ctx.fillRect(-5, -73, 10, 10);

  // Head with a crest.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(dir * 4, -124, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.body;
  ctx.beginPath();
  ctx.arc(dir * 4, -128, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  // Crest plume.
  ctx.strokeStyle = d.trim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(dir * 4, -144);
  ctx.quadraticCurveTo(dir * 14, -158, dir * 26, -150);
  ctx.stroke();
  // Eye, always watching the opponent.
  ctx.fillStyle = '#1a0d08';
  ctx.fillRect(dir * 10, -127, 5, 4);

  // Arms and weapon. The arm angle swings with the attack.
  let armAngle = -0.5;
  if (f.state === 'attack') {
    const spec = CFG[f.attackKind];
    const p = clamp(f.stateT / spec.duration, 0, 1);
    armAngle = f.attackKind === 'punch' ? -0.5 + p * 1.7 : -1.2 + p * 2.2;
  } else if (f.blocking) {
    armAngle = -1.5;
  }
  const armX = dir * 20;
  const armY = -96;
  const reach = f.attackKind === 'kick' ? 0 : 46;
  const handX = armX + Math.cos(armAngle * dir) * reach * dir + (f.attackKind === 'kick' ? dir * 30 : 0);
  const handY = armY + Math.sin(armAngle) * 34;
  ctx.strokeStyle = d.body;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(dir * 14, -98);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  // Fist.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(handX, handY, 8, 0, Math.PI * 2);
  ctx.fill();

  // The weapon rides in the rear hand.
  const wX = -dir * 18;
  const wY = -92;
  if (d.weapon === 'blade') {
    ctx.save();
    ctx.translate(wX, wY);
    ctx.rotate(dir * (f.state === 'attack' ? -0.9 : -0.35));
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(-3, 0, 6, 26);
    ctx.fillStyle = '#e8ecf2';
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.quadraticCurveTo(10, -30, 4, 0);
    ctx.lineTo(-4, 0);
    ctx.quadraticCurveTo(-8, -30, 0, -64);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(wX, wY);
    ctx.rotate(dir * (f.state === 'attack' ? 0.9 : 0.4));
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(-3, -52, 6, 56);
    ctx.fillStyle = '#8b93a3';
    ctx.fillRect(-20, -70, 40, 22);
    ctx.fillStyle = '#aab2c2';
    ctx.fillRect(-20, -70, 40, 6);
    ctx.restore();
  }

  // Kick leg, extended while kicking.
  if (f.state === 'attack' && f.attackKind === 'kick') {
    const spec = CFG.kick;
    const p = clamp(f.stateT / spec.duration, 0, 1);
    const ext = Math.sin(p * Math.PI) * 52;
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(0, -62);
    ctx.lineTo(dir * (26 + ext), -58);
    ctx.stroke();
  }

  // Attack swoosh: a bright arc while the swing is active.
  if (f.state === 'attack') {
    const spec = CFG[f.attackKind];
    const p = clamp(f.stateT / spec.duration, 0, 1);
    if (p > 0.15 && p < 0.85) {
      ctx.strokeStyle = `rgba(255,220,130,${0.9 - Math.abs(p - 0.5)})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(dir * 30, -88, 58, dir === 1 ? -0.9 : Math.PI - 0.9, dir === 1 ? 0.9 : Math.PI + 0.9);
      ctx.stroke();
    }
  }

  ctx.restore();

  // Block shimmer in front of a blocking fighter.
  if (f.blocking) {
    ctx.fillStyle = 'rgba(155,231,255,0.20)';
    ctx.fillRect(f.x + (dir === 1 ? 20 : -52), f.y - 128, 32, 128);
    ctx.strokeStyle = 'rgba(155,231,255,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(f.x + (dir === 1 ? 20 : -52), f.y - 128, 32, 128);
  }
}

export function drawGame(ctx, game) {
  const { width, height } = CFG;
  ctx.save();
  if (game.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  drawBackground(ctx, game.time);

  // Fighters, the loser of a round lying behind the winner.
  const order = game.p1.hp <= 0 ? [game.p1, game.p2] : [game.p2, game.p1];
  for (const f of order) drawFighter(ctx, f, game.time);

  // Sparks.
  for (const p of game.particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Floating damage numbers.
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  for (const f of game.floaters) {
    ctx.globalAlpha = clamp(f.life / f.max, 0, 1);
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawHUD(ctx, game);

  if (game.state === 'title') drawTitle(ctx, game);
  if (game.state === 'matchEnd') drawMatchEnd(ctx, game);

  // The round announcement, fading in the middle of the screen.
  if (game.announceT > 0 && game.state !== 'title') {
    const a = clamp(game.announceT / 0.4, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.font = 'bold 54px "Trebuchet MS", Verdana, sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 8;
    ctx.strokeText(game.announce, width / 2, 300);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(game.announce, width / 2, 300);
    ctx.restore();
  }
}

function drawHUD(ctx, game) {
  const { width } = CFG;
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = CFG.p1.light;
  ctx.fillText('KIRA', 40, 46);
  ctx.textAlign = 'right';
  ctx.fillStyle = CFG.p2.light;
  ctx.fillText('BRAM', width - 40, 46);

  drawHealthBar(ctx, 40, 56, 460, game.p1.hp, CFG.p1.body, false);
  drawHealthBar(ctx, width - 500, 56, 460, game.p2.hp, CFG.p2.body, true);
  drawPips(ctx, 590, 68, game.p1.rounds, '#ff7a5c');
  drawPips(ctx, 690, 68, game.p2.rounds, '#6db3ff');

  // The round timer in a medallion between the bars.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.arc(640, 68, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = game.timer <= 10 && game.state === 'fight' ? '#ff5a3c' : '#ffe9b0';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(game.timer)), 640, 79);

  ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#c9a37a';
  ctx.textAlign = 'center';
  ctx.fillText(`ROUND ${game.round}  ·  FIRST TO ${CFG.roundsToWin} ROUNDS`, 640, 122);
}

function drawTitle(ctx, game) {
  const { width, height } = CFG;
  ctx.fillStyle = 'rgba(10,4,2,0.62)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 92px "Trebuchet MS", Verdana, sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.lineWidth = 10;
  ctx.strokeText('EMBER CLASH', width / 2, 250);
  ctx.fillText('EMBER CLASH', width / 2, 250);
  ctx.fillStyle = '#ffb199';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('TWIN FORGE DUEL  ·  TWO PLAYERS, ONE KEYBOARD', width / 2, 300);
  ctx.fillStyle = '#e8d9c4';
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('KIRA the blade  —  A / D move, W jump, S block, F punch, G kick', width / 2, 380);
  ctx.fillText('BRAM the hammer  —  ← / → move, ↑ jump, ↓ block, K punch, L kick', width / 2, 414);
  ctx.fillStyle = '#9be7ff';
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Best of 3 rounds · 60 seconds each · First to 2 round wins', width / 2, 462);

  // The big FIGHT button.
  ctx.fillStyle = '#e8492f';
  ctx.fillRect(width / 2 - 130, 510, 260, 64);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.strokeRect(width / 2 - 130, 510, 260, 64);
  ctx.fillStyle = '#fff3e0';
  ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('⚔  FIGHT  ⚔', width / 2, 554);
  ctx.fillStyle = '#c9a37a';
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('or press Enter — click also works', width / 2, 606);
}

function drawMatchEnd(ctx, game) {
  const { width, height } = CFG;
  const w = game.matchWinner;
  ctx.fillStyle = 'rgba(10,4,2,0.55)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.fillStyle = w.def.light;
  ctx.font = 'bold 84px "Trebuchet MS", Verdana, sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.lineWidth = 10;
  const line = `${w.name} WINS!`;
  ctx.strokeText(line, width / 2, 300);
  ctx.fillText(line, width / 2, 300);
  ctx.fillStyle = '#e8d9c4';
  ctx.font = '26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`${w.def.title} takes the forge, ${w.rounds} — ${w === game.p1 ? game.p2.rounds : game.p1.rounds}.`, width / 2, 352);
  ctx.fillStyle = '#e8492f';
  ctx.fillRect(width / 2 - 150, 420, 300, 60);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.strokeRect(width / 2 - 150, 420, 300, 60);
  ctx.fillStyle = '#fff3e0';
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('REMATCH  (R)', width / 2, 460);
  ctx.fillStyle = '#c9a37a';
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('press R or click the button to fight again', width / 2, 520);
}
