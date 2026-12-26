"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { runtime } from "@/store/runtime";
import { Batch } from "../lib/Batch";
import { brass, teak } from "../lib/finishes";
import { Box, Cyl, Disc, Ring, type V3 } from "../lib/primitives";
import { paint } from "../lib/textures";

const dial = () => paint("dial", 512, 512, (c, w) => {
  const m = w / 2;
  const g = c.createRadialGradient(m, m, 40, m, m, m); g.addColorStop(0, "#fffaf0"); g.addColorStop(0.8, "#f6ebd4"); g.addColorStop(1, "#e2cfa9");
  c.fillStyle = g; c.fillRect(0, 0, w, w);
  c.strokeStyle = "#3b241a"; c.lineCap = "butt";
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, five = i % 5 === 0; c.lineWidth = five ? 9 : 3; c.beginPath(); c.moveTo(m + Math.sin(a) * 236, m - Math.cos(a) * 236); c.lineTo(m + Math.sin(a) * (five ? 208 : 222), m - Math.cos(a) * (five ? 208 : 222)); c.stroke(); }
  c.fillStyle = "#3b241a"; c.font = "600 54px Georgia, 'Times New Roman', serif"; c.textAlign = "center"; c.textBaseline = "middle";
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillText(String(i), m + Math.sin(a) * 170, m - Math.cos(a) * 170 + 3); }
  c.font = "italic 24px Georgia, serif"; c.fillStyle = "#8a5a3a"; c.fillText("Est. 2005", m, m + 82);
});

/** Wooden wall clock. It tells the world's own time. */
export function WallClock({ p, r, k = 1 }: { p: V3; r?: V3; k?: number }) {
  const h = useRef<Group>(null), m = useRef<Group>(null), s = useRef<Group>(null);
  useFrame(({ clock }) => {
    h.current!.rotation.z = -(runtime.hour / 12) * Math.PI * 2;
    m.current!.rotation.z = -(runtime.hour % 1) * Math.PI * 2;
    // Ticks: a quick step with a tiny overshoot.
    const t = clock.elapsedTime, f = t % 1;
    s.current!.rotation.z = -((Math.floor(t) + Math.min(1, f * 9) + Math.sin(Math.min(1, f * 4) * Math.PI) * 0.12) / 60) * Math.PI * 2;
  });
  return (
    <group position={p} rotation={r} scale={k}>
      <Batch>
        <Cyl s={[0.27, 0.27, 0.05]} p={[0, 0, 0.025]} r={[Math.PI / 2, 0, 0]} {...teak()} seg={48} />
        <Ring s={[0.26, 0.026]} p={[0, 0, 0.05]} {...teak()} /><Ring s={[0.232, 0.006]} p={[0, 0, 0.056]} {...brass} />
        <Disc s={0.23} p={[0, 0, 0.052]} map={dial()} rough={0.6} />
      </Batch>
      <group ref={h} position={[0, 0, 0.058]}><Box s={[0.013, 0.14, 0.004]} b={0} p={[0, 0.05, 0]} c="#2b1a12" /></group>
      <group ref={m} position={[0, 0, 0.063]}><Box s={[0.009, 0.205, 0.004]} b={0} p={[0, 0.075, 0]} c="#2b1a12" /></group>
      <group ref={s} position={[0, 0, 0.067]}><Box s={[0.003, 0.24, 0.002]} b={0} p={[0, 0.075, 0]} c="#b5482f" /></group>
      <Cyl s={[0.011, 0.011, 0.02]} p={[0, 0, 0.066]} r={[Math.PI / 2, 0, 0]} {...brass} seg={12} />
    </group>
  );
}
