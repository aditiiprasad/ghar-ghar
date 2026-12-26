"use client";
import { useEffect } from "react";
import { thoughts } from "@/config/fun";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { startAmbience } from "@/systems/audio/ambience";

const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

/** The slow heartbeat of the simulation: needs drift, thoughts pop up. */
export function Life() {
  const playing = useGame((s) => s.phase === "playing");
  useEffect(() => {
    if (!playing) return;
    const stopAmbience = startAmbience();
    let quiet = 0;
    const id = setInterval(() => {
      const g = useGame.getState();
      if (document.hidden || g.panel?.type === "pause") return;
      const run = runtime.speed > 3.2, swim = runtime.swimming;
      if (g.activity?.pose === "sleep") g.need({ energy: 3 });
      else g.need({ hunger: run || swim ? -0.5 : -0.2, energy: run || swim ? -0.45 : -0.13, hygiene: swim ? 0.6 : -0.12, fun: swim ? 0.6 : -0.1 });
      if ((run || swim) && g.softness > 0) useGame.setState({ softness: Math.max(0, g.softness - 0.006) });
      if (++quiet > 26 && !g.activity && !g.panel && !g.phoneOpen) {
        quiet = 0;
        const n = g.needs;
        const mind = n.hunger < 28 ? "hungry" : n.energy < 28 ? "tired" : n.hygiene < 25 ? "dirty" : g.weather === "rain" ? "rain" : runtime.night > 0.7 && !runtime.inside ? "night" : n.fun > 85 ? "happy" : "idle";
        g.say(pick(thoughts[mind]));
      }
    }, 1000);
    return () => { clearInterval(id); stopAmbience(); };
  }, [playing]);
  return null;
}
