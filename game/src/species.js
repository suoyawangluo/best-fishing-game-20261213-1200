// Lantern Cove's fish, baits, spots and gear. Every number here is a rule the
// player can feel: where you stand, what time it is, how far you cast and what
// is on the hook all change which fish comes to look at the bobber.

export const SPOTS = [
  { id: 'pier', name: 'Old Pier', key: '1', blurb: 'Perch and carp under the planks', depth: 0.45 },
  { id: 'reeds', name: 'Reed Bank', key: '2', blurb: 'Pike hide in the green shadows', depth: 0.62 },
  { id: 'channel', name: 'Deep Channel', key: '3', blurb: 'Cold water, heavy fish, long runs', depth: 0.9 },
];

export const PHASES = [
  { id: 'dawn', name: 'Dawn', sky: ['#2e4a7a', '#e8906f', '#ffd9a0'], water: ['#2b6f8e', '#123c55'], sun: 0.16, glow: 0.55 },
  { id: 'morning', name: 'Morning', sky: ['#6fc3e7', '#bfe8f5', '#fff3d6'], water: ['#3d9db8', '#175d7d'], sun: 0.38, glow: 0.25 },
  { id: 'noon', name: 'Midday', sky: ['#4aa8e0', '#a8dcf2', '#ffffff'], water: ['#35a6c4', '#12607f'], sun: 0.5, glow: 0.1 },
  { id: 'dusk', name: 'Dusk', sky: ['#3a3566', '#c65d7b', '#ffb36b'], water: ['#2a5f86', '#102f4d'], sun: 0.84, glow: 0.8 },
  { id: 'night', name: 'Lantern Night', sky: ['#0b1230', '#1c2a52', '#33477a'], water: ['#14395e', '#071a30'], sun: 0.78, glow: 1 },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', icon: '🪱', cost: 0, blurb: 'Everything nibbles a worm' },
  { id: 'corn', name: 'Sweet Corn', icon: '🌽', cost: 25, blurb: 'Carp and koi cannot resist' },
  { id: 'fly', name: 'Dusk Fly', icon: '🪰', cost: 45, blurb: 'Trout rise for a dry fly' },
  { id: 'glow', name: 'Glow Lure', icon: '✨', cost: 70, blurb: 'Night hunters chase the light' },
];

