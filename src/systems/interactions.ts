import { useEffect, useRef } from "react";
import { roomAt, type RoomId } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx } from "./audio/engine";
import { endActivity } from "./activities";

export interface Interactable {
  id: string;
  label: string | (() => string);
  /** marker position */
  at: [number, number, number];
  /** reach in metres, measured on the floor */
  radius?: number;
  /** rooms it can be used from; defaults to the room it stands in */
  rooms?: RoomId[];
  enabled?: () => boolean;
  action: () => void;
}

const registry = new Map<string, Interactable>();

/** Makes an object usable. Call it from any room module. */
export function useInteractable(def: Interactable) {
  const ref = useRef(def);
  ref.current = def;
  useEffect(() => {
    const id = ref.current.id;
    registry.set(id, new Proxy({} as Interactable, { get: (_, k) => ref.current[k as keyof Interactable] }));
    return () => { registry.delete(id); };
  }, []);
}

export const allInteractables = () => [...registry.values()];
export const getInteractable = (id: string) => registry.get(id);
export const labelOf = (i: Interactable) => (typeof i.label === "function" ? i.label() : i.label);

/** Closest usable thing, favouring what she is facing. */
export function findNearest(): Interactable | null {
  const { x, z } = runtime.pos;
  let best: Interactable | null = null;
  let score = Infinity;
  for (const i of registry.values()) {
    const dx = i.at[0] - x, dz = i.at[2] - z;
    const d = Math.hypot(dx, dz);
    if (d > (i.radius ?? 1.3)) continue;
    const reach = i.rooms ?? [roomAt(i.at[0], i.at[2])];
    if (!reach.includes(runtime.room)) continue;
    if (i.enabled && !i.enabled()) continue;
    const facing = d > 0.01 ? (dx * Math.sin(runtime.heading) + dz * Math.cos(runtime.heading)) / d : 1;
    const s = d - facing * 0.45;
    if (s < score) { score = s; best = i; }
  }
  return best;
}

export function interactNearest() {
  const g = useGame.getState();
  if (g.panel) return;
  if (g.activity) { endActivity(); return; }
  const target = findNearest();
  if (!target) return;
  const dx = target.at[0] - runtime.pos.x, dz = target.at[2] - runtime.pos.z;
  if (Math.hypot(dx, dz) > 0.1 && !runtime.swimming) runtime.heading = Math.atan2(dx, dz);
  sfx("select");
  g.hint("interact");
  target.action();
}
