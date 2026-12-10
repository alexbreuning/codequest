// Tiny synthesized sound effects (no audio files to download).
import { getProgress } from '../state/progress';

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (!getProgress().settings.sound) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.12) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  correct: () => { tone(660, 0, 0.12, 'triangle'); tone(990, 0.09, 0.18, 'triangle'); },
  wrong: () => { tone(220, 0, 0.18, 'square', 0.06); tone(180, 0.12, 0.22, 'square', 0.06); },
  click: () => tone(880, 0, 0.04, 'sine', 0.05),
  heart: () => { tone(300, 0, 0.1, 'sawtooth', 0.05); tone(200, 0.08, 0.2, 'sawtooth', 0.05); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.25, 'triangle', 0.1)),
  levelUp: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.3, 'square', 0.05)),
  fail: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.15, 0.3, 'triangle', 0.08)),
};
