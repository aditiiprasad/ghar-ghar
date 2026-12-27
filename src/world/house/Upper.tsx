"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { footprint, stair, STOREY, terrace } from "@/config/house";
import { runtime } from "@/store/runtime";
import { useGame } from "@/store/game";
import { Batch } from "../lib/Batch";
import { mat, type Look } from "../lib/materials";
import { Ball, Box, Cyl, Plane, Strand, type V3 } from "../lib/primitives";
import { paint, tex } from "../lib/textures";
import { meterBox } from "./uv";

/**
 * How the two upper floors and the roof look from outside, after the elevation
 * sketch: cream frames, black flat slabs, timber cladding, louvres and long
 * balconies. While she is up there, the floor she is on is replaced by the real
 * one (rooms/Upstairs) and everything above it lifts away.
 */
const [X0, Z0, X1] = footprint, [WX, GZ, HX] = terrace;
const F1 = 2.8, F2 = 5.85, TOP = 8.85, Y1 = STOREY, Y2 = STOREY * 2, Y3 = STOREY * 3;
const CREAM = "#e9e0d0", BLACK = "#1d1b1b", STEEL = "#232122";
export const cream = () => ({ map: tex.plaster(CREAM), rough: 0.95 });
export const wood = () => ({ map: tex.cladding("#8a4a32", "#4c2416"), rough: 0.6 });
export const stone = () => ({ map: tex.stoneTile(), rough: 0.55 });

/** Box between two corners, textured in metres. */
export function Slab({ a, b, look, c = "#ffffff", k = 1 }: { a: V3; b: V3; look?: Look; c?: string; k?: number }) {
  const s = a.map((v, i) => b[i] - v) as V3, m = a.map((v, i) => (v + b[i]) / 2) as V3;
  return <mesh geometry={meterBox(...s, m[0], m[1], k)} material={mat(c, look)} position={m} castShadow receiveShadow />;
}

