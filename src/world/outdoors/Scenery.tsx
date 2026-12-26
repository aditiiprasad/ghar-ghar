"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { pool, type Rect } from "@/config/house";
import { runtime } from "@/store/runtime";
import { Batch } from "../lib/Batch";
import { mat } from "../lib/materials";
import { Ball, Box, Cyl } from "../lib/primitives";
import { tex } from "../lib/textures";
import { meterBox } from "../house/uv";
import { Grass } from "./Grass";
import { Kothi, type KothiProps } from "./Kothi";
import { Bush, Tree } from "./plants";
import { Auto, Car, CityBoard, IndieDog, Pole, Scooter, Thela, Wire, wires } from "./Street";

/** Flat ground with the pool cut out of it. */
function Ground({ outline, map, y, k }: { outline: THREE.Shape; map: () => THREE.Texture; y: number; k: number }) {
  const g = useMemo(() => {
    const h = new THREE.Path();
    // Shape space is (x, -z).
    h.moveTo(pool.x0, -pool.z0); h.lineTo(pool.x1, -pool.z0); h.lineTo(pool.x1, -pool.z1); h.lineTo(pool.x0, -pool.z1); h.closePath();
    const cut = outline.clone();
    cut.holes.push(h);
    const geo = new THREE.ShapeGeometry(cut, 40);
    geo.rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k);
    return geo;
  }, [outline, k]);
  return <mesh geometry={g} material={mat("#ffffff", { map: map(), rough: 1 })} receiveShadow position={[0, y, 0]} />;
}
const round = () => { const s = new THREE.Shape(); s.absarc(0, 0, 150, 0, Math.PI * 2); return s; };
const plot = () => { const s = new THREE.Shape(); s.moveTo(-8.3, 27.42); s.lineTo(8.3, 27.42); s.lineTo(8.3, -7.4); s.lineTo(-8.3, -7.4); s.closePath(); return s; };

/** Scenery that steps aside when the camera would end up inside it. */
export function Dodge({ box: [x0, z0, x1, z1], h = 14, children }: { box: Rect; h?: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => { const { x, y, z } = runtime.cam; ref.current!.visible = !(x > x0 && x < x1 && z > z0 && z < z1 && y < h); });
  return <group ref={ref}><Batch>{children}</Batch></group>;
}

const ROAD = [9.95, 16.4];
/** Next door on both sides: close, like real plots, so they hide if the camera swings into them. */
const besides: KothiProps[] = [
  { p: [-15.2, 0, 1.2], w: 10.5, d: 14, floors: 3, wall: "#e6d3b0", accent: "brick", rail: "steel", seed: 1 },
  { p: [15.2, 0, 1.2], w: 10.5, d: 14, floors: 4, wall: "#dfe0da", accent: "stone", rail: "glass", seed: 2 },
  { p: [-15.2, 0, -16], w: 10.5, d: 12, floors: 2, wall: "#d9b79a", accent: "tile", rail: "wall", seed: 4 },
  { p: [15.2, 0, -16], w: 10.5, d: 12, floors: 3, wall: "#ead9b4", accent: "wood", rail: "steel", seed: 3 },
];
const further: KothiProps[] = [
  { p: [-27.5, 0, 1], w: 10, floors: 3, wall: "#d8c7a4", accent: "wood", rail: "wall", seed: 5 }, { p: [27.5, 0, 1], w: 10, floors: 3, wall: "#e2c3a0", accent: "tile", rail: "steel", seed: 7 },
  { p: [-39, 0, 1], w: 10, floors: 4, wall: "#dfe0da", accent: "brick", rail: "steel", seed: 6 }, { p: [39, 0, 1], w: 10, floors: 3, wall: "#ecdcbc", accent: "stone", rail: "wall", seed: 4 },
  { p: [-22, 0, -39], w: 11, floors: 3, wall: "#e6d3b0", accent: "tile", rail: "steel", seed: 2 }, { p: [-9, 0, -39], w: 10, floors: 4, wall: "#dcd2c0", accent: "wood", rail: "glass", seed: 3 }, { p: [3, 0, -39], w: 10, floors: 3, wall: "#d9b79a", accent: "stone", rail: "wall", seed: 6 }, { p: [16, 0, -39], w: 11, floors: 3, wall: "#dfe0da", accent: "brick", rail: "steel", seed: 1 },
];
const across: KothiProps[] = [
  { p: [-25, 0, 21.6], r: Math.PI, w: 10, floors: 3, wall: "#e2c3a0", accent: "stone", rail: "steel", seed: 2 }, { p: [-13.4, 0, 21.6], r: Math.PI, w: 10, floors: 4, wall: "#dcd2c0", accent: "wood", rail: "glass", seed: 3 }, { p: [-1.6, 0, 21.6], r: Math.PI, w: 10.5, floors: 3, wall: "#ead9b4", accent: "brick", rail: "steel", seed: 4 }, { p: [10.4, 0, 21.6], r: Math.PI, w: 10, floors: 3, wall: "#dfe0da", accent: "tile", rail: "wall", seed: 5 }, { p: [22.4, 0, 21.6], r: Math.PI, w: 10, floors: 4, wall: "#d9b79a", accent: "wood", rail: "steel", seed: 7 },
];

