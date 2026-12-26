"use client";
import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group } from "three";
import { gate, LAWN_END } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { Batch } from "../lib/Batch";
import { brass, granite } from "../lib/finishes";
import { mat } from "../lib/materials";
import { Ball, Box, Cyl, Plane } from "../lib/primitives";
import { font, paint, tex } from "../lib/textures";
import { Slab, wood } from "../house/Upper";
import { Bush } from "./plants";

const H = 1.5, L = -8.3, R = 8.3, BACK = -27.42;
const cream = () => ({ map: tex.plaster("#e9e0d0"), rough: 0.95 });
export const gateRattle = { value: 0 };

/** Low enough to look over: a wall between the camera and her drops to its plinth. */
function Side({ axis, at, from, to, children }: { axis: "x" | "z"; at: number; from: number; to: number; children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    const { cam, pos } = runtime, g = ref.current!;
    const [cc, pc, ca, pa] = axis === "x" ? [cam.z, pos.z, cam.x, pos.x] : [cam.x, pos.x, cam.z, pos.z];
    let low = false;
    if (useGame.getState().phase === "playing" && (cc - at) * (pc - at) < 0) {
      const t = (at - cc) / (pc - cc), along = ca + (pa - ca) * t;
      low = cam.y + (pos.y + 0.1 - cam.y) * t < H + 0.25 && along > from - 0.8 && along < to + 0.8;
    }
    g.scale.y += ((low ? 0.16 : 1) - g.scale.y) * Math.min(1, dt * 9);
  });
  return <group ref={ref}>{children}</group>;
}

