// Lantern Cove entry point: canvas sizing, the frame loop, keyboard/mouse,
// sound cues from the world, and shop click targets.

import { World, VIEW } from './world.js';
import { drawScene } from './render.js';
import { drawCatchCard, drawControlsHint, drawHud, drawLog, drawShop, drawTitle, shopRows, SHOP_BOX } from './panels.js';
import { stageShot } from './shots.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const world = new World(Number.isFinite(seed) ? seed : 7);
let started = false;
let shopOpen = false;
let logOpen = false;
let holding = false;

if (params.has('shot')) {
  const staged = stageShot(params.get('shot'), world);
  started = staged.started;
  shopOpen = staged.shop;
  logOpen = staged.log;
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function toGame(clientX, clientY) {
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  const ox = (canvas.width - VIEW.w * scale) / 2;
  const oy = (canvas.height - VIEW.h * scale) / 2;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  return { x: (clientX * dpr - ox) / scale, y: (clientY * dpr - oy) / scale };
}

function pressDown() {
  ensureAudio();
  if (!started) { started = true; sfx.ui(); return; }
  if (shopOpen || logOpen) return;
  holding = true;
  if (world.pressAction()) return;
  if (world.state === 'fight' && world.fight) world.fight.reelHeld = true;
  else world.startCharge();
}

function pressUp() {
  holding = false;
  if (world.state === 'fight' && world.fight) world.fight.reelHeld = false;
  if (world.state === 'charging') world.releaseCast();
}

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = toGame(e.clientX, e.clientY);
  if (shopOpen) {
    const rows = shopRows(world);
    const { x, y, w, rowH, headH } = SHOP_BOX;
    rows.forEach((row, i) => {
      const ry = y + headH + i * rowH;
      if (p.x >= x + 18 && p.x <= x + w - 18 && p.y >= ry && p.y <= ry + rowH - 8) {
        if (row.action === 'sell') world.sellAll();
        else if (row.action === 'gear') world.buyGear(row.id);
        else world.buyBait(row.id);
      }
    });
    return;
  }
  pressDown();
});
window.addEventListener('pointerup', pressUp);
canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e.clientX, e.clientY);
  world.aimAngle = Math.atan2(p.y - VIEW.rodTip.y, Math.max(40, p.x - VIEW.rodTip.x));
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'enter') { e.preventDefault(); pressDown(); return; }
  ensureAudio();
  if (!started) { started = true; return; }
  if (key === 'escape') { shopOpen = false; logOpen = false; return; }
  if (key === 'b') { shopOpen = !shopOpen; logOpen = false; sfx.ui(); return; }
  if (key === 'l') { logOpen = !logOpen; shopOpen = false; sfx.ui(); return; }
  if (shopOpen || logOpen) return;
  if (key === '1') world.setSpot(0);
  else if (key === '2') world.setSpot(1);
  else if (key === '3') world.setSpot(2);
  else if (key === 'q') world.cycleBait(-1);
  else if (key === 'e') world.cycleBait(1);
  else if (key === 't') world.advancePhase();
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') pressUp();
});

const EVENT_SFX = {
  cast: () => sfx.cast(), plop: () => sfx.plop(), nibble: () => sfx.nibble(),
  bite: () => sfx.bite(), hook: () => sfx.hook(), reelTick: () => sfx.reelTick(),
  surge: () => sfx.surge(), splash: () => sfx.splash(false), splashBig: () => sfx.splash(true),
  snap: () => sfx.snap(), catch: () => sfx.catchJingle(false), catchRare: () => sfx.catchJingle(true),
  coin: () => sfx.coin(), buy: () => sfx.buy(), denied: () => sfx.denied(), ui: () => sfx.ui(),
};

let last = performance.now();
let announced = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (started && !shopOpen && !logOpen && !params.has('shot')) world.update(dt);
  else if (params.has('shot')) { /* frozen staged frame, ripples already placed */ }
  else world.time += dt;
  for (const event of world.events.splice(0)) EVENT_SFX[event]?.();
  if (world.message !== announced) { announced = world.message; status.textContent = world.message; }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a1a28';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  ctx.translate((canvas.width - VIEW.w * scale) / 2, (canvas.height - VIEW.h * scale) / 2);
  ctx.scale(scale, scale);
  drawScene(ctx, world);
  drawHud(ctx, world);
  drawControlsHint(ctx, world);
  if (world.state === 'caught') drawCatchCard(ctx, world);
  if (shopOpen) drawShop(ctx, world);
  if (logOpen) drawLog(ctx, world);
  if (!started) drawTitle(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
