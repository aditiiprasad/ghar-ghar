import { gateLines, mirrorLines } from "@/config/fun";
import { tipsyLines, type Drink } from "@/config/drinks";
import type { Food } from "@/config/foods";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { partying } from "@/store/party";
import { runtime } from "@/store/runtime";
import { startActivity, type Activity } from "./activities";
import { startDisco, stopDisco } from "./audio/disco";
import { sfx } from "./audio/engine";
import { ruko } from "./ruko";

/** Everyday actions, shared by rooms and UI. */
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const g = () => useGame.getState();

const washed = (what: string, hygiene: number) => {
  g().need({ hygiene, fun: 3 });
  if (!g().washed.includes(what)) useGame.setState((s) => ({ washed: [...s.washed, what] }));
  if (["teeth", "face", "shower"].every((w) => g().washed.includes(w))) g().unlock("squeaky");
};

export function eat(food: Food) {
  g().open(null);
  const drink = food.shape === "cup";
  useGame.setState({ held: food });
  sfx(drink ? "sip" : "munch");
  startActivity({
    id: "eat", pose: drink ? "drink" : "eat", face: drink ? "sleep" : "eat", duration: 2.6,
    onEnd: (done) => {
      if (!done) return;
      if (food.id === "water") sober();
      const full = g().needs.hunger > 82;
      g().need({ hunger: food.fill, energy: food.energy, fun: 4 });
      if (full && !drink) {
        useGame.setState((s) => ({ softness: Math.min(1, s.softness + 0.2) }));
        g().say(pick(["ok. now I'm round AND happy.", "no regrets. some crumbs.", "worth every bite."]));
      } else g().say(food.line);
    },
  });
  // startActivity ends the previous one, which clears her hands.
  useGame.setState({ held: food });
}

const sober = () => { if (runtime.tipsy > 0.05) { runtime.tipsy = Math.min(runtime.tipsy, 0.12); g().say("water. the original debugger."); } };

/** Where she stands to drink, and the clear floor behind the stools where she dances. */
const barSpot: [number, number, number] = [-6.12, 0, -8.72], danceSpot: [number, number, number] = [-5.62, 0, -8.0];

/** Bottoms up, then the dance floor calls. The wobble fades by itself, or with a glass of water. */
export function haveDrink(drink: Drink) {
  g().open(null);
  sfx("pour");
  startActivity({
    id: "bar", pose: "gulp", face: "sleep", at: barSpot, rot: Math.PI / 4, exit: [danceSpot[0], danceSpot[2]], duration: 3.4,
    cam: { yaw: 1.95, pitch: 0.1, dist: 2.1 },
    onEnd: (done) => {
      if (!done) return;
      runtime.tipsy = Math.min(1, runtime.tipsy + 0.7);
      useGame.setState((s) => ({ rounds: s.rounds + 1 }));
      g().need({ fun: 22, energy: 3, hygiene: -3 });
      g().unlock("cheers");
      sfx("hic");
      g().say(drink.line);
      // The party already has a DJ.
      if (!partying()) startDisco();
      startActivity({
        id: "tipsy", pose: "tipsy", face: "tipsy", at: danceSpot, rot: Math.PI / 3, exit: [danceSpot[0], danceSpot[2]], duration: 15.2, endLabel: "Compose yourself",
        cam: { yaw: 0.8, pitch: 0.2, dist: 3.7 },
        onEnd: () => { if (!partying()) stopDisco(); sfx("hic"); g().need({ fun: 8 }); g().say(g().rounds >= 3 ? "ok, water. the kitchen tap and I are going to have a talk." : pick(tipsyLines)); },
      });
    },
  });
  useGame.setState({ held: drink });
  setTimeout(() => { if (g().activity?.id === "bar") sfx("sip"); }, 1000);
}

export function sleep(at: [number, number, number], rot: number, exit: [number, number]) {
  sfx("sleep");
  const before = runtime.hour;
  runtime.hour = 22.5;
  startActivity({
    id: "sleep", pose: "sleep", face: "sleep", at, rot, exit, endLabel: "Wake up",
    cam: { yaw: 0.95, pitch: 0.75, dist: 3.8, target: [at[0] + 0.2, 0.8, at[2]] },
    onEnd: () => {
      const slept = runtime.activityTime;
      runtime.hour = slept > 3 ? 7.4 : before;
      g().need({ energy: Math.min(100, 25 + slept * 9), hunger: -6 });
      if (slept > 3) g().unlock("sleep");
      sfx("wake");
      g().say(slept > 3 ? pick(["good morning, world!", "dreamt in dark mode again.", "five more minu- ok fine, I'm up."]) : "ok that was a blink, not a nap.");
    },
  });
}

