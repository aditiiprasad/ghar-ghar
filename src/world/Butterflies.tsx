"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { butterflies } from "@/config/collectibles";
import { roomAt } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { Ball } from "./lib/primitives";

/** Hidden collectibles: walk close to catch one. */
export function Butterflies() {
  const found = useGame((s) => s.found);
  return butterflies.filter((b) => !found.includes(b.id)).map((b) => <Butterfly key={b.id} {...b} />);
}

function Butterfly({ id, at, color }: (typeof butterflies)[number]) {
  const ref = useRef<Group>(null), l = useRef<Group>(null), r = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, g = ref.current!, flap = Math.sin(t * 11) * 0.85;
    g.visible = runtime.room === roomAt(at[0], at[2]) || !runtime.inside;
    g.position.set(at[0] + Math.sin(t * 0.7) * 0.07, at[1] + 0.25 + Math.sin(t * 2) * 0.06, at[2] + Math.cos(t * 0.8) * 0.07);
    g.rotation.y = t * 0.6;
    l.current!.rotation.z = flap; r.current!.rotation.z = -flap;
    if (useGame.getState().phase === "playing" && runtime.room === roomAt(at[0], at[2]) && Math.hypot(runtime.pos.x - at[0], runtime.pos.z - at[2]) < 0.95) { sfx("collect"); useGame.getState().find(id); }
  });
  const wing = (k: number) => <><Ball s={0.06} k={[1, 0.12, 0.9]} p={[k * 0.055, 0, 0.03]} c={color} glow={0.55} sh={false} /><Ball s={0.042} k={[1, 0.12, 0.9]} p={[k * 0.042, 0, -0.045]} c={color} glow={0.55} sh={false} /></>;
  return <group ref={ref}><Ball s={0.013} k={[1, 1, 4.5]} c="#4a3a78" sh={false} /><group ref={l}>{wing(1)}</group><group ref={r}>{wing(-1)}</group></group>;
}
