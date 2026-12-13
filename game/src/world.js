// Lantern Cove simulation: casting, the wait, the bite, the fight, the creel
// and the shop. Rendering reads this state; input calls these methods. The
// whole loop is deterministic for a given seed, which the screenshots use.

import { BAITS, GEAR, PHASES, SPECIES, SPOTS, pickSpecies } from './species.js';

export const VIEW = { w: 1280, h: 800, waterY: 438, pierX: 238, rodTip: { x: 356, y: 292 } };
export const CAST_MIN_X = 440;
export const CAST_MAX_X = 1190;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  constructor(seed = 7) {
    this.rand = mulberry(seed);
    this.time = 0;
    this.spotIndex = 0;
    this.phaseIndex = 3; // dusk: the cove at its prettiest, carp awake
    this.baitIndex = 0;
    this.ownedBaits = new Set(['worm']);
    this.gear = { rod: 0, line: 0, lantern: 0 };
    this.coins = 30;
    this.creel = [];        // {species, kg, cm, coins}
    this.log = [];          // newest first, for the day ledger
    this.totalCaught = 0;
    this.soldToday = 0;
    this.bestKg = 0;
    this.goalCarp = false;
    this.state = 'ready';   // ready|charging|casting|waiting|bite|fight|caught|escaped
    this.message = 'Hold SPACE or mouse to charge your cast — aim with the mouse.';
    this.messageAt = 0;
    this.events = [];       // sound cues for main.js: 'cast','plop','bite',...
    this.charge = 0;
    this.chargeDir = 1;
    this.aimAngle = -0.62;
    this.bobber = null;     // {x,y,vx,vy,landed}
    this.target = null;     // the fish investigating / hooked
    this.waitTimer = 0;
    this.nibblesLeft = 0;
    this.nibbleTimer = 0;
    this.biteTimer = 0;
    this.fight = null;
    this.lastCatch = null;
    this.stateTimer = 0;
    this.ripples = [];
    this.particles = [];
    this.ambient = [];
    this.seedAmbient();
  }

  get spot() { return SPOTS[this.spotIndex]; }
  get phase() { return PHASES[this.phaseIndex]; }
  get bait() { return BAITS[this.baitIndex]; }
  get creelValue() { return this.creel.reduce((s, f) => s + f.coins, 0); }
  get dayWorth() { return this.soldToday + this.creelValue; }
  get lineCap() { return 100 + this.gear.line * 20; }
  get reelRate() { return 3.1 + this.gear.rod * 0.85; }
  get castReach() { return 0.72 + this.gear.rod * 0.1; }

  say(text) { this.message = text; this.messageAt = this.time; }
  emit(name) { this.events.push(name); }

  seedAmbient() {
    this.ambient = [];
    for (let i = 0; i < 10; i++) {
      const species = pickSpecies(this.rand, this.spot.id, this.phase.id, this.bait.id, 0.15 + this.rand() * 0.8);
      this.ambient.push({
        species, x: 430 + this.rand() * 800, y: VIEW.waterY + 55 + this.rand() * 270,
        dir: this.rand() < 0.5 ? -1 : 1, speed: 14 + this.rand() * 30,
        size: 0.55 + this.rand() * 0.9, wobble: this.rand() * Math.PI * 2,
      });
    }
  }

  setSpot(index) {
    if (this.state !== 'ready' || index === this.spotIndex) return;
    this.spotIndex = index;
    this.seedAmbient();
    this.say(`${this.spot.name} — ${this.spot.blurb}.`);
    this.emit('ui');
  }

  cycleBait(step = 1) {
    if (this.state !== 'ready') return;
    for (let i = 0; i < BAITS.length; i++) {
      this.baitIndex = (this.baitIndex + step + BAITS.length) % BAITS.length;
      if (this.ownedBaits.has(this.bait.id)) break;
    }
    this.say(`Bait: ${this.bait.icon} ${this.bait.name} — ${this.bait.blurb}.`);
    this.emit('ui');
  }

  advancePhase() {
    if (this.state !== 'ready') return;
    this.phaseIndex = (this.phaseIndex + 1) % PHASES.length;
    this.seedAmbient();
    this.say(`${this.phase.name} settles over the cove. Different fish wake up.`);
    this.emit('ui');
  }

  startCharge() {
    if (this.state !== 'ready') return;
    this.state = 'charging';
    this.charge = 0;
    this.chargeDir = 1;
  }

  releaseCast() {
    if (this.state !== 'charging') return;
    const power = 0.18 + (this.charge / 100) * 0.82;
    const targetX = CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * power * this.castReach;
    const flight = 0.85 + power * 0.55;
    const from = VIEW.rodTip;
    this.bobber = {
      x: from.x, y: from.y,
      vx: (targetX - from.x) / flight,
      vy: (VIEW.waterY - from.y) / flight - 0.5 * 620 * flight,
      landed: false, targetX,
    };
    this.state = 'casting';
    this.emit('cast');
    this.say(power > 0.8 ? 'A long cast into the deep water…' : power < 0.4 ? 'A short cast, close to the pier…' : 'The bobber sails out…');
  }

  /** The one button: hook on the bite, otherwise startle / nothing. */
  pressAction() {
    if (this.state === 'bite') { this.hookFish(); return true; }
    if (this.state === 'waiting' && this.nibbleTimer > 0) {
      this.say('Too soon — that was only a nibble. The fish drifts away…');
      this.emit('splash');
      this.scareFish();
      return true;
    }
    if (this.state === 'caught' || this.state === 'escaped') { this.backToReady(); return true; }
    return false;
  }

  scareFish() {
    this.target = null;
    this.state = 'ready';
    this.bobber = null;
    this.stateTimer = 0;
  }

  hookFish() {
    const s = this.target.species;
    const kg = +(s.kg[0] + this.rand() * (s.kg[1] - s.kg[0])).toFixed(2);
    this.target.kg = kg;
    this.target.cm = Math.round(18 + Math.cbrt(kg) * 26 + this.rand() * 6);
    this.target.coins = Math.max(2, Math.round(s.coins * (0.55 + kg / s.kg[1])));
    const zone = (this.bobber.x - CAST_MIN_X) / (CAST_MAX_X - CAST_MIN_X);
    this.fight = {
      distance: 7 + zone * 20, tension: 34, stamina: 1, slackTime: 0, overTime: 0,
      phase: 'calm', phaseTimer: 1.4 + this.rand() * 1.4, perfectTime: 0, reelHeld: false, tickTimer: 0,
    };
    this.state = 'fight';
    this.emit('hook'); this.emit('splash');
    this.burst(this.target.x, VIEW.waterY, 26, '#dff6ff');
    this.say(`Hooked! Something ${kg > 3 ? 'heavy' : 'lively'} — hold to reel, ease off when it surges!`);
  }

  landFish() {
    const t = this.target;
    const entry = { species: t.species, kg: t.kg, cm: t.cm, coins: t.coins };
    this.creel.push(entry);
    this.log.unshift(entry);
    this.totalCaught += 1;
    this.bestKg = Math.max(this.bestKg, t.kg);
    if (t.species.id === 'carp') this.goalCarp = true;
    this.lastCatch = entry;
    this.state = 'caught';
    this.stateTimer = 0;
    this.emit('splashBig');
    this.emit(t.species.rarity === 'Rare' || t.species.rarity === 'Legendary' ? 'catchRare' : 'catch');
    this.burst(360, VIEW.waterY - 30, 40, '#ffe9a8');
    this.say(`${t.species.name} landed — ${t.kg.toFixed(2)} kg, worth ${t.coins} coins. Catch #${this.totalCaught} in the creel.`);
  }

  loseFish(reason) {
    this.state = 'escaped';
    this.stateTimer = 0;
    this.say(reason);
    if (this.target) this.burst(this.target.x, Math.min(this.target.y, VIEW.waterY + 6), 22, '#cfeeff');
  }

  backToReady() {
    this.state = 'ready';
    this.bobber = null;
    this.target = null;
    this.fight = null;
    this.stateTimer = 0;
    if (this.totalCaught > 0 && this.totalCaught % 4 === 0) {
      this.phaseIndex = (this.phaseIndex + 1) % PHASES.length;
      this.seedAmbient();
      this.say(`The light changes — ${this.phase.name}. Press B for the shop, L for the log.`);
    } else {
      this.say('Cast again — or press B for the shop, 1/2/3 to move spots, T to wait for later.');
    }
  }

  sellAll() {
    if (!this.creel.length) { this.say('The creel is empty — nothing to sell yet.'); this.emit('denied'); return; }
    const value = this.creelValue;
    this.coins += value;
    this.soldToday += value;
    this.say(`Sold ${this.creel.length} fish for ${value} coins. The day is worth ${this.dayWorth} so far.`);
    this.creel = [];
    this.emit('coin');
  }

  buyGear(id) {
    const gear = GEAR.find((g) => g.id === id);
    const level = this.gear[id];
    if (level >= gear.levels.length - 1) { this.say(`${gear.name} is already the best in the cove.`); this.emit('denied'); return; }
    const price = gear.prices[level + 1];
    if (this.coins < price) { this.say(`Need ${price} coins for the ${gear.levels[level + 1]} — sell some fish first.`); this.emit('denied'); return; }
    this.coins -= price;
    this.gear[id] += 1;
    this.say(`${gear.levels[level + 1]} bought. ${gear.blurb}.`);
    this.emit('buy');
  }

  buyBait(id) {
    const bait = BAITS.find((b) => b.id === id);
    if (this.ownedBaits.has(id)) { this.baitIndex = BAITS.indexOf(bait); this.say(`Bait: ${bait.icon} ${bait.name}.`); this.emit('ui'); return; }
    if (this.coins < bait.cost) { this.say(`Need ${bait.cost} coins for ${bait.name}.`); this.emit('denied'); return; }
    this.coins -= bait.cost;
    this.ownedBaits.add(id);
    this.baitIndex = BAITS.indexOf(bait);
    this.say(`${bait.icon} ${bait.name} unlocked — ${bait.blurb}.`);
    this.emit('buy');
  }

  burst(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const a = this.rand() * Math.PI * 2;
      const v = 40 + this.rand() * 190;
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, life: 0.7 + this.rand() * 0.6, age: 0, color, r: 1.6 + this.rand() * 3 });
    }
  }

  ripple(x, strength = 1) { this.ripples.push({ x, y: VIEW.waterY + 3, r: 4, age: 0, strength }); }

  update(dt) {
    this.time += dt;
    this.stateTimer += dt;
    for (const f of this.ambient) {
      f.x += f.dir * f.speed * dt;
      f.wobble += dt * 2.2;
      if (f.x > 1245) f.dir = -1;
      if (f.x < 405) f.dir = 1;
    }
    this.ripples = this.ripples.filter((r) => (r.age += dt) < 1.6);
    for (const r of this.ripples) r.r += dt * 46 * r.strength;
    this.particles = this.particles.filter((p) => (p.age += dt) < p.life);
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }

    if (this.state === 'charging') {
      this.charge += this.chargeDir * dt * 95;
      if (this.charge >= 100) { this.charge = 100; this.chargeDir = -1; }
      if (this.charge <= 0) { this.charge = 0; this.chargeDir = 1; }
    } else if (this.state === 'casting' && this.bobber) {
      const b = this.bobber;
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt;
      if (b.y >= VIEW.waterY && b.vy > 0) {
        b.y = VIEW.waterY; b.landed = true;
        this.state = 'waiting';
        const zone = Math.min(1, Math.max(0, (b.x - CAST_MIN_X) / (CAST_MAX_X - CAST_MIN_X)));
        const species = pickSpecies(this.rand, this.spot.id, this.phase.id, this.bait.id, zone);
        const lanternBonus = this.phase.id === 'night' ? this.gear.lantern * 0.7 : 0;
        this.waitTimer = Math.max(1.6, 4.6 - lanternBonus - (species.loves.includes(this.bait.id) ? 1.3 : 0) + this.rand() * 2.4);
        this.nibblesLeft = 1 + Math.floor(this.rand() * 3);
        this.nibbleTimer = 0;
        this.target = {
          species, x: b.x + (this.rand() < 0.5 ? -260 : 260), y: VIEW.waterY + 70 + this.rand() * 130,
          dir: 1, size: 0.8 + this.rand() * 0.7, wobble: this.rand() * 6, kg: 0,
        };
        this.ripple(b.x, 1.2);
        this.burst(b.x, VIEW.waterY, 12, '#e8f8ff');
        this.emit('plop');
        this.say('The bobber settles. Watch it — nibbles lie, the real bite plunges.');
      }
    } else if (this.state === 'waiting' && this.target) {
      const t = this.target;
      const hoverX = this.bobber.x + Math.sin(this.time * 0.9) * 46;
      t.dir = hoverX >= t.x ? 1 : -1;
      t.x += Math.sign(hoverX - t.x) * Math.min(Math.abs(hoverX - t.x), dt * 95);
      t.y += ((VIEW.waterY + 62) - t.y) * dt * 0.8;
      t.wobble += dt * 3;
      if (this.nibbleTimer > 0) this.nibbleTimer -= dt;
      this.waitTimer -= dt;
      if (this.waitTimer <= 0) {
        if (this.nibblesLeft > 0) {
          this.nibblesLeft -= 1;
          this.nibbleTimer = 0.55;
          this.waitTimer = 0.9 + this.rand() * 1.5;
          this.ripple(this.bobber.x, 0.7);
          this.emit('nibble');
          this.say('A nibble… wait for the plunge.');
        } else {
          this.state = 'bite';
          this.biteTimer = 1.05;
          this.ripple(this.bobber.x, 1.8);
          this.burst(this.bobber.x, VIEW.waterY, 18, '#ffffff');
          this.emit('bite');
          this.say('BITE! Strike now — SPACE or click!');
        }
      }
    } else if (this.state === 'bite') {
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) {
        this.emit('splash');
        this.loseFish('Too slow — the bobber pops back up, bait gone. Cast again.');
      }
    } else if (this.state === 'fight' && this.fight && this.target) {
      this.updateFight(dt);
    }
  }

  updateFight(dt) {
    const f = this.fight;
    const s = this.target.species;
    const power = 0.55 + s.fight.stamina * 0.75 + this.target.kg * 0.06;

    f.phaseTimer -= dt;
    if (f.phaseTimer <= 0) {
      if (f.phase === 'calm') { f.phase = 'telegraph'; f.phaseTimer = 0.65; this.say('It gathers itself — a surge is coming. Ease off the reel!'); }
      else if (f.phase === 'telegraph') { f.phase = 'surge'; f.phaseTimer = 0.85 + s.fight.surge * 0.5; this.emit('surge'); this.burst(this.target.x, VIEW.waterY, 16, '#dff6ff'); }
      else { f.phase = 'calm'; f.phaseTimer = (1.7 + this.rand() * 1.6) / (0.6 + s.fight.surge); this.say('It tires… reel while the line is kind.'); }
    }

    if (f.reelHeld) {
      const surgeLoad = f.phase === 'surge' ? 58 * s.fight.surge + 18 : f.phase === 'telegraph' ? 16 : 6;
      f.tension += (surgeLoad + power * 9 - f.stamina * 4) * dt * (100 / this.lineCap);
      const inPerfect = f.tension >= 45 && f.tension <= 80;
      f.distance -= this.reelRate * (inPerfect ? 1.25 : 0.85) * (1.15 - f.stamina * 0.45) * dt;
      f.stamina -= dt * (inPerfect ? 0.085 : 0.05) / (0.5 + s.fight.stamina);
      if (inPerfect) f.perfectTime += dt;
      f.tickTimer -= dt;
      if (f.tickTimer <= 0) { f.tickTimer = 0.14; this.emit('reelTick'); }
    } else {
      f.tension -= 46 * dt;
      f.distance += dt * (f.phase === 'surge' ? 3.4 * s.fight.run : 0.85 * s.fight.run) * (0.4 + f.stamina);
      f.stamina = Math.min(1, f.stamina + dt * 0.012);
    }
    if (f.phase === 'surge' && !f.reelHeld) f.tension += 13 * dt;
    f.tension = Math.max(0, Math.min(this.lineCap + 26, f.tension));
    f.stamina = Math.max(0, f.stamina);

    // The fish swims its distance out in the water, thrashing near the surface.
    const t = this.target;
    const wantX = 400 + (f.distance / 34) * 780;
    t.dir = wantX >= t.x ? 1 : -1;
    t.x += (wantX - t.x) * Math.min(1, dt * 2.4) + Math.sin(this.time * 7) * dt * 26 * (f.phase === 'surge' ? 2 : 1);
    t.y += ((VIEW.waterY + 46 + f.stamina * 70) - t.y) * dt * 1.6;
    t.wobble += dt * (f.phase === 'surge' ? 11 : 6);
    if (this.rand() < dt * 3) this.ripple(t.x, 0.9);

    if (f.tension > this.lineCap) {
      f.overTime += dt;
      if (f.overTime > 0.38) { this.emit('snap'); this.loseFish('SNAP! The line parts and the fish is gone. Ease off during surges.'); return; }
    } else f.overTime = Math.max(0, f.overTime - dt * 2);

    if (f.tension < 7) {
      f.slackTime += dt;
      if (f.slackTime > 2.6) { this.emit('splash'); this.loseFish('Too much slack — it shakes the hook free. Keep some tension on.'); return; }
    } else f.slackTime = 0;

    if (f.distance > 40) { this.emit('splash'); this.loseFish('It runs beyond the channel and is gone. Reel between surges.'); return; }
    if (f.distance <= 1.1 || f.stamina <= 0) this.landFish();
  }
}