export const brushTeeth = (at: Activity["at"], rot: number) => {
  sfx("brush");
  startActivity({ id: "brush", pose: "brush", face: "foam", prop: "toothbrush", at, rot, duration: 4, cam: { yaw: -0.9, pitch: 0.2, dist: 2.1 }, onEnd: (d) => { if (d) { washed("teeth", 18); g().say("minty fresh!"); } } });
  setTimeout(() => { if (g().activity?.id === "brush") sfx("brush"); }, 1800);
};
export const washFace = (at: Activity["at"], rot: number) => {
  sfx("water");
  startActivity({ id: "wash", pose: "wash", face: "sleep", at, rot, duration: 3.4, cam: { yaw: -0.9, pitch: 0.25, dist: 2.2 }, onEnd: (d) => { if (d) { washed("face", 18); g().say("ahh. rebooted."); } } });
};
export const shower = (at: Activity["at"], exit: [number, number]) => {
  sfx("water");
  startActivity({ id: "shower", pose: "shower", face: "happy", at, rot: Math.PI, exit, duration: 6.5, prop: "soap", cam: { yaw: Math.PI + 0.5, pitch: 0.3, dist: 3.2 }, onEnd: (d) => { if (d) { washed("shower", 60); g().say("*sings the bridge of cruel summer*"); } } });
  setTimeout(() => { if (g().activity?.id === "shower") { sfx("water"); } }, 3000);
};

export const admireMirror = (rot: number, yaw: number, at?: Activity["at"]) => {
  startActivity({ id: "mirror", pose: "pose", face: "wink", rot, at, duration: 4.2, cam: { yaw, pitch: 0.12, dist: 2.3 }, onEnd: () => g().need({ fun: 5 }) });
  compliment();
};

let lastLine = -1, notes = 0, wipe: ReturnType<typeof setTimeout>;
let deck: number[] = [];
/** One compliment at a time, dealt from a shuffled deck so every line comes up before any repeats. */
function compliment() {
  if (!deck.length) {
    deck = mirrorLines.map((_, i) => i);
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    if (deck[deck.length - 1] === lastLine) deck.reverse();
  }
  const i = lastLine = deck.pop()!;
  useLive.setState({ mirror: { text: mirrorLines[i], key: ++notes } });
  sfx("collect");
  clearTimeout(wipe);
  wipe = setTimeout(() => useLive.setState({ mirror: null }), 4600);
}

export const sit = (id: string, at: [number, number, number], rot: number, exit: [number, number], extra: Partial<Activity> = {}) => {
  startActivity({ id, pose: "sit", at, rot, exit, endLabel: "Stand up", ...extra });
};

export const emote = (pose: Activity["pose"], face: Activity["face"], duration = 2, line?: string) => {
  startActivity({ id: "emote", pose, face, duration });
  if (line) g().say(line);
};

export const tryGate = () => { sfx("error"); emote("sad", "wow", 1.6, pick(gateLines)); };

let lastStairs = -100;
export const tryStairs = (asked = false) => {
  const now = performance.now() / 1000;
  if ((!asked && now - lastStairs < 8) || g().activity) return;
  lastStairs = now;
  g().unlock("upstairs");
  ruko();
};

/** Laptop chat says "Start Working": the lid closes, the camera swings round, and she gets on with it. */
export const startWork = () => {
  g().open(null);
  const at: [number, number, number] = [5.2, 0.48, -19.55];
  startActivity({
    id: "work", pose: "work", face: "neutral", at, rot: Math.PI, exit: [4.6, -18.7], duration: 25, endLabel: "Log off",
    cam: { yaw: -1.8, pitch: 0.13, dist: 1.8, target: [5.14, 1.12, -19.72] },
    onEnd: (ok) => { clearInterval(keys); g().need({ energy: -6, fun: ok ? 6 : 0 }); if (ok) { g().unlock("work"); g().say("shipped. nobody touch anything."); } },
  });
  const lines = ["ok. focus mode.", "but its work from home.", "i cant understand shit", "what do i say in todays stand up, i dont do anything", "one last commit...", "loggin off"];
  let n = 0;
  const keys = setInterval(() => { if (g().activity?.id !== "work") return clearInterval(keys); if (Math.random() < 0.85) sfx("key"); if (n % 31 === 8) g().say(lines[Math.floor(n / 31) % lines.length]); n++; }, 130);
};
