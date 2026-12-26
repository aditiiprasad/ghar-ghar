import type { RoomId } from "@/config/house";
import { useGame } from "@/store/game";
import { useHome } from "@/store/home";
import { partying, useParty } from "@/store/party";
import { runtime } from "@/store/runtime";
import { endActivity, startActivity } from "./activities";
import { startDisco, stopDisco } from "./audio/disco";
import { sfx } from "./audio/engine";

/** From the first beat to "ok bye", including the walk in. */
const LENGTH = 22;
/** The clear floor between the sofa and the bar. */
const FLOOR: [number, number, number] = [-5.2, 0, -7.0];
const lit: RoomId[] = ["living", "kitchen"];

let before: Partial<Record<RoomId, boolean>> = {};
let clock: ReturnType<typeof setInterval> | undefined;

export function dance() {
  if (!partying()) return;
  const moves = ["dance", "tipsy", "cheer"] as const, [x, , z] = [runtime.pos.x, 0, runtime.pos.z];
  startActivity({ id: "partydance", pose: moves[Math.floor(Math.random() * moves.length)], face: "happy", at: [x, 0, z], exit: [x, z], rot: runtime.heading, endLabel: "Take a breather" });
}

/** Lights up, music on, front door open. Returns false when a party is already going. */
export function startParty() {
  const g = useGame.getState();
  if (useParty.getState().phase !== "off") { g.say("one party at a time. my neighbours have limits."); return false; }
  if (g.activity) endActivity(true);
  g.open(null); g.setPhone(false);
  useParty.setState({ phase: "arriving", veil: true, left: LENGTH });
  sfx("doorbell");
  // Behind the curtain: she is in the living room, and the lights are on.
  setTimeout(() => {
    const { dark } = useHome.getState();
    before = Object.fromEntries(lit.map((r) => [r, !!dark[r]]));
    useHome.setState({ dark: { ...dark, ...Object.fromEntries(lit.map((r) => [r, false])) } });
    runtime.teleport = [FLOOR[0], FLOOR[2], 0.35];
    Object.assign(runtime.cam, { yaw: 0.5, pitch: 0.2, dist: 5, lastInput: performance.now() / 1000 });
  }, 650);
  setTimeout(() => {
    useParty.setState({ phase: "on", veil: false });
    startDisco();
    useGame.getState().unlock("party");
    dance();
    const end = performance.now() + LENGTH * 1000;
    clock = setInterval(() => { const left = Math.ceil((end - performance.now()) / 1000); if (left <= 0) endParty(); else useParty.setState({ left }); }, 250);
  }, 1500);
  return true;
}

/** Music off, lights back the way they were, everyone out through the front door. */
export function endParty() {
  if (useParty.getState().phase !== "on") return;
  clearInterval(clock);
  useParty.setState({ phase: "leaving", left: 0 });
  stopDisco(0.9);
  if (useGame.getState().activity?.id === "partydance") endActivity(true);
  useHome.setState((s) => ({ dark: { ...s.dark, ...before } }));
  const g = useGame.getState();
  g.need({ fun: 30, energy: -8 });
  g.say("bye!! text me when you reach home.");
}
/** Called once the last guest is through the gate. */
export const partyOver = () => { if (useParty.getState().phase === "leaving") useParty.setState({ phase: "off" }); };
