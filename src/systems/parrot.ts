import { parrotLines, parrotName } from "@/config/fun";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { startActivity } from "./activities";
import { sfx } from "./audio/engine";

export type ParrotMood = "idle" | "eat" | "fly" | "talk" | "scratch" | "greet";
/** What the parrot is up to. Read every frame by its model, written by the actions below. */
export const parrot = { mood: "idle" as ParrotMood, since: 0, until: 0 };
export const PERCH: [number, number, number] = [1.42, 1.32, -7.02];

const now = () => performance.now() / 1000;
export const setParrot = (mood: ParrotMood, seconds: number) => { parrot.mood = mood; parrot.since = now(); parrot.until = now() + seconds; };
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const says = (line: string) => useGame.getState().say(`${parrotName}: "${line}"`);
const done = new Set<string>();

function together(what: "feed" | "play" | "talk" | "scratch", pose: "pet" | "wave" | "cheer" | "pose" | "reach", seconds: number, finish: () => void) {
  const g = useGame.getState();
  g.open(null);
  const from: [number, number, number] = [PERCH[0] - 0.62, 0, PERCH[2] + 0.12];
  startActivity({
    id: "parrot", pose, face: "happy", at: from, rot: Math.PI / 2, exit: [from[0], from[2]], duration: seconds,
    cam: { yaw: -0.75, pitch: 0.12, dist: 2.6, target: [PERCH[0] - 0.2, 1.4, PERCH[2]] },
    onEnd: (ok) => {
      if (!ok) return;
      done.add(what);
      useGame.getState().need({ fun: 12 });
      if (done.has("feed") && done.has("play")) useGame.getState().unlock("parrot");
      finish();
    },
  });
  runtime.heading = Math.PI / 2;
}

export function feedParrot() { sfx("munch"); setParrot("eat", 3.4); together("feed", "reach", 3.4, () => { sfx("chirp"); says(pick(parrotLines.feed)); }); }
export function playParrot() { sfx("whistle"); setParrot("fly", 5); together("play", "cheer", 5, () => { sfx("squawk"); says(pick(parrotLines.play)); }); }
export function scratchParrot() { sfx("chirp"); setParrot("scratch", 3.2); together("scratch", "reach", 3.2, () => says(pick(parrotLines.scratch))); }
let word = 0;
export function talkToParrot() { sfx("chirp"); setParrot("talk", 2.6); together("talk", "wave", 2.6, () => { sfx("squawk"); says(parrotLines.talk[word++ % parrotLines.talk.length]); }); }
