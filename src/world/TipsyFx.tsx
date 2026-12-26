"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { Ball, Star } from "./lib/primitives";

const N = 5, B = 9;
/** Little stars circling her head and bubbles drifting up, for as long as the drink lasts. */
export function TipsyFx() {
  const root = useRef<Group>(null), stars = useRef<Group>(null), bubbles = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, k = Math.min(1, runtime.tipsy * 1.8), g = root.current!, seated = runtime.pos.y;
    g.visible = k > 0.04;
    if (!g.visible) return;
    g.position.set(runtime.pos.x, seated, runtime.pos.z);
    stars.current!.children.forEach((c, i) => { const a = t * 2.1 + (i / N) * 6.283; c.position.set(Math.sin(a) * 0.29, 1.72 + Math.sin(t * 3 + i * 2) * 0.05 + Math.sin(a) * 0.05, Math.cos(a) * 0.29); c.rotation.set(0, t * 3 + i, t); c.scale.setScalar(k); });
    const dancing = useGame.getState().activity?.id === "tipsy";
    bubbles.current!.visible = dancing;
    bubbles.current!.children.forEach((c, i) => { const u = (t * (0.22 + (i % 3) * 0.05) + i / B) % 1, a = i * 2.4 + t * 0.4; c.position.set(Math.sin(a) * (0.5 + (i % 3) * 0.15), 0.4 + u * 1.9, Math.cos(a) * (0.5 + (i % 3) * 0.15)); c.scale.setScalar(Math.sin(u * Math.PI) * k); });
  });
  return (
    <group ref={root} visible={false}>
      <group ref={stars}>{Array.from({ length: N }, (_, i) => <group key={i}><Star s={0.042} d={0.014} c={["#ffcf5a", "#f3a35c", "#ffe9a8"][i % 3]} glow={0.7} /></group>)}</group>
      <group ref={bubbles}>{Array.from({ length: B }, (_, i) => <group key={i}><Ball s={0.03 + (i % 3) * 0.014} c={["#d8a6d8", "#ffe1b0", "#f2b183"][i % 3]} opacity={0.55} rough={0.05} seg={12} /></group>)}</group>
    </group>
  );
}
