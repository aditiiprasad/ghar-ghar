import { runtime } from "@/store/runtime";
import { useGame } from "@/store/game";
import { audio, tone } from "./engine";

/** Birds by day, crickets by night, wind outside, rain when it rains. */
export function startAmbience() {
  const loop = (freq: number, type: BiquadFilterType) => {
    const a = audio();
    if (!a) return null;
    const s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
    s.buffer = a.noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; g.gain.value = 0;
    s.connect(f).connect(g).connect(a.fxBus);
    s.start();
    return { g, stop: () => s.stop() };
  };
  const wind = loop(320, "lowpass");
  const rain = loop(3200, "highpass");
  const id = setInterval(() => {
    const a = audio();
    if (!a || document.hidden) return;
    const out = runtime.inside ? 0.25 : 1;
    const raining = useGame.getState().weather === "rain";
    wind?.g.gain.setTargetAtTime(0.05 * out, a.ctx.currentTime, 0.6);
    rain?.g.gain.setTargetAtTime(raining ? 0.09 * (runtime.inside ? 0.45 : 1) : 0, a.ctx.currentTime, 0.8);
    if (raining) return;
    if (runtime.night < 0.4 && Math.random() < 0.3) {
      const base = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) tone(base + Math.random() * 300, 0.09, { to: base * (Math.random() < 0.5 ? 1.25 : 0.8), vol: 0.022 * out, delay: i * 0.13 });
    } else if (runtime.night > 0.6 && Math.random() < 0.6) {
      for (let i = 0; i < 5; i++) tone(4300, 0.04, { type: "triangle", vol: 0.012 * out, delay: i * 0.06 });
    }
  }, 700);
  return () => { clearInterval(id); wind?.stop(); rain?.stop(); };
}
