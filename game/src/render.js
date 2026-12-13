// The cove itself: sky by time of day, layered hills, a lighthouse, water
// with light in it, the pier, the angler and a rod that bends under load.

import { VIEW } from './world.js';
import { drawFish } from './fish-art.js';
import { mixHex } from './helpers.js';

export function drawScene(ctx, world) {
  drawSky(ctx, world);
  drawHills(ctx, world);
  drawWater(ctx, world);
  drawUnderwater(ctx, world);
  drawPierAndAngler(ctx, world);
  drawLineAndBobber(ctx, world);
  drawEffects(ctx, world);
}

function drawSky(ctx, world) {
  const phase = world.phase;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  g.addColorStop(0, phase.sky[0]);
  g.addColorStop(0.62, phase.sky[1]);
  g.addColorStop(1, phase.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);

  const night = phase.id === 'night';
  if (night || phase.id === 'dusk' || phase.id === 'dawn') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % VIEW.w;
      const y = (i * 97) % 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(world.time * 1.3 + i));
      ctx.globalAlpha = (night ? 0.9 : 0.4) * tw;
      ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Sun low at dawn/dusk, high at noon; a moon takes the night shift.
  const sx = 180 + phase.sun * 920;
  const sy = phase.id === 'noon' ? 92 : phase.id === 'morning' ? 150 : 356;
  if (night) {
    ctx.fillStyle = '#f4f0dc';
    ctx.beginPath(); ctx.arc(sx, 108, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = phase.sky[0];
    ctx.beginPath(); ctx.arc(sx + 16, 96, 30, 0, Math.PI * 2); ctx.fill();
  } else {
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
    glow.addColorStop(0, 'rgba(255,214,140,0.85)');
    glow.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 200, sy - 200, 400, 400);
    ctx.fillStyle = phase.id === 'dusk' || phase.id === 'dawn' ? '#ffb36b' : '#fff3c4';
    ctx.beginPath(); ctx.arc(sx, sy, phase.id === 'noon' ? 34 : 44, 0, Math.PI * 2); ctx.fill();
  }

  // Clouds drift slowly, tinted by the hour.
  ctx.fillStyle = night ? 'rgba(30,42,74,0.85)' : mixHex(phase.sky[2], '#ffffff', 0.55);
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + world.time * (4 + i)) % (VIEW.w + 320)) - 160;
    const cy = 62 + (i % 3) * 54;
    const s = 0.8 + (i % 3) * 0.35;
    ctx.globalAlpha = night ? 0.7 : 0.82;
    for (const [dx, dy, r] of [[0, 0, 42], [44, 8, 32], [-46, 10, 30], [8, -18, 30]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx * s, cy + dy * s, r * s * 1.5, r * s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Birds at first and last light.
  if (phase.id === 'dawn' || phase.id === 'dusk') {
    ctx.strokeStyle = 'rgba(30,34,54,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const bx = 760 + i * 64 + Math.sin(world.time * 0.7 + i) * 12;
      const by = 128 + (i % 2) * 26 + Math.cos(world.time * 1.1 + i * 2) * 5;
      const flap = Math.sin(world.time * 6 + i * 1.8) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function drawHills(ctx, world) {
  const night = world.phase.id === 'night';
  const far = night ? '#16233f' : mixHex(world.phase.sky[0], '#5b7fa6', 0.45);
  const near = night ? '#0f2c33' : '#2e5d50';
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.quadraticCurveTo(240, 268, 520, 372);
  ctx.quadraticCurveTo(800, 250, 1060, 356);
  ctx.quadraticCurveTo(1190, 300, VIEW.w, 348);
  ctx.lineTo(VIEW.w, VIEW.waterY);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = near;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.quadraticCurveTo(180, 356, 430, 414);
  ctx.quadraticCurveTo(760, 372, 1010, 420);
  ctx.quadraticCurveTo(1160, 392, VIEW.w, 414);
  ctx.lineTo(VIEW.w, VIEW.waterY);
  ctx.closePath(); ctx.fill();

  // Pine silhouettes along the near shore.
  ctx.fillStyle = night ? '#0a1f26' : '#1e463c';
  for (let i = 0; i < 26; i++) {
    const x = 24 + i * 51 + ((i * 37) % 17);
    if (x > 330 && x < 470) continue; // keep the cast lane open
    const base = VIEW.waterY - 6 - ((i * 29) % 26);
    const h = 34 + ((i * 41) % 30);
    ctx.beginPath();
    ctx.moveTo(x, base - h);
    ctx.lineTo(x - 11, base);
    ctx.lineTo(x + 11, base);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 2, base - 4, 4, 8);
  }

  drawLighthouse(ctx, world);
}

function drawLighthouse(ctx, world) {
  const x = 1178; const base = VIEW.waterY - 8;
  ctx.fillStyle = world.phase.id === 'night' ? '#233250' : '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(x - 17, base); ctx.lineTo(x - 11, base - 104); ctx.lineTo(x + 11, base - 104); ctx.lineTo(x + 17, base);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c65d4a';
  ctx.fillRect(x - 14.5, base - 76, 29, 17);
  ctx.fillRect(x - 12.5, base - 42, 25, 15);
  ctx.fillStyle = '#2c3444';
  ctx.fillRect(x - 13, base - 122, 26, 19);
  ctx.beginPath();
  ctx.moveTo(x - 16, base - 122); ctx.lineTo(x, base - 140); ctx.lineTo(x + 16, base - 122);
  ctx.closePath(); ctx.fill();
  const lit = world.phase.glow > 0.4;
  ctx.fillStyle = lit ? '#ffe9a8' : '#9fb6c4';
  ctx.fillRect(x - 7, base - 118, 14, 12);
  if (lit) {
    const sweep = Math.sin(world.time * 0.45) * 0.5;
    const g = ctx.createLinearGradient(x, base - 112, x - 340, base - 60 + sweep * 90);
    g.addColorStop(0, 'rgba(255,233,168,0.4)');
    g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 6, base - 112);
    ctx.lineTo(x - 350, base - 96 + sweep * 90);
    ctx.lineTo(x - 350, base - 26 + sweep * 90);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, world) {
  const phase = world.phase;
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, phase.water[0]);
  g.addColorStop(1, phase.water[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);

  // Sun / moon glitter path.
  const sx = 180 + phase.sun * 920;
  ctx.fillStyle = phase.id === 'night' ? 'rgba(220,235,255,0.35)' : 'rgba(255,220,150,0.4)';
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 8 + i * 7.4;
    const spread = 14 + i * 3.4;
    const x = sx + Math.sin(world.time * 2.1 + i * 1.7) * spread * 0.55;
    const w = 12 + ((i * 29) % 34) + i * 0.7;
    ctx.globalAlpha = Math.max(0.05, 0.5 - i * 0.01);
    ctx.fillRect(x - w / 2, y, w, 2.6);
  }
  ctx.globalAlpha = 1;

  // Moving surface wavelets.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 16) {
      const y = VIEW.waterY + 3 + row * 13 + Math.sin(x * 0.02 + world.time * (1.6 + row * 0.3) + row * 2) * 2.6;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.5 - row * 0.1;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Light shafts under the surface.
  if (phase.id !== 'night') {
    ctx.fillStyle = 'rgba(255,246,200,0.07)';
    for (let i = 0; i < 5; i++) {
      const x = 520 + i * 150 + Math.sin(world.time * 0.4 + i) * 22;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.waterY);
      ctx.lineTo(x + 52, VIEW.waterY);
      ctx.lineTo(x + 130, VIEW.h);
      ctx.lineTo(x + 30, VIEW.h);
      ctx.closePath(); ctx.fill();
    }
  }
}

