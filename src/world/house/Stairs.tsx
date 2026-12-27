"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { stair as S, STOREY } from "@/config/house";
import { runtime } from "@/store/runtime";
import { Batch } from "../lib/Batch";
import { teak } from "../lib/finishes";
import { chrome } from "../lib/materials";
import { Ball, Box, Cyl } from "../lib/primitives";

const HALF = STOREY / 2, RISE = HALF / S.steps, RUN = (S.z1 - S.z0) / S.steps, LEN = S.z1 - S.z0;
const SLOPE = Math.atan2(HALF, LEN), RAIL = Math.hypot(HALF, LEN), CREAM = "#fff7ea", FRONT = -0.3;
const A = { x: (S.x0 + 0.03 + S.mid - 0.05) / 2, w: S.mid - S.x0 - 0.08 }, B = { x: (S.mid + 0.05 + S.x1 - 0.12) / 2, w: S.x1 - S.mid - 0.17 };

/** Sloping handrail on steel posts. `up` is the direction it climbs in. */
function Handrail({ x, y, up }: { x: number; y: number; up: 1 | -1 }) {
  const mid = (S.z0 + S.z1) / 2;
  return (
    <>
      <Box s={[0.06, 0.05, RAIL + 0.1]} b={0.02} p={[x, y + HALF / 2 + 0.98, mid]} r={[-up * SLOPE, 0, 0]} c="#6d3f26" rough={0.35} />
      {Array.from({ length: S.steps }, (_, i) => { const h = y + (i + 1) * RISE; return <Cyl key={i} s={[0.014, 0.014, 0.86]} p={[x, h + 0.43, (up > 0 ? S.z0 : S.z1) + up * (i + 0.5) * RUN]} c="#e4e9f7" {...chrome} seg={8} />; })}
    </>
  );
}

function Flight({ ground }: { ground?: boolean }) {
  const steps = Array.from({ length: S.steps }, (_, i) => i);
  const tread = (x: number, w: number, z: number, top: number, i: number, solid: boolean) => (
    <group key={`${x}${i}`} position={[x, 0, z]}>
      <Box s={[w, solid ? top - 0.03 : 0.27, RUN + 0.01]} b={0} p={[0, solid ? (top - 0.03) / 2 : top - 0.165, 0]} c={CREAM} rough={0.7} />
      <Box s={[w, 0.045, RUN + 0.05]} b={0.015} p={[0, top - 0.02, 0]} {...teak()} />
      <Box s={[w * 0.56, 0.01, RUN + 0.03]} b={0} p={[0, top + 0.004, 0]} c={i % 2 ? "#8c3a2b" : "#96452f"} rough={1} />
    </group>
  );
  return (
    <Batch>
      {steps.map((i) => tread(A.x, A.w, S.z0 + (i + 0.5) * RUN, (i + 1) * RISE, i, !!ground))}
      {steps.map((i) => tread(B.x, B.w, S.z1 - (i + 0.5) * RUN, HALF + (i + 1) * RISE, i, false))}
      {/* half landing */}
      <Box s={[S.x1 - S.x0 - 0.1, 0.24, FRONT - S.z1]} b={0} p={[(S.x0 + S.x1) / 2 - 0.02, HALF - 0.13, (S.z1 + FRONT) / 2]} c={CREAM} rough={0.7} /><Box s={[S.x1 - S.x0 - 0.1, 0.02, FRONT - S.z1]} b={0} p={[(S.x0 + S.x1) / 2 - 0.02, HALF - 0.01, (S.z1 + FRONT) / 2]} {...teak()} />
      <Handrail x={S.mid - 0.03} y={0} up={1} /><Handrail x={S.mid + 0.03} y={HALF} up={-1} />
      {/* turned newel posts where a flight starts */}
      {[S.mid, ...(ground ? [S.x0 + 0.06] : [])].map((x) => <group key={x} position={[x, 0, S.z0 - 0.06]}><Box s={[0.11, 1.12, 0.11]} b={0.015} p={[0, 0.56, 0]} {...teak()} /><Ball s={0.075} p={[0, 1.18, 0]} {...teak()} /></group>)}
      {/* the garden side is open, so it gets its own rail */}
      {ground && <><Handrail x={S.x0 + 0.06} y={0} up={1} /><Box s={[0.06, 0.05, FRONT - S.z1]} b={0.02} p={[S.x0 + 0.06, HALF + 0.98, (S.z1 + FRONT) / 2]} c="#6d3f26" rough={0.35} />{[-1.2, -0.8, -0.4].map((z) => <Cyl key={z} s={[0.014, 0.014, 0.98]} p={[S.x0 + 0.06, HALF + 0.49, z]} c="#e4e9f7" {...chrome} seg={8} />)}</>}
    </Batch>
  );
}

/** Three identical flights, one above the other. The one over her head stays hidden until she is up on its floor. */
export function Staircase() {
  const refs = useRef<(Group | null)[]>([]);
  useFrame(() => { const { level, pos } = runtime; refs.current.forEach((g, k) => { if (g) g.visible = k === 0 || k < level || (k === level && pos.y > k * STOREY - 0.25); }); });
  return [0, 1, 2].map((k) => <group key={k} ref={(g) => { refs.current[k] = g; }} position={[0, k * STOREY, 0]}><Flight ground={k === 0} /></group>);
}
