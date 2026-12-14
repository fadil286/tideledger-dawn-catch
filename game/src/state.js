// Game state: one dawn-to-dusk day on the lake, plus the deterministic
// screenshot scenes (?shot=1..4) the entry's own screenshots are taken from.
import { SPECIES, BAITS, DAY_START } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newDay(seed = 7) {
  return {
    seed, rng: makeRng(seed), t: 0, frozen: false,
    mode: 'aim',            // aim | charging | casting | waiting | bite | fight | caught | lost | shop | log | ended | help
    returnMode: 'aim',
    clock: DAY_START, day: 1, weather: 0, weatherTimer: 0,
    coins: 40, spot: 1, bait: 0,
    baitStock: BAITS.map(b => b.stock),
    gear: { rod: 0, reel: 0, line: 0 },
    aimX: 880, aimY: 430, power: 0, powerDir: 1,
    bobber: null, castAnim: 0, splash: [],
    biteAt: 0, biteWindow: 0, nibbles: 0,
    fish: null, tension: 0, distance: 0, surge: 0, surgeDir: 0, danger: 0, slack: 0, lean: 0,
    log: [], caughtCount: 0, dayValue: 0, bestKg: 0,
    collection: {}, lastCatch: null, message: '', messageAt: 0,
    panel: null,            // 'log' | 'shop' | null
    paused: false, muted: false, shake: 0,
    swimmers: Array.from({ length: 9 }, (_, i) => ({
      x: 420 + (i * 97) % 780, y: 470 + (i * 53) % 190, sp: i % SPECIES.length,
      dir: i % 2 ? -1 : 1, phase: i * 1.7, size: 0.55 + (i % 4) * 0.16,
    })),
  };
}

function seedCatch(state, spIndex, kg, coins, when) {
  const sp = SPECIES[spIndex];
  const entry = { name: sp.name, latin: sp.latin, kg, coins, when, rarity: sp.rarity, sp: spIndex };
  state.log.push(entry);
  state.caughtCount += 1;
  state.dayValue += coins;
  state.bestKg = Math.max(state.bestKg, kg);
  state.collection[sp.id] = (state.collection[sp.id] || 0) + 1;
  return entry;
}

// The four screenshot scenes: real game states, frozen at a readable instant.
export function applyShot(state, shot) {
  state.frozen = true;
  if (shot === '1') {                       // the cast, mid-flight at first light
    state.mode = 'casting'; state.clock = 6.2; state.spot = 1; state.power = 0.78;
    state.castAnim = 0.55;
    state.bobber = { x: 742, y: 268, vx: 260, vy: -40, flying: true, tx: 918, ty: 438 };
    state.message = 'Cast! Aim for the sunken logs…';
  } else if (shot === '2') {                // hooked: fish on the line, tension rising
    state.mode = 'fight'; state.clock = 7.05; state.spot = 1; state.weather = 1;
    seedCatch(state, 0, 0.7, 16, '06:12'); seedCatch(state, 2, 1.4, 44, '06:41');
    state.coins = 40;
    state.fish = { sp: 2, kg: 2.1, coins: 71, stamina: 0.55, x: 905, y: 452, dir: -1, surge: 1 };
    state.bobber = { x: 905, y: 438, flying: false, tx: 905, ty: 438 };
    state.tension = 0.68; state.distance = 0.42; state.surge = 1; state.surgeDir = -1; state.lean = -1;
    state.message = 'HOOKED! Amber Trout — lean ◀ against the surge, ease off in the red!';
  } else if (shot === '3') {                // the catch counted, ledger open
    state.mode = 'caught'; state.clock = 9.4; state.spot = 3; state.weather = 0; state.panel = 'log';
    seedCatch(state, 0, 0.7, 16, '06:12'); seedCatch(state, 2, 1.4, 44, '06:41');
    seedCatch(state, 3, 2.8, 88, '07:58'); seedCatch(state, 1, 0.4, 11, '08:37');
    state.lastCatch = seedCatch(state, 7, 2.3, 342, '09:24');
    state.coins = 40;
    state.fish = { sp: 7, kg: 2.3, coins: 342, stamina: 0, x: 512, y: 330, dir: 1, surge: 0 };
    state.bobber = { x: 512, y: 318, flying: false, tx: 512, ty: 318 };
    state.message = 'Catch #5 counted in the ledger!';
  } else if (shot === '4') {                // the shop: what the day was worth
    state.mode = 'shop'; state.clock = 17.6; state.spot = 2; state.weather = 2; state.panel = 'shop';
    seedCatch(state, 0, 0.7, 16, '06:12'); seedCatch(state, 2, 1.4, 44, '06:41');
    seedCatch(state, 3, 2.8, 88, '07:58'); seedCatch(state, 4, 3.6, 172, '11:20');
    seedCatch(state, 5, 4.9, 268, '15:47'); seedCatch(state, 2, 1.9, 61, '16:58');
    state.coins = 128; state.bait = 2; state.baitStock = [99, 4, 3, 1];
    state.gear = { rod: 1, reel: 1, line: 0 };
    state.message = 'Sell the day, buy tomorrow’s bait.';
  }
  return state;
}
