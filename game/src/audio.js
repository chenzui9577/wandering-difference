// audio.js — synthesized sound, no files. A find chimes higher as the
// streak climbs; a wrong click thuds; clearing a scene arpeggiates.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ac.currentTime + at;
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32];

export const sfx = {
  click() {
    tone(660, 0, 0.08, 'triangle', 0.08);
  },
  find(streak) {
    const note = SCALE[Math.min(streak, SCALE.length - 1)];
    tone(note, 0, 0.32, 'sine', 0.18);
    tone(note * 2, 0.02, 0.22, 'sine', 0.07);
  },
  alive() {
    tone(880, 0, 0.16, 'triangle', 0.16);
    tone(1174.66, 0.09, 0.16, 'triangle', 0.16);
    tone(1567.98, 0.18, 0.3, 'triangle', 0.18);
  },
  wrong() {
    tone(164.81, 0, 0.22, 'sawtooth', 0.07);
    tone(155.56, 0.03, 0.24, 'sawtooth', 0.06);
  },
  hint() {
    tone(1046.5, 0, 0.4, 'sine', 0.1);
    tone(1567.98, 0.12, 0.4, 'sine', 0.08);
  },
  feat() {
    tone(783.99, 0, 0.2, 'triangle', 0.14);
    tone(1046.5, 0.11, 0.34, 'triangle', 0.14);
  },
  clear() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.1, 0.42, 'triangle', 0.16));
  },
  fail() {
    [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.13));
  },
};
