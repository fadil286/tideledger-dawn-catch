// Tideledger — Dawn Catch: the day loop and the fishing itself.
// Cast timing, the bite, and a tension fight you read rather than mash:
// hold to reel, ease off in the red, lean against the surge.
import { SPECIES, SPOTS, BAITS, GEAR, WEATHERS, DAY_END, CAST_MINUTES, FIGHT_MINUTES, formatClock, phaseBite } from './config.js';
import { newDay, applyShot } from './state.js';
import { draw, W, H, SURFACE } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let s = newDay(seed);
const shot = params.get('shot');
if (shot) applyShot(s, shot);
s.hits = [];
const keys = new Set();
let holding = false;

function say(msg) { s.message = msg; s.messageAt = s.t; status.textContent = msg; }
function sound(name) { if (!s.muted) sfx[name](); }
function advance(minutes) {
  s.clock += minutes / 60;
  if (s.clock >= DAY_END && s.mode !== 'ended') endDay();
}
function splash(x, y, n = 14, power = 1) {
  for (let i = 0; i < n; i++) {
    s.splash.push({ x: x + (s.rng() - 0.5) * 46, y, vx: (s.rng() - 0.5) * 130 * power,
      vy: -(60 + s.rng() * 150) * power, r: 2 + s.rng() * 3.4, life: 0.9 });
  }
}

