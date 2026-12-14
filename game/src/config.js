// Tideledger — Dawn Catch: the lake's ledger of species, spots, baits and weather.
// Every number the day is worth comes from these tables, so a catch can be read at a glance.

export const DAY_START = 5.5;          // 05:30, first light on the water
export const DAY_END = 19.0;           // 19:00, the ledger closes
export const CAST_MINUTES = 14;        // one cast, waited out properly
export const FIGHT_MINUTES = 9;        // a landed (or lost) fish

export const SPECIES = [
  { id:'dawn-perch',   name:'Dawn Perch',    latin:'Perca aurora',      minKg:0.2, maxKg:1.1, coins:14,  rarity:'Common',   body:'#e8a34c', belly:'#f7dfae', fin:'#b95f2e', stripe:'#8a4a24', fight:0.35, spots:[0,1,3], baits:[0,1] },
  { id:'reed-dace',    name:'Reed Dace',     latin:'Leuciscus calamus', minKg:0.1, maxKg:0.6, coins:9,   rarity:'Common',   body:'#b9c9c4', belly:'#eef3ec', fin:'#7d9791', stripe:'#5f7f78', fight:0.25, spots:[0,3],   baits:[0,1] },
  { id:'amber-trout',  name:'Amber Trout',   latin:'Salmo electrum',    minKg:0.5, maxKg:2.6, coins:34,  rarity:'Uncommon', body:'#c98a4b', belly:'#f3d9a7', fin:'#8a4f2a', stripe:'#6e3c1f', fight:0.62, spots:[1,2],   baits:[1,2] },
  { id:'lily-carp',    name:'Lily Carp',     latin:'Cyprinus nymphaea', minKg:0.8, maxKg:4.2, coins:42,  rarity:'Uncommon', body:'#a8a06a', belly:'#e6dfba', fin:'#6f6a42', stripe:'#55502f', fight:0.7,  spots:[3,0],   baits:[0,3] },
  { id:'channel-pike', name:'Channel Pike',  latin:'Esox canalis',      minKg:1.2, maxKg:5.8, coins:68,  rarity:'Rare',     body:'#5d7d5a', belly:'#d8e2c2', fin:'#3c5638', stripe:'#2e452c', fight:0.88, spots:[2,1],   baits:[2,3] },
  { id:'moon-catfish', name:'Moon Catfish',  latin:'Silurus luna',      minKg:1.6, maxKg:7.4, coins:96,  rarity:'Rare',     body:'#5a6274', belly:'#c3c9d4', fin:'#39404f', stripe:'#2c323f', fight:0.95, spots:[2],     baits:[3,2] },
  { id:'glass-eel',    name:'Glass Eel',     latin:'Anguilla vitrea',   minKg:0.3, maxKg:1.4, coins:120, rarity:'Legendary',body:'#bfe3dd', belly:'#eefaf6', fin:'#7fb8ae', stripe:'#5b968c', fight:0.8,  spots:[2,3],   baits:[2] },
  { id:'sun-koi',      name:'Sun Koi',       latin:'Cyprinus solis',    minKg:0.9, maxKg:3.9, coins:180, rarity:'Legendary',body:'#e86a3c', belly:'#ffd9a8', fin:'#b23c1e', stripe:'#ffffff', fight:1.0,  spots:[3,1],   baits:[3] },
];

export const SPOTS = [
  { name:'Reed Shallows', note:'Perch & dace, quick bites',   depth:0.32, bite:1.25, rare:0.6 },
  { name:'Sunken Logs',   note:'Trout hide in the timber',    depth:0.55, bite:1.0,  rare:1.0 },
  { name:'Deep Channel',  note:'Pike, catfish, heavy line',   depth:0.85, bite:0.78, rare:1.7 },
  { name:'Lily Cove',     note:'Carp & the Sun Koi legend',   depth:0.45, bite:0.92, rare:1.25 },
];

export const BAITS = [
  { name:'Garden Worm',  price:0,  stock:99, lure:1.0,  rare:0.8,  blurb:'Honest, wriggly, free' },
  { name:'Cricket',      price:6,  stock:0,  lure:1.25, rare:1.0,  blurb:'Lively on the surface' },
  { name:'Glow Minnow',  price:16, stock:0,  lure:1.15, rare:1.8,  blurb:'Shines in deep water' },
  { name:'Royal Paste',  price:28, stock:0,  lure:1.35, rare:2.3,  blurb:'The old keeper’s recipe' },
];

export const GEAR = [
  { id:'rod',  name:'Willow Rod',    levels:['Bamboo','Willow','Carbon','Dawnwood'], prices:[0,60,150,320], blurb:'Longer, truer casts' },
  { id:'reel', name:'Brass Reel',    levels:['Tin','Brass','Tide','Ledger'],       prices:[0,55,140,300], blurb:'Steadier reeling' },
  { id:'line', name:'Silk Line',     levels:['Twine','Silk','Braided','Moonthread'],prices:[0,50,130,280], blurb:'Holds under tension' },
];

export const WEATHERS = [
  { name:'Still Dawn', icon:'☀', bite:1.1,  tint:'#ffd9a0' },
  { name:'Light Breeze', icon:'≋', bite:1.0, tint:'#cfe8dd' },
  { name:'Soft Rain',  icon:'☂', bite:1.3,  tint:'#a9c6d8' },
  { name:'Mist',       icon:'☁', bite:0.9,  tint:'#e8e4d8' },
];

export function formatClock(hours) {
  const h = Math.floor(hours), m = Math.floor((hours - h) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
export function dayPhase(hours) {
  if (hours < 7.5) return 'First light';
  if (hours < 11) return 'Morning rise';
  if (hours < 15) return 'Midday lull';
  if (hours < 17.5) return 'Afternoon drift';
  return 'Golden hour';
}
export function phaseBite(hours) { // fish feed at the edges of the day
  if (hours < 7.5 || hours > 17) return 1.35;
  if (hours > 11 && hours < 15) return 0.72;
  return 1.0;
}
