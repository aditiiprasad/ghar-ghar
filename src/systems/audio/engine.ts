import { level, useSettings } from "@/store/settings";

/** All sound effects are synthesised, so there is nothing to download. */
let ctx: AudioContext | null = null;
let fxBus: GainNode;
let musicBus: GainNode;
let noiseBuf: AudioBuffer;
export let analyser: AnalyserNode | null = null;

export function audio() {
  return ctx ? { ctx, fxBus, musicBus, noiseBuf } : null;
}

/** Telephone keypad tones, the real pairs. */
const dtmf = { row: [697, 770, 852, 941], col: [1209, 1336, 1477] };
export const keypad = (k: string) => { const i = "123456789*0#".indexOf(k); if (i >= 0) { tone(dtmf.row[Math.floor(i / 3)], 0.14, { vol: 0.06 }); tone(dtmf.col[i % 3], 0.14, { vol: 0.06 }); } };

/** Browsers only allow audio after a user gesture. */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    ctx = new AudioContext();
    fxBus = ctx.createGain();
    musicBus = ctx.createGain();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    fxBus.connect(ctx.destination);
    musicBus.connect(analyser).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const apply = () => {
      fxBus.gain.setTargetAtTime(level("sound") * 0.8, ctx!.currentTime, 0.05);
      musicBus.gain.setTargetAtTime(level("music") * 0.7, ctx!.currentTime, 0.05);
    };
    apply();
    useSettings.subscribe(apply);
  }
  if (ctx.state === "suspended") void ctx.resume();
}