/** A Gurugram sector road: neighbours, wires, parked autos. She can see it all and reach none of it. */
export function Scenery() {
  const shapes = useMemo(() => ({ round: round(), plot: plot() }), []);
  const footpath = { map: tex.pavers("#b06a52", "#9b9a94", "#7d776d"), rough: 0.95 };
  return (
    <>
      <Ground outline={shapes.round} map={tex.dust} y={-0.06} k={0.16} /><Ground outline={shapes.plot} map={tex.grass} y={-0.03} k={0.3} />
      <Grass />
      <Batch>
        {/* footpaths, painted kerbs, concrete road with expansion joints */}
        <mesh geometry={meterBox(140, 0.12, 1.8, 0, 0, 0.8)} material={mat("#ffffff", footpath)} position={[0, 0.02, 8.95]} receiveShadow /><mesh geometry={meterBox(140, 0.12, 1.9, 0, 0, 0.8)} material={mat("#ffffff", footpath)} position={[0, 0.02, 17.4]} receiveShadow />
        {[ROAD[0] - 0.06, ROAD[1] + 0.02].flatMap((z) => Array.from({ length: 60 }, (_, i) => <Box key={`${z}${i}`} s={[1.18, 0.17, 0.14]} b={0} p={[-35.4 + i * 1.2, 0.03, z]} c={i % 2 ? "#e0b13a" : "#2a2827"} rough={0.9} />))}
        <mesh geometry={meterBox(140, 0.04, ROAD[1] - ROAD[0], 0, 0, 0.24)} material={mat("#ffffff", { map: tex.concrete(), rough: 1 })} position={[0, -0.03, (ROAD[0] + ROAD[1]) / 2]} receiveShadow />
        {[-19, -3, 21].map((x) => <Cyl key={x} s={[0.36, 0.36, 0.02]} p={[x, 0, 13.6]} c="#5c5852" rough={0.9} seg={24} />)}
        {/* back lane */}
        <mesh geometry={meterBox(90, 0.03, 4, 0, 0, 0.24)} material={mat("#ffffff", { map: tex.concrete("#9a958c"), rough: 1 })} position={[0, -0.03, -32]} receiveShadow />
        {further.map((k, i) => <Kothi key={i} {...k} />)}
        {([[-21.5, 8.6, 1.5, "green"], [21.6, 8.7, 1.5, "green"], [-33, 8.7, 1.4, "pink"], [33, 8.7, 1.5, "mint"], [-7.6, 18, 1.35, "green"], [4.4, 18, 1.3, "pink"], [16.5, 18, 1.4, "green"], [-19.5, 18, 1.3, "mint"], [-15, -30, 1.5, "green"], [-3, -30.5, 1.4, "pink"], [9.5, -30.3, 1.5, "green"], [20, -30, 1.4, "mint"]] as const).map(([x, z, k, tone], i) => <Tree key={i} p={[x, -0.05, z]} k={k} tone={tone} />)}
        {/* poles, sagging wires */}
        {[-29, -11.9, 11.8, 29].map((x, i) => <Pole key={x} p={[x, 0, 16.9]} />)}{[-20, 12.2, 27].map((x) => <Pole key={x} p={[x, 0, 9.6]} light />)}
        {([[-29, -11.9], [-11.9, 11.8], [11.8, 29]] as const).flatMap(([a, b]) => wires.map(([z, y]) => <Wire key={`${a}${z}`} x0={a} x1={b} z={16.9 + z} y={y} />))}
        {/* the towers on the horizon */}
        {([[-78, -60, 11, 46], [-62, -78, 9, 58], [-44, -84, 12, 38], [-20, -92, 10, 62], [4, -96, 14, 44], [26, -90, 9, 56], [48, -80, 13, 40], [68, -66, 10, 60], [-88, 20, 12, 44], [90, 14, 12, 52], [-70, 70, 11, 40], [-30, 88, 12, 54], [12, 92, 10, 42], [52, 78, 12, 50]] as const).map(([x, z, w, h], i) => <mesh key={i} geometry={meterBox(w, h, w, 0, 0, 0.045)} material={mat("#ffffff", { map: tex.tower(["#b9b4ab", "#a8b2b8", "#c4b8a2"][i % 3]), rough: 0.9 })} position={[x, h / 2 - 1, z]} />)}
        {([[-55, -45, 9], [50, -50, 10], [-60, 45, 9], [62, 46, 10]] as const).map(([x, z, s], i) => <Ball key={i} s={s} k={[2.4, 0.45, 1.4]} p={[x, 0, z]} c="#7f9a63" rough={1} sh={false} seg={18} />)}
      </Batch>
      {besides.map((k, i) => { const w = k.w! / 2 + 0.6; return <Dodge key={i} box={[k.p[0] - w, k.p[2] - k.d! - 0.6, k.p[0] + w, k.p[2] + 2.6]}><Kothi {...k} /></Dodge>; })}
      <Dodge box={[-60, 17.6, 60, 60]}>{across.map((k, i) => <Kothi key={i} {...k} />)}</Dodge>
      <Dodge box={[-11.5, 9.6, -6, 13.4]} h={3}><Car p={[-8.7, 0, 11]} c="#e9e6df" /></Dodge>
      <Dodge box={[7.4, 9.6, 12, 13.2]} h={3}><Auto p={[9.6, 0, 11]} r={Math.PI} /></Dodge>
      <Dodge box={[-7, 13.6, 7, 17.4]} h={3.4}><Car p={[4.6, 0, 15.4]} r={Math.PI} c="#8c2f2a" /><Thela p={[-2.6, 0, 15.5]} /><Scooter p={[1.4, 0.08, 17.4]} r={0.5} /></Dodge>
      <Dodge box={[-4, 7.7, 2, 10]} h={2.8}><IndieDog p={[-0.6, 0.08, 8.8]} r={0.4} /></Dodge>
      {[-10.7, 10.4].map((x) => <Dodge key={x} box={[x - 2.6, 6, x + 2.6, 11.2]} h={7}><Tree p={[x, -0.05, 8.6]} k={1.35} tone="champa" /></Dodge>)}
      <Batch><Car p={[-17.5, 0, 15.4]} r={Math.PI} c="#5f7480" /><Car p={[18, 0, 11]} c="#c9c4b8" /><Scooter p={[-14, 0.08, 8.9]} r={-0.3} c="#a8323a" /><CityBoard p={[13.4, 0, 8.7]} />
        {([[-12.6, 8.4], [12.6, 8.5], [-9.5, -29.4], [9.4, -29.3]] as const).map(([x, z], i) => <Bush key={i} p={[x, 0, z]} k={1.2} bloom={i % 2 ? "#c9407a" : "#f0d9a0"} />)}</Batch>
    </>
  );
}
