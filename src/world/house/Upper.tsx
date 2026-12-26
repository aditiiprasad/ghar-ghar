"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { footprint } from "@/config/house";
import { runtime } from "@/store/runtime";
import { useGame } from "@/store/game";
import { Batch } from "../lib/Batch";
import { mat, type Look } from "../lib/materials";
import { Ball, Box, Cyl, Plane, Strand, type V3 } from "../lib/primitives";
import { paint, tex } from "../lib/textures";
import { PotPlant } from "../outdoors/plants";
import { meterBox } from "./uv";

/**
 * The two upper floors, after the elevation sketch: cream frames, black flat
 * slabs, timber cladding, louvres and two long balconies. Nothing up here can
 * be entered yet, so it is a shell that lifts away whenever it would hide her.
 */
const [X0, Z0, X1] = footprint;
const F1 = 2.8, F2 = 5.85, TOP = 8.85;
const CREAM = "#e9e0d0", BLACK = "#1d1b1b", STEEL = "#232122";
const cream = () => ({ map: tex.plaster(CREAM), rough: 0.95 });
export const wood = () => ({ map: tex.cladding("#8a4a32", "#4c2416"), rough: 0.6 });
const stone = () => ({ map: tex.stoneTile(), rough: 0.55 });

/** Box between two corners, textured in metres. */
export function Slab({ a, b, look, c = "#ffffff", k = 1 }: { a: V3; b: V3; look?: Look; c?: string; k?: number }) {
  const s = a.map((v, i) => b[i] - v) as V3, m = a.map((v, i) => (v + b[i]) / 2) as V3;
  return <mesh geometry={meterBox(...s, m[0], m[1], k)} material={mat(c, look)} position={m} castShadow receiveShadow />;
}

/** Black steel balcony rail with paired uprights. */
function Rail({ from, to, y, z, side }: { from: number; to: number; y: number; z: number; side?: number }) {
  const n = Math.round((to - from) / 0.75), step = (to - from) / n, look = { c: STEEL, rough: 0.4, metal: 0.4 };
  return (
    <>
      <Box s={[to - from, 0.07, 0.08]} b={0} p={[(from + to) / 2, y + 0.98, z]} {...look} /><Box s={[to - from, 0.05, 0.05]} b={0} p={[(from + to) / 2, y + 0.12, z]} {...look} /><Box s={[to - from, 0.03, 0.04]} b={0} p={[(from + to) / 2, y + 0.84, z]} {...look} />
      {Array.from({ length: n + 1 }, (_, i) => <Box key={i} s={[0.1, 0.98, 0.07]} b={0} p={[from + i * step, y + 0.49, z]} {...look} />)}
      {Array.from({ length: n }, (_, i) => [0.24, 0.42, 0.6, 0.78].map((u) => <Box key={`${i}${u}`} s={[0.025, 0.74, 0.03]} b={0} p={[from + (i + u) * step, y + 0.48, z]} {...look} />))}
      {side !== undefined && <>{[0.98, 0.12].map((h) => <Box key={h} s={[0.07, 0.06, z - side]} b={0} p={[to, y + h, (z + side) / 2]} {...look} />)}{[0.25, 0.5, 0.75].map((u) => <Box key={u} s={[0.04, 0.9, 0.04]} b={0} p={[to, y + 0.5, side + (z - side) * u]} {...look} />)}</>}
    </>
  );
}