export function tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; to?: number; delay?: number; bus?: GainNode; attack?: number } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + (opts.delay ?? 0);
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = opts.type ?? "sine";
  o.frequency.setValueAtTime(freq, t);
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(opts.vol ?? 0.15, t + (opts.attack ?? 0.008));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(opts.bus ?? fxBus);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function noise(dur: number, opts: { freq?: number; q?: number; vol?: number; to?: number; type?: BiquadFilterType; delay?: number; bus?: GainNode } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + (opts.delay ?? 0);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf;
  s.loop = true;
  f.type = opts.type ?? "bandpass";
  f.frequency.setValueAtTime(opts.freq ?? 1000, t);
  if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
  f.Q.value = opts.q ?? 1;
  g.gain.setValueAtTime(opts.vol ?? 0.1, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(opts.bus ?? fxBus);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}

const chime = (notes: number[], gap = 0.07, type: OscillatorType = "triangle", vol = 0.12) =>
  notes.forEach((n, i) => tone(n, 0.28, { type, vol, delay: i * gap }));

const effects = {
  curtain: () => { noise(0.55, { freq: 2600, to: 1500, q: 0.8, vol: 0.09 }); noise(0.3, { freq: 5200, q: 3, vol: 0.03, delay: 0.08 }); },
  switch: () => { noise(0.025, { freq: 2400, q: 2, vol: 0.3 }); tone(900, 0.03, { type: "square", vol: 0.04 }); },
  chirp: () => { [0, 0.11, 0.24].forEach((d, k) => tone(1900 + k * 260, 0.09, { to: 2900 - k * 200, vol: 0.09, delay: d, type: "triangle" })); },
  squawk: () => { tone(980, 0.24, { type: "sawtooth", to: 620, vol: 0.07 }); tone(1480, 0.2, { type: "square", to: 900, vol: 0.025, delay: 0.02 }); noise(0.18, { freq: 2300, q: 2, vol: 0.08 }); },
  whistle: () => { tone(1100, 0.22, { to: 1900, vol: 0.09 }); tone(1900, 0.3, { to: 1050, vol: 0.09, delay: 0.26 }); },
  key: () => { noise(0.03, { freq: 1700 + Math.random() * 1600, q: 1.6, vol: 0.16 }); },
  tap: () => tone(1250, 0.05, { type: "square", vol: 0.03 }),
  select: () => chime([660, 990], 0.05),
  open: () => chime([520, 780, 1040], 0.045),
  close: () => chime([780, 520], 0.05),
  award: () => chime([523, 659, 784, 1047, 1319], 0.08, "square", 0.05),
  collect: () => chime([1047, 1319, 1568, 2093], 0.05, "sine", 0.13),
  error: () => chime([220, 180], 0.1, "sawtooth", 0.05),
  sent: () => { noise(0.5, { freq: 700, to: 3500, vol: 0.12 }); chime([784, 988, 1175, 1568], 0.09); },
  step: () => noise(0.07, { freq: 420 + Math.random() * 160, vol: 0.07, q: 0.8 }),
  grass: () => noise(0.1, { freq: 1800 + Math.random() * 600, vol: 0.035, q: 0.6 }),
  jump: () => tone(300, 0.18, { to: 620, type: "triangle", vol: 0.1 }),
  land: () => noise(0.12, { freq: 240, vol: 0.16 }),
  splash: () => { noise(0.7, { freq: 900, to: 300, vol: 0.32, q: 0.5 }); noise(0.4, { freq: 3000, vol: 0.1, delay: 0.08 }); },
  stroke: () => noise(0.35, { freq: 600, to: 1100, vol: 0.07, q: 0.6 }),
  pour: () => { for (let i = 0; i < 6; i++) tone(420 + i * 70, 0.1, { to: 520 + i * 80, vol: 0.05, delay: i * 0.11 }); noise(0.7, { freq: 2400, vol: 0.04, q: 0.8 }); },
  hic: () => { tone(330, 0.09, { to: 760, type: "triangle", vol: 0.13 }); tone(240, 0.12, { to: 180, vol: 0.05, delay: 0.1 }); },
  munch: () => { for (let i = 0; i < 3; i++) noise(0.08, { freq: 1500, vol: 0.12, delay: i * 0.22 }); },
  sip: () => { for (let i = 0; i < 3; i++) tone(300, 0.12, { to: 480, vol: 0.09, delay: i * 0.3 }); },
  brush: () => { for (let i = 0; i < 10; i++) noise(0.09, { freq: 4200, vol: 0.05, delay: i * 0.16 }); },
  water: () => noise(3.2, { freq: 2600, vol: 0.1, q: 0.4 }),
  door: () => tone(170, 0.16, { to: 240, type: "triangle", vol: 0.05 }),
  sizzle: () => noise(1.2, { freq: 5200, vol: 0.05, q: 0.4 }),
  tv: () => { noise(0.25, { freq: 5000, vol: 0.06 }); tone(80, 0.2, { to: 1400, vol: 0.04 }); },
  type: () => { for (let i = 0; i < 4; i++) noise(0.03, { freq: 2500 + Math.random() * 900, vol: 0.06, delay: i * 0.09 }); },
  squeak: () => { tone(900, 0.12, { to: 1500, type: "triangle", vol: 0.12 }); tone(1400, 0.14, { to: 760, type: "triangle", vol: 0.1, delay: 0.14 }); },
  shutter: () => { noise(0.05, { freq: 3500, vol: 0.2 }); noise(0.06, { freq: 2200, vol: 0.16, delay: 0.09 }); },
  sleep: () => chime([784, 659, 523, 392], 0.22, "sine", 0.1),
  wake: () => chime([392, 523, 659, 784, 1047], 0.12, "sine", 0.1),
  ring: () => { for (const d of [0, 0.45]) for (let i = 0; i < 9; i++) tone(i % 2 ? 1180 : 950, 0.05, { type: "triangle", vol: 0.09, delay: d + i * 0.036 }); },
  ringback: () => { tone(425, 0.9, { vol: 0.07, attack: 0.03 }); tone(400, 0.9, { vol: 0.07, attack: 0.03 }); },
  hangup: () => { noise(0.05, { freq: 900, vol: 0.25 }); noise(0.04, { freq: 1600, vol: 0.14, delay: 0.07 }); },
  doorbell: () => { tone(830, 0.9, { type: "triangle", vol: 0.16 }); tone(622, 1.2, { type: "triangle", vol: 0.16, delay: 0.42 }); },
  cardoor: () => { noise(0.05, { freq: 1500, vol: 0.22 }); noise(0.16, { freq: 170, vol: 0.5, delay: 0.04, q: 0.7 }); },
  ignition: () => { for (let i = 0; i < 6; i++) tone(62 + (i % 2) * 14, 0.11, { type: "sawtooth", vol: 0.09, delay: i * 0.12 }); noise(0.7, { freq: 240, vol: 0.12 }); tone(70, 0.5, { to: 34, type: "sawtooth", vol: 0.08, delay: 0.74 }); },
  horn: () => { tone(415, 0.35, { type: "sawtooth", vol: 0.06 }); tone(330, 0.35, { type: "sawtooth", vol: 0.06 }); },
  bell: () => { [1046, 2093, 2850].forEach((f, i) => tone(f, 1.6 - i * 0.4, { vol: 0.09 / (i + 1) })); },
  match: () => { noise(0.35, { freq: 3800, to: 1200, vol: 0.16, q: 0.6 }); },
  clatter: () => { for (let i = 0; i < 9; i++) noise(0.06, { freq: 500 + Math.random() * 2600, q: 3, vol: 0.2, delay: 0.05 + i * 0.075 + Math.random() * 0.05 }); },
  relay: () => { noise(0.03, { freq: 1500, q: 2, vol: 0.4 }); tone(120, 0.12, { to: 70, vol: 0.2, delay: 0.02 }); },
  ps: () => { [130.8, 196, 261.6, 392].forEach((f, i) => tone(f, 2.2, { type: "triangle", vol: 0.05, attack: 0.5, delay: i * 0.12 })); tone(1568, 0.9, { vol: 0.05, delay: 0.7 }); },
  creak: () => tone(140, 0.3, { to: 100, type: "sawtooth", vol: 0.025 }),
};
export type SfxName = keyof typeof effects;
export const sfx = (name: SfxName) => { if (ctx) effects[name](); };