/** Black steel balcony rail with paired uprights. */
export function Rail({ from, to, y, z, side, both }: { from: number; to: number; y: number; z: number; /** z of the wall it returns to at the far end (and the near end with `both`) */ side?: number; both?: boolean }) {
  const n = Math.round((to - from) / 0.75), step = (to - from) / n, look = { c: STEEL, rough: 0.4, metal: 0.4 };
  return (
    <>
      <Box s={[to - from, 0.07, 0.08]} b={0} p={[(from + to) / 2, y + 0.98, z]} {...look} /><Box s={[to - from, 0.05, 0.05]} b={0} p={[(from + to) / 2, y + 0.12, z]} {...look} /><Box s={[to - from, 0.03, 0.04]} b={0} p={[(from + to) / 2, y + 0.84, z]} {...look} />
      {Array.from({ length: n + 1 }, (_, i) => <Box key={i} s={[0.1, 0.98, 0.07]} b={0} p={[from + i * step, y + 0.49, z]} {...look} />)}
      {Array.from({ length: n }, (_, i) => [0.24, 0.42, 0.6, 0.78].map((u) => <Box key={`${i}${u}`} s={[0.025, 0.74, 0.03]} b={0} p={[from + (i + u) * step, y + 0.48, z]} {...look} />))}
      {side !== undefined && (both ? [from, to] : [to]).map((x) => <group key={x}>{[0.98, 0.12].map((h) => <Box key={h} s={[0.07, 0.06, Math.abs(z - side)]} b={0} p={[x, y + h, (z + side) / 2]} {...look} />)}{[0.15, 0.32, 0.5, 0.68, 0.85].map((u) => <Box key={u} s={[0.04, 0.9, 0.04]} b={0} p={[x, y + 0.5, side + (z - side) * u]} {...look} />)}</group>)}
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

/** One storey of plain walls, hollow where the stairs run and open at the terrace. */
const Body = ({ y0, y1 }: { y0: number; y1: number }) => (
  <>
    <Slab a={[X0, y0, Z0]} b={[WX, y1, -0.02]} look={cream()} /><Slab a={[WX, y0, Z0]} b={[X1, y1, GZ]} look={cream()} />
    <Slab a={[HX, y0, -0.2]} b={[X1, y1, -0.02]} look={cream()} /><Slab a={[X1 - 0.2, y0, GZ]} b={[X1, y1, -0.2]} look={cream()} /><Slab a={[HX - 0.1, y0, stair.z0]} b={[HX + 0.1, y1, -0.2]} look={cream()} />
  </>
);
/** A flat slab over the whole house with a hole for the stairs. `o` is how far it sticks out. */
export const Deck = ({ y0, y1, o = 0, c, look }: { y0: number; y1: number; o?: number; c?: string; look?: Look }) => (
  <>
    <Slab a={[X0 - o, y0, Z0 - o]} b={[HX + 0.1, y1, o]} c={c} look={look} /><Slab a={[HX + 0.1, y0, Z0 - o]} b={[X1 + o, y1, stair.z0]} c={c} look={look} />
    <Slab a={[HX + 0.1, y0, -0.2]} b={[X1 + o, y1, o]} c={c} look={look} /><Slab a={[X1 - 0.1, y0, stair.z0]} b={[X1 + o, y1, -0.2]} c={c} look={look} />
  </>
);
/** Small balcony over the pool side, off the bedroom and the study. */
export const BackBalcony = ({ y }: { y: number }) => <><Slab a={[-3, y - 0.24, Z0 - 1.5]} b={[2.4, y, Z0]} c="#d8cdb8" look={{ rough: 0.9 }} /><Rail from={-2.95} to={2.35} y={y} z={Z0 - 1.44} side={Z0} both /></>;
/** The windows and balcony doors of one storey, in the same places as inside. */
const Openings = ({ y, front }: { y: number; front: number }) => (
  <>
    <Slider x={-3.47} y={y + 0.02} w={2.4} h={2.13} z={front} /><group position={[0.2, y + 1.5, front]} scale={[1.26, 1.02, 1]}><Pane /></group><group position={[6.98, y + 1.5, 0]} scale={[0.74, 1.02, 1]}><Pane /></group>
    {[-3, -11.6, -19.2].map((z, i) => <SideWindow key={z} p={[X0 - 0.01, y + 1.5, z]} r={-Math.PI / 2} ac={i === 1} />)}{[-3.4, -9.8].map((z, i) => <SideWindow key={z} p={[X1 + 0.01, y + 1.5, z]} r={Math.PI / 2} ac={i === 1} />)}
    {[-5.7, 2.85].map((x) => <SideWindow key={x} p={[x, y + 1.5, Z0 - 0.01]} r={Math.PI} />)}{[-1.95, 1.33].map((x) => <Box key={x} s={[1.3, 2.15, 0.06]} b={0.01} p={[x, y + 1.08, Z0 - 0.02]} c="#4a2f20" rough={0.5} />)}
    <BackBalcony y={y} />
  </>
);
const Pane = () => <><Plane s={[1.5, 1.25]} p={[0, 0, 0.04]} map={sheer()} rough={0.15} />{[-0.65, 0.65].map((q) => <Box key={q} s={[1.62, 0.07, 0.1]} b={0} p={[0, q, 0.03]} c={BLACK} />)}{[-0.78, -0.26, 0.26, 0.78].map((x) => <Box key={x} s={[0.05, 1.3, 0.1]} b={0} p={[x, 0, 0.03]} c={BLACK} />)}</>;

const First = () => (
  <>
    <Body y0={F1 + 0.02} y1={F2} /><Deck y0={F1 - 0.08} y1={F1 + 0.1} o={0.04} c={BLACK} look={{ rough: 0.6 }} /><Deck y0={F2 - 0.1} y1={5.95} o={0.03} c="#d8cdb8" look={{ rough: 0.9 }} />
    {/* left tower: tall glazing and louvres */}
    <Slab a={[X0, F1, 0]} b={[-7.55, 5.95, 0.7]} look={cream()} /><Slab a={[-7.55, 5.6, 0]} b={[-6.3, 5.95, 0.3]} look={wood()} />
    <Plane s={[1.05, 2.5]} p={[-6.98, 4.25, 0.12]} map={sheer()} rough={0.1} glow={0.12} />{[-7.5, -6.98, -6.46].map((x) => <Box key={x} s={[0.07, 2.6, 0.1]} b={0} p={[x, 4.25, 0.15]} c="#efe9dc" />)}{[3.0, 4.6, 5.5].map((y) => <Box key={y} s={[1.1, 0.07, 0.1]} b={0} p={[-6.98, y, 0.15]} c="#efe9dc" />)}
    {/* balcony inside the thick cream C-frame */}
    <Slab a={[-6.3, F1, 0]} b={[-5.45, 5.95, 1.75]} look={cream()} /><Slab a={[-6.3, F1, 0]} b={[X1 + 0.1, Y1, 1.75]} look={cream()} /><Slab a={[-6.3, Y1, 1.55]} b={[X1 + 0.1, F1 + 0.36, 1.75]} look={cream()} /><Slab a={[-6.3, F2 - 0.4, 0]} b={[X1 + 0.1, 5.95, 1.75]} look={cream()} />
    <Slab a={[-5.45, Y1, 0]} b={[WX, F2 - 0.4, 0.05]} look={stone()} k={0.6} /><Openings y={Y1} front={0.05} />
    <Rail from={-5.4} to={X1} y={F1 + 0.34} z={1.62} side={0} />
    {[-4.4, -2.2, 0, 2.2, 4.4, 6.6].map((x) => <Downlight key={x} p={[x, F2 - 0.41, 0.95]} />)}{[-4.4, -1.6, 1.6, 4.8, 7.2].map((x) => <Downlight key={x} p={[x, F1 - 0.01, 0.9]} />)}
    <Cyl s={[0.06, 0.06, 3.1]} p={[X0 - 0.09, 4.35, -12]} c="#8d857a" /><Cyl s={[0.06, 0.06, 3.1]} p={[X1 + 0.09, 4.35, -6]} c="#8d857a" />
  </>
);
const Second = () => (
  <>
    <Body y0={5.9} y1={TOP} />
    <Slab a={[X0, 5.95, 0]} b={[-7.55, 9.3, 0.7]} look={cream()} /><Slab a={[-7.55, 8.45, 0]} b={[-4.75, 9.3, 0.7]} look={cream()} /><Slab a={[-5.0, 5.95, 0]} b={[-4.75, 8.45, 0.7]} look={cream()} /><Slab a={[-7.55, 5.95, 0]} b={[-6.3, 6.35, 0.3]} look={wood()} />
    <Slab a={[-7.5, 6.35, 0]} b={[-5, 8.45, 0.08]} c="#2a2828" />{Array.from({ length: 13 }, (_, i) => <Box key={i} s={[2.5, 0.075, 0.16]} b={0} p={[-6.25, 6.5 + i * 0.155, 0.2]} c="#f4efe4" rough={0.6} />)}
    {[-7, -6.3, -5.6].map((x) => <group key={x}><Box s={[0.16, 0.2, 0.16]} b={0.02} p={[x, 8.36, 0.42]} c="#f4efe4" /><Downlight p={[x, 8.25, 0.42]} /></group>)}
    <Slab a={[-6.3, 5.95, 0]} b={[X1 + 0.1, Y2, 1.75]} look={cream()} /><Slab a={[-6.3, Y2, 1.55]} b={[X1 + 0.1, F2 + 0.35, 1.75]} look={cream()} />
    <Slab a={[-4.75, Y2, 0]} b={[-0.1, 8.55, 0.05]} look={stone()} k={0.6} /><Slab a={[-0.1, Y2, 0]} b={[WX, 8.55, 0.05]} look={wood()} /><Openings y={Y2} front={0.05} />
    <Rail from={-6.2} to={X1} y={F2 + 0.33} z={1.62} side={0} />
    <Slab a={[-5.25, 8.55, -0.2]} b={[X1 + 0.75, 8.95, 2.35]} c={BLACK} look={{ rough: 0.55 }} />{[-3.8, -1.9, 0, 1.9, 3.8, 5.7, 7.6].map((x) => <Downlight key={x} p={[x, 8.54, 1.2]} />)}
    <Cyl s={[0.06, 0.06, 3]} p={[X0 - 0.09, 7.4, -12]} c="#8d857a" /><Cyl s={[0.06, 0.06, 3]} p={[X1 + 0.09, 7.4, -6]} c="#8d857a" />
  </>
);
/** Water tanks, a dish and an empty washing line. The stair room is added by whoever is looking. */
const Terrace = () => (
  <>
    <Deck y0={TOP} y1={Y3} c="#ffffff" look={{ map: tex.paving("#dcb08a", "#b98863"), rough: 0.9 }} />
    <Slab a={[X0 - 0.35, 9.3, -4.5]} b={[-4.4, 9.62, 1.25]} c={BLACK} look={{ rough: 0.55 }} /><Slab a={[X0, Y3, -4.4]} b={[-4.5, 9.3, 0]} look={cream()} />
    <Slab a={[-4.4, 8.95, -0.55]} b={[2.4, 9.95, -0.4]} look={wood()} /><Slab a={[2.4, 8.95, -0.55]} b={[HX, 9.95, -0.4]} look={cream()} />
    {[[X0, X0 + 0.14, Z0, -4.5], [X1 - 0.14, X1, Z0, GZ], [X0, X1, Z0, Z0 + 0.14]].map(([a, b, c, d], i) => <group key={i}><Slab a={[a, Y3, c]} b={[b, 9.9, d]} look={cream()} /><Slab a={[a - 0.03, 9.9, c - 0.03]} b={[b + 0.03, 9.96, d + 0.03]} c="#b5673f" look={{ rough: 0.8 }} /></group>)}
    {[[-1.5, -4], [0.3, -4.2]].map(([x, z]) => <group key={x} position={[x, Y3, z]}>{[-0.5, 0.5].map((k) => <Box key={k} s={[0.2, 0.5, 1.3]} b={0} p={[k, 0.25, 0]} c="#b9ada0" />)}<Cyl s={[0.72, 0.72, 1.25]} p={[0, 1.12, 0]} c="#1f2022" rough={0.55} seg={24} /><Cyl s={[0.32, 0.7, 0.22]} p={[0, 1.85, 0]} c="#1f2022" rough={0.55} seg={24} /><Cyl s={[0.3, 0.3, 0.08]} p={[0, 1.98, 0]} c="#2c2e31" seg={20} />{[0.75, 1.1, 1.45].map((y) => <Cyl key={y} s={[0.74, 0.74, 0.05]} p={[0, y, 0]} c="#2a2c2f" seg={24} />)}</group>)}
    <group position={[-3.4, 9.5, -4]}><Cyl s={[0.03, 0.03, 1.1]} c="#777" /><Ball s={0.42} k={[1, 1, 0.28]} p={[0, 0.65, 0.1]} r={[-0.5, 0.4, 0]} c="#b9bcc0" rough={0.4} metal={0.4} /><Cyl s={[0.015, 0.015, 0.45]} p={[0.06, 0.78, 0.32]} r={[1.1, 0, 0]} c="#555" /></group>
    {/* empty washing line along the back */}
    {[-7.4, -0.6].map((x) => <Cyl key={x} s={[0.035, 0.035, 1.9]} p={[x, Y3 + 0.95, -18.6]} c="#8d857a" />)}<Strand pts={[[-7.4, 10.85, -18.6], [-4, 10.68, -18.6], [-0.6, 10.85, -18.6]]} w={0.012} c="#ddd" />
  </>
);

export function Upper() {
  const first = useRef<Group>(null), second = useRef<Group>(null), roof = useRef<Group>(null), head = useRef<Group>(null), show = useRef(true);
  useFrame(() => {
    const { cam, pos, inside, level } = runtime, m = show.current ? 0.5 : 0.9;
    const over = (x: number, z: number) => x > X0 - m && x < X1 + m && z > Z0 - m && z < 1.9 + m;
    // Where her line of sight crosses the first-floor slab.
    const t = cam.y > F1 ? (cam.y - F1) / Math.max(0.01, cam.y - Math.min(1, pos.y)) : -1;
    const crosses = t >= 0 && over(cam.x + (pos.x - cam.x) * t, cam.z + (pos.z - cam.z) * t);
    show.current = useGame.getState().phase !== "playing" || (!level && !inside && !crosses && !(over(cam.x, cam.z) && cam.y < 11 && cam.y > 1.5 && cam.z < 0.4));
    // Upstairs, only what is below her stays.
    first.current!.visible = level ? level > 1 : show.current; second.current!.visible = level ? level > 2 : show.current;
    roof.current!.visible = level ? level === 3 : show.current; head.current!.visible = !level && show.current;
  });
  return (
    <>
      <group ref={first}><Batch><First /></Batch></group><group ref={second}><Batch><Second /></Batch></group><group ref={roof}><Batch><Terrace /></Batch></group>
      <group ref={head}><Batch><Slab a={[HX - 0.1, Y3, GZ - 0.1]} b={[X1 + 0.1, 11.78, 0.1]} look={cream()} /><StairHeadRoof /></Batch></group>
    </>
  );
}
export const StairHeadRoof = () => <Slab a={[HX - 0.35, 11.78, GZ - 0.35]} b={[X1 + 0.3, 11.95, 0.35]} c={BLACK} look={{ rough: 0.55 }} />;