function startCharge() {
  if (s.mode !== 'aim') return;
  s.mode = 'charging'; s.power = 0; s.powerDir = 1; say('');
}
function releaseCast() {
  if (s.mode !== 'charging') return;
  const spot = SPOTS[s.spot];
  const aimX = Math.max(470, Math.min(1210, s.aimX));
  const reach = 0.55 + s.power * 0.62 + s.gear.rod * 0.05;
  const tx = Math.max(460, Math.min(1220, 430 + (aimX - 430) * reach + (s.rng() - 0.5) * 26));
  const ty = SURFACE + 22 + spot.depth * 92 + (s.rng() - 0.5) * 18;
  s.bobber = { x: 486, y: 244, vx: 0, vy: 0, flying: true, tx, ty, t: 0, dur: 0.85 + s.power * 0.35, sx: 486, sy: 244 };
  s.mode = 'casting'; s.castAnim = 1;
  sound('cast'); say('Cast away…');
}
function landBobber() {
  const b = s.bobber;
  b.flying = false; b.x = b.tx; b.y = b.ty;
  splash(b.x, SURFACE + 8, 16, 0.8); sound('plop');
  const sweet = Math.abs(s.power - 0.72) < 0.14;
  s.mode = 'waiting';
  const spot = SPOTS[s.spot], bait = BAITS[s.bait];
  const rate = spot.bite * bait.lure * WEATHERS[s.weather].bite * phaseBite(s.clock) * (sweet ? 1.45 : 1);
  s.biteAt = s.t + (2.2 + s.rng() * 5.5) / rate;
  s.nibbles = 0;
  say(sweet ? 'Perfect cast — right in the rings! Wait for it…' : 'The bobber settles. Wait for the bite…');
  if (s.bait > 0) { s.baitStock[s.bait] -= 1; if (s.baitStock[s.bait] <= 0) { s.baitStock[s.bait] = 0; } }
}
function pickFish() {
  const spot = SPOTS[s.spot], bait = BAITS[s.bait];
  const pool = SPECIES.map((sp, i) => {
    let w = sp.spots.includes(s.spot) ? 1 : 0.06;
    if (sp.baits.includes(s.bait)) w *= 2.4;
    if (sp.rarity === 'Rare') w *= 0.42 * spot.rare * bait.rare;
    if (sp.rarity === 'Legendary') w *= 0.1 * spot.rare * bait.rare;
    if (sp.rarity === 'Common') w *= 1.6;
    return { i, w };
  });
  let total = pool.reduce((a, p) => a + p.w, 0), roll = s.rng() * total;
  for (const p of pool) { roll -= p.w; if (roll <= 0) return p.i; }
  return 0;
}
function hookFish() {
  const spIndex = pickFish(), sp = SPECIES[spIndex];
  const kg = sp.minKg + Math.pow(s.rng(), 1.6) * (sp.maxKg - sp.minKg);
  const coins = Math.round(sp.coins * (0.55 + kg / sp.maxKg * 1.15));
  s.fish = { sp: spIndex, kg, coins, stamina: 1, x: s.bobber.x, y: SURFACE + 46, dir: 1, surge: 0 };
  s.mode = 'fight'; s.tension = 0.42; s.distance = 0.82; s.danger = 0; s.slack = 0;
  s.surge = 0; s.surgeTimer = 1.1 + s.rng() * 1.4;
  splash(s.fish.x + 60, SURFACE + 8, 26, 1.3); s.shake = 5;
  sound('bite');
  say(`HOOKED! A ${sp.name} — hold to reel, ease off in the red!`);
}
function landFish() {
  const f = s.fish, sp = SPECIES[f.sp];
  const entry = { name: sp.name, latin: sp.latin, kg: f.kg, coins: f.coins,
    when: formatClock(s.clock), rarity: sp.rarity, sp: f.sp };
  s.log.push(entry); s.lastCatch = entry;
  s.caughtCount += 1; s.dayValue += f.coins;
  s.bestKg = Math.max(s.bestKg, f.kg);
  s.collection[sp.id] = (s.collection[sp.id] || 0) + 1;
  s.mode = 'caught'; s.fish = { ...f, x: 512, y: 330 };
  s.bobber = { x: 574, y: 322, flying: false, tx: 574, ty: 322 };
  splash(520, SURFACE + 8, 20, 1); sound('caught');
  say(`Catch #${s.caughtCount} counted: ${sp.name}, ${f.kg.toFixed(1)} kg, worth ${f.coins}¢!`);
  advance(FIGHT_MINUTES);
}
function loseFish(reason) {
  s.mode = 'lost'; s.fish = null; s.bobber = null; s.shake = 4;
  sound('snap');
  say(reason);
  advance(FIGHT_MINUTES);
}
function endDay() {
  s.clock = Math.min(s.clock, DAY_END);
  s.mode = 'ended'; s.panel = null;
  say('19:00 — the ledger closes for today.');
}
function nextDay() {
  const keep = { coins: s.coins, gear: s.gear, baitStock: s.baitStock, collection: s.collection, day: s.day + 1, muted: s.muted };
  s = newDay(seed + keep.day * 101);
  Object.assign(s, keep);
  say(`Day ${s.day} — first light. The lake is yours again.`);
}
function togglePanel(panel) {
  if (s.mode === 'fight' || s.mode === 'bite') return;
  s.panel = s.panel === panel ? null : panel;
  if (s.panel === 'shop') { s.returnMode = ['aim', 'caught', 'lost'].includes(s.mode) ? s.mode : 'aim'; s.mode = 'shop'; }
  else if (s.mode === 'shop' || s.mode === 'log') s.mode = s.returnMode || 'aim';
  if (s.panel === 'log' && s.mode !== 'caught') { s.returnMode = s.mode; }
}
function cycleBait() {
  for (let step = 1; step <= BAITS.length; step++) {
    const next = (s.bait + step) % BAITS.length;
    if (next === 0 || s.baitStock[next] > 0) {
      s.bait = next;
      say(`Bait: ${BAITS[next].name}${next ? ` (${s.baitStock[next]} left)` : ' (unlimited)'}`);
      return;
    }
  }
}
function doAction(hit) {
  if (!hit) return;
  if (hit.action === 'spot') { s.spot = hit.index; say(`${SPOTS[hit.index].name} — ${SPOTS[hit.index].note}`); }
  else if (hit.action === 'bait') cycleBait();
  else if (hit.action === 'log' || hit.action === 'shop') togglePanel(hit.action);
  else if (hit.action === 'newDay') nextDay();
  else if (hit.action === 'sell') {
    if (s.dayValue > 0) {
      s.coins += s.dayValue; sound('coin');
      say(`Sold ${s.caughtCount} fish for ${s.dayValue}¢. The day is banked.`);
      s.log = []; s.caughtCount = 0; s.dayValue = 0; s.bestKg = 0; s.lastCatch = null;
    } else { sound('deny'); say('Nothing to sell yet.'); }
  } else if (hit.action === 'buyBait') {
    const bait = BAITS[hit.index];
    if (hit.index === 0) { s.bait = 0; say('Bait: Garden Worm (unlimited)'); }
    else if (s.coins >= bait.price) {
      s.coins -= bait.price; s.baitStock[hit.index] += 1; s.bait = hit.index; sound('coin');
      say(`Bought ${bait.name}. ${s.baitStock[hit.index]} in the tin.`);
    } else { sound('deny'); say(`Not enough coins for ${bait.name} (${bait.price}¢).`); }
  } else if (hit.action === 'buyGear') {
    const gear = GEAR.find(g => g.id === hit.index), lvl = s.gear[gear.id];
    if (lvl >= 3) { sound('deny'); say(`${gear.name} is already the finest there is.`); }
    else if (s.coins >= gear.prices[lvl + 1]) {
      s.coins -= gear.prices[lvl + 1]; s.gear[gear.id] += 1; sound('coin');
      say(`${gear.name} upgraded to ${gear.levels[lvl + 1]}!`);
    } else { sound('deny'); say(`Not enough coins — ${gear.levels[lvl + 1]} costs ${gear.prices[lvl + 1]}¢.`); }
  }
}