// pattern: how render.js paints the flank. fight: stamina/run/surge character.
// loves: bait ids that raise its interest. times/spots: where it is awake.
export const SPECIES = [
  { id: 'perch', name: 'Sun Perch', rarity: 'Common', body: '#f2a541', belly: '#ffe3ae', fin: '#d96f32', pattern: 'stripes',
    kg: [0.2, 0.9], coins: 6, fight: { stamina: 0.35, run: 0.5, surge: 0.25 }, loves: ['worm'],
    spots: ['pier', 'reeds'], times: ['dawn', 'morning', 'noon', 'dusk'], zone: [0, 0.55], note: 'Bold little stripes, first to the bobber.' },
  { id: 'dace', name: 'Silver Dace', rarity: 'Common', body: '#b9d6e2', belly: '#f4fbff', fin: '#7fb2c9', pattern: 'shine',
    kg: [0.15, 0.6], coins: 5, fight: { stamina: 0.3, run: 0.75, surge: 0.2 }, loves: ['worm', 'fly'],
    spots: ['pier', 'reeds', 'channel'], times: ['morning', 'noon'], zone: [0.2, 0.8], note: 'A flash of tin in bright water.' },
  { id: 'carp', name: 'Moon Carp', rarity: 'Fine', body: '#d9b45b', belly: '#fff0c2', fin: '#a97e2f', pattern: 'scales',
    kg: [1.2, 4.5], coins: 22, fight: { stamina: 0.8, run: 0.55, surge: 0.55 }, loves: ['corn', 'worm'],
    spots: ['pier', 'reeds'], times: ['dawn', 'dusk', 'night'], zone: [0.25, 0.75], note: 'Slow, heavy, and worth the wait.' },
  { id: 'pike', name: 'Reed Pike', rarity: 'Fine', body: '#5d8f5a', belly: '#dcebc2', fin: '#3c6338', pattern: 'spots',
    kg: [1.0, 5.0], coins: 28, fight: { stamina: 0.7, run: 0.9, surge: 0.8 }, loves: ['glow', 'worm'],
    spots: ['reeds'], times: ['morning', 'dusk'], zone: [0.3, 0.85], note: 'An ambush with teeth. Watch the surge.' },
  { id: 'trout', name: 'Ember Trout', rarity: 'Fine', body: '#c96f4a', belly: '#ffd9b0', fin: '#8f4526', pattern: 'embers',
    kg: [0.6, 2.4], coins: 26, fight: { stamina: 0.6, run: 1.0, surge: 0.6 }, loves: ['fly'],
    spots: ['channel', 'reeds'], times: ['dawn', 'dusk'], zone: [0.45, 1], note: 'Leaps clear of the water when hooked.' },
  { id: 'catfish', name: 'Channel Cat', rarity: 'Rare', body: '#5a6b8c', belly: '#c9d4e8', fin: '#39486a', pattern: 'whiskers',
    kg: [2.5, 8.0], coins: 48, fight: { stamina: 1.0, run: 0.6, surge: 0.7 }, loves: ['worm', 'glow'],
    spots: ['channel'], times: ['dusk', 'night'], zone: [0.55, 1], note: 'It does not run far. It simply refuses.' },
  { id: 'koi', name: 'Glass Koi', rarity: 'Rare', body: '#f6e8ee', belly: '#ffffff', fin: '#e58bb1', pattern: 'blush',
    kg: [0.8, 3.0], coins: 65, fight: { stamina: 0.55, run: 0.85, surge: 0.45 }, loves: ['corn'],
    spots: ['pier'], times: ['dawn', 'morning'], zone: [0.15, 0.6], note: 'Translucent fins, a blush down one side.' },
  { id: 'eel', name: 'Lantern Eel', rarity: 'Legendary', body: '#2e7f86', belly: '#b8f2e4', fin: '#1c565e', pattern: 'lanterns',
    kg: [1.5, 4.0], coins: 140, fight: { stamina: 0.9, run: 1.1, surge: 0.95 }, loves: ['glow'],
    spots: ['channel', 'reeds'], times: ['night'], zone: [0.5, 1], note: 'A row of lit windows swimming past.' },
  { id: 'sturgeon', name: 'Old Lanternback', rarity: 'Legendary', body: '#7a6a8f', belly: '#d8cfe8', fin: '#4e4266', pattern: 'plates',
    kg: [6, 14], coins: 220, fight: { stamina: 1.3, run: 0.8, surge: 1.0 }, loves: ['glow', 'corn'],
    spots: ['channel'], times: ['night', 'dawn'], zone: [0.7, 1], note: 'The cove keeps one old secret.' },
];

export const GEAR = [
  { id: 'rod', name: 'Rod', levels: ['Bamboo Rod', 'Cedar Rod', 'Carbon Rod', 'Lantern Rod'],
    prices: [0, 60, 150, 320], blurb: 'Longer casts, faster reeling' },
  { id: 'line', name: 'Line', levels: ['Twine', 'Braided Line', 'Silk Line', 'Moonthread'],
    prices: [0, 50, 130, 280], blurb: 'Holds more tension before it snaps' },
  { id: 'lantern', name: 'Lantern', levels: ['Candle Jar', 'Oil Lantern', 'Storm Lantern', 'Harbour Light'],
    prices: [0, 40, 110, 240], blurb: 'Night fish find you sooner' },
];

export const RARITY_COLOR = { Common: '#bfe3ff', Fine: '#8fe3a8', Rare: '#c9a7ff', Legendary: '#ffd76b' };

/** Interest weight of a species for this spot/time/bait/cast-zone. 0 = asleep here. */
export function interestOf(species, spotId, phaseId, baitId, zone) {
  if (!species.spots.includes(spotId)) return 0;
  if (!species.times.includes(phaseId)) return 0;
  if (zone < species.zone[0] - 0.18 || zone > species.zone[1] + 0.18) return 0;
  let w = species.rarity === 'Legendary' ? 0.35 : species.rarity === 'Rare' ? 1.1 : species.rarity === 'Fine' ? 2.4 : 5;
  if (species.loves.includes(baitId)) w *= 3.2;
  const mid = (species.zone[0] + species.zone[1]) / 2;
  w *= Math.max(0.25, 1 - Math.abs(zone - mid) * 1.1);
  return w;
}

/** Pick the fish that investigates a cast, weighted by interest. */
export function pickSpecies(rand, spotId, phaseId, baitId, zone) {
  const pool = SPECIES.map((s) => [s, interestOf(s, spotId, phaseId, baitId, zone)]).filter(([, w]) => w > 0);
  if (!pool.length) return SPECIES[0];
  let roll = rand() * pool.reduce((sum, [, w]) => sum + w, 0);
  for (const [s, w] of pool) { roll -= w; if (roll <= 0) return s; }
  return pool[pool.length - 1][0];
}
