// Audio: every sound is synthesised with the Web Audio API, so the game ships no audio files.

let context = null;
let master = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
  return context;
}

/** Browsers start audio suspended until a gesture; call this from the first click or key press. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone({ freq, end = freq, type = 'sine', start = 0, duration = 0.15, gain = 0.3 }) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

/** A bright two-note chime when a difference is found; the pitch rises with the combo. */
export function playFound(combo = 0) {
  const base = 660 * Math.pow(2, Math.min(combo, 6) / 12);
  tone({ freq: base, type: 'triangle', duration: 0.16, gain: 0.35 });
  tone({ freq: base * 1.5, type: 'sine', start: 0.07, duration: 0.28, gain: 0.28 });
  tone({ freq: base * 2, type: 'sine', start: 0.12, duration: 0.3, gain: 0.12 });
}

export function playMiss() {
  tone({ freq: 180, end: 110, type: 'sawtooth', duration: 0.22, gain: 0.16 });
}

export function playHint() {
  tone({ freq: 880, type: 'sine', duration: 0.2, gain: 0.2 });
  tone({ freq: 1320, type: 'sine', start: 0.12, duration: 0.35, gain: 0.18 });
}

export function playTick() {
  tone({ freq: 1200, type: 'square', duration: 0.04, gain: 0.05 });
}

export function playClick() {
  tone({ freq: 520, type: 'triangle', duration: 0.08, gain: 0.18 });
}

export function playPlateComplete() {
  [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', start: i * 0.11, duration: 0.35, gain: 0.26 }));
}

export function playAtlasComplete() {
  [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, type: 'triangle', start: i * 0.13, duration: 0.5, gain: 0.25 }));
}

export function playTimeUp() {
  [330, 262, 196].forEach((f, i) => tone({ freq: f, type: 'sawtooth', start: i * 0.2, duration: 0.4, gain: 0.14 }));
}
