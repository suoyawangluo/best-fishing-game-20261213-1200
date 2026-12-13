// Screenshot scenes (?shot=cover|bite|catch|shop). Each one puts the real
// world into a real state — a fight mid-surge, a bite, a landed fish, the
// shop after a good day — and lets the normal renderer draw it, so the frame
// is exactly what playing looks like. Seeds keep them identical every run.

import { SPECIES } from './species.js';
import { VIEW } from './world.js';

function species(id) { return SPECIES.find((s) => s.id === id); }

function giveCatch(world, id, kg, coins) {
  const s = species(id);
  const entry = { species: s, kg, cm: Math.round(18 + Math.cbrt(kg) * 26), coins };
  world.creel.push(entry);
  world.log.unshift(entry);
  world.totalCaught += 1;
  world.bestKg = Math.max(world.bestKg, kg);
  if (id === 'carp') world.goalCarp = true;
  return entry;
}

function seedDay(world) {
  giveCatch(world, 'perch', 0.62, 7);
  giveCatch(world, 'dace', 0.41, 5);
  giveCatch(world, 'carp', 2.84, 24);
  giveCatch(world, 'trout', 1.37, 25);
  giveCatch(world, 'perch', 0.78, 8);
  giveCatch(world, 'pike', 3.12, 34);
  world.coins = 86;
  world.soldToday = 41;
}

export function stageShot(name, world) {
  world.time = 12.4;
  if (name === 'bite') {
    // Morning at the reed bank: a pike has found the bobber and just struck.
    world.spotIndex = 1;
    world.phaseIndex = 1;
    world.seedAmbient();
    seedDay(world);
    world.bobber = { x: 842, y: VIEW.waterY, landed: true };
    world.target = { species: species('pike'), x: 812, y: VIEW.waterY + 58, dir: 1, size: 1.25, wobble: 2.1, kg: 3.4 };
    world.state = 'bite';
    world.biteTimer = 0.8;
    world.ripple(842, 1.8);
    world.ripple(842, 1.1);
    world.burst(842, VIEW.waterY, 16, '#ffffff');
    world.say('BITE! Strike now — SPACE or click!');
    return { started: true, shop: false, log: false };
  }
  if (name === 'catch') {
    // Dusk, and the Moon Carp is in the net: the catch card over the cove.
    world.phaseIndex = 3;
    seedDay(world);
    world.lastCatch = giveCatch(world, 'carp', 4.18, 38);
    world.state = 'caught';
    world.say('Moon Carp landed — 4.18 kg, worth 38 coins. Catch #7 in the creel.');
    return { started: true, shop: false, log: false };
  }
  if (name === 'shop') {
    // Lantern night at the deep channel, selling up and eyeing the glow lure.
    world.spotIndex = 2;
    world.phaseIndex = 4;
    world.seedAmbient();
    seedDay(world);
    giveCatch(world, 'catfish', 5.6, 52);
    world.ownedBaits.add('corn');
    world.ownedBaits.add('fly');
    world.gear.rod = 1;
    world.gear.lantern = 1;
    world.state = 'ready';
    world.say('Night water, a full creel — time to sell and upgrade.');
    return { started: true, shop: true, log: false };
  }
  // Cover: dusk on the pier, an Ember Trout surging at the surface, tension
  // in the green, creel and day worth on show. The whole game in one frame.
  world.phaseIndex = 3;
  seedDay(world);
  world.bobber = { x: 880, y: VIEW.waterY, landed: true };
  world.target = { species: species('trout'), x: 864, y: VIEW.waterY + 44, dir: -1, size: 1.35, wobble: 4.2, kg: 2.1, cm: 52, coins: 34 };
  world.fight = {
    distance: 12.4, tension: 66, stamina: 0.52, slackTime: 0, overTime: 0,
    phase: 'calm', phaseTimer: 2, perfectTime: 1.8, reelHeld: true, tickTimer: 0,
  };
  world.state = 'fight';
  world.ripple(864, 1.5);
  world.ripple(820, 0.9);
  world.burst(880, VIEW.waterY, 20, '#dff6ff');
  world.say('Hooked! Hold to reel — ease off when it surges, keep tension in the green.');
  return { started: true, shop: false, log: false };
}
