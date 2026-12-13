// HUD, catch card, shop and day ledger. The creel panel is always on screen:
// a catch is counted the moment it lands, and the day's worth is never hidden.

import { BAITS, GEAR, RARITY_COLOR, SPOTS } from './species.js';
import { VIEW } from './world.js';
import { bar, chip, panel, roundRect, text } from './helpers.js';
import { drawFish } from './fish-art.js';

export function drawHud(ctx, world) {
  // Top-left: where, when, what is on the hook.
  let x = 18;
  x += chip(ctx, x, 16, 'SPOT  [1/2/3]', `${world.spot.name}`) + 10;
  x += chip(ctx, x, 16, 'TIME  [T]', world.phase.name, '#ffb36b') + 10;
  x += chip(ctx, x, 16, 'BAIT  [Q/E]', `${world.bait.icon} ${world.bait.name}`, '#a8f0c8') + 10;
  chip(ctx, x, 16, 'COINS', `◉ ${world.coins}`, '#ffd76b');

  drawCreelPanel(ctx, world);
  drawMessageBar(ctx, world);
  if (world.state === 'charging') drawCharge(ctx, world);
  if (world.state === 'fight' && world.fight) drawFightMeter(ctx, world);
  if (world.state === 'bite') drawBiteMark(ctx, world);
}

