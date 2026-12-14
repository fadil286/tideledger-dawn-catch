// Drawing each species so it looks like itself: body plan, stripes, fins, whiskers.
// drawFish(ctx, species, x, y, length, dir, wiggle, alpha)
import { SPECIES } from './config.js';

export function drawFish(ctx, spIndex, x, y, len, dir = 1, wiggle = 0, alpha = 1) {
  const sp = SPECIES[spIndex];
  const h = len * (sp.id === 'glass-eel' ? 0.16 : sp.id === 'channel-pike' ? 0.24 : 0.38);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const bend = Math.sin(wiggle) * len * 0.06;

  // tail fin, forked, sweeping with the wiggle
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, bend * 0.4);
  ctx.quadraticCurveTo(-len * 0.66, -h * 0.85 + bend, -len * 0.7, -h * 0.7 + bend);
  ctx.quadraticCurveTo(-len * 0.58, bend, -len * 0.7, h * 0.7 + bend);
  ctx.quadraticCurveTo(-len * 0.66, h * 0.85 + bend, -len * 0.42, bend * 0.4);
  ctx.fill();

  // body: a tapered leaf, head to the right
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.55, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -h * 0.55, -len * 0.1, -h * 0.42 + bend * 0.3);
  ctx.quadraticCurveTo(-len * 0.4, -h * 0.3 + bend * 0.5, -len * 0.46, bend * 0.4);
  ctx.quadraticCurveTo(-len * 0.4, h * 0.3 + bend * 0.5, -len * 0.1, h * 0.42 + bend * 0.3);
  ctx.quadraticCurveTo(len * 0.28, h * 0.55, len * 0.5, 0);
  ctx.fill();

  // species markings
  ctx.save();
  ctx.clip();
  if (sp.id === 'dawn-perch' || sp.id === 'channel-pike') {
    ctx.fillStyle = sp.stripe; ctx.globalAlpha = alpha * 0.55;
    for (let i = 0; i < 5; i++) {
      const bx = len * (0.3 - i * 0.16);
      ctx.beginPath();
      ctx.moveTo(bx, -h * 0.55); ctx.lineTo(bx - len * 0.05, h * 0.55);
      ctx.lineTo(bx - len * 0.11, h * 0.55); ctx.lineTo(bx - len * 0.06, -h * 0.55);
      ctx.fill();
    }
  } else if (sp.id === 'amber-trout' || sp.id === 'sun-koi') {
    ctx.fillStyle = sp.id === 'sun-koi' ? '#ffffff' : sp.stripe;
    ctx.globalAlpha = alpha * (sp.id === 'sun-koi' ? 0.85 : 0.6);
    const spots = [[0.32,-0.2],[0.15,0.12],[0.02,-0.28],[-0.12,0.05],[-0.26,-0.15],[0.24,0.28],[-0.05,0.3]];
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.ellipse(len * sx, h * sy, len * 0.055, h * 0.16, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (sp.id === 'amber-trout') { // the amber band along the flank
      ctx.globalAlpha = alpha * 0.5; ctx.fillStyle = '#e8b34c';
      ctx.fillRect(-len * 0.5, -h * 0.09, len, h * 0.18);
    }
  } else if (sp.id === 'lily-carp' || sp.id === 'reed-dace') {
    ctx.strokeStyle = sp.stripe; ctx.globalAlpha = alpha * 0.4; ctx.lineWidth = Math.max(1, len * 0.012);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(len * (0.34 - i * 0.13), h * (-0.24 + r * 0.24), len * 0.07, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
  } else if (sp.id === 'glass-eel') {
    ctx.globalAlpha = alpha * 0.5; ctx.fillStyle = '#ffffff';
    ctx.fillRect(-len * 0.5, -h * 0.12, len, h * 0.24);
  }
  ctx.restore();
  ctx.globalAlpha = alpha;

  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.12, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.85, -len * 0.24, -h * 0.4 + bend * 0.3);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.32, len * 0.12, -h * 0.42);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(len * 0.16, h * 0.28, len * 0.11, h * 0.2, 0.7 + Math.sin(wiggle * 1.3) * 0.25, 0, Math.PI * 2);
  ctx.fill();

  // gill curve, eye, mouth
  ctx.strokeStyle = 'rgba(20,30,35,0.45)'; ctx.lineWidth = Math.max(1.2, len * 0.014);
  ctx.beginPath(); ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.14, len * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202a'; ctx.beginPath(); ctx.arc(len * 0.395, -h * 0.14, len * 0.026, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,35,0.6)';
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.06, len * 0.035, 0.4, 2.2); ctx.stroke();

  if (sp.id === 'moon-catfish') { // whiskers
    ctx.strokeStyle = sp.belly; ctx.lineWidth = Math.max(1.2, len * 0.012);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, h * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.62, h * (0.3 + i * 0.22) * s, len * 0.78, h * (0.18 + i * 0.3) * s + bend);
      ctx.stroke();
    }
  }
  if (sp.id === 'sun-koi') { // a small sun disc on the flank
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(len * 0.02, -h * 0.05, len * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = Math.max(1.4, len * 0.016);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + wiggle * 0.05;
      ctx.beginPath();
      ctx.moveTo(len * 0.02 + Math.cos(a) * len * 0.085, -h * 0.05 + Math.sin(a) * len * 0.085);
      ctx.lineTo(len * 0.02 + Math.cos(a) * len * 0.12, -h * 0.05 + Math.sin(a) * len * 0.12);
      ctx.stroke();
    }
  }
  ctx.restore();
}
