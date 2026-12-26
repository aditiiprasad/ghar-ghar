import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { runtime } from "@/store/runtime";
import { audio, sfx, unlockAudio } from "./audio/engine";
import { speak, type Speech } from "./audio/voice";

/** Where the pump stands, by the wall under the stairs' window. */
export const PUMP: [number, number] = [6.05, 0.75];
const FULL_AFTER = 5, AGAIN_AFTER = 5.5;

/** 1 beside the pump, fading over the garden; walls soften it, and the far rooms never hear it. */
const loudness = () => {
  if (useGame.getState().phase !== "playing") return 0;
  const near = Math.max(0, 1 - Math.hypot(runtime.pos.x - PUMP[0], runtime.pos.z - PUMP[1]) / 17);
  return near * near * (runtime.inside ? 0.45 : 1);
};

let off: (() => void) | null = null;

function start() {
  unlockAudio();
  const a = audio();
  let speech: Speech | null = null, next = 0, stopped = false;
  const began = performance.now(), hum = a ? a.ctx.createGain() : null, nodes: AudioScheduledSourceNode[] = [];
  if (a && hum) {
    // An old one-horsepower motor: mains hum, a rattle, and water in the pipe.
    hum.gain.value = 0;
    hum.connect(a.fxBus);
    for (const [f, type, v] of [[50, "sawtooth", 0.1], [100.6, "triangle", 0.2], [149, "square", 0.018]] as const) { const o = a.ctx.createOscillator(), g = a.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f * 0.35, a.ctx.currentTime); o.frequency.exponentialRampToValueAtTime(f, a.ctx.currentTime + 1.1); g.gain.value = v; o.connect(g).connect(hum); o.start(); nodes.push(o); }
    const n = a.ctx.createBufferSource(), bp = a.ctx.createBiquadFilter(), g = a.ctx.createGain(); n.buffer = a.noiseBuf; n.loop = true; bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = 0.6; g.gain.value = 0.1; n.connect(bp).connect(g).connect(hum); n.start(); nodes.push(n);
  }
  const id = setInterval(() => {
    const v = loudness(), age = (performance.now() - began) / 1000, talking = !!speech;
    if (a && hum) hum.gain.setTargetAtTime(v * (talking ? 0.45 : 0.9), a.ctx.currentTime, 0.12);
    if (a && speech) speech.gain.gain.setTargetAtTime(v * 1.9, a.ctx.currentTime, 0.1);
    if (age < FULL_AFTER || talking || age < next) return;
    if (!useLive.getState().tankFull) useLive.setState({ tankFull: true });
    // Loops, like the real ones do, until somebody finally gets up and presses the switch.
    const mine = speak("tanki", { vol: v * 1.9, horn: true, onEnd: () => { if (!stopped) { speech = null; next = (performance.now() - began) / 1000 + AGAIN_AFTER; } } });
    speech = mine;
    if (!mine) next = age + AGAIN_AFTER;
  }, 120);
  off = () => {
    stopped = true;
    clearInterval(id);
    speech?.stop();
    if (a && hum) { hum.gain.cancelScheduledValues(a.ctx.currentTime); hum.gain.setTargetAtTime(0, a.ctx.currentTime, 0.18); setTimeout(() => { nodes.forEach((n) => n.stop()); hum.disconnect(); }, 1200); }
  };
}

export function toggleMotor() {
  sfx("relay");
  off?.();
  off = null;
  const motor = !useLive.getState().motor;
  useLive.setState({ motor, tankFull: false });
  if (motor) start();
  else useGame.getState().say("ok ok, band kar diya.");
}