function drawCreelPanel(ctx, world) {
  const w = 252; const x = VIEW.w - w - 18; const y = 16;
  panel(ctx, x, y, w, 150);
  text(ctx, '🧺 CREEL', x + 16, y + 24, 16, '#ffe9b8', 'left', 900);
  text(ctx, `${world.creel.length} fish`, x + w - 16, y + 24, 17, '#ffffff', 'right', 900);
  text(ctx, `Day worth  ◉ ${world.dayWorth}`, x + 16, y + 50, 16, '#ffd76b', 'left', 800);
  text(ctx, `caught ${world.totalCaught} · best ${world.bestKg ? world.bestKg.toFixed(2) + ' kg' : '—'}`, x + 16, y + 72, 13, 'rgba(255,247,230,0.75)');
  const recent = world.log.slice(0, 3);
  if (!recent.length) text(ctx, 'No catch yet — the cove is waiting.', x + 16, y + 102, 13.5, 'rgba(255,247,230,0.8)');
  recent.forEach((f, i) => {
    const yy = y + 98 + i * 19;
    ctx.fillStyle = RARITY_COLOR[f.species.rarity];
    ctx.beginPath(); ctx.arc(x + 22, yy, 4.5, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${f.species.name}  ${f.kg.toFixed(2)}kg`, x + 34, yy, 13.5, '#fff7e6');
    text(ctx, `◉${f.coins}`, x + w - 16, yy, 13.5, '#ffd76b', 'right', 800);
  });
  // Day goal, under the creel.
  const gy = y + 162;
  panel(ctx, x, gy, w, 64, 'rgba(10,26,40,0.66)');
  text(ctx, 'DAY GOAL', x + 16, gy + 17, 11, 'rgba(255,247,230,0.7)', 'left', 900);
  text(ctx, `◉150 day  ${world.dayWorth >= 150 ? '✓' : ''}`, x + 16, gy + 40, 14.5, world.dayWorth >= 150 ? '#8fe3a8' : '#fff7e6', 'left', 800);
  text(ctx, `Moon Carp  ${world.goalCarp ? '✓' : '○'}`, x + w - 16, gy + 40, 14.5, world.goalCarp ? '#8fe3a8' : '#fff7e6', 'right', 800);
}

function drawMessageBar(ctx, world) {
  const w = 860; const x = (VIEW.w - w) / 2; const y = VIEW.h - 58;
  panel(ctx, x, y, w, 44, 'rgba(8,22,36,0.78)');
  text(ctx, world.message, VIEW.w / 2, y + 22, 16.5, '#fff7e6', 'center', 700);
}

export function drawControlsHint(ctx, world) {
  const hints = world.state === 'ready'
    ? 'HOLD Space / mouse: charge cast · 1/2/3 spot · Q/E bait · T time · B shop · L log'
    : world.state === 'fight'
      ? 'HOLD Space / mouse: reel · RELEASE during a surge · keep tension in the green'
      : 'SPACE / click: strike on the bite · B shop · L log';
  text(ctx, hints, VIEW.w / 2, VIEW.h - 74, 13, 'rgba(255,247,230,0.85)', 'center', 700);
}

function drawCharge(ctx, world) {
  const w = 420; const x = (VIEW.w - w) / 2; const y = 96;
  panel(ctx, x, y, w, 74);
  text(ctx, 'CAST POWER — release to throw', VIEW.w / 2, y + 20, 14, '#ffe9b8', 'center', 900);
  // Zone bands: near / mid / far, so power is a choice, not a dice roll.
  const bx = x + 24; const bw = w - 48;
  const zones = [['NEAR', '#7fd4a8', 0.38], ['MID', '#ffd76b', 0.34], ['DEEP', '#c9a7ff', 0.28]];
  let zx = bx;
  for (const [label, color, frac] of zones) {
    ctx.fillStyle = color; ctx.globalAlpha = 0.32;
    ctx.fillRect(zx, y + 36, bw * frac, 18);
    ctx.globalAlpha = 1;
    text(ctx, label, zx + bw * frac / 2, y + 45, 11, '#10222f', 'center', 900);
    zx += bw * frac;
  }
  const px = bx + bw * (world.charge / 100);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(px, y + 30); ctx.lineTo(px - 7, y + 20); ctx.lineTo(px + 7, y + 20);
  ctx.fill();
  ctx.fillRect(px - 2, y + 34, 4, 24);
}

function drawFightMeter(ctx, world) {
  const f = world.fight;
  const w = 560; const x = (VIEW.w - w) / 2; const y = 84;
  panel(ctx, x, y, w, 104, f.phase === 'surge' ? 'rgba(64,16,22,0.86)' : 'rgba(10,26,40,0.84)');
  const title = f.phase === 'surge' ? '⚠ SURGE — LET IT RUN!' : f.phase === 'telegraph' ? 'It gathers itself…' : `FIGHTING — ${world.target.species.name}`;
  text(ctx, title, VIEW.w / 2, y + 20, 17, f.phase === 'surge' ? '#ff9d8a' : '#ffe9b8', 'center', 900);
  // Tension track with the perfect zone painted in.
  const bx = x + 28; const bw = w - 56; const by = y + 38;
  roundRect(ctx, bx, by, bw, 20, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  ctx.fillStyle = 'rgba(96,220,140,0.75)';
  ctx.fillRect(bx + bw * 0.45, by, bw * 0.35, 20);
  ctx.fillStyle = 'rgba(255,90,70,0.8)';
  ctx.fillRect(bx + bw * 0.92, by, bw * 0.08, 20);
  text(ctx, 'PERFECT', bx + bw * 0.625, by + 10, 10.5, '#0c2a18', 'center', 900);
  const tx = bx + bw * Math.min(1, f.tension / (world.lineCap + 10));
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(tx, by - 4); ctx.lineTo(tx - 8, by - 15); ctx.lineTo(tx + 8, by - 15); ctx.fill();
  ctx.fillRect(tx - 2.5, by - 2, 5, 24);
  text(ctx, 'LINE TENSION', bx, by + 34, 11, 'rgba(255,247,230,0.75)', 'left', 900);
  text(ctx, `${f.distance.toFixed(1)} m out`, bx + bw, by + 34, 13, '#bfe3ff', 'right', 800);
  bar(ctx, bx, y + 84, bw * 0.62, 9, f.stamina, '#ffb36b');
  text(ctx, 'fish stamina', bx + bw * 0.62 + 12, y + 88, 11.5, 'rgba(255,247,230,0.8)');
}

function drawBiteMark(ctx, world) {
  if (!world.bobber) return;
  const bob = Math.sin(world.time * 26) * 4;
  const x = world.bobber.x; const y = VIEW.waterY - 74 + bob;
  ctx.fillStyle = '#ffdf5e';
  ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a86a12'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '!', x, y + 1, 38, '#7a3b00', 'center', 900);
  text(ctx, 'STRIKE!', x, y + 46, 19, '#ffdf5e', 'center', 900);
}

export function drawCatchCard(ctx, world) {
  const f = world.lastCatch;
  if (!f) return;
  const w = 560; const h = 330; const x = (VIEW.w - w) / 2; const y = 128;
  panel(ctx, x, y, w, h, 'rgba(9,28,42,0.92)');
  text(ctx, '🎣 CAUGHT!', VIEW.w / 2, y + 34, 21, '#ffe9b8', 'center', 900);
  drawFish(ctx, f.species, VIEW.w / 2, y + 122, 2.15, 1, world.time * 3, { openMouth: true, glow: f.species.id === 'eel' });
  text(ctx, f.species.name, VIEW.w / 2, y + 196, 34, '#ffffff', 'center', 900);
  text(ctx, f.species.rarity.toUpperCase(), VIEW.w / 2, y + 226, 14, RARITY_COLOR[f.species.rarity], 'center', 900);
  text(ctx, `${f.kg.toFixed(2)} kg   ·   ${f.cm} cm   ·   worth ◉ ${f.coins}`, VIEW.w / 2, y + 256, 19, '#ffd76b', 'center', 800);
  text(ctx, f.species.note, VIEW.w / 2, y + 284, 14.5, 'rgba(255,247,230,0.85)', 'center', 600);
  text(ctx, `Creel: ${world.creel.length} fish · day worth ◉ ${world.dayWorth} · press SPACE`, VIEW.w / 2, y + h - 18, 13.5, '#a8f0c8', 'center', 800);
}

/** Shop rows are also the click targets; main.js hit-tests the same layout. */
export function shopRows(world) {
  const rows = [{ id: 'sell', label: `Sell creel (${world.creel.length} fish)`, detail: 'Turn the day into coins', price: world.creelValue, action: 'sell', enabled: world.creel.length > 0 }];
  for (const gear of GEAR) {
    const level = world.gear[gear.id];
    const maxed = level >= gear.levels.length - 1;
    rows.push({
      id: gear.id, label: maxed ? gear.levels[level] : `${gear.levels[level]} → ${gear.levels[level + 1]}`,
      detail: gear.blurb, price: maxed ? null : gear.prices[level + 1], action: 'gear', enabled: !maxed && world.coins >= gear.prices[level + 1],
    });
  }
  for (const bait of BAITS) {
    const owned = world.ownedBaits.has(bait.id);
    rows.push({
      id: bait.id, label: `${bait.icon} ${bait.name}${owned ? (world.bait.id === bait.id ? '  (on hook)' : '  (owned)') : ''}`,
      detail: bait.blurb, price: owned ? null : bait.cost, action: 'bait', enabled: owned || world.coins >= bait.cost,
    });
  }
  return rows;
}

export const SHOP_BOX = { x: 330, y: 92, w: 620, rowH: 52, headH: 92 };

export function drawShop(ctx, world) {
  const rows = shopRows(world);
  const { x, y, w, rowH, headH } = SHOP_BOX;
  const h = headH + rows.length * rowH + 46;
  ctx.fillStyle = 'rgba(4,14,24,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, x, y, w, h, 'rgba(9,28,42,0.95)');
  text(ctx, '🏮 LANTERN COVE OUTFITTER', x + 28, y + 34, 22, '#ffe9b8', 'left', 900);
  text(ctx, `◉ ${world.coins} coins · creel worth ◉ ${world.creelValue} · day worth ◉ ${world.dayWorth}`, x + 28, y + 64, 15, '#ffd76b', 'left', 800);
  rows.forEach((row, i) => {
    const ry = y + headH + i * rowH;
    roundRect(ctx, x + 18, ry, w - 36, rowH - 8, 12);
    ctx.fillStyle = row.enabled ? 'rgba(255,233,184,0.1)' : 'rgba(255,255,255,0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,184,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, row.label, x + 34, ry + 15, 16.5, row.enabled ? '#ffffff' : 'rgba(255,247,230,0.55)', 'left', 800);
    text(ctx, row.detail, x + 34, ry + 34, 13, 'rgba(255,247,230,0.7)');
    const price = row.action === 'sell' ? (row.price ? `+◉ ${row.price}` : '—') : row.price === null ? '✓' : `◉ ${row.price}`;
    text(ctx, price, x + w - 34, ry + 22, 17, row.enabled ? '#ffd76b' : 'rgba(255,247,230,0.45)', 'right', 900);
  });
  text(ctx, 'Click a row to buy / sell · B or Esc to close', VIEW.w / 2, y + h - 22, 13.5, 'rgba(255,247,230,0.8)', 'center', 700);
}

export function drawLog(ctx, world) {
  const w = 560; const x = (VIEW.w - w) / 2; const y = 92;
  const rows = world.log.slice(0, 9);
  const h = 128 + Math.max(1, rows.length) * 34 + 40;
  ctx.fillStyle = 'rgba(4,14,24,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, x, y, w, h, 'rgba(9,28,42,0.95)');
  text(ctx, '📖 DAY LEDGER', x + 28, y + 34, 22, '#ffe9b8', 'left', 900);
  text(ctx, `${world.totalCaught} caught · sold ◉ ${world.soldToday} · creel ◉ ${world.creelValue} · day worth ◉ ${world.dayWorth}`, x + 28, y + 64, 14.5, '#ffd76b', 'left', 800);
  text(ctx, `Goal: ◉150 day ${world.dayWorth >= 150 ? '✓' : `(${world.dayWorth}/150)`} · Moon Carp ${world.goalCarp ? '✓' : 'not yet'} · best ${world.bestKg ? world.bestKg.toFixed(2) + ' kg' : '—'}`, x + 28, y + 90, 13.5, 'rgba(255,247,230,0.85)');
  if (!rows.length) text(ctx, 'Nothing in the ledger yet. The first cast writes the first line.', VIEW.w / 2, y + 150, 15, 'rgba(255,247,230,0.85)', 'center');
  rows.forEach((f, i) => {
    const ry = y + 122 + i * 34;
    drawFish(ctx, f.species, x + 62, ry, 0.52, 1, i * 1.7);
    text(ctx, f.species.name, x + 122, ry, 15.5, RARITY_COLOR[f.species.rarity], 'left', 800);
    text(ctx, `${f.kg.toFixed(2)} kg · ${f.cm} cm`, x + 330, ry, 14, '#fff7e6');
    text(ctx, `◉ ${f.coins}`, x + w - 28, ry, 15, '#ffd76b', 'right', 900);
  });
  text(ctx, 'L or Esc to close · spots: ' + SPOTS.map((s) => `${s.key} ${s.name}`).join(' · '), VIEW.w / 2, y + h - 22, 13, 'rgba(255,247,230,0.8)', 'center', 700);
}

export function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(5,16,28,0.38)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 720; const x = (VIEW.w - w) / 2; const y = 118;
  panel(ctx, x, y, w, 356, 'rgba(9,28,42,0.9)');
  text(ctx, '🏮 LANTERN COVE', VIEW.w / 2, y + 52, 46, '#ffe9b8', 'center', 900);
  text(ctx, 'A fishing day from dawn to lantern-light', VIEW.w / 2, y + 94, 18, '#bfe3ff', 'center', 700);
  const lines = [
    '🎯  Hold SPACE / mouse to charge, release to cast. Power chooses the water:',
    '      near pier fish, mid-water carp, or the deep channel monsters.',
    '👀  Nibbles lie. Strike only when the bobber plunges and the ! appears.',
    '🎣  Hold to reel, ease off through surges, keep tension in the green.',
    '🛒  Sell the creel, upgrade rod / line / lantern, unlock baits.',
    '🌙  Spots (1/2/3), bait (Q/E) and time (T) change who is awake.',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 54, y + 142 + i * 30, 16.5, '#fff7e6', 'left', 600));
  const pulse = 0.75 + Math.sin(world.time * 3.4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE or click to start fishing', VIEW.w / 2, y + 326, 19, '#ffd76b', 'center', 900);
  ctx.globalAlpha = 1;
}
