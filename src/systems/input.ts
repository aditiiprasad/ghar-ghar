import { useEffect } from "react";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { interactNearest } from "./interactions";
import { endActivity } from "./activities";
import { sfx, unlockAudio } from "./audio/engine";

/** One place that turns keyboard + touch into intent. The character controller only reads `input`. */
export const input = { keys: new Set<string>(), joy: { x: 0, y: 0 }, jump: false };

const MOVE = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/** Movement vector: x = right, y = forward, length 0..1, plus run flag. */
export function readMove() {
  const k = input.keys;
  let x = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0);
  let y = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0);
  let run = k.has("ShiftLeft") || k.has("ShiftRight");
  if (!x && !y) {
    ({ x, y } = input.joy);
    run = Math.hypot(x, y) > 0.86;
  }
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  return { x, y, len: Math.min(1, len), run };
}

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

export function useKeyboard() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const g = useGame.getState();
      if (e.code === "Escape") {
        if (g.phase !== "playing") return;
        if (g.panel) g.open(null);
        else if (g.phoneOpen) g.setPhone(false);
        else if (g.activity) endActivity();
        else g.open({ type: "pause" });
        sfx("close");
        return;
      }
      if (g.phase !== "playing" || typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (g.panel) return;
      if (MOVE.has(e.code) || e.code === "Space") e.preventDefault();
      if (!e.repeat) {
        unlockAudio();
        if (e.code === "KeyE") return void interactNearest();
        if (e.code === "KeyP") { g.setPhone(!g.phoneOpen); sfx(g.phoneOpen ? "close" : "open"); return; }
        if (e.code === "KeyM") { g.open({ type: "map" }); sfx("open"); return; }
        if (e.code === "Space") input.jump = true;
      }
      input.keys.add(e.code);
    };
    const up = (e: KeyboardEvent) => input.keys.delete(e.code);
    const clear = () => { input.keys.clear(); input.joy.x = input.joy.y = 0; };
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", clear);
    // Never keep walking into a wall behind an open window.
    const off = useGame.subscribe((s, p) => { if (s.panel && s.panel !== p.panel) clear(); });
    return () => { removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("blur", clear); off(); };
  }, []);
}

export function orbit(dx: number, dy: number, scale: number, invertY: boolean) {
  const c = runtime.cam;
  c.yaw -= dx * 0.005 * scale;
  c.pitch = Math.max(0.05, Math.min(1.3, c.pitch + dy * 0.004 * scale * (invertY ? -1 : 1)));
  c.lastInput = performance.now() / 1000;
}
