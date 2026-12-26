import { audio, unlockAudio } from "./engine";

/**
 * "Garmi ki chhutti": a small original tune for the front door, written for this
 * house. A soft music box over warm chords, slow as a power-cut afternoon.
 * Nothing is sampled or borrowed, so there is nothing to license.
 */
const BEAT = 60 / 88;
// [beat, semitones from G4, length]; eight bars of three, then the answer.
const tune: [number, number, number][] = [
  [0, 4, 1], [1, 7, 1], [2, 9, 1], [3, 7, 2], [5, 4, 1], [6, 2, 1], [7, 4, 1], [8, 7, 1], [9, 4, 3],
  [12, 9, 1], [13, 12, 1], [14, 14, 1], [15, 12, 2], [17, 9, 1], [18, 7, 1.5], [19.5, 9, 0.5], [20, 7, 1], [21, 2, 3],
  [24, 4, 1], [25, 7, 1], [26, 9, 1], [27, 16, 2], [29, 14, 1], [30, 12, 1], [31, 9, 1], [32, 7, 1], [33, 9, 3],
  [36, 7, 1], [37, 4, 1], [38, 2, 1], [39, 0, 1], [40, 2, 1], [41, 4, 1], [42, 0, 5],
];
const chords = [[-12, -5, 4], [-15, -8, -1], [-7, 0, 9], [-12, -5, 4], [-7, 0, 5], [-15, -8, -1], [-10, -3, 5], [-5, 2, 7], [-12, -5, 4], [-15, -8, -1], [-7, 0, 9], [-10, -3, 5], [-12, -5, 4], [-5, 2, 11], [-12, -5, 4], [-12, -5, 4]];
const hz = (n: number) => 392 * Math.pow(2, n / 12);

let stop: ((seconds: number) => void) | null = null;

/** Safe to call again and again: browsers only allow it once somebody has touched the page. */
export function startWelcome() {
  unlockAudio();
  const a = audio();
  if (!a || stop) return;
  const { ctx, musicBus } = a, out = ctx.createGain(), wet = ctx.createDelay(1), back = ctx.createGain(), soft = ctx.createBiquadFilter();
  soft.type = "lowpass"; soft.frequency.value = 3600; wet.delayTime.value = BEAT * 0.75; back.gain.value = 0.28;
  out.gain.setValueAtTime(0, ctx.currentTime); out.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 2.5);
  soft.connect(out); soft.connect(wet); wet.connect(back).connect(wet); back.connect(out); out.connect(musicBus);
  const voice = (f: number, at: number, len: number, vol: number, type: OscillatorType, attack: number) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g).connect(soft); o.start(at); o.stop(at + len + 0.05); };
  let from = ctx.currentTime + 0.15, bar = 0;
  const schedule = () => {
    while (from + bar * 3 * BEAT < ctx.currentTime + 1.5) {
      const t = from + bar * 3 * BEAT, c = chords[bar];
      c.forEach((n, i) => { voice(hz(n), t + i * BEAT * 0.98, BEAT * 3.2, 0.05, "triangle", 0.03); voice(hz(n) * 1.003, t, BEAT * 3.5, 0.014, "sine", 0.7); });
      for (const [b, n, len] of tune) if (Math.floor(b / 3) === bar) { const at = t + (b % 3) * BEAT; voice(hz(n), at, len * BEAT + 1, 0.12, "sine", 0.008); voice(hz(n) * 3.01, at, 0.35, 0.018, "sine", 0.004); voice(hz(n - 12), at, len * BEAT + 0.4, 0.03, "triangle", 0.05); }
      if (++bar >= chords.length) { from += chords.length * 3 * BEAT; bar = 0; }
    }
  };
  schedule();
  const id = setInterval(schedule, 400);
  stop = (seconds) => { clearInterval(id); stop = null; out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, seconds / 3.2); setTimeout(() => out.disconnect(), seconds * 1000 + 1200); };
}
export const fadeWelcome = (seconds = 3) => stop?.(seconds);
