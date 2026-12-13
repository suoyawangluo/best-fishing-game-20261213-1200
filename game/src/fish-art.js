// Fish portraits, drawn from each species' colours and pattern so a perch
// never looks like a pike: stripes, spots, scales, embers, whiskers, a row of
// lanterns. Used for ambient fish, the hooked fish and the catch card.

export function drawFish(ctx, species, x, y, size, dir, wobble, opts = {}) {
  const L = 92 * size;          // body length
  const H = L * (species.id === 'eel' ? 0.2 : species.id === 'carp' || species.id === 'koi' ? 0.46 : 0.38);
  const tailSwing = Math.sin(wobble) * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.glow) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, L * 0.95);
    g.addColorStop(0, 'rgba(140,255,225,0.4)');
    g.addColorStop(1, 'rgba(140,255,225,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, L * 0.95, 0, Math.PI * 2); ctx.fill();
  }

  // Tail fin, swinging with the swim.
  ctx.save();
  ctx.translate(-L * 0.42, 0);
  ctx.rotate(tailSwing);
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-L * 0.28, -H * 0.58, -L * 0.32, -H * 0.8);
  ctx.quadraticCurveTo(-L * 0.18, 0, -L * 0.32, H * 0.8);
  ctx.quadraticCurveTo(-L * 0.28, H * 0.58, 0, 0);
  ctx.fill();
  ctx.restore();

  // Body: a tapered almond, nose to the right.
  const bodyGrad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  bodyGrad.addColorStop(0, species.body);
  bodyGrad.addColorStop(0.62, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.bezierCurveTo(L * 0.3, -H * 0.58, -L * 0.18, -H * 0.52, -L * 0.46, -H * 0.14);
  ctx.quadraticCurveTo(-L * 0.5, 0, -L * 0.46, H * 0.14);
  ctx.bezierCurveTo(-L * 0.18, H * 0.52, L * 0.3, H * 0.58, L * 0.52, 0);
  ctx.fill();

  // Dorsal fin.
  ctx.fillStyle = species.fin;
  ctx.globalAlpha *= 0.9;
  ctx.beginPath();
  ctx.moveTo(L * 0.12, -H * 0.42);
  ctx.quadraticCurveTo(-L * 0.05, -H * 0.92, -L * 0.3, -H * 0.4);
  ctx.quadraticCurveTo(-L * 0.08, -H * 0.3, L * 0.12, -H * 0.42);
  ctx.fill();
  ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;

  drawPattern(ctx, species, L, H, wobble);

  // Pectoral fin, rowing.
  ctx.save();
  ctx.translate(L * 0.18, H * 0.16);
  ctx.rotate(0.5 + Math.sin(wobble * 1.4) * 0.35);
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.ellipse(-L * 0.09, H * 0.14, L * 0.13, H * 0.2, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gill curve, eye, mouth.
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = Math.max(1.4, size * 2);
  ctx.beginPath();
  ctx.arc(L * 0.26, 0, H * 0.4, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.14, Math.max(3, L * 0.055), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202c';
  ctx.beginPath(); ctx.arc(L * 0.375, -H * 0.14, Math.max(1.8, L * 0.03), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.beginPath();
  if (opts.openMouth) { ctx.arc(L * 0.47, H * 0.05, L * 0.055, 0, Math.PI * 2); ctx.fillStyle = '#5c2e35'; ctx.fill(); }
  else { ctx.moveTo(L * 0.52, H * 0.04); ctx.quadraticCurveTo(L * 0.42, H * 0.14, L * 0.34, H * 0.1); ctx.stroke(); }
  ctx.restore();
}

function drawPattern(ctx, species, L, H, wobble) {
  ctx.save();
  // Clip to the body almond so markings never spill into the water.
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.bezierCurveTo(L * 0.3, -H * 0.58, -L * 0.18, -H * 0.52, -L * 0.46, -H * 0.14);
  ctx.quadraticCurveTo(-L * 0.5, 0, -L * 0.46, H * 0.14);
  ctx.bezierCurveTo(-L * 0.18, H * 0.52, L * 0.3, H * 0.58, L * 0.52, 0);
  ctx.clip();

  if (species.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(90,45,20,0.5)';
    for (let i = 0; i < 5; i++) {
      const x = L * (0.22 - i * 0.15);
      ctx.beginPath();
      ctx.moveTo(x, -H * 0.55); ctx.lineTo(x - L * 0.05, H * 0.3); ctx.lineTo(x - L * 0.11, H * 0.3); ctx.lineTo(x - L * 0.06, -H * 0.55);
      ctx.fill();
    }
  } else if (species.pattern === 'spots' || species.pattern === 'embers') {
    ctx.fillStyle = species.pattern === 'embers' ? 'rgba(255,190,90,0.85)' : 'rgba(230,245,200,0.75)';
    for (let i = 0; i < 26; i++) {
      const px = L * (0.35 - ((i * 37) % 80) / 100);
      const py = H * (((i * 53) % 70) / 100 - 0.35);
      ctx.beginPath(); ctx.arc(px, py, L * 0.022 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
    if (species.pattern === 'embers') {
      ctx.fillStyle = 'rgba(120,40,25,0.55)';
      ctx.fillRect(-L * 0.5, -H * 0.08, L, H * 0.13);
    }
  } else if (species.pattern === 'scales' || species.pattern === 'plates') {
    ctx.strokeStyle = species.pattern === 'plates' ? 'rgba(40,32,60,0.65)' : 'rgba(140,100,30,0.45)';
    ctx.lineWidth = Math.max(1.2, L * 0.014);
    const rows = species.pattern === 'plates' ? 3 : 5;
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < 8; i++) {
        const px = L * (0.34 - i * 0.11) + (r % 2) * L * 0.05;
        const py = H * (-0.34 + r * (0.68 / rows));
        ctx.beginPath(); ctx.arc(px, py, L * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
  } else if (species.pattern === 'lanterns') {
    for (let i = 0; i < 7; i++) {
      const px = L * (0.34 - i * 0.13);
      const pulse = 0.75 + Math.sin(wobble * 2 + i) * 0.25;
      const g = ctx.createRadialGradient(px, 0, 1, px, 0, L * 0.09);
      g.addColorStop(0, `rgba(190,255,235,${0.95 * pulse})`);
      g.addColorStop(1, 'rgba(120,255,220,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, 0, L * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#eafff8';
      ctx.beginPath(); ctx.arc(px, 0, L * 0.025, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'blush') {
    ctx.fillStyle = 'rgba(229,110,150,0.55)';
    ctx.beginPath(); ctx.ellipse(L * 0.05, -H * 0.05, L * 0.3, H * 0.34, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-L * 0.28, H * 0.12, L * 0.16, H * 0.2, 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (species.pattern === 'shine') {
    const g = ctx.createLinearGradient(-L * 0.5, 0, L * 0.5, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-L * 0.5, -H * 0.16, L, H * 0.2);
  } else if (species.pattern === 'whiskers') {
    ctx.strokeStyle = 'rgba(230,238,250,0.8)';
    ctx.lineWidth = Math.max(1.4, L * 0.016);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.48, H * 0.08 * s);
      ctx.quadraticCurveTo(L * 0.66, H * 0.3 * s, L * 0.6, H * 0.62 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}
