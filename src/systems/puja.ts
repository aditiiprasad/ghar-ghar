import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { level, useSettings } from "@/store/settings";
import { startActivity } from "./activities";
import { sfx } from "./audio/engine";
import { leaveStage, takeStage } from "./audio/stage";

export const TULSI: [number, number] = [2.5, 1.05];
/**
 * Gayatri Mantra in Raga Yaman, by SUVRATSUT, Creative Commons BY-ND 3.0.
 * Streamed from the Internet Archive as it is; no copy is kept here.
 */
export const mantra = { url: "https://archive.org/download/GayatriMantraRagaYaman/Gayatri%20Mantra_Raga%20Yaman.mp3", page: "https://archive.org/details/GayatriMantraRagaYaman", credit: "Gayatri Mantra, Raga Yaman, by SUVRATSUT (CC BY-ND 3.0)" };
const LENGTH = 48;

/** Lights the diya, turns the thali, and lets the mantra play until the visitor is done. */
export function doPuja() {
  const el = new Audio(mantra.url);
  let near = 0, over = false;
  const volume = () => { el.volume = Math.max(0, Math.min(1, near * level("music") * 1.25)); el.muted = useSettings.getState().muted; };
  const swell = (to: number, then?: () => void) => { clearInterval(fade); fade = setInterval(() => { near += Math.sign(to - near) * 0.04; if (Math.abs(near - to) < 0.05) { near = to; clearInterval(fade); then?.(); } volume(); }, 60); };
  let fade: ReturnType<typeof setInterval>;
  const off = useSettings.subscribe(volume);
  const finish = () => { if (over) return; over = true; off(); swell(0, () => { el.pause(); el.removeAttribute("src"); el.load(); }); };
  volume();
  takeStage({ id: "mantra", stop: finish });
  // If the recording cannot be reached the puja simply happens in quiet, with the bell.
  el.play().then(() => { if (!over) swell(1); }).catch(() => {});
  sfx("match");
  setTimeout(() => useLive.setState({ diya: true }), 700);
  const bells = setInterval(() => sfx("bell"), 5200);
  setTimeout(() => sfx("bell"), 1500);
  startActivity({
    id: "puja", pose: "aarti", face: "sleep", prop: "thali", at: [TULSI[0], 0, TULSI[1] + 0.82], rot: Math.PI, exit: [TULSI[0], TULSI[1] + 0.95], duration: LENGTH, endLabel: "Finish the puja",
    cam: { yaw: 0.85, pitch: 0.16, dist: 2.7, target: [TULSI[0], 0.95, TULSI[1] + 0.35] },
    onEnd: () => { clearInterval(bells); finish(); leaveStage("mantra"); useGame.getState().need({ fun: 8, energy: 6 }); useGame.getState().unlock("puja"); },
  });
}