function drawUnderwater(ctx, world) {
  // Sandy floor, rocks, weed — the channel is deeper and darker.
  const floorY = VIEW.h - 26;
  ctx.fillStyle = world.phase.id === 'night' ? '#0d2438' : '#8a7a52';
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  ctx.quadraticCurveTo(420, floorY - 34, 820, floorY - 6);
  ctx.quadraticCurveTo(1080, floorY - 44, VIEW.w, floorY - 18);
  ctx.lineTo(VIEW.w, VIEW.h);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(30,50,60,0.65)';
  for (const [x, r] of [[520, 34], [760, 48], [1010, 40], [1180, 30]]) {
    ctx.beginPath(); ctx.ellipse(x, VIEW.h - 34, r, r * 0.52, 0, Math.PI, Math.PI * 2); ctx.fill();
  }

  // Weed fronds swaying; denser at the reed bank.
  const weedCount = world.spot.id === 'reeds' ? 42 : 20;
  ctx.strokeStyle = world.phase.id === 'night' ? 'rgba(40,110,90,0.8)' : 'rgba(46,140,96,0.85)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < weedCount; i++) {
    const x = 400 + ((i * 83) % 850);
    const h = 52 + ((i * 47) % 96);
    const sway = Math.sin(world.time * 1.2 + i * 1.3) * 13;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.h - 22);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW.h - 22 - h * 0.6, x + sway, VIEW.h - 22 - h);
    ctx.stroke();
  }

  // Ambient fish: silhouettes with their species colours, dimmer with depth.
  for (const f of world.ambient) {
    const depthDim = 0.55 + (1 - (f.y - VIEW.waterY) / 340) * 0.4;
    drawFish(ctx, f.species, f.x, f.y + Math.sin(f.wobble) * 5, f.size, f.dir, f.wobble * 2.4, { alpha: depthDim });
  }

  // The fish that matters: investigating, hooked, or being landed.
  const t = world.target;
  if (t && ['waiting', 'bite', 'fight'].includes(world.state)) {
    const hooked = world.state === 'fight';
    drawFish(ctx, t.species, t.x, t.y, t.size * (hooked ? 1.25 : 1.05), t.dir, t.wobble * 2.6,
      { openMouth: world.state === 'bite', glow: t.species.id === 'eel' });
    if (hooked && world.fight && world.fight.phase === 'telegraph') {
      ctx.strokeStyle = 'rgba(255,180,90,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(t.x, t.y, 62 + Math.sin(world.time * 14) * 5, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (world.state === 'caught' && world.lastCatch) {
    // The landed fish hangs from the line beside the pier, dripping.
    const sway = Math.sin(world.time * 2.2) * 8;
    drawFish(ctx, world.lastCatch.species, 392 + sway, VIEW.waterY - 96, 1.5, 1, world.time * 5, { openMouth: true });
  }

  // Bubbles rising.
  ctx.strokeStyle = 'rgba(220,245,255,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    const x = 430 + ((i * 113) % 810);
    const y = VIEW.h - 40 - ((world.time * (16 + (i % 5) * 6) + i * 61) % 300);
    ctx.beginPath(); ctx.arc(x + Math.sin(world.time * 2 + i) * 4, y, 2 + (i % 3), 0, Math.PI * 2); ctx.stroke();
  }
}

