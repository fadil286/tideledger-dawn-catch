// Rendering: a layered dawn lake — sky, ridge, mist, reflective water with a
// visible underwater world, the dock and angler, and a ledger-style interface
// that stays out of the water. All art is drawn here; there are no image files.
import { SPECIES, SPOTS, BAITS, GEAR, WEATHERS, formatClock, dayPhase } from './config.js';
import { drawFish } from './fish.js';

export const W = 1280, H = 720, SURFACE = 402;
const INK = '#17303a', PAPER = '#f6ecd7', GOLD = '#e9b44c', TEAL = '#14665e';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [a, b] = [p(c1), p(c2)];
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}
function skyPalette(clock) {
  // dawn -> morning -> midday -> golden hour
  const stops = [
    [5.5, '#2c3e63', '#e8906f', '#ffd9a0'],
    [8,   '#5f93b8', '#f2c184', '#ffe9bd'],
    [12,  '#6fb3d9', '#bfe0ea', '#fff3d0'],
    [16,  '#5d9ec4', '#f0cf9a', '#ffe3ae'],
    [19,  '#3a4470', '#e07a52', '#ffb37a'],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, ...a] = stops[i], [t1, ...b] = stops[i + 1];
    if (clock <= t1 || i === stops.length - 2) {
      const t = Math.max(0, Math.min(1, (clock - t0) / (t1 - t0)));
      return a.map((c, j) => mix(c, b[j], t));
    }
  }
}
function text(ctx, s, x, y, size = 16, color = INK, align = 'left', bold = false, font = 'Georgia,serif') {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${bold ? '700 ' : ''}${size}px ${font}`;
  ctx.fillText(s, x, y);
}

function drawSky(ctx, s) {
  const [top, mid, low] = skyPalette(s.clock);
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE);
  g.addColorStop(0, top); g.addColorStop(0.62, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, SURFACE);
  // sun climbing then sinking across the day
  const dayT = (s.clock - 5.5) / 13.5;
  const sunX = lerp(760, 1120, dayT), sunY = SURFACE - 40 - Math.sin(dayT * Math.PI) * 215;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)'); glow.addColorStop(0.25, 'rgba(255,205,130,0.45)'); glow.addColorStop(1, 'rgba(255,205,130,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff0c2'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98c'; ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, Math.PI * 2); ctx.fill();
  // clouds drifting
  ctx.fillStyle = 'rgba(255,244,226,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + s.t * (4 + i)) % 1450) - 90, cy = 52 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 22], [-36, 8, 20], [8, -12, 20]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = 'rgba(30,45,60,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = 520 + i * 92 + Math.sin(s.t * 0.4 + i) * 14, by = 92 + (i % 3) * 30 + Math.sin(s.t * 1.6 + i * 2) * 4;
    const flap = Math.sin(s.t * 6 + i * 1.9) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
  }
  // far ridge + pine shore
  ctx.fillStyle = 'rgba(58,84,104,0.55)';
  ctx.beginPath(); ctx.moveTo(0, SURFACE);
  for (const [x, y] of [[0, 300], [170, 238], [330, 292], [520, 218], [700, 286], [900, 232], [1080, 290], [1280, 248], [1280, SURFACE]]) ctx.lineTo(x, y);
  ctx.fill();
  ctx.fillStyle = '#2e5548';
  ctx.beginPath(); ctx.moveTo(0, SURFACE);
  for (let x = 0; x <= W; x += 32) ctx.lineTo(x, 352 + Math.sin(x * 0.011) * 16);
  ctx.lineTo(W, SURFACE); ctx.fill();
  // pines along the far shore
  for (let i = 0; i < 46; i++) {
    const x = 18 + i * 28 + ((i * 37) % 13), base = 372 + Math.sin(x * 0.011) * 13, hgt = 34 + ((i * 53) % 30);
    ctx.fillStyle = i % 3 ? '#24483c' : '#2c5a47';
    ctx.beginPath();
    ctx.moveTo(x, base - hgt); ctx.lineTo(x - hgt * 0.3, base); ctx.lineTo(x + hgt * 0.3, base);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, base - hgt * 0.72); ctx.lineTo(x - hgt * 0.4, base - hgt * 0.18); ctx.lineTo(x + hgt * 0.4, base - hgt * 0.18);
    ctx.fill();
  }
  // mist bands
  ctx.fillStyle = 'rgba(255,248,235,0.20)';
  for (let i = 0; i < 3; i++) {
    const y = 348 + i * 18;
    ctx.beginPath(); ctx.ellipse(640 + Math.sin(s.t * 0.16 + i * 2) * 60, y, 720, 13 - i * 2, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWater(ctx, s) {
  const g = ctx.createLinearGradient(0, SURFACE, 0, H);
  g.addColorStop(0, '#3d8b96'); g.addColorStop(0.24, '#256b7d'); g.addColorStop(0.65, '#174e63'); g.addColorStop(1, '#0e3549');
  ctx.fillStyle = g; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // sun glitter path
  const dayT = (s.clock - 5.5) / 13.5, sunX = lerp(760, 1120, dayT);
  for (let i = 0; i < 70; i++) {
    const y = SURFACE + 8 + (i * 37) % 250;
    const spread = 26 + (y - SURFACE) * 0.55;
    const x = sunX + Math.sin(i * 12.9898) * spread + Math.sin(s.t * 2 + i) * 7;
    ctx.fillStyle = `rgba(255,220,150,${0.5 - (y - SURFACE) / 620})`;
    ctx.fillRect(x, y, 16 + (i % 5) * 7, 2.6);
  }
  // light rays under the surface
  ctx.fillStyle = 'rgba(190,235,225,0.07)';
  for (let i = 0; i < 6; i++) {
    const x = 430 + i * 140 + Math.sin(s.t * 0.3 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE); ctx.lineTo(x + 46, SURFACE); ctx.lineTo(x + 130, H); ctx.lineTo(x + 30, H);
    ctx.fill();
  }
  // sunken logs at the chosen spot, rocks, weed beds
  ctx.fillStyle = '#4a3a2c';
  for (const [x, y, w] of [[760, 560, 260], [820, 596, 190], [470, 618, 220]]) {
    roundRect(ctx, x, y, w, 26, 13); ctx.fill();
    ctx.fillStyle = '#5d4936'; roundRect(ctx, x + 8, y + 4, w - 26, 8, 4); ctx.fill(); ctx.fillStyle = '#4a3a2c';
  }
  ctx.fillStyle = '#33505c';
  for (const [x, y, r] of [[430, 668, 54], [640, 690, 70], [1060, 676, 82], [1210, 640, 46]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, Math.PI, 0); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(74,160,120,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = 400 + (i * 79) % 850, sway = Math.sin(s.t * 1.3 + i * 1.7) * 9, hgt = 46 + (i % 5) * 15;
    ctx.beginPath(); ctx.moveTo(x, H - 18);
    ctx.quadraticCurveTo(x + sway * 0.4, H - 18 - hgt * 0.6, x + sway, H - 18 - hgt); ctx.stroke();
  }
  // ambient fish, each its own species, cruising the visible water
  for (const f of s.swimmers) {
    const x = 380 + ((f.x - 380 + s.t * 13 * f.dir) % 880 + 880) % 880;
    drawFish(ctx, f.sp, x, f.y + Math.sin(s.t * 1.4 + f.phase) * 7, 74 * f.size, f.dir, s.t * 5 + f.phase, 0.82);
  }
  // surface line + ripples
  ctx.fillStyle = 'rgba(255,240,205,0.85)'; ctx.fillRect(0, SURFACE - 1.5, W, 3);
  ctx.strokeStyle = 'rgba(220,245,240,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + s.t * 22) % 1330 - 25, y = SURFACE + 10 + (i * 29) % 60;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + (i % 4) * 12, y); ctx.stroke();
  }
  // lily pads + reeds in the near corners
  for (const [x, y, r] of [[1185, 448, 42], [1108, 478, 30], [1246, 492, 34], [452, 452, 26]]) {
    ctx.fillStyle = '#2f7d57';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, 0.5, Math.PI * 2 - 0.4); ctx.fill();
    ctx.fillStyle = '#3f9a6a'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.2, r * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f2a7c3'; ctx.beginPath(); ctx.arc(1185, 440, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd9e8'; ctx.beginPath(); ctx.arc(1185, 436, 5.5, 0, Math.PI * 2); ctx.fill();
  drawReeds(ctx, s, 1248, 1); drawReeds(ctx, s, 408, 0.8);
  // splash particles
  for (const p of s.splash) {
    ctx.fillStyle = `rgba(235,250,248,${Math.max(0, p.life)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  if (s.weather === 2) { // soft rain
    ctx.strokeStyle = 'rgba(210,235,245,0.5)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const x = (i * 137 + s.t * 260) % 1320 - 20, y = (i * 89 + s.t * 520) % 740 - 10;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke();
    }
  }
  if (s.weather === 3) { // mist
    ctx.fillStyle = 'rgba(240,238,228,0.16)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(640 + Math.sin(s.t * 0.2 + i * 1.8) * 90, 380 + i * 42, 760, 30, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function drawReeds(ctx, s, baseX, scale) {
  ctx.strokeStyle = '#2c6e4e'; ctx.lineWidth = 4.5 * scale; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = baseX + (i - 4) * 11 * scale, hgt = (92 + (i % 4) * 26) * scale;
    const sway = Math.sin(s.t * 1.5 + i) * 6;
    ctx.beginPath(); ctx.moveTo(x, SURFACE + 66 * scale);
    ctx.quadraticCurveTo(x + sway * 0.4, SURFACE + 66 * scale - hgt * 0.6, x + sway, SURFACE + 66 * scale - hgt); ctx.stroke();
    if (i % 3 === 0) { ctx.fillStyle = '#6b4a2f'; roundRect(ctx, x + sway - 4, SURFACE + 60 * scale - hgt, 8, 30 * scale, 4); ctx.fill(); }
  }
}

function rodTip(s) {
  const bend = s.mode === 'fight' ? s.tension * 46 : s.mode === 'charging' ? s.power * 34 : s.mode === 'casting' ? -18 : 6;
  return { x: 486 - bend * 0.55, y: 238 + bend };
}
function drawDockAndAngler(ctx, s) {
  // dock planks reaching into the lake
  ctx.fillStyle = '#5d4630';
  ctx.beginPath(); ctx.moveTo(0, 452); ctx.lineTo(392, 420); ctx.lineTo(392, 446); ctx.lineTo(0, 486); ctx.fill();
  ctx.fillStyle = '#77593c';
  ctx.beginPath(); ctx.moveTo(0, 440); ctx.lineTo(392, 408); ctx.lineTo(392, 422); ctx.lineTo(0, 454); ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,16,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 44;
    ctx.beginPath(); ctx.moveTo(x, 438 - x * 0.082); ctx.lineTo(x, 452 - x * 0.082); ctx.stroke();
  }
  for (const x of [52, 196, 352]) { // posts into the water
    ctx.fillStyle = '#4c3826'; ctx.fillRect(x, 420 - x * 0.05, 17, 96);
    ctx.fillStyle = 'rgba(230,248,244,0.5)';
    ctx.beginPath(); ctx.ellipse(x + 8, 500 - x * 0.02, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // tackle box, bucket with the day's keep, lantern
  ctx.fillStyle = '#8a3b2e'; roundRect(ctx, 96, 398, 74, 40, 6); ctx.fill();
  ctx.fillStyle = '#a34a38'; roundRect(ctx, 96, 390, 74, 16, 6); ctx.fill();
  ctx.strokeStyle = '#5d2a20'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(133, 390, 17, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#31566b'; ctx.beginPath();
  ctx.moveTo(196, 404); ctx.lineTo(248, 404); ctx.lineTo(240, 446); ctx.lineTo(204, 446); ctx.fill();
  ctx.fillStyle = '#47748e'; ctx.beginPath(); ctx.ellipse(222, 404, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (s.caughtCount > 0) drawFish(ctx, s.log[s.log.length - 1].sp, 222, 398, 52, 1, s.t * 4, 1);
  ctx.fillStyle = '#2c2c34'; roundRect(ctx, 282, 386, 20, 30, 4); ctx.fill();
  ctx.fillStyle = '#ffd98c'; roundRect(ctx, 286, 392, 12, 16, 3); ctx.fill();

  // the angler, seen from the side, weight shifting with the fight
  const lean = s.mode === 'fight' ? s.lean * -7 : s.mode === 'charging' ? -s.power * 6 : 0;
  const ax = 318 + lean, ay = 412; // feet on the dock
  ctx.fillStyle = 'rgba(10,25,30,0.3)';
  ctx.beginPath(); ctx.ellipse(ax + 6, ay + 4, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33414d'; ctx.lineWidth = 15; ctx.lineCap = 'round'; // legs
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 62); ctx.lineTo(ax - 14, ay - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 62); ctx.lineTo(ax + 22, ay - 4); ctx.stroke();
  ctx.fillStyle = '#24313c'; // boots
  roundRect(ctx, ax - 30, ay - 9, 30, 10, 4); ctx.fill();
  roundRect(ctx, ax + 10, ay - 9, 32, 10, 4); ctx.fill();
  // coat
  const coat = ctx.createLinearGradient(ax - 24, ay - 150, ax + 26, ay - 55);
  coat.addColorStop(0, '#1a7a6c'); coat.addColorStop(1, '#0f554c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(ax - 22, ay - 58); ctx.quadraticCurveTo(ax - 27, ay - 118, ax - 13, ay - 146);
  ctx.quadraticCurveTo(ax + 4, ay - 156, ax + 19, ay - 144);
  ctx.quadraticCurveTo(ax + 27, ay - 104, ax + 23, ay - 58);
  ctx.quadraticCurveTo(ax, ay - 50, ax - 22, ay - 58); ctx.fill();
  ctx.fillStyle = '#c98f3d'; roundRect(ctx, ax - 20, ay - 78, 42, 9, 4); ctx.fill(); // belt
  ctx.fillStyle = '#e9b44c'; roundRect(ctx, ax - 4, ay - 77, 11, 7, 2); ctx.fill();
  ctx.fillStyle = '#f0d9ae'; // pocket + lure pins
  roundRect(ctx, ax + 2, ay - 108, 17, 19, 3); ctx.fill();
  for (const [dx, c] of [[-14, '#e86a3c'], [-7, '#e9b44c'], [0, '#7fb8ae']]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(ax + dx, ay - 126, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // head, beard, straw hat, scarf
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(ax + 4, ay - 166, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath(); ctx.arc(ax + 9, ay - 156, 12, 0.15, Math.PI * 0.95); ctx.fill();
  ctx.fillStyle = '#14202a'; ctx.beginPath(); ctx.arc(ax + 13, ay - 169, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a94f';
  ctx.beginPath(); ctx.ellipse(ax + 3, ay - 180, 31, 8, -0.07, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 3, ay - 181, 17, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#8a3b2e'; ctx.fillRect(ax - 14, ay - 186, 34, 6);
  ctx.fillStyle = '#e86a3c'; roundRect(ctx, ax - 13, ay - 152, 30, 11, 5); ctx.fill();
  // arms to the rod grip
  const grip = { x: ax + 42, y: ay - 104 };
  ctx.strokeStyle = '#14665e'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(ax + 14, ay - 136); ctx.quadraticCurveTo(ax + 34, ay - 122, grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 10, ay - 128); ctx.quadraticCurveTo(ax + 26, ay - 106, grip.x - 13, grip.y + 9); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x - 13, grip.y + 9, 6.5, 0, Math.PI * 2); ctx.fill();

  // the rod, bent by power or by the fish
  const tip = rodTip(s);
  const butt = { x: grip.x - 30, y: grip.y + 20 };
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y); ctx.lineTo(grip.x + 16, grip.y - 9); ctx.stroke();
  ctx.strokeStyle = '#9a6535'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(grip.x + 10, grip.y - 6);
  ctx.quadraticCurveTo(lerp(grip.x, tip.x, 0.55), lerp(grip.y, tip.y, 0.55) - 14, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#c98f3d'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(lerp(grip.x, tip.x, 0.62), lerp(grip.y, tip.y, 0.62) - 11);
  ctx.quadraticCurveTo(lerp(grip.x, tip.x, 0.85), lerp(grip.y, tip.y, 0.85) - 5, tip.x, tip.y); ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a24b'; ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 13, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a2a'; ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 13, 4.5, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function drawLineAndFish(ctx, s, tip) {
  const b = s.bobber;
  if (s.mode === 'aim' || s.mode === 'charging') {
    // aim marker on the water + dotted preview arc
    const tx = s.aimX, ty = Math.max(SURFACE + 16, Math.min(560, s.aimY));
    ctx.strokeStyle = 'rgba(255,240,205,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(tx, ty, 26 + Math.sin(s.t * 3) * 3, 8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(tx, ty, 12, 4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([5, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + tx) / 2, Math.min(tip.y, ty) - 120 - s.power * 60, tx, ty); ctx.stroke();
    ctx.setLineDash([]);
    // lure hanging from the tip
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + 4, tip.y + 34 + Math.sin(s.t * 2.4) * 3); ctx.stroke();
    ctx.fillStyle = '#e86a3c'; ctx.beginPath(); ctx.arc(tip.x + 4, tip.y + 38 + Math.sin(s.t * 2.4) * 3, 5, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (!b) return;
  const fighting = s.mode === 'fight' && s.fish;
  const caught = s.mode === 'caught' && s.fish;
  let endX = b.x, endY = b.y;
  if (fighting) { endX = s.fish.x; endY = s.fish.y - 6; }
  if (caught) { endX = s.fish.x + 62; endY = s.fish.y - 4; }
  // the line: slack curve when waiting, taut and singing when hooked
  const taut = fighting ? s.tension : caught ? 0.8 : 0.12;
  ctx.strokeStyle = fighting && s.tension > 0.82 ? '#ff7a5c' : 'rgba(255,252,240,0.95)';
  ctx.lineWidth = fighting ? 2.6 : 1.9;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = (1 - taut) * 64;
  ctx.quadraticCurveTo((tip.x + endX) / 2, (tip.y + endY) / 2 + sag, endX, endY);
  ctx.stroke();
  if (b.flying) { // lure + bobber mid-cast with a motion trail
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.14, b.y - b.vy * 0.14); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  if (!fighting && !caught) { // bobber riding the surface
    const bob = b.flying ? 0 : Math.sin(s.t * 2.6) * 2.6 + (s.mode === 'bite' ? Math.sin(s.t * 26) * 5 : 0);
    if (!b.flying) {
      ctx.strokeStyle = 'rgba(230,248,244,0.75)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const r = 13 + ((s.t * 26 + i * 15) % 42);
        ctx.globalAlpha = 0.75 - r / 80;
        ctx.beginPath(); ctx.ellipse(b.x, SURFACE + 12 + (b.y - SURFACE) * 0.24, r, r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.arc(b.x, b.y + bob, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d64533'; ctx.beginPath(); ctx.arc(b.x, b.y + bob, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#d64533'; ctx.fillRect(b.x - 1.6, b.y + bob - 17, 3.2, 10);
    if (s.mode === 'bite') {
      ctx.fillStyle = '#ffd23c'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(b.x + 26, b.y - 52 + Math.sin(s.t * 10) * 4, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      text(ctx, '!', b.x + 26, b.y - 51 + Math.sin(s.t * 10) * 4, 28, INK, 'center', true);
    }
  }
  if (fighting) {
    // the fish on the end of the line, thrashing at the surface
    const fx = s.fish.x + 88, fy = s.fish.y + Math.sin(s.t * 9) * 6;
    ctx.strokeStyle = 'rgba(240,252,250,0.9)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.85 - i * 0.24;
      ctx.beginPath(); ctx.ellipse(fx, SURFACE + 14, 62 + i * 34 + Math.sin(s.t * 7 + i) * 7, 13 + i * 5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    drawFish(ctx, s.fish.sp, fx, fy, 196, -1, s.t * 13, 1);
    // spray
    ctx.fillStyle = 'rgba(240,252,250,0.95)';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI + s.t * 3;
      const r = 42 + ((s.t * 130 + i * 23) % 56);
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * r, SURFACE + 6 - Math.abs(Math.sin(a)) * r * 0.55, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    if (s.surge > 0) {
      const arrow = s.surgeDir < 0 ? '◀◀ SURGE' : 'SURGE ▶▶';
      roundRect(ctx, fx - 86, fy - 104, 172, 40, 10);
      ctx.fillStyle = 'rgba(160,44,28,0.92)'; ctx.fill();
      text(ctx, arrow, fx, fy - 83, 22, '#fff3e0', 'center', true);
    }
  }
  if (caught) {
    // the catch, held up dripping beside the dock
    ctx.fillStyle = 'rgba(240,252,250,0.9)';
    for (let i = 0; i < 9; i++) {
      const dx = (i - 4) * 15, dy = ((s.t * 90 + i * 31) % 74);
      ctx.beginPath(); ctx.arc(s.fish.x + dx, s.fish.y + 34 + dy, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    drawFish(ctx, s.fish.sp, s.fish.x, s.fish.y, 192, 1, s.t * 7, 1);
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(12,32,40,0.34)'; roundRect(ctx, x + 6, y + 8, w, h, 16); ctx.fill();
  ctx.fillStyle = PAPER; roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#c9b183'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = TEAL; roundRect(ctx, x, y, w, 46, 16); ctx.fill();
  ctx.fillRect(x, y + 30, w, 16);
  text(ctx, title, x + 20, y + 24, 21, '#fdf6e3', 'left', true);
  // ledger ruling
  ctx.strokeStyle = 'rgba(160,130,80,0.28)'; ctx.lineWidth = 1;
  for (let ly = y + 76; ly < y + h - 12; ly += 30) {
    ctx.beginPath(); ctx.moveTo(x + 14, ly); ctx.lineTo(x + w - 14, ly); ctx.stroke();
  }
}
function coinPill(ctx, x, y, value, label) {
  ctx.fillStyle = 'rgba(16,42,52,0.88)'; roundRect(ctx, x, y, 168, 40, 20); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + 24, y + 20, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a2a'; text(ctx, '¢', x + 24, y + 21, 17, '#8a6a2a', 'center', true);
  text(ctx, `${value}`, x + 46, y + 21, 21, '#fdf6e3', 'left', true);
  if (label) text(ctx, label, x + 158, y + 21, 13, '#bcd8d2', 'right');
}

function drawHUD(ctx, s) {
  // top ledger bar
  const g = ctx.createLinearGradient(0, 0, 0, 66);
  g.addColorStop(0, 'rgba(13,38,48,0.94)'); g.addColorStop(1, 'rgba(13,38,48,0.82)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 66);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 66, W, 3);
  text(ctx, 'TIDELEDGER', 22, 26, 27, '#fdf6e3', 'left', true);
  text(ctx, '— Dawn Catch', 214, 27, 19, GOLD, 'left', false);
  text(ctx, `Day ${s.day} · ${formatClock(s.clock)} · ${dayPhase(s.clock)}`, 22, 52, 15, '#bcd8d2');
  // day progress sun-track
  const trackX = 470, trackW = 300;
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRect(ctx, trackX, 30, trackW, 9, 5); ctx.fill();
  const dayT = Math.max(0, Math.min(1, (s.clock - 5.5) / 13.5));
  ctx.fillStyle = GOLD; roundRect(ctx, trackX, 30, trackW * dayT, 9, 5); ctx.fill();
  ctx.fillStyle = '#fff0c2'; ctx.beginPath(); ctx.arc(trackX + trackW * dayT, 34, 10, 0, Math.PI * 2); ctx.fill();
  text(ctx, '05:30', trackX, 54, 12, '#bcd8d2'); text(ctx, '19:00', trackX + trackW, 54, 12, '#bcd8d2', 'right');
  const w = WEATHERS[s.weather];
  text(ctx, `${w.icon} ${w.name}`, 806, 34, 18, '#fdf6e3', 'left', true);
  coinPill(ctx, 950, 13, s.coins, 'coins');
  // catch counter — the counted catch, always on screen
  ctx.fillStyle = 'rgba(16,42,52,0.88)'; roundRect(ctx, 1130, 13, 132, 40, 20); ctx.fill();
  drawFish(ctx, 0, 1162, 33, 40, 1, s.t * 5, 1);
  text(ctx, `× ${s.caughtCount}`, 1190, 34, 22, '#fdf6e3', 'left', true);
  text(ctx, `day worth ${s.dayValue}¢`, 1252, 58, 13, GOLD, 'right', true);

  // spot tabs down the left shore
  s.hits = [];
  SPOTS.forEach((spot, i) => {
    const x = 16, y = 88 + i * 62, active = s.spot === i;
    ctx.fillStyle = active ? 'rgba(20,102,94,0.95)' : 'rgba(16,42,52,0.72)';
    roundRect(ctx, x, y, 218, 54, 12); ctx.fill();
    if (active) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; roundRect(ctx, x, y, 218, 54, 12); ctx.stroke(); }
    text(ctx, `${i + 1}  ${spot.name}`, x + 14, y + 19, 17, '#fdf6e3', 'left', true);
    text(ctx, spot.note, x + 14, y + 40, 12.5, active ? '#ffe9bd' : '#bcd8d2');
    s.hits.push({ x, y, w: 218, h: 54, action: 'spot', index: i });
  });
  // bait + panel buttons
  const by = 88 + 4 * 62 + 6;
  ctx.fillStyle = 'rgba(16,42,52,0.85)'; roundRect(ctx, 16, by, 218, 52, 12); ctx.fill();
  text(ctx, `Bait: ${BAITS[s.bait].name}`, 30, by + 18, 16, '#fdf6e3', 'left', true);
  text(ctx, s.bait === 0 ? 'unlimited · B to change' : `${s.baitStock[s.bait]} left · B to change`, 30, by + 38, 12.5, '#bcd8d2');
  s.hits.push({ x: 16, y: by, w: 218, h: 52, action: 'bait' });
  [['📖 Log (L)', 'log'], ['🛒 Shop (S)', 'shop']].forEach(([label, action], i) => {
    const x = 16 + i * 112, y = by + 60;
    ctx.fillStyle = s.panel === action ? 'rgba(20,102,94,0.95)' : 'rgba(16,42,52,0.8)';
    roundRect(ctx, x, y, 106, 40, 11); ctx.fill();
    text(ctx, label, x + 53, y + 21, 15, '#fdf6e3', 'center', true);
    s.hits.push({ x, y, w: 106, h: 40, action });
  });
}

function drawMeters(ctx, s) {
  // bottom prompt bar: what to do next, in words big enough to read shrunk
  ctx.fillStyle = '#0b202a'; ctx.fillRect(0, H - 58, W, 58);
  ctx.fillStyle = GOLD; ctx.fillRect(0, H - 58, W, 3);
  const prompts = {
    aim: 'Aim with mouse or arrow keys · HOLD Space to charge the cast · 1–4 spots · B bait · L log · S shop',
    charging: 'Release to cast — land it in the rings!',
    casting: '…',
    waiting: 'Wait for the bite… watch the bobber. Reel in early with R.',
    bite: 'BITE! Press SPACE or CLICK — now!',
    fight: 'HOLD Space to reel · release in the red · ◀ ▶ lean against the surge',
    caught: 'Counted in the ledger! Press Space to cast again · S to sell',
    lost: 'Press Space to cast again',
    shop: 'Click to buy · S or Esc to close · sell the day’s catch below',
    log: 'L or Esc to close the ledger',
    ended: 'The ledger closes. Press N for a new dawn',
    help: 'H or Esc to close',
  };
  text(ctx, s.message || prompts[s.mode] || '', W / 2, H - 29, 19, '#fdf6e3', 'center', true);

  if (s.mode === 'charging' || (s.mode === 'casting' && s.power > 0)) {
    const x = 440, y = H - 108, w = 400;
    ctx.fillStyle = 'rgba(11,32,42,0.85)'; roundRect(ctx, x - 14, y - 30, w + 28, 62, 14); ctx.fill();
    text(ctx, 'CAST POWER', x, y - 12, 14, GOLD, 'left', true);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#3f9a6a'); grad.addColorStop(0.7, GOLD); grad.addColorStop(1, '#d64533');
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x, y, w, 18, 9); ctx.fill();
    ctx.fillStyle = grad; roundRect(ctx, x, y, w * s.power, 18, 9); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.72, y - 4, 3, 26);
    text(ctx, 'sweet spot', x + w * 0.72 + 8, y - 12, 12, '#ffe9bd');
  }
  if (s.mode === 'fight' && s.fish) {
    const x = 390, y = H - 122, w = 500;
    ctx.fillStyle = 'rgba(11,32,42,0.88)'; roundRect(ctx, x - 16, y - 44, w + 32, 92, 14); ctx.fill();
    text(ctx, `LINE TENSION — ${SPECIES[s.fish.sp].name} ${s.fish.kg.toFixed(1)} kg`, x, y - 26, 15, GOLD, 'left', true);
    // tension zones: slack / green / danger
    const zones = [[0, 0.22, '#5d8aa8'], [0.22, 0.78, '#3f9a6a'], [0.78, 1, '#d64533']];
    for (const [a, b, c] of zones) { ctx.fillStyle = c; ctx.fillRect(x + w * a, y - 12, w * (b - a), 20); }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y - 12, w, 20);
    const nx = x + w * Math.max(0, Math.min(1, s.tension));
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.moveTo(nx, y - 20); ctx.lineTo(nx - 9, y - 34); ctx.lineTo(nx + 9, y - 34); ctx.fill();
    ctx.fillRect(nx - 2, y - 14, 4, 24);
    text(ctx, 'slack', x + 6, y + 20, 12, '#bcd8d2');
    text(ctx, 'keep it green', x + w / 2, y + 20, 13, '#a8e6c3', 'center', true);
    text(ctx, 'SNAP!', x + w - 6, y + 20, 12, '#ffb3a3', 'right', true);
    // distance to the dock
    text(ctx, 'to dock', x, y + 40, 12, '#bcd8d2');
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x + 58, y + 33, w - 58, 11, 6); ctx.fill();
    ctx.fillStyle = GOLD; roundRect(ctx, x + 58, y + 33, (w - 58) * (1 - s.distance), 11, 6); ctx.fill();
  }
}

function drawLogPanel(ctx, s) {
  const x = 842, y = 84, w = 422, h = 556;
  panel(ctx, x, y, w, h, '📖  Catch Ledger');
  text(ctx, `${s.caughtCount} caught · worth ${s.dayValue}¢ · best ${s.bestKg.toFixed(1)} kg`, x + w - 18, y + 24, 14, '#ffe9bd', 'right', true);
  if (!s.log.length) text(ctx, 'No entries yet. The first cast writes the first line.', x + 20, y + 86, 15, INK);
  s.log.slice(-9).forEach((e, i) => {
    const ly = y + 84 + i * 34;
    drawFish(ctx, e.sp, x + 54, ly, 58, 1, s.t * 4 + i, 1);
    text(ctx, e.name, x + 94, ly - 8, 16, INK, 'left', true);
    text(ctx, `${e.when} · ${e.rarity}`, x + 94, ly + 11, 12, '#6b5a3e');
    text(ctx, `${e.kg.toFixed(1)} kg`, x + w - 92, ly - 8, 15, INK, 'right', true);
    text(ctx, `${e.coins}¢`, x + w - 20, ly - 8, 16, '#8a6a2a', 'right', true);
  });
  // species collection stamps
  const cy = y + h - 132;
  text(ctx, 'Species collection', x + 20, cy, 16, TEAL, 'left', true);
  SPECIES.forEach((sp, i) => {
    const cx = x + 34 + (i % 4) * 100, cyy = cy + 34 + Math.floor(i / 4) * 52;
    const got = s.collection[sp.id] || 0;
    ctx.fillStyle = got ? 'rgba(233,180,76,0.28)' : 'rgba(120,110,90,0.14)';
    roundRect(ctx, cx - 28, cyy - 22, 88, 46, 10); ctx.fill();
    drawFish(ctx, i, cx + 18, cyy - 6, 50, 1, s.t * 3 + i, got ? 1 : 0.28);
    text(ctx, got ? `${sp.name} ×${got}` : '???', cx + 16, cyy + 14, 11, got ? INK : '#9a8a6a', 'center', true);
  });
}

function drawShopPanel(ctx, s) {
  const x = 812, y = 84, w = 452, h = 556;
  panel(ctx, x, y, w, h, '🛒  Keeper’s Shop');
  text(ctx, `${s.coins}¢ in purse`, x + w - 18, y + 24, 15, '#ffe9bd', 'right', true);
  let ly = y + 72;
  text(ctx, 'BAIT', x + 20, ly, 14, TEAL, 'left', true); ly += 8;
  BAITS.forEach((bait, i) => {
    ly += 42;
    const selected = s.bait === i;
    ctx.fillStyle = selected ? 'rgba(20,102,94,0.14)' : 'transparent';
    roundRect(ctx, x + 12, ly - 19, w - 24, 40, 10); ctx.fill();
    text(ctx, bait.name, x + 22, ly - 7, 16, INK, 'left', true);
    text(ctx, bait.blurb, x + 22, ly + 11, 12, '#6b5a3e');
    text(ctx, i === 0 ? 'free · ∞' : `${bait.price}¢ · have ${s.baitStock[i]}`, x + w - 118, ly, 14, '#8a6a2a', 'right', true);
    ctx.fillStyle = i === 0 ? '#9db8b0' : TEAL; roundRect(ctx, x + w - 104, ly - 15, 84, 31, 9); ctx.fill();
    text(ctx, i === 0 ? 'USE' : 'BUY +1', x + w - 62, ly + 1, 14, '#fdf6e3', 'center', true);
    s.hits.push({ x: x + w - 104, y: ly - 15, w: 84, h: 31, action: 'buyBait', index: i });
  });
  ly += 34;
  text(ctx, 'GEAR', x + 20, ly, 14, TEAL, 'left', true); ly += 8;
  GEAR.forEach(gear => {
    ly += 42;
    const lvl = s.gear[gear.id], maxed = lvl >= 3;
    text(ctx, `${gear.name}: ${gear.levels[lvl]}`, x + 22, ly - 7, 16, INK, 'left', true);
    text(ctx, gear.blurb, x + 22, ly + 11, 12, '#6b5a3e');
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = p <= lvl ? GOLD : 'rgba(120,110,90,0.3)';
      ctx.beginPath(); ctx.arc(x + w - 196 + p * 17, ly, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = maxed ? '#9db8b0' : TEAL; roundRect(ctx, x + w - 104, ly - 15, 84, 31, 9); ctx.fill();
    text(ctx, maxed ? 'MAX' : `↑ ${gear.prices[lvl + 1]}¢`, x + w - 62, ly + 1, 14, '#fdf6e3', 'center', true);
    s.hits.push({ x: x + w - 104, y: ly - 15, w: 84, h: 31, action: 'buyGear', index: gear.id });
  });
  // sell the day
  ly += 52;
  ctx.fillStyle = s.dayValue > 0 ? '#8a5a1e' : '#9db8b0';
  roundRect(ctx, x + 16, ly - 24, w - 32, 50, 12); ctx.fill();
  text(ctx, s.dayValue > 0
    ? `SELL TODAY’S CATCH — ${s.caughtCount} fish for ${s.dayValue}¢`
    : 'Nothing to sell yet — go catch the day', x + w / 2, ly + 2, 17, '#fdf6e3', 'center', true);
  s.hits.push({ x: x + 16, y: ly - 24, w: w - 32, h: 50, action: 'sell' });
}

function drawCatchCard(ctx, s) {
  if (s.mode !== 'caught' || !s.lastCatch) return;
  const e = s.lastCatch, x = 386, y = 108, w = 380, h = 150;
  ctx.fillStyle = 'rgba(12,32,40,0.35)'; roundRect(ctx, x + 6, y + 8, w, h, 16); ctx.fill();
  ctx.fillStyle = PAPER; roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  text(ctx, `✓ CATCH #${s.caughtCount} COUNTED`, x + 22, y + 30, 19, TEAL, 'left', true);
  drawFish(ctx, e.sp, x + 70, y + 94, 104, 1, s.t * 6, 1);
  text(ctx, e.name, x + 142, y + 70, 27, INK, 'left', true);
  text(ctx, e.latin, x + 142, y + 98, 15, '#6b5a3e');
  text(ctx, `${e.kg.toFixed(1)} kg · ${e.rarity}`, x + 142, y + 124, 16, INK, 'left', true);
  text(ctx, `+${e.coins}¢`, x + w - 22, y + 32, 24, '#8a6a2a', 'right', true);
  text(ctx, `day worth ${s.dayValue}¢`, x + w - 22, y + 58, 14, TEAL, 'right', true);
}

function drawEnded(ctx, s) {
  ctx.fillStyle = 'rgba(10,26,36,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = 340, y = 120, w = 600, h = 440;
  panel(ctx, x, y, w, h, `🌅  Day ${s.day} — the ledger closes`);
  const rows = [
    ['Fish counted', `${s.caughtCount}`],
    ['Day’s worth', `${s.dayValue}¢`],
    ['Heaviest fish', s.bestKg ? `${s.bestKg.toFixed(1)} kg` : '—'],
    ['Species found', `${Object.keys(s.collection).length} of ${SPECIES.length}`],
    ['Coins in purse', `${s.coins}¢`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, x + 44, y + 104 + i * 48, 21, INK);
    text(ctx, v, x + w - 44, y + 104 + i * 48, 23, '#8a6a2a', 'right', true);
  });
  const verdict = s.dayValue >= 500 ? 'A legendary day — the lake owes you a story.'
    : s.dayValue >= 260 ? 'A fine day’s fishing. The keeper nods, impressed.'
    : s.dayValue >= 120 ? 'A decent day. Tomorrow, try the deep channel at dawn.'
    : 'A quiet day. Dawn and dusk bite hardest — and rain helps.';
  text(ctx, verdict, x + w / 2, y + h - 84, 17, TEAL, 'center', true);
  ctx.fillStyle = TEAL; roundRect(ctx, x + w / 2 - 150, y + h - 62, 300, 46, 12); ctx.fill();
  text(ctx, 'N — NEW DAWN', x + w / 2, y + h - 38, 19, '#fdf6e3', 'center', true);
  s.hits.push({ x: x + w / 2 - 150, y: y + h - 62, w: 300, h: 46, action: 'newDay' });
}

function drawHelp(ctx, s) {
  ctx.fillStyle = 'rgba(10,26,36,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = 300, y = 96, w = 680, h = 500;
  panel(ctx, x, y, w, h, 'How to fish the Tideledger');
  const lines = [
    'Aim with the mouse. Hold Space (or mouse) to charge, release to cast.',
    'Land the bobber in the rings: closer casts meet bolder fish.',
    'Wait. A nibble is a tease — strike only on the “!” with Space / click.',
    'Fight: hold to reel, release when tension nears the red, and lean',
    '◀ ▶ against the fish’s surges. Slack line lets it shake free;',
    'a snapped line loses the fish. Reading beats mashing.',
    '',
    'Spots 1–4 and bait (B) change what bites; dawn, dusk and rain',
    'bite hardest, midday barely at all. Every catch is counted in',
    'the ledger (L). Sell the day and upgrade gear in the shop (S)',
    'before 19:00, when the ledger closes. P pause · M mute · E end day.',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 40, y + 92 + i * 36, 19, INK));
}

export function draw(ctx, s) {
  ctx.save();
  if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  drawSky(ctx, s);
  drawWater(ctx, s);
  const tip = drawDockAndAngler(ctx, s);
  drawLineAndFish(ctx, s, tip);
  ctx.restore();
  drawHUD(ctx, s);
  if (s.panel === 'log') drawLogPanel(ctx, s);
  if (s.panel === 'shop') drawShopPanel(ctx, s);
  drawCatchCard(ctx, s);
  if (s.mode === 'ended') drawEnded(ctx, s);
  if (s.mode === 'help') drawHelp(ctx, s);
  if (s.paused) {
    ctx.fillStyle = 'rgba(10,26,36,0.45)'; ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED — P to resume', W / 2, H / 2, 34, '#fdf6e3', 'center', true);
  }
  drawMeters(ctx, s);
}
