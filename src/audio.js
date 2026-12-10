import { store } from './store.js';
let ctx;
function c() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} } if (ctx?.state === 'suspended') ctx.resume(); return ctx; }
function tone(f, t0, d, type = 'square', v = 0.05) {
  const a = c(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0);
  g.gain.setValueAtTime(v, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + d);
  o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + d + 0.02);
}
const on = () => store.get().sound;
export const sfx = {
  click() { on() && tone(520, 0, 0.05); },
  ok() { if (!on()) return; tone(660, 0, 0.09); tone(990, 0.09, 0.16); },
  bad() { if (!on()) return; tone(180, 0, 0.18, 'sawtooth', 0.06); tone(130, 0.12, 0.22, 'sawtooth', 0.06); },
  tick() { on() && tone(900, 0, 0.03, 'square', 0.025); },
  power() { if (!on()) return; tone(440, 0, 0.06); tone(880, 0.06, 0.06); tone(1320, 0.12, 0.1); },
  win() { if (!on()) return; [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.18)); },
};