function drawPierAndAngler(ctx, world) {
  const deckY = VIEW.waterY - 26;
  // Posts into the water.
  ctx.fillStyle = '#4c3826';
  for (const x of [36, 128, 220, 306]) ctx.fillRect(x, deckY, 15, 118);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (const x of [36, 128, 220, 306]) ctx.fillRect(x, VIEW.waterY + 2, 15, 5);
  // Planks.
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#7a5a3c' : '#86664a';
    ctx.fillRect(8 + i * 40, deckY - 12, 38, 13);
  }
  ctx.fillStyle = '#5d4430';
  ctx.fillRect(4, deckY + 1, 364, 7);

  // Reeds at the bank spot, rocks at the channel.
  if (world.spot.id === 'reeds') {
    ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const x = 352 + i * 13;
      const h = 74 + ((i * 31) % 52);
      const sway = Math.sin(world.time * 1.4 + i) * 6;
      ctx.beginPath(); ctx.moveTo(x, VIEW.waterY + 8);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterY - h * 0.6, x + sway, VIEW.waterY - h);
      ctx.stroke();
      if (i % 3 === 0) { ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x + sway - 3, VIEW.waterY - h - 16, 6, 20); }
    }
  }

  drawAngler(ctx, world, deckY);
  drawLanternPost(ctx, world, deckY);
}

function drawLanternPost(ctx, world, deckY) {
  const x = 64;
  ctx.fillStyle = '#3c2d1e';
  ctx.fillRect(x - 3, deckY - 118, 7, 118);
  ctx.fillRect(x - 3, deckY - 118, 34, 6);
  const lit = world.phase.glow > 0.3;
  if (lit) {
    const r = 66 + world.gear.lantern * 26 + Math.sin(world.time * 7) * 4;
    const g = ctx.createRadialGradient(x + 30, deckY - 96, 4, x + 30, deckY - 96, r);
    g.addColorStop(0, 'rgba(255,196,96,0.75)');
    g.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x + 30, deckY - 96, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(x + 18, deckY - 112, 24, 32);
  ctx.fillStyle = lit ? '#ffd98a' : '#8fa5ad';
  ctx.fillRect(x + 22, deckY - 107, 16, 22);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 22, deckY - 107, 16, 22);
}

