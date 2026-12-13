// Canvas rendering: dusk harbour, pier + fisher, living water, underwater cutaway, HUD and panels.
import { VIEW, RARITY_COLOR, UPGRADES } from './config.js';
import { clamp, lerp } from './random.js';

const W = VIEW.w, H = VIEW.h, WY = VIEW.waterY;
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function pill(ctx, x, y, w, h, fill = 'rgba(12,22,38,0.72)') { rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = 'rgba(255,214,150,0.35)'; ctx.stroke(); }
function text(ctx, s, x, y, size = 18, color = '#fff7e8', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(s, x + 1, y + 2); ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function skyPalette(hour) {
  // keyframes: dawn, noon, golden dusk, night
  const keys = [
    [6, ['#2e4a7a', '#e8907a', '#ffd9a0']], [10, ['#3f7fbf', '#8ec9e8', '#dff3ff']],
    [16.5, ['#4a6fa5', '#e8a56b', '#ffe3ae']], [18.8, ['#2b2a5e', '#c65d7b', '#ffb36b']],
    [20.5, ['#101736', '#3a3a6e', '#7a5a8a']], [22, ['#0a1028', '#1c2447', '#33406e']],
  ];
  for (let i = 0; i < keys.length - 1; i++) {
    const [h0, c0] = keys[i], [h1, c1] = keys[i + 1];
    if (hour >= h0 && hour <= h1) {
      const t = (hour - h0) / (h1 - h0);
      return c0.map((c, j) => mix(c, c1[j], t));
    }
  }
  return keys.at(-1)[1];
}
function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`;
}

export function drawFish(ctx, x, y, size, dir, sp, t = 0, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * size, size); ctx.globalAlpha = alpha;
  const wag = Math.sin(t * 7 + x * 0.02) * 0.22;
  // tail
  ctx.fillStyle = sp.fin; ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-58, -24 + wag * 30, -62, -30 + wag * 34);
  ctx.quadraticCurveTo(-50, 0, -62, 30 + wag * 34); ctx.quadraticCurveTo(-58, 24 + wag * 30, -34, 0); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -26, 0, 26); g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g; ctx.beginPath();
  const long = sp.pattern === 'long' ? 1.45 : 1, flat = sp.pattern === 'ray' ? 0.55 : 1;
  ctx.moveTo(48 * long, 0);
  ctx.quadraticCurveTo(18, -27 * flat, -20, -20 * flat);
  ctx.quadraticCurveTo(-44, -8, -44, 0); ctx.quadraticCurveTo(-44, 10, -18, 21 * flat);
  ctx.quadraticCurveTo(20, 27 * flat, 48 * long, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,35,0.35)'; ctx.lineWidth = 1.6 / size; ctx.stroke();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin; ctx.beginPath(); ctx.moveTo(-6, -20 * flat); ctx.quadraticCurveTo(8, -38 * flat, 20, -18 * flat); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(8, 10); ctx.quadraticCurveTo(-4, 30, -16, 24); ctx.quadraticCurveTo(-2, 12, 8, 10); ctx.fill();
  // pattern
  ctx.fillStyle = sp.spots; ctx.globalAlpha = alpha * 0.85;
  if (sp.pattern === 'bars') for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(18 - i * 15, 0); ctx.rotate(0.25); ctx.fillRect(-3, -19, 6, 38); ctx.restore(); }
  else if (sp.pattern === 'stripe') { ctx.fillRect(-40, -4, 82, 7); }
  else if (sp.pattern === 'crescent') { ctx.beginPath(); ctx.arc(2, 0, 13, 0.6, 5.7); ctx.arc(8, 0, 11, 5.5, 0.8, true); ctx.fill(); }
  else for (let i = 0; i < 9; i++) { const px = -30 + (i * 37) % 68, py = ((i * 23) % 30) - 15; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 6.29); ctx.fill(); }
  ctx.globalAlpha = alpha;
  if (sp.pattern === 'sword') { ctx.strokeStyle = sp.fin; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(46, -2); ctx.lineTo(88, -6); ctx.stroke(); }
  if (sp.pattern === 'glow' || sp.pattern === 'aurora') {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(38, -14); ctx.quadraticCurveTo(56, -34, 66, -26); ctx.stroke();
    const glow = ctx.createRadialGradient(68, -25, 1, 68, -25, 26);
    glow.addColorStop(0, 'rgba(255,240,170,0.95)'); glow.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(68, -25, 26, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(68, -25, 5, 0, 6.29); ctx.fill();
  }
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(10,20,35,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(24, 0, 15, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(34, -7, 5.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(35.5, -7, 2.9, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,35,0.55)'; ctx.beginPath(); ctx.arc(44, 4, 6, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawScene(ctx, w) {
  const pal = skyPalette(w.hour), t = w.t;
  const sky = ctx.createLinearGradient(0, 0, 0, WY);
  sky.addColorStop(0, pal[0]); sky.addColorStop(0.62, pal[1]); sky.addColorStop(1, pal[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WY);
  // sun low over the water + halo
  const sunX = 930, sunY = WY - 66 + (w.hour - 17.5) * 16;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  halo.addColorStop(0, 'rgba(255,220,150,0.85)'); halo.addColorStop(0.25, 'rgba(255,170,90,0.35)'); halo.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = '#ffe9b8'; ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff7dc'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.29); ctx.fill();
  // stars as night falls
  if (w.hour > 18.6) { ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 70; i++) { const x = (i * 173) % W, y = (i * 97) % 210; ctx.globalAlpha = clamp((w.hour - 18.6), 0, 1) * (0.4 + (i % 5) / 8); ctx.fillRect(x, y, 2, 2); }
    ctx.globalAlpha = 1; }
  // clouds (drifting bands)
  ctx.fillStyle = 'rgba(255,214,190,0.34)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (4 + i)) % (W + 320)) - 160, cy = 46 + i * 34;
    for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(cx + j * 44 - 60, cy + Math.sin(j * 2 + i) * 5, 58 - j * 7, 13, 0, 0, 6.29); ctx.fill(); }
  }
  // distant headlands + lighthouse
  ctx.fillStyle = 'rgba(43,52,92,0.75)'; ctx.beginPath();
  ctx.moveTo(0, WY); ctx.lineTo(0, 318); ctx.quadraticCurveTo(210, 258, 430, 330); ctx.quadraticCurveTo(560, 366, 700, WY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(30,38,74,0.9)'; ctx.beginPath();
  ctx.moveTo(760, WY); ctx.quadraticCurveTo(980, 286, 1130, 338); ctx.quadraticCurveTo(1210, 362, W, 344); ctx.lineTo(W, WY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8e2d4'; ctx.fillRect(1152, 262, 20, 76);
  ctx.fillStyle = '#c65d4e'; ctx.fillRect(1152, 282, 20, 14); ctx.fillRect(1152, 308, 20, 14);
  ctx.fillStyle = '#2b3350'; ctx.fillRect(1148, 250, 28, 13);
  const beam = ctx.createLinearGradient(1162, 256, 900, 330);
  beam.addColorStop(0, 'rgba(255,240,180,0.5)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(1162, 250); ctx.lineTo(880, 306 + Math.sin(t * 0.4) * 26); ctx.lineTo(880, 352 + Math.sin(t * 0.4) * 26); ctx.lineTo(1162, 263); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(1162, 256, 6, 0, 6.29); ctx.fill();
  // birds
  ctx.strokeStyle = 'rgba(30,34,60,0.8)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) { const bx = 520 + i * 74 + Math.sin(t * 0.5 + i) * 12, by = 104 + (i % 3) * 26 + Math.sin(t * 2 + i * 2) * 4, f = Math.sin(t * 6 + i * 1.7) * 6;
    ctx.beginPath(); ctx.moveTo(bx - 13, by + f); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by); ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + f); ctx.stroke(); }

  // water body: bright surface band, deepening cutaway below
  const sea = ctx.createLinearGradient(0, WY, 0, H);
  sea.addColorStop(0, '#2e7f96'); sea.addColorStop(0.16, '#1d5f7d'); sea.addColorStop(0.55, '#123f63'); sea.addColorStop(1, '#0a2748');
  ctx.fillStyle = sea; ctx.fillRect(0, WY, W, H - WY);
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const y = WY + 8 + i * 6.4, spread = 26 + i * 3.4;
    const x = sunX + Math.sin(i * 12.9898) * spread + Math.sin(t * 2 + i) * 7;
    ctx.strokeStyle = `rgba(255,205,130,${0.5 - i * 0.008})`; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x - 16 - (i % 4) * 6, y); ctx.lineTo(x + 16 + (i % 3) * 7, y); ctx.stroke();
  }
  // surface wave lines
  ctx.strokeStyle = 'rgba(220,245,255,0.5)'; ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) { ctx.beginPath();
    for (let x = 0; x <= W; x += 16) { const y = WY + 3 + r * 13 + Math.sin(x * 0.02 + t * (1.6 + r * 0.4)) * 2.6; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke(); }
  // god rays underwater
  ctx.fillStyle = 'rgba(170,225,255,0.07)';
  for (let i = 0; i < 5; i++) { const x = 430 + i * 190 + Math.sin(t * 0.3 + i) * 18;
    ctx.beginPath(); ctx.moveTo(x, WY); ctx.lineTo(x + 66, WY); ctx.lineTo(x + 150, H); ctx.lineTo(x + 30, H); ctx.closePath(); ctx.fill(); }
  // seabed, rocks, kelp, coral
  ctx.fillStyle = '#0d2f45'; ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, H - 26 - Math.abs(Math.sin(x * 0.011)) * 34);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) { const x = 380 + i * 108, sway = Math.sin(t * 1.2 + i * 1.4) * 9;
    ctx.strokeStyle = i % 2 ? '#1f7a5c' : '#2a9d74'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, H - 18); ctx.quadraticCurveTo(x + sway, H - 92, x + sway * 1.8, H - 138 - (i % 3) * 26); ctx.stroke();
    ctx.strokeStyle = '#37b88a'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x + 12, H - 16); ctx.quadraticCurveTo(x + 12 - sway, H - 70, x + 12 - sway * 1.6, H - 104 - (i % 4) * 18); ctx.stroke(); }
  ctx.fillStyle = '#e8846b';
  for (const [x, s] of [[520, 1], [1010, 1.3], [760, 0.8]]) { for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(x + i * 13 * s, H - 34 - Math.abs(2 - Math.abs(i)) * 9 * s, 7 * s, 15 * s, i * 0.35, 0, 6.29); ctx.fill(); } }
  // ambient fish + bubbles
  for (const a of w.ambient) drawFish(ctx, a.x, a.y + Math.sin(a.phase) * 7, a.size, a.dir, a.sp, t, 0.82);
  ctx.strokeStyle = 'rgba(210,240,255,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) { const x = 360 + ((i * 137) % 880), y = H - ((t * (14 + i % 9) + i * 53) % 290);
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 5, y, 2 + (i % 3), 0, 6.29); ctx.stroke(); }
  for (const r of w.ripples) { ctx.strokeStyle = `rgba(230,250,255,${clamp(r.life, 0, 1) * 0.8})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 1.7, r.r * 0.42, 0, 0, 6.29); ctx.stroke(); }
}