function press() {
  if (s.mode === 'aim') startCharge();
  else if (s.mode === 'bite') hookFish();
  else if (s.mode === 'caught' || s.mode === 'lost') { s.mode = 'aim'; s.fish = null; s.bobber = null; s.power = 0; say(''); }
}
function release() { if (s.mode === 'charging') releaseCast(); }

function update(dt) {
  if (s.paused) return;
  s.t += dt;
  s.shake = Math.max(0, s.shake - dt * 14);
  for (const p of s.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt * 1.15; }
  s.splash = s.splash.filter(p => p.life > 0 && p.y < SURFACE + 26);
  if (s.frozen) return;
  // weather drifts through the day
  s.weatherTimer += dt;
  if (s.weatherTimer > 75) { s.weatherTimer = 0; s.weather = Math.floor(s.rng() * WEATHERS.length); say(`Weather turns: ${WEATHERS[s.weather].name}.`); }
  if (s.message && s.t - s.messageAt > 6 && ['aim', 'waiting'].includes(s.mode)) s.message = '';

  if (s.mode === 'aim') {
    // keyboard aiming, for players who never touch the mouse
    const aimSpeed = 340 * dt;
    if (keys.has('arrowleft') || keys.has('a')) s.aimX = Math.max(470, s.aimX - aimSpeed);
    if (keys.has('arrowright') || keys.has('d')) s.aimX = Math.min(1210, s.aimX + aimSpeed);
    if (keys.has('arrowup') || keys.has('w')) s.aimY = Math.max(SURFACE + 16, s.aimY - aimSpeed * 0.6);
    if (keys.has('arrowdown')) s.aimY = Math.min(560, s.aimY + aimSpeed * 0.6);
  } else if (s.mode === 'charging') {
    s.power += s.powerDir * dt * 0.85;
    if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
    if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
  } else if (s.mode === 'casting' && s.bobber) {
    const b = s.bobber; b.t += dt;
    const k = Math.min(1, b.t / b.dur);
    b.x = b.sx + (b.tx - b.sx) * k;
    b.y = b.sy + (b.ty - b.sy) * k - Math.sin(k * Math.PI) * (150 + s.power * 90);
    b.vx = (b.tx - b.sx) / b.dur; b.vy = (b.ty - b.sy) / b.dur - Math.cos(k * Math.PI) * 160;
    if (k >= 1) landBobber();
  } else if (s.mode === 'waiting') {
    if (s.t > s.biteAt - 1.6 && s.nibbles < 2 && s.rng() < dt * 0.9) {
      s.nibbles += 1; sound('nibble'); splash(s.bobber.x, SURFACE + 8, 5, 0.45);
      say('A nibble… not yet. Wait for the “!”');
    }
    if (s.t >= s.biteAt) {
      s.mode = 'bite'; s.biteWindow = 0.95 + s.gear.reel * 0.08;
      splash(s.bobber.x, SURFACE + 8, 18, 1); sound('bite'); s.shake = 3;
      say('BITE! Strike now — Space or click!');
    }
  } else if (s.mode === 'bite') {
    s.biteWindow -= dt;
    if (s.biteWindow <= 0) {
      s.mode = 'aim'; s.bobber = null;
      say('Too slow — it stole the bait and slipped away.');
      advance(CAST_MINUTES);
    }
  } else if (s.mode === 'fight' && s.fish) {
    const sp = SPECIES[s.fish.sp];
    const strength = sp.fight * (0.55 + s.fish.kg / sp.maxKg * 0.75);
    // surges: the fish lunges left or right; lean against it
    s.surgeTimer -= dt;
    if (s.surgeTimer <= 0 && s.surge <= 0) {
      s.surge = 0.9 + s.rng() * 0.7; s.surgeDir = s.rng() < 0.5 ? -1 : 1;
      splash(s.fish.x + 70, SURFACE + 8, 12, 1); sound('splash');
    }
    if (s.surge > 0) s.surge -= dt; else s.surgeTimer = Math.max(s.surgeTimer, 0);
    if (s.surge <= 0 && s.surgeTimer <= 0) s.surgeTimer = 1.6 + s.rng() * 2.2 / (0.5 + strength);
    s.lean = (keys.has('arrowleft') || keys.has('a') ? -1 : 0) + (keys.has('arrowright') || keys.has('d') ? 1 : 0);
    const leaningRight = s.surge > 0 && s.lean === -s.surgeDir;
    const leaningWrong = s.surge > 0 && s.lean === s.surgeDir;
    const reeling = holding || keys.has(' ');
    let dTension = -0.34;                                   // line eases when you rest
    if (reeling) dTension += 0.52 - s.gear.reel * 0.05;     // reeling loads the line
    if (s.surge > 0) dTension += strength * (leaningRight ? 0.1 : leaningWrong ? 0.85 : 0.48);
    s.tension = Math.max(0, Math.min(1.08, s.tension + dTension * dt));
    // progress: green tension + reeling brings it in; slack lets it run
    if (reeling && s.tension > 0.2 && s.tension < 0.86) {
      s.distance -= dt * (0.085 + s.gear.reel * 0.016) * (leaningRight ? 1.5 : 1);
      s.fish.stamina -= dt * 0.05;
      if (s.rng() < dt * 9) sound('reel');
    } else if (s.tension <= 0.14) {
      s.distance += dt * 0.045 * strength;                  // it takes line back
    }
    s.fish.x = 470 + s.distance * 560 + Math.sin(s.t * 3.1) * 16;
    s.fish.y = SURFACE + 44 + Math.sin(s.t * 5.2) * 9;
    if (s.rng() < dt * 5) splash(s.fish.x + 70, SURFACE + 8, 6, 0.8);
    // danger / slack clocks, softened by better line
    s.danger = s.tension > 0.92 ? s.danger + dt : Math.max(0, s.danger - dt * 2);
    s.slack = s.tension < 0.08 ? s.slack + dt : Math.max(0, s.slack - dt * 2);
    if (s.danger > 0.55 + s.gear.line * 0.22) loseFish('SNAP! The line parted in the red. Ease off sooner.');
    else if (s.slack > 1.7) loseFish('Slack line — the hook shook free and it was gone.');
    else if (s.distance <= 0.02) landFish();
  }
}

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${W * scale}px`; canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas); fitCanvas();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointermove', e => { const p = toGame(e); s.aimX = p.x; s.aimY = p.y; });
canvas.addEventListener('pointerdown', e => {
  const p = toGame(e); s.aimX = p.x; s.aimY = p.y;
  const hit = [...(s.hits || [])].reverse().find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  if (hit) { doAction(hit); return; }
  holding = true; press();
});
addEventListener('pointerup', () => { holding = false; release(); });

addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) e.preventDefault();
  if (e.repeat) return;
  keys.add(key);
  if (key === ' ') { holding = true; press(); }
  else if (key >= '1' && key <= '4') doAction({ action: 'spot', index: Number(key) - 1 });
  else if (key === 'b') cycleBait();
  else if (key === 'l') togglePanel('log');
  else if (key === 's') togglePanel('shop');
  else if (key === 'h') { s.returnMode = s.mode === 'help' ? s.returnMode : s.mode; s.mode = s.mode === 'help' ? (s.returnMode || 'aim') : 'help'; }
  else if (key === 'escape') { s.panel = null; if (['shop', 'log', 'help'].includes(s.mode)) s.mode = s.returnMode || 'aim'; }
  else if (key === 'p') s.paused = !s.paused;
  else if (key === 'm') { s.muted = !s.muted; say(s.muted ? 'Sound off.' : 'Sound on.'); }
  else if (key === 'r' && s.mode === 'waiting') { s.mode = 'aim'; s.bobber = null; say('Reeled in. Cast again when ready.'); advance(4); }
  else if (key === 'e' && s.mode !== 'ended') endDay();
  else if (key === 'n' && s.mode === 'ended') nextDay();
  else if (key === 'enter' && s.mode === 'ended') nextDay();
});
addEventListener('keyup', e => {
  const key = e.key.toLowerCase();
  keys.delete(key);
  if (key === ' ') { holding = false; release(); }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(ctx, s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