const sheer = () => paint("sheer", 256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, i % 2 ? "#f3ead6" : "#d9cdb4"); c.fillStyle = "#9fb0b4"; c.fillRect(0, 0, w, h); c.globalAlpha = 0.85; c.fillStyle = g; c.fillRect(0, 0, w * 0.62, h); c.globalAlpha = 1; const l = c.createLinearGradient(0, 0, w, h); l.addColorStop(0, "rgba(255,255,255,.4)"); l.addColorStop(0.4, "rgba(255,255,255,0)"); c.fillStyle = l; c.fillRect(0, 0, w, h); });
/** Wide sliding door with a transom and sheers behind it. */
const Slider = ({ x, y, w, h, z = 0.02 }: { x: number; y: number; w: number; h: number; z?: number }) => (
  <group position={[x, y, z]}>
    <Plane s={[w, h]} p={[0, h / 2, 0.03]} map={sheer()} rough={0.12} glow={0.18} />
    {[0, h * 0.8, h].map((q) => <Box key={q} s={[w + 0.12, 0.08, 0.12]} b={0} p={[0, q, 0.03]} c={BLACK} rough={0.4} />)}{[-0.5, 0, 0.5].map((q) => <Box key={q} s={[0.07, h, 0.1]} b={0} p={[q * w, h / 2, 0.03]} c={BLACK} rough={0.4} />)}
  </group>
);
/** Ordinary side window under its concrete chajja, with an AC unit for company. */
const SideWindow = ({ p, r, ac }: { p: V3; r: number; ac?: boolean }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Plane s={[1.5, 1.25]} p={[0, 0, 0.04]} map={sheer()} rough={0.15} /><Box s={[1.62, 0.07, 0.1]} b={0} p={[0, 0.65, 0.03]} c={BLACK} /><Box s={[1.62, 0.07, 0.12]} b={0} p={[0, -0.65, 0.04]} c={BLACK} />{[-0.78, 0, 0.78].map((x) => <Box key={x} s={[0.06, 1.3, 0.1]} b={0} p={[x, 0, 0.03]} c={BLACK} />)}
    <Box s={[2, 0.09, 0.55]} b={0} p={[0, 0.88, 0.25]} c="#d9cfbd" rough={0.9} />
    {ac && <group position={[1.35, -0.35, 0.2]}><Box s={[0.8, 0.55, 0.3]} b={0.03} c="#e6e4de" rough={0.5} /><Cyl s={[0.2, 0.2, 0.02]} p={[-0.12, 0, 0.155]} r={[Math.PI / 2, 0, 0]} c="#4a4a4a" /></group>}
  </group>
);
const Downlight = ({ p }: { p: V3 }) => <Cyl s={[0.07, 0.07, 0.03]} p={p} c="#ffe7b8" glow={1} seg={12} sh={false} />;

