import { audio, unlockAudio } from "./engine";

/**
 * Short spoken lines. Both were recorded for this house with a synthetic Hindi
 * voice, so nothing here is lifted from a film or a reel.
 */
const lines = { tanki: "/audio/tanki-bhar-gayi.m4a", ruko: "/audio/ruko-thoda.m4a" } as const;
export type Line = keyof typeof lines;
const cache = new Map<Line, Promise<AudioBuffer>>();

const load = (id: Line, ctx: AudioContext) => {
  let p = cache.get(id);
  if (!p) {
    p = fetch(lines[id]).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b));
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
};

export interface Speech { gain: GainNode; stop: () => void }
/** Says a line. `horn` makes it sound like the little speaker on a water tank. */
export function speak(id: Line, { vol = 1, horn = false, onEnd }: { vol?: number; horn?: boolean; onEnd?: () => void } = {}): Speech | null {
  unlockAudio();
  const a = audio();
  if (!a) return null;
  const gain = a.ctx.createGain();
  gain.gain.value = vol;
  gain.connect(a.fxBus);
  let src: AudioBufferSourceNode | null = null, over = false;
  void load(id, a.ctx).then((buffer) => {
    if (over) return;
    src = a.ctx.createBufferSource();
    src.buffer = buffer;
    if (horn) {
      const hp = a.ctx.createBiquadFilter(), peak = a.ctx.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 480; peak.type = "peaking"; peak.frequency.value = 1900; peak.gain.value = 9;
      src.connect(hp).connect(peak).connect(gain);
    } else src.connect(gain);
    src.onended = () => { gain.disconnect(); if (!over) { over = true; onEnd?.(); } };
    src.start();
  }).catch(() => { over = true; gain.disconnect(); onEnd?.(); });
  return { gain, stop: () => { if (over) return; over = true; try { src?.stop(); } catch { /* not started yet */ } gain.disconnect(); } };
}
