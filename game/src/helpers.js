// Small canvas helpers shared by the scene renderer and the panels.

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = 'rgba(10,26,40,0.82)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 16);
  ctx.strokeStyle = 'rgba(255,233,184,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function text(ctx, str, x, y, size = 18, color = '#fff7e6', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function chip(ctx, x, y, label, value, accent = '#ffd76b') {
  const w = 30 + Math.max(label.length * 8.5, value.length * 10.5);
  roundRect(ctx, x, y, w, 46, 12);
  ctx.fillStyle = 'rgba(8,24,38,0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, label, x + 14, y + 14, 11, 'rgba(255,247,230,0.72)', 'left', 800);
  text(ctx, value, x + 14, y + 33, 17, accent, 'left', 800);
  return w;
}

export function bar(ctx, x, y, w, h, frac, fill, track = 'rgba(255,255,255,0.18)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = track;
  ctx.fill();
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function lerp(a, b, t) { return a + (b - a) * t; }

export function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixHex(a, b, t) {
  const ca = hexRgb(a); const cb = hexRgb(b);
  return `rgb(${ca.map((v, i) => Math.round(lerp(v, cb[i], t))).join(',')})`;
}