/** Cream wall, timber panels let into it, black coping. Runs along x at z = `z`. */
function Run({ from, to, z }: { from: number; to: number; z: number }) {
  const w = to - from, n = Math.max(1, Math.round(w / 2.9)), step = w / n;
  return (
    <>
      <Slab a={[from, 0, z - 0.11]} b={[to, H, z + 0.11]} look={cream()} /><Slab a={[from - 0.03, H, z - 0.17]} b={[to + 0.03, H + 0.07, z + 0.17]} c="#1f1d1d" look={{ rough: 0.5 }} />
      {Array.from({ length: n }, (_, i) => { const a = from + i * step + step * 0.13, b = a + step * 0.74; return <Slab key={i} a={[a, 0.2, z - 0.13]} b={[b, 1.12, z + 0.13]} look={wood()} />; })}
    </>
  );
}
const RunZ = ({ x, from, to }: { x: number; from: number; to: number }) => <group position={[x, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><Run from={from} to={to} z={0} /></group>;

/** Her name in brushed brass on black: quiet, like a real nameplate. */
export const nameplate = () => paint("nameplate", 640, 220, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#262323"); g.addColorStop(0.5, "#161414"); g.addColorStop(1, "#2a2726"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = "#b98f4c"; c.lineWidth = 4; c.strokeRect(14, 14, w - 28, h - 28);
  const t = c.createLinearGradient(0, 50, 0, 170); t.addColorStop(0, "#f7e3b0"); t.addColorStop(0.5, "#c79a4b"); t.addColorStop(0.55, "#a87a34"); t.addColorStop(1, "#efd59a");
  c.fillStyle = t; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `108px ${font("display")}`; c.fillText("ADITI", w / 2, h / 2 + 2);
});

export function Boundary() {
  const gl = gate.at - gate.width / 2, gr = gate.at + gate.width / 2, z = LAWN_END;
  const leaves = useRef<(Group | null)[]>([]);
  useFrame(({ clock }, dt) => {
    gateRattle.value = Math.max(0, gateRattle.value - dt * 1.4);
    leaves.current.forEach((g, i) => { if (g) g.rotation.y = (i ? -1 : 1) * Math.abs(Math.sin(clock.elapsedTime * 26)) * 0.05 * gateRattle.value; });
  });
  const iron = { c: "#1f1e20", rough: 0.4, metal: 0.45 };
  return (
    <>
      <Side axis="x" at={z} from={L} to={R}>
        <Batch>
          <Run from={L} to={gl - 0.45} z={z} /><Run from={gr + 0.45} to={R} z={z} />
          {/* granite gate posts */}
          {[gl - 0.23, gr + 0.23].map((x) => <group key={x} position={[x, 0, z]}><Box s={[0.46, 1.86, 0.46]} b={0.01} p={[0, 0.93, 0]} {...granite} /><Box s={[0.6, 0.1, 0.6]} b={0.01} p={[0, 1.9, 0]} c="#e4d9c4" rough={0.7} /><Cyl s={[0.08, 0.1, 0.16]} p={[0, 2.02, 0]} {...brass} seg={8} /><Ball s={0.1} p={[0, 2.16, 0]} c="#ffe3a8" glow={0.9} /></group>)}
          {[0.24, -0.24].map((o) => <group key={o} position={[gl - 0.23, 1.38, z + o]} rotation={[0, o < 0 ? Math.PI : 0, 0]}><Plane s={[0.42, 0.145]} p={[0, 0, 0.004]} map={nameplate()} rough={0.3} metal={0.3} /></group>)}
          <group position={[gl - 1.32, 1.27, z + 0.13]}><Plane s={[0.96, 0.33]} p={[0, 0, 0.022]} map={nameplate()} rough={0.3} metal={0.3} /><Box s={[1.0, 0.37, 0.04]} b={0.008} c="#141212" rough={0.4} /></group>
          {/* bell push */}
          <Box s={[0.08, 0.13, 0.03]} b={0.01} p={[gl - 0.23, 1.12, z + 0.24]} c="#f4efe4" /><Cyl s={[0.018, 0.018, 0.02]} p={[gl - 0.23, 1.12, z + 0.26]} r={[Math.PI / 2, 0, 0]} c="#b3302a" />
          {/* planter and wall light facing the street */}
          <Box s={[2.3, 0.3, 0.36]} b={0.01} p={[-5.6, 0.17, z + 0.34]} c="#3a3636" rough={0.7} />{Array.from({ length: 9 }, (_, i) => <Bush key={i} p={[-6.6 + i * 0.25, 0.26, z + 0.34]} k={0.36} c={i % 2 ? "#4f8145" : "#5f9450"} />)}
          <Box s={[0.7, 0.05, 0.07]} b={0.01} p={[-5.6, 1.27, z + 0.17]} {...brass} /><Box s={[0.64, 0.02, 0.05]} b={0} p={[-5.6, 1.24, z + 0.17]} c="#ffe2a8" glow={1.1} />
          <Slab a={[L, -0.02, z + 0.1]} b={[R, 0.12, z + 0.62]} look={{ map: tex.hex(), rough: 0.9 }} k={0.9} />
        </Batch>
        {/* two leaves: black slats, one half timber, after the sketch */}
        {[0, 1].map((i) => { const W = gate.width / 2 - 0.04, s = i ? -1 : 1; return (
          <group key={i} ref={(g) => { leaves.current[i] = g; }} position={[i ? gr : gl, 0, z]}><Batch>
            {[0.04, W - 0.04].map((x) => <Box key={x} s={[0.07, 1.62, 0.07]} b={0} p={[s * x, 0.88, 0]} {...iron} />)}{[0.1, 1.66].map((y) => <Box key={y} s={[W, 0.07, 0.07]} b={0} p={[s * W / 2, y, 0]} {...iron} />)}
            {Array.from({ length: 13 }, (_, n) => <Box key={n} s={[W - 0.1, 0.075, 0.03]} b={0} p={[s * W / 2, 0.21 + n * 0.115, 0]} {...(i ? { c: "#ffffff", map: tex.timber("#8a4a32", "#4c2416"), rough: 0.5 } : iron)} />)}
            <Box s={[0.03, 0.34, 0.06]} b={0.01} p={[s * (W - 0.14), 0.95, 0.06]} {...brass} /><Box s={[0.03, 0.34, 0.06]} b={0.01} p={[s * (W - 0.14), 0.95, -0.06]} {...brass} />
          </Batch></group>); })}
      </Side>
      <Side axis="z" at={L} from={0} to={z}><Batch><RunZ x={L} from={0.12} to={z} /></Batch></Side>
      <Side axis="z" at={R} from={0} to={z}><Batch><RunZ x={R} from={0.12} to={z} /></Batch></Side>
      <Side axis="z" at={L} from={BACK} to={-20.9}><Batch><RunZ x={L} from={BACK} to={-20.96} /></Batch></Side>
      <Side axis="z" at={R} from={BACK} to={-20.9}><Batch><RunZ x={R} from={BACK} to={-20.96} /></Batch></Side>
      <Side axis="x" at={BACK} from={L} to={R}><Batch><Run from={L} to={R} z={BACK} /></Batch></Side>
    </>
  );
}
