// Procedural sound: no audio files, just a small WebAudio loom —
// plops, splashes, reel clicks and a soft dawn chord when a fish lands.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination); osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.06, freq = 900, delay = 0) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx = {
  cast()  { noise(0.35, 0.05, 1400); tone(520, 0.3, 'sine', 0.03, 180); },
  plop()  { tone(340, 0.16, 'sine', 0.09, 90); noise(0.12, 0.04, 700); },
  nibble(){ tone(880, 0.07, 'triangle', 0.05); },
  bite()  { tone(1175, 0.12, 'triangle', 0.1); tone(1568, 0.18, 'triangle', 0.1, null, 0.09); noise(0.25, 0.07, 800); },
  reel()  { tone(1900 + Math.random() * 500, 0.03, 'square', 0.015); },
  splash(){ noise(0.4, 0.09, 650); },
  snap()  { tone(1500, 0.2, 'sawtooth', 0.07, 220); },
  caught(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.07, null, i * 0.09)); noise(0.3, 0.05, 600); },
  coin()  { tone(1319, 0.1, 'square', 0.04); tone(1760, 0.16, 'square', 0.04, null, 0.07); },
  deny()  { tone(196, 0.18, 'triangle', 0.07, 147); },
};
