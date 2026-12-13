// Tiny synthesized sound: no files, everything is oscillators and filtered
// noise, started on the first user gesture so the browser allows it.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startAmbience();
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', gain = 0.15, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain = 0.2, freq = 900, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

// Gentle looping water: slow filtered noise swells, quiet enough to forget.
function startAmbience() {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start(); lfo.start();
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.1, 1600); tone(620, 0.3, 'sine', 0.04, 240); },
  plop() { tone(340, 0.16, 'sine', 0.16, 90); noiseBurst(0.12, 0.12, 700); },
  nibble() { tone(880, 0.07, 'triangle', 0.06); },
  bite() { tone(1180, 0.12, 'triangle', 0.16); tone(1560, 0.18, 'triangle', 0.14, null, 0.09); noiseBurst(0.2, 0.16, 1100); },
  hook() { tone(520, 0.14, 'square', 0.07, 980); },
  reelTick() { tone(2100, 0.03, 'square', 0.025); },
  surge() { tone(180, 0.4, 'sawtooth', 0.06, 90); noiseBurst(0.4, 0.1, 500); },
  splash(big = false) { noiseBurst(big ? 0.7 : 0.35, big ? 0.3 : 0.16, 800); },
  snap() { tone(2400, 0.08, 'square', 0.12, 300); },
  catchJingle(rare = false) {
    const notes = rare ? [659, 784, 988, 1319, 1568] : [523, 659, 784, 1047];
    notes.forEach((n, i) => tone(n, 0.32, 'triangle', 0.13, null, i * 0.11));
  },
  coin() { tone(1568, 0.1, 'square', 0.06); tone(2093, 0.22, 'square', 0.06, null, 0.08); },
  buy() { sfx.coin(); tone(1047, 0.3, 'triangle', 0.1, null, 0.16); },
  denied() { tone(220, 0.18, 'square', 0.07, 180); },
  ui() { tone(740, 0.06, 'triangle', 0.05); },
};