function drawAngler(ctx, world, deckY) {
  const x = VIEW.pierX;
  const feetY = deckY - 12;
  const lean = world.state === 'fight' ? 0.1 + (world.fight.tension / world.lineCap) * 0.13
    : world.state === 'charging' ? -0.16 - world.charge / 100 * 0.14 : 0.05;
  ctx.save();
  ctx.translate(x, feetY);
  // Legs and boots.
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(-13, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -62); ctx.lineTo(19, -4); ctx.stroke();
  ctx.fillStyle = '#24303e';
  ctx.fillRect(-24, -9, 22, 9); ctx.fillRect(10, -9, 24, 9);
  // Coat, leaning into the cast or the fight.
  ctx.save();
  ctx.translate(0, -62);
  ctx.rotate(lean);
  ctx.fillStyle = '#c95f3d';
  ctx.beginPath();
  ctx.moveTo(-17, 6); ctx.quadraticCurveTo(-21, -52, -9, -76);
  ctx.lineTo(15, -76); ctx.quadraticCurveTo(24, -40, 18, 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a34a2e';
  ctx.fillRect(-17, -16, 36, 8); // belt
  // Head, hat, scarf.
  ctx.fillStyle = '#f0c49c';
  ctx.beginPath(); ctx.arc(3, -92, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.ellipse(3, -103, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3, -105, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7f86';
  ctx.fillRect(-9, -80, 25, 9);
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#c95f3d'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(10, -66); ctx.quadraticCurveTo(38, -58, 56, -44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -58); ctx.quadraticCurveTo(30, -44, 44, -32); ctx.stroke();
  ctx.fillStyle = '#f0c49c';
  ctx.beginPath(); ctx.arc(57, -44, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(45, -32, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();

  drawRod(ctx, world, x, feetY);
}

function rodTipNow(world) {
  const bend = world.state === 'fight' ? (world.fight.tension / world.lineCap) * 46
    : world.state === 'charging' ? -world.charge * 0.22 : Math.sin(world.time * 1.6) * 3;
  return { x: VIEW.rodTip.x + bend * 0.55, y: VIEW.rodTip.y + bend };
}

function drawRod(ctx, world, anglerX, feetY) {
  const grip = { x: anglerX + 46, y: feetY - 104 };
  const tip = rodTipNow(world);
  const mid = { x: (grip.x + tip.x) / 2 + 8, y: (grip.y + tip.y) / 2 - 14 };
  ctx.strokeStyle = '#5d4430';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 16); ctx.lineTo(grip.x + 14, grip.y - 8); ctx.stroke();
  ctx.strokeStyle = world.gear.rod >= 2 ? '#2c3444' : '#8a6a44';
  ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(grip.x, grip.y); ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 9, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6472';
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 9, 4, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndBobber(ctx, world) {
  const tip = rodTipNow(world);
  let end = null;
  if (world.state === 'casting' && world.bobber) end = world.bobber;
  else if ((world.state === 'waiting' || world.state === 'bite') && world.bobber) {
    const dip = world.state === 'bite' ? 13 : world.nibbleTimer > 0 ? 6 + Math.sin(world.time * 22) * 2.5 : Math.sin(world.time * 2.4) * 2;
    end = { x: world.bobber.x, y: VIEW.waterY + dip };
    drawBobber(ctx, end.x, end.y - 4, world);
  } else if (world.state === 'fight' && world.target) {
    // The line ends at the hooked fish's mouth, wherever it is thrashing.
    end = { x: world.target.x + world.target.dir * 58 * world.target.size, y: world.target.y };
  } else if (world.state === 'caught') {
    end = { x: 392 + Math.sin(world.time * 2.2) * 8 + 62, y: VIEW.waterY - 96 };
  }
  if (!end) {
    // Idle line hangs from the tip with the bait swinging.
    const sway = Math.sin(world.time * 1.8) * 9;
    end = { x: tip.x + 16 + sway, y: tip.y + 74 };
    ctx.fillStyle = '#ffd76b';
    ctx.beginPath(); ctx.arc(end.x, end.y, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  const sag = world.state === 'fight' ? 6 : 42;
  ctx.strokeStyle = world.state === 'fight' && world.fight.tension > world.lineCap * 0.9
    ? 'rgba(255,120,90,0.95)' : 'rgba(255,255,255,0.85)';
  ctx.lineWidth = world.state === 'fight' ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag * 0.4, end.x, end.y);
  ctx.stroke();
  if (world.state === 'casting' && world.bobber) drawBobber(ctx, world.bobber.x, world.bobber.y, world);
}

function drawBobber(ctx, x, y, world) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(world.time * 2.4) * 0.16);
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0473a';
  ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-1.6, -20, 3.2, 12);
  ctx.fillStyle = '#ffd76b';
  ctx.beginPath(); ctx.arc(0, -21, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawEffects(ctx, world) {
  for (const r of world.ripples) {
    const alpha = Math.max(0, 0.65 - r.age * 0.4);
    ctx.strokeStyle = `rgba(235,250,255,${alpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.15, 0, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Vignette to hold the frame together.
  const v = ctx.createRadialGradient(VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.52, VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.98);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,12,22,0.34)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}
