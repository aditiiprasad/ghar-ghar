import { audio, noise, tone, unlockAudio } from "./engine";
import { leaveStage, takeStage } from "./stage";

/**
 * An original eight-bar disco instrumental, made in the browser. It owns its
 * own volume, so it can fade out. The radio waits its turn meanwhile.
 */
export const DISCO_BPM = 118;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const chords = [[57, 60, 64, 67], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62], [52, 56, 59, 64]];
const strings = [[76, 0, 79], [77, 0, 74], [79, 0, 74], [76, 74, 72], [77, 0, 81], [81, 79, 77], [80, 0, 76], [83, 80, 76]];
const bass = [0, -1, 12, -1, 0, -1, 12, 0, -1, 0, 12, -1, 7, -1, 12, 10];

let live: { timer: ReturnType<typeof setInterval>; gain: GainNode } | null = null;

export function startDisco() {
  unlockAudio();
  stopDisco(0.05);
  const a = audio();
  if (!a) return;
  takeStage({ id: "disco", stop: () => stopDisco(0.3) });
  const gain = a.ctx.createGain();
  gain.gain.setValueAtTime(0.0001, a.ctx.currentTime);
  gain.gain.linearRampToValueAtTime(1, a.ctx.currentTime + 0.25);
  gain.connect(a.musicBus);
  const len = 60 / DISCO_BPM / 4;
  let step = 0, next = a.ctx.currentTime + 0.06;
  const timer = setInterval(() => {
    while (next < a.ctx.currentTime + 0.35) {
      const s = step % 16, bar = Math.floor(step / 16) % 8, c = chords[bar], delay = Math.max(0, next - a.ctx.currentTime), bus = gain;
      if (s % 4 === 0) { tone(150, 0.22, { to: 44, vol: 0.42, delay, bus }); noise(0.02, { freq: 3000, vol: 0.06, delay, bus }); }
      if (s % 8 === 4) { noise(0.16, { freq: 1700, q: 0.7, vol: 0.2, delay, bus }); noise(0.05, { freq: 2600, q: 0.8, vol: 0.1, delay: delay + 0.012, bus }); }
      noise(s % 4 === 2 ? 0.17 : 0.035, { freq: 8500, type: "highpass", vol: s % 4 === 2 ? 0.075 : 0.03, delay, bus });
      if (bass[s] >= 0) tone(hz(c[0] - 24 + bass[s]), len * 1.5, { type: "sawtooth", vol: 0.1, delay, bus }), tone(hz(c[0] - 24 + bass[s]), len * 1.7, { type: "sine", vol: 0.22, delay, bus });
      // Scratchy off-beat guitar.
      if ([2, 3, 6, 10, 11, 14].includes(s)) c.slice(1).forEach((n) => tone(hz(n + 12), 0.07, { type: "square", vol: 0.018, delay, bus }));
      if (s === 0 || s === 6 || s === 12) { const n = strings[bar][s / 6]; if (n) [0, 12].forEach((o) => tone(hz(n + o), len * 5, { type: "sawtooth", vol: 0.02, delay, bus, attack: 0.05 })); }
      if (bar % 4 === 3 && s >= 12) tone(hz(c[(s - 12) % 4] + 24), 0.14, { type: "triangle", vol: 0.07, delay, bus });
      next += len; step++;
    }
  }, 80);
  live = { timer, gain };
}

export function stopDisco(fade = 1.4) {
  if (!live) return;
  const { timer, gain } = live, a = audio()!;
  live = null;
  gain.gain.cancelScheduledValues(a.ctx.currentTime);
  gain.gain.setValueAtTime(gain.gain.value, a.ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.0001, a.ctx.currentTime + fade);
  clearInterval(timer);
  setTimeout(() => gain.disconnect(), fade * 1000 + 300);
  leaveStage("disco");
}
export const discoOn = () => !!live;