function drawPierAndFisher(ctx, w) {
  const t = w.t;
  // posts into the water
  ctx.fillStyle = '#4a3423';
  for (const x of [36, 150, 264]) { ctx.fillRect(x, WY - 6, 17, 190); ctx.fillStyle = '#5d422c'; ctx.fillRect(x, WY - 6, 6, 190); ctx.fillStyle = '#4a3423'; }
  // deck planks
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#7a5636' : '#8a6540'; ctx.fillRect(i * 40 - 6, WY - 26, 38, 22); }
  ctx.fillStyle = '#5d422c'; ctx.fillRect(0, WY - 8, 356, 7);
  ctx.strokeStyle = 'rgba(40,24,12,0.5)'; ctx.lineWidth = 1.4;
  for (let i = 0; i <= 9; i++) { ctx.beginPath(); ctx.moveTo(i * 40 - 6, WY - 26); ctx.lineTo(i * 40 - 6, WY - 4); ctx.stroke(); }
  // crate, bucket, coiled rope, lantern post
  ctx.fillStyle = '#96683c'; ctx.fillRect(52, WY - 74, 52, 48); ctx.strokeStyle = '#5d422c'; ctx.lineWidth = 3; ctx.strokeRect(52, WY - 74, 52, 48);
  ctx.beginPath(); ctx.moveTo(52, WY - 74); ctx.lineTo(104, WY - 26); ctx.moveTo(104, WY - 74); ctx.lineTo(52, WY - 26); ctx.stroke();
  ctx.fillStyle = '#3f6d8e'; ctx.beginPath(); ctx.moveTo(122, WY - 58); ctx.lineTo(158, WY - 58); ctx.lineTo(152, WY - 26); ctx.lineTo(128, WY - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bfe6f5'; ctx.beginPath(); ctx.ellipse(140, WY - 58, 18, 4.6, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(196, WY - 30 - i * 5, 22 - i * 4, 6.5, 0, 0, 6.29); ctx.stroke(); }
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(24, WY - 196, 8, 172);
  ctx.beginPath(); ctx.moveTo(28, WY - 196); ctx.quadraticCurveTo(58, WY - 208, 74, WY - 190); ctx.lineWidth = 6; ctx.strokeStyle = '#3a2a1a'; ctx.stroke();
  const flick = 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
  const lg = ctx.createRadialGradient(74, WY - 168, 4, 74, WY - 168, 96 * flick);
  lg.addColorStop(0, 'rgba(255,214,140,0.75)'); lg.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = lg; ctx.fillRect(-30, WY - 280, 220, 220);
  ctx.fillStyle = '#2e2118'; rr(ctx, 60, WY - 192, 28, 42, 5); ctx.fill();
  ctx.fillStyle = '#ffd98c'; rr(ctx, 65, WY - 186, 18, 30, 4); ctx.fill();
  ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.ellipse(74, WY - 170, 5, 9, 0, 0, 6.29); ctx.fill();

  // fisher: seated silhouette with straw hat, leaning with the fight
  const lean = w.phase === 'fight' ? -w.lean * 7 - clamp(w.tension / 14, 0, 7) : Math.sin(t * 1.4) * 1.6;
  const fx = 252 + lean, fy = WY - 26;
  ctx.strokeStyle = '#22304a'; ctx.lineCap = 'round';
  ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(fx - 4, fy - 52); ctx.lineTo(fx + 26, fy - 34); ctx.lineTo(fx + 30, fy - 2); ctx.stroke(); // front leg
  ctx.beginPath(); ctx.moveTo(fx - 10, fy - 50); ctx.lineTo(fx - 34, fy - 26); ctx.lineTo(fx - 30, fy - 2); ctx.stroke(); // back leg
  ctx.fillStyle = '#2e4a6e'; ctx.beginPath(); // coat torso
  ctx.moveTo(fx - 24, fy - 46); ctx.quadraticCurveTo(fx - 30, fy - 104, fx - 6, fy - 118);
  ctx.quadraticCurveTo(fx + 20, fy - 112, fx + 22, fy - 74); ctx.quadraticCurveTo(fx + 20, fy - 48, fx + 8, fy - 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8a56b'; ctx.fillRect(fx - 16, fy - 84, 34, 9); // sash
  ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(fx + 2, fy - 128, 15, 0, 6.29); ctx.fill(); // head
  ctx.fillStyle = '#3a2a1e'; ctx.beginPath(); ctx.arc(fx - 3, fy - 122, 13, 0.4, 2.6); ctx.fill(); // hair
  ctx.fillStyle = '#e3c07a'; ctx.beginPath(); ctx.ellipse(fx + 3, fy - 140, 30, 7.5, -0.08, 0, 6.29); ctx.fill(); // straw hat brim
  ctx.beginPath(); ctx.ellipse(fx + 1, fy - 146, 16, 10, 0, 3.14, 6.29); ctx.fill();
  ctx.fillStyle = '#c65d4e'; ctx.fillRect(fx - 15, fy - 143, 32, 5);
  // arms to rod grip
  const grip = { x: fx + 44, y: fy - 92 };
  ctx.strokeStyle = '#2e4a6e'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(fx + 12, fy - 104); ctx.quadraticCurveTo(fx + 34, fy - 104, grip.x, grip.y); ctx.stroke();
  ctx.strokeStyle = '#27405e'; ctx.beginPath(); ctx.moveTo(fx + 6, fy - 92); ctx.quadraticCurveTo(fx + 30, fy - 82, grip.x - 8, grip.y + 8); ctx.stroke();
  ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(grip.x, grip.y, 7, 0, 6.29); ctx.fill();
  return grip;
}

function rodTip(w, grip) {
  const bend = w.phase === 'fight' ? clamp(w.tension / 3.2, 0, 34) : w.phase === 'charging' ? w.power * 22 : 4;
  return { x: grip.x + 128 - bend * 0.7, y: grip.y - 96 + bend };
}
function drawRodAndLine(ctx, w, grip) {
  const tip = rodTip(w, grip), t = w.t;
  ctx.strokeStyle = '#6e4a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 16); ctx.lineTo(grip.x + 8, grip.y - 4); ctx.stroke();
  ctx.strokeStyle = '#8a6540'; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(grip.x + 74, grip.y - 78, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(grip.x + 30, grip.y - 30); ctx.quadraticCurveTo(grip.x + 84, grip.y - 80, tip.x, tip.y); ctx.stroke();
  // reel
  ctx.fillStyle = '#37475e'; ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 13, 11, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 13, 7, t * (w.reelHeld ? 9 : 0.6), t * (w.reelHeld ? 9 : 0.6) + 4.4); ctx.stroke();

  // where the line ends
  let end = null, sag = 60;
  if (w.phase === 'casting' || w.phase === 'waiting' || w.phase === 'bite') { end = { ...w.bobber }; sag = w.phase === 'casting' ? 26 : 74; }
  else if (w.phase === 'fight' && w.fish) { end = { x: w.fish.x + 44 * w.fish.dir, y: w.fish.y - 4 }; sag = clamp(46 - w.tension * 0.42, 2, 46); }
  else if (w.phase === 'caught' && w.lastCatch) { end = { x: 528, y: WY - 102 }; sag = 14; }
  else if (w.phase === 'aim' || w.phase === 'charging') { end = { x: tip.x + 26 + Math.sin(t * 2) * 5, y: tip.y + 92 + (w.phase === 'charging' ? -w.power * 34 : 0) }; sag = 8; }
  if (end) {
    ctx.strokeStyle = 'rgba(245,250,255,0.92)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y); ctx.stroke();
    if (w.phase === 'waiting' || w.phase === 'bite' || w.phase === 'casting') {
      const dip = w.phase === 'bite' ? 12 + Math.sin(t * 26) * 4 : Math.sin(t * 3) * 3;
      ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(end.x, end.y + dip - 4, 9, 3.14, 6.29); ctx.fill();
      ctx.fillStyle = '#fff7e8'; ctx.beginPath(); ctx.arc(end.x, end.y + dip - 4, 9, 0, 3.14); ctx.fill();
      ctx.strokeStyle = '#2b3350'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(end.x, end.y + dip - 20); ctx.lineTo(end.x, end.y + dip + 6); ctx.stroke();
      if (w.phase === 'bite') text(ctx, '!', end.x, end.y - 52, 44, '#ffd166', 'center', 900);
    }
  }
  return tip;
}

function drawHud(ctx, w) {
  pill(ctx, 18, 16, 300, 46);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(44, 39, 13, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#b8860b'; ctx.beginPath(); ctx.arc(44, 39, 9, 0, 6.29); ctx.fill();
  text(ctx, '¢', 44, 40, 15, '#ffe9b8', 'center', 900);
  text(ctx, `${w.coins} coins`, 66, 39, 22, '#ffe9b8');
  text(ctx, `${w.catches} caught`, 196, 39, 19, '#dff3ff');
  pill(ctx, 332, 16, 330, 46);
  const icon = w.hour < 7 ? 'Dawn' : w.hour < 16.5 ? 'Day' : w.hour < 19.5 ? 'Dusk' : 'Night';
  text(ctx, `${icon} Day ${w.day}  ${w.clockText()}`, 350, 39, 21, '#fff7e8');
  text(ctx, w.weather, 646, 39, 16, '#bcd8ee', 'right', 600);
  pill(ctx, 676, 16, 300, 46);
  text(ctx, `Today's haul: ${w.dayEarned}¢ · ${w.dayFish} fish`, 692, 39, 18, '#a8ecc0');
  pill(ctx, 990, 16, 272, 46, w.questDone ? 'rgba(24,70,44,0.8)' : 'rgba(12,22,38,0.72)');
  text(ctx, `${w.questDone ? '✓' : '★'} ${w.quest.text}`, 1006, 39, 16.5, w.questDone ? '#a8ecc0' : '#ffd9a0');
  // controls hint
  pill(ctx, 18, H - 44, 520, 32, 'rgba(8,16,30,0.55)');
  text(ctx, 'SPACE/click cast+hook · HOLD reel · ←/→ lean · L log · B shop · M mute', 32, H - 27, 15, '#cfe4f5', 'left', 600);
  // message banner
  if (w.message && w.phase !== 'caught') {
    const urgent = w.phase === 'bite';
    pill(ctx, W / 2 - 360, 74, 720, 44, urgent ? 'rgba(150,40,20,0.88)' : 'rgba(12,22,38,0.66)');
    text(ctx, w.message, W / 2, 97, urgent ? 27 : 19, urgent ? '#ffe9b8' : '#fff7e8', 'center', urgent ? 900 : 700);
  }
  if (w.showTitle) {
    text(ctx, 'LANTERN TIDE', 548, 168, 56, '#fff3d6', 'center', 900);
    text(ctx, 'a dusk-pier fishing game', 548, 208, 23, '#ffd9a0', 'center', 600);
  }
}

function drawMeters(ctx, w) {
  if (w.phase === 'charging') {
    pill(ctx, 430, 560, 420, 54);
    text(ctx, 'CAST POWER', 640, 576, 16, '#ffd9a0', 'center', 800);
    rr(ctx, 452, 588, 376, 15, 7); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    const g = ctx.createLinearGradient(452, 0, 828, 0); g.addColorStop(0, '#57c785'); g.addColorStop(0.7, '#ffd166'); g.addColorStop(1, '#e4572e');
    rr(ctx, 452, 588, 376 * w.power, 15, 7); ctx.fillStyle = g; ctx.fill();
  }
  if (w.phase === 'fight' && w.fish) {
    const limit = w.tensionLimit(), frac = clamp(w.tension / limit, 0, 1);
    pill(ctx, 330, 548, 530, 86, 'rgba(10,18,34,0.82)');
    text(ctx, `LINE TENSION`, 354, 568, 16, '#ffd9a0', 'left', 800);
    text(ctx, w.surge > 0.55 ? (w.surgeDir > 0 ? 'IT PULLS RIGHT → lean ←' : '← IT PULLS LEFT · lean →') : 'steady… reel!', 836, 568, 16, w.surge > 0.55 ? '#ff9d7a' : '#a8ecc0', 'right', 800);
    rr(ctx, 354, 582, 482, 17, 8); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill();
    ctx.fillStyle = 'rgba(87,199,133,0.35)'; ctx.fillRect(354, 582, 482 * 0.55, 17);
    ctx.fillStyle = 'rgba(228,87,46,0.4)'; ctx.fillRect(354 + 482 * 0.82, 582, 482 * 0.18, 17);
    const g = ctx.createLinearGradient(354, 0, 836, 0); g.addColorStop(0, '#57c785'); g.addColorStop(0.62, '#ffd166'); g.addColorStop(1, '#e4572e');
    rr(ctx, 354, 582, 482 * frac, 17, 8); ctx.fillStyle = g; ctx.fill();
    text(ctx, `${Math.round(w.distance)} m to the pier`, 354, 618, 16, '#dff3ff');
    rr(ctx, 540, 611, 296, 11, 5); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill();
    rr(ctx, 540, 611, 296 * clamp(1 - w.distance / 120, 0, 1), 11, 5); ctx.fillStyle = '#5cc8ff'; ctx.fill();
    // hooked fish name tag
    pill(ctx, clamp(w.fish.x - 110, 360, 1010), clamp(w.fish.y - 86, WY + 14, 600), 220, 36, 'rgba(10,18,34,0.78)');
    text(ctx, `${w.fish.sp.name} · ${w.fish.kg.toFixed(1)} kg`, clamp(w.fish.x, 470, 1120), clamp(w.fish.y - 67, WY + 33, 619), 16, RARITY_COLOR[w.fish.sp.rarity], 'center', 800);
  }
}

function drawLogPanel(ctx, w, x = 872, y = 132, pw = 388, ph = 470) {
  rr(ctx, x, y, pw, ph, 18); ctx.fillStyle = 'rgba(14,26,44,0.92)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'CATCH LOG', x + 24, y + 34, 25, '#ffd9a0');
  text(ctx, `${w.catches} fish · best ${w.bestKg.toFixed(1)} kg`, x + pw - 24, y + 34, 16, '#bcd8ee', 'right', 600);
  ctx.strokeStyle = 'rgba(255,214,150,0.3)'; ctx.beginPath(); ctx.moveTo(x + 22, y + 58); ctx.lineTo(x + pw - 22, y + 58); ctx.stroke();
  const rows = w.log.slice(0, 7);
  if (!rows.length) text(ctx, 'No fish yet — the tide is waiting.', x + pw / 2, y + 110, 18, '#bcd8ee', 'center', 600);
  rows.forEach((e, i) => {
    const ry = y + 92 + i * 46;
    if (i % 2 === 0) { rr(ctx, x + 14, ry - 20, pw - 28, 40, 10); ctx.fillStyle = 'rgba(255,255,255,0.055)'; ctx.fill(); }
    drawFish(ctx, x + 52, ry, 0.42, 1, e.sp, w.t + i, 1);
    text(ctx, e.name, x + 96, ry - 8, 17.5, RARITY_COLOR[e.rarity]);
    text(ctx, `${e.rarity} · Day ${e.day} ${e.time}`, x + 96, ry + 12, 13.5, '#93aec6', 'left', 600);
    text(ctx, `${e.kg.toFixed(1)} kg`, x + pw - 96, ry - 8, 16, '#dff3ff', 'right');
    text(ctx, `+${e.value}¢`, x + pw - 26, ry - 8, 17, '#ffd166', 'right', 800);
  });
  const fy = y + ph - 40;
  ctx.strokeStyle = 'rgba(255,214,150,0.3)'; ctx.beginPath(); ctx.moveTo(x + 22, fy - 22); ctx.lineTo(x + pw - 22, fy - 22); ctx.stroke();
  text(ctx, `Today's haul is worth`, x + 24, fy, 17, '#bcd8ee', 'left', 600);
  text(ctx, `${w.dayEarned} coins`, x + pw - 24, fy, 21, '#ffd166', 'right', 900);
}

function drawShopPanel(ctx, w) {
  const x = 300, y = 118, pw = 680, ph = 500;
  rr(ctx, x, y, pw, ph, 20); ctx.fillStyle = 'rgba(16,28,46,0.95)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.6)'; ctx.lineWidth = 2.2; ctx.stroke();
  text(ctx, 'HARBOUR SHOP', x + 30, y + 42, 30, '#ffd9a0');
  text(ctx, `${w.coins} coins`, x + pw - 30, y + 42, 24, '#ffd166', 'right', 900);
  text(ctx, `Today's haul sold for ${w.dayEarned}¢ (${w.dayFish} fish) — spend it before the tide turns.`,
    x + 30, y + 78, 16.5, '#bcd8ee', 'left', 600);
  UPGRADES.forEach((u, i) => {
    const ry = y + 112 + i * 82, lvl = w.levels[u.id], cost = w.upgradeCost(u), maxed = lvl >= 4;
    rr(ctx, x + 24, ry, pw - 48, 70, 14);
    ctx.fillStyle = !maxed && w.coins >= cost ? 'rgba(255,209,102,0.10)' : 'rgba(255,255,255,0.045)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.25)'; ctx.stroke();
    text(ctx, `${i + 1}. ${u.name}`, x + 46, ry + 24, 20, '#fff7e8');
    text(ctx, u.desc, x + 46, ry + 49, 15, '#93aec6', 'left', 600);
    for (let p = 0; p < 4; p++) { ctx.beginPath(); ctx.arc(x + pw - 196 + p * 24, ry + 35, 8, 0, 6.29);
      ctx.fillStyle = p < lvl ? '#ffd166' : 'rgba(255,255,255,0.18)'; ctx.fill(); }
    pill(ctx, x + pw - 96, ry + 16, 76, 38, maxed ? 'rgba(60,70,90,0.8)' : w.coins >= cost ? 'rgba(38,110,66,0.9)' : 'rgba(90,50,40,0.85)');
    text(ctx, maxed ? 'MAX' : `${cost}¢`, x + pw - 58, ry + 36, 18, '#fff7e8', 'center', 900);
  });
  text(ctx, 'Click a row or press 1–4 to buy · B / Esc to close', x + pw / 2, y + ph - 26, 15.5, '#93aec6', 'center', 600);
}

function drawCaughtCard(ctx, w) {
  const e = w.lastCatch; if (!e) return;
  // the fish itself, hanging from the line beside the pier
  const x = 368, y = 150, pw = 478, ph = 300;
  rr(ctx, x, y, pw, ph, 22); ctx.fillStyle = 'rgba(14,26,44,0.93)'; ctx.fill();
  ctx.strokeStyle = RARITY_COLOR[e.rarity]; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LANDED!', x + pw / 2, y + 42, 32, '#ffd166', 'center', 900);
  text(ctx, e.name, x + pw / 2 + 60, y + 182, 30, RARITY_COLOR[e.rarity], 'center', 900);
  text(ctx, `${e.rarity} · ${e.kg.toFixed(2)} kg · Day ${e.day} ${e.time}`, x + pw / 2, y + 216, 18, '#dff3ff', 'center', 600);
  text(ctx, `Sold for  +${e.value} coins`, x + pw / 2, y + 250, 23, '#ffd166', 'center', 900);
  text(ctx, `Catch #${w.catches} · today's haul ${w.dayEarned}¢ · SPACE to fish on`, x + pw / 2, y + 280, 15.5, '#93aec6', 'center', 600);
  drawFish(ctx, 452, WY - 96, 1.55, 1, e.sp, w.t, 1); // the real fish, still on the line
}

export function drawGame(ctx, w) {
  ctx.save();
  if (w.shake > 0) ctx.translate(Math.sin(w.t * 70) * w.shake, Math.cos(w.t * 61) * w.shake * 0.6);
  drawScene(ctx, w);
  const grip = drawPierAndFisher(ctx, w);
  // hooked / approaching fish under the line
  if (w.fish && (w.phase === 'fight' || w.phase === 'bite')) {
    const f = w.fish;
    if (w.phase === 'bite') drawFish(ctx, w.bobber.x + 8, WY + 44, 0.95, -1, f.sp, w.t, 0.95);
    else drawFish(ctx, f.x, f.y, 0.75 + Math.min(0.75, f.kg / 9), f.dir, f.sp, w.t, 1);
  }
  drawRodAndLine(ctx, w, grip);
  for (const p of w.particles) { ctx.globalAlpha = clamp(p.life, 0, 1); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawHud(ctx, w);
  drawMeters(ctx, w);
  if (w.phase === 'caught') drawCaughtCard(ctx, w);
  if (w.panel === 'log') drawLogPanel(ctx, w);
  if (w.panel === 'shop') drawShopPanel(ctx, w);
}
export { drawLogPanel };