export function Upper() {
  const ref = useRef<Group>(null), show = useRef(true);
  useFrame(() => {
    const { cam, pos, inside } = runtime, m = show.current ? 0.5 : 0.9;
    const over = (x: number, z: number) => x > X0 - m && x < X1 + m && z > Z0 - m && z < 1.9 + m;
    // Where her line of sight crosses the first-floor slab.
    const t = cam.y > F1 ? (cam.y - F1) / Math.max(0.01, cam.y - Math.min(1, pos.y)) : -1;
    const crosses = t >= 0 && over(cam.x + (pos.x - cam.x) * t, cam.z + (pos.z - cam.z) * t);
    show.current = useGame.getState().phase !== "playing" || (!inside && !crosses && !(over(cam.x, cam.z) && cam.y < 11 && cam.y > 1.5 && cam.z < 0.4));
    ref.current!.visible = show.current;
  });
  return (
    <group ref={ref}><Batch>
      {/* the body of both floors, and the black band that marks the ceiling below */}
      <Slab a={[X0, F1 + 0.02, Z0]} b={[X1, TOP, -0.02]} look={cream()} /><Slab a={[X0 - 0.04, F1 - 0.08, Z0 - 0.04]} b={[X1 + 0.04, F1 + 0.1, 0.06]} c={BLACK} look={{ rough: 0.6 }} />
      <Slab a={[X0 - 0.03, F2 - 0.1, Z0 - 0.03]} b={[X1 + 0.03, F2 + 0.06, -0.05]} c="#d8cdb8" look={{ rough: 0.9 }} />

      {/* left tower: tall glazing, louvres, its own black slab */}
      <Slab a={[X0, F1, 0]} b={[-7.55, 9.3, 0.7]} look={cream()} /><Slab a={[-7.55, 8.45, 0]} b={[-4.75, 9.3, 0.7]} look={cream()} /><Slab a={[-5.0, 5.9, 0]} b={[-4.75, 8.45, 0.7]} look={cream()} />
      <Plane s={[1.05, 2.5]} p={[-6.98, 4.25, 0.12]} map={sheer()} rough={0.1} glow={0.12} />{[-7.5, -6.98, -6.46].map((x) => <Box key={x} s={[0.07, 2.6, 0.1]} b={0} p={[x, 4.25, 0.15]} c="#efe9dc" />)}{[3.0, 4.6, 5.5].map((y) => <Box key={y} s={[1.1, 0.07, 0.1]} b={0} p={[-6.98, y, 0.15]} c="#efe9dc" />)}
      <Slab a={[-7.55, 5.6, 0]} b={[-6.3, 6.35, 0.3]} look={wood()} />
      <Slab a={[-7.5, 6.35, 0]} b={[-5, 8.45, 0.08]} c="#2a2828" />{Array.from({ length: 13 }, (_, i) => <Box key={i} s={[2.5, 0.075, 0.16]} b={0} p={[-6.25, 6.5 + i * 0.155, 0.2]} c="#f4efe4" rough={0.6} />)}
      {[-7, -6.3, -5.6].map((x) => <group key={x}><Box s={[0.16, 0.2, 0.16]} b={0.02} p={[x, 8.36, 0.42]} c="#f4efe4" /><Downlight p={[x, 8.25, 0.42]} /></group>)}
      <Slab a={[X0 - 0.35, 9.3, -4.5]} b={[-4.4, 9.62, 1.25]} c={BLACK} look={{ rough: 0.55 }} />

      {/* first floor: balcony inside the thick cream C-frame */}
      <Slab a={[-6.3, F1, 0]} b={[-5.45, F2 + 0.35, 1.75]} look={cream()} /><Slab a={[-6.3, F1, 0]} b={[X1 + 0.1, F1 + 0.36, 1.75]} look={cream()} /><Slab a={[-6.3, F2 - 0.4, 0]} b={[X1 + 0.1, F2 + 0.35, 1.75]} look={cream()} />
      <Slab a={[-5.45, F1 + 0.36, 0]} b={[6.2, F2 - 0.4, 0.05]} look={stone()} k={0.6} /><Slider x={-2.2} y={F1 + 0.36} w={3.7} h={2.05} z={0.05} />
      <Rail from={-5.4} to={X1} y={F1 + 0.34} z={1.62} side={0} />
      {[-4.4, -2.2, 0, 2.2, 4.4, 6.6].map((x) => <Downlight key={x} p={[x, F2 - 0.41, 0.95]} />)}{[-4.4, -1.6, 1.6, 4.8, 7.2].map((x) => <Downlight key={x} p={[x, F1 - 0.01, 0.9]} />)}
      {/* wall planters, a cane chair and a drying dupatta */}
      {[[0, 4.95], [0.12, 4.4]].map(([o, y], i) => <group key={i} position={[-5.38, y, 0.55 + o]}><Box s={[0.12, 0.2, 0.3]} b={0.02} c="#5a2f20" />{[0, 1, 2, 3, 4, 5].map((n) => <Ball key={n} s={0.1} k={[0.7, 0.35, 1.3]} p={[0.1 + (n % 2) * 0.05, 0.1 - (n % 3) * 0.07, -0.16 + n * 0.065]} r={[0.4 * n, n, 0.5]} c={n % 2 ? "#4f8145" : "#6fa35c"} seg={8} />)}</group>)}
      <group position={[4.6, F1 + 0.36, 0.7]} rotation={[0, -0.4, 0]}><Cyl s={[0.32, 0.26, 0.4]} p={[0, 0.22, 0]} c="#a8763f" rough={0.95} /><Box s={[0.6, 0.6, 0.08]} b={0.04} p={[0, 0.65, -0.24]} r={[-0.15, 0, 0]} c="#a8763f" rough={0.95} /><Ball s={0.27} k={[1, 0.3, 1]} p={[0, 0.45, 0]} c="#b5482f" rough={1} /></group>
      <Box s={[0.9, 0.62, 0.03]} b={0.01} p={[6.6, F1 + 1.05, 1.7]} c="#d98a26" rough={1} /><Box s={[0.9, 0.06, 0.035]} b={0} p={[6.6, F1 + 0.78, 1.7]} c="#8e2748" rough={1} />

      {/* second floor */}
      <Slab a={[-4.75, F2 + 0.35, 0]} b={[-0.1, 8.55, 0.05]} look={stone()} k={0.6} /><Slider x={-2.4} y={F2 + 0.35} w={3.8} h={2.1} z={0.05} /><Slab a={[-0.1, F2 + 0.35, 0]} b={[3.1, 8.55, 0.14]} look={wood()} /><Slab a={[3.1, F2 + 0.35, 0]} b={[4.5, 8.55, 0.1]} look={stone()} k={0.6} />
      <Rail from={-6.2} to={X1} y={F2 + 0.33} z={1.62} side={0} />
      <Slab a={[-5.25, 8.55, -4]} b={[X1 + 0.75, 8.95, 2.35]} c={BLACK} look={{ rough: 0.55 }} />{[-3.8, -1.9, 0, 1.9, 3.8, 5.7, 7.6].map((x) => <Downlight key={x} p={[x, 8.54, 1.2]} />)}
      {[0, 1, 2, 3, 4].map((i) => <PotPlant key={i} p={[-5.9 + i * 0.42, F2 + 0.35, 1.25]} k={0.85} pot="#7a3f2b" />)}
      <Slab a={[-4.4, 8.95, -4]} b={[2.4, 9.75, -0.4]} look={wood()} />

      {/* terrace: stair head, water tanks, dish, solar heater, tulsi */}
      <Slab a={[X0, TOP, Z0]} b={[X1, 9.1, -3.9]} look={cream()} /><Slab a={[2.4, TOP, -7.4]} b={[7.6, 10.75, -1.4]} look={cream()} /><Slab a={[2.3, 10.75, -7.5]} b={[7.7, 10.9, -1.3]} c="#d8cdb8" />
      {[[X0, X0 + 0.14, Z0, -3.9], [X1 - 0.14, X1, Z0, -3.9], [X0, X1, Z0, Z0 + 0.14]].map(([a, b, c, d], i) => <Slab key={i} a={[a, 9.1, c]} b={[b, 9.95, d]} look={cream()} />)}
      {[[-1.5, -6], [0.3, -6.2]].map(([x, z]) => <group key={x} position={[x, 9.1, z]}>{[-0.5, 0.5].map((k) => <Box key={k} s={[0.2, 0.5, 1.3]} b={0} p={[k, 0.25, 0]} c="#b9ada0" />)}<Cyl s={[0.72, 0.72, 1.25]} p={[0, 1.12, 0]} c="#1f2022" rough={0.55} seg={24} /><Cyl s={[0.32, 0.7, 0.22]} p={[0, 1.85, 0]} c="#1f2022" rough={0.55} seg={24} /><Cyl s={[0.3, 0.3, 0.08]} p={[0, 1.98, 0]} c="#2c2e31" seg={20} />{[0.75, 1.1, 1.45].map((y) => <Cyl key={y} s={[0.74, 0.74, 0.05]} p={[0, y, 0]} c="#2a2c2f" seg={24} />)}</group>)}
      <group position={[-3.2, 9.6, -5]}><Cyl s={[0.03, 0.03, 1.1]} c="#777" /><Ball s={0.42} k={[1, 1, 0.28]} p={[0, 0.65, 0.1]} r={[-0.5, 0.4, 0]} c="#b9bcc0" rough={0.4} metal={0.4} /><Cyl s={[0.015, 0.015, 0.45]} p={[0.06, 0.78, 0.32]} r={[1.1, 0, 0]} c="#555" /></group>
      <Strand pts={[[-7.9, 10.2, -9], [-4, 9.95, -9], [0, 10.2, -9]]} w={0.012} c="#ddd" />{["#c94b3a", "#f0e4cc", "#3f6b8c", "#d9a441"].map((c, i) => <Box key={c} s={[0.7, 0.8, 0.02]} b={0} p={[-6.5 + i * 1.3, 9.68, -9]} c={c} rough={1} />)}

      {/* sides and back */}
      {[4.35, 7.35].flatMap((y) => [-3.2, -9, -15, -19].map((z, i) => <group key={`${y}${z}`}><SideWindow p={[X0 - 0.01, y, z]} r={-Math.PI / 2} ac={i === 1} /><SideWindow p={[X1 + 0.01, y, z]} r={Math.PI / 2} ac={i === 2} /></group>))}
      {[4.35, 7.35].flatMap((y) => [-6, -1.5, 3, 6.6].map((x, i) => <SideWindow key={`${y}${x}`} p={[x, y, Z0 - 0.01]} r={Math.PI} ac={i % 2 === 0} />))}
      <Cyl s={[0.06, 0.06, 6.4]} p={[X0 - 0.09, 5.9, -12]} c="#8d857a" /><Cyl s={[0.06, 0.06, 6.4]} p={[X1 + 0.09, 5.9, -6]} c="#8d857a" />
    </Batch></group>
  );
}
