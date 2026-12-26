"use client";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { paintings, type PaintingId } from "@/config/memories";
import { useArt } from "@/store/art";
import { useGame } from "@/store/game";
import { startActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { Batch } from "../../lib/Batch";
import { brass, honey, teak } from "../../lib/finishes";
import { Ball, Box, Cyl, Loft, Plane, Strand, type V3 } from "../../lib/primitives";
import { paint } from "../../lib/textures";
import { block, usePhoto } from "../kit";

const MAIN: [number, number] = [3.9, -17.75], TABLE: [number, number] = [5.02, -16.75];
const stands: { id: PaintingId; p: [number, number]; r: number; w: number }[] = [
  { id: "hat-lady", p: [2.72, -17.45], r: 0.42, w: 0.6 }, { id: "mr-bean", p: [2.55, -16.0], r: 0.85, w: 0.62 }, { id: "cat-eye", p: [5.15, -17.95], r: -0.42, w: 0.48 },
];
export const artSolid = [block(MAIN[0], MAIN[1], 0.7, 0.5), block(TABLE[0], TABLE[1], 0.62, 1.1), ...stands.map((s) => block(s.p[0], s.p[1], 0.5, 0.46))];

/** Studio easel. The ledge sits at y = 0.86; whatever stands on it leans back a little. */
function EaselFrame({ w }: { w: number }) {
  return (
    <>
      {[-1, 1].map((k) => <Box key={k} s={[0.035, 1.75, 0.03]} b={0.005} p={[k * 0.2, 0.86, 0]} r={[-0.1, 0, k * 0.1]} {...honey()} />)}
      <Box s={[0.035, 1.62, 0.03]} b={0.005} p={[0, 0.79, -0.26]} r={[0.26, 0, 0]} {...honey()} /><Box s={[0.032, 1.5, 0.025]} b={0.004} p={[0, 1.12, -0.03]} r={[-0.1, 0, 0]} {...honey()} />
      <Box s={[Math.max(0.5, w * 0.92), 0.03, 0.08]} b={0.005} p={[0, 0.85, 0.045]} {...teak()} /><Box s={[0.42, 0.03, 0.025]} b={0.004} p={[0, 0.42, 0.045]} {...honey()} /><Cyl s={[0.012, 0.012, 0.05]} p={[0, 0.82, 0.09]} r={[Math.PI / 2, 0, 0]} {...brass} />
    </>
  );
}

function Stand({ id, p, r, w }: (typeof stands)[number]) {
  const art = paintings[id], map = usePhoto(art.src), h = (w * art.h) / art.w;
  return (
    <group position={[p[0], 0, p[1]]} rotation={[0, r, 0]}>
      <Batch><EaselFrame w={w} /><Box s={[w, h, 0.03]} b={0.003} p={[0, 0.87 + h / 2, 0.028 - h * 0.05]} r={[-0.1, 0, 0]} c="#efe6d2" rough={0.95} /></Batch>
      {map && <Plane s={[w, h]} p={[0, 0.87 + h / 2 + 0.0015, 0.0445 - h * 0.05]} r={[-0.1, 0, 0]} map={map} rough={0.7} />}
    </group>
  );
}

/** A half-started sunset, until the visitor paints something better. */
const begun = () => paint("begun", 480, 360, (c, w, h) => {
  c.fillStyle = "#fdfaf2"; c.fillRect(0, 0, w, h); c.globalAlpha = 0.5;
  [["#f2b72a", 90, 118, 190], ["#e8701c", 150, 150, 240], ["#e27a9c", 210, 96, 210], ["#3f8fb5", 262, 250, 200]].forEach(([col, y, x, l], i) => { c.strokeStyle = col as string; c.lineCap = "round"; for (let k = 0; k < 6; k++) { c.lineWidth = 16; c.beginPath(); c.moveTo((x as number) - 40 + k * 7, (y as number) + k * 6 - 14); c.bezierCurveTo((x as number) + 60, (y as number) - 22 + k * 5, (x as number) + (l as number) * 0.7, (y as number) + 20 + i * 2, (x as number) + (l as number) - k * 12, (y as number) + k * 5 - 8); c.stroke(); } });
  c.globalAlpha = 0.55; c.strokeStyle = "#6b5a48"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(20, 300); c.bezierCurveTo(130, 268, 180, 322, 300, 290); c.bezierCurveTo(380, 270, 420, 300, 466, 286); c.stroke(); c.globalAlpha = 1;
});

function MainEasel() {
  const picture = useArt((s) => s.picture), [map, setMap] = useState<THREE.Texture | null>(null);
  useEffect(() => useArt.getState().load(), []);
  useEffect(() => {
    if (!picture) return;
    let live = true;
    const t = new THREE.TextureLoader().load(picture, (q) => { if (live) { q.colorSpace = THREE.SRGBColorSpace; setMap(q); } });
    return () => { live = false; t.dispose(); setMap(null); };
  }, [picture]);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.85 }), []);
  useEffect(() => { m.map = map ?? begun(); m.needsUpdate = true; }, [m, map]);
  useEffect(() => () => m.dispose(), [m]);
  return (
    <group position={[MAIN[0], 0, MAIN[1]]}>
      <Batch><EaselFrame w={0.88} /><Box s={[0.88, 0.66, 0.03]} b={0.003} p={[0, 1.2, -0.005]} r={[-0.1, 0, 0]} c="#efe6d2" rough={0.95} /></Batch>
      <mesh material={m} position={[0, 1.2015, 0.0112]} rotation={[-0.1, 0, 0]} receiveShadow><planeGeometry args={[0.88, 0.66]} /></mesh>
    </group>
  );
}

const tubes: [string, number, number, number][] = [["#b3202a", -0.28, 0.12, 0.3], ["#e8701c", -0.22, 0.2, -0.2], ["#f2b72a", -0.1, 0.16, 0.5], ["#2f6b52", 0.05, 0.2, -0.4], ["#2b3f7a", 0.14, 0.13, 0.2], ["#7b4a9a", 0.26, 0.19, -0.1]];

export function ArtCorner() {
  const at: V3 = [3.9, 0, -17.02];
  useInteractable({ id: "easel", label: "Create more art", at: [MAIN[0], 1.25, MAIN[1] + 0.3], radius: 1.35, action: () => {
    sfx("open");
    startActivity({ id: "paint", pose: "paint", prop: "paintbrush", face: "happy", at, rot: Math.PI, exit: [3.9, -16.6], cam: { yaw: 0.75, pitch: 0.2, dist: 2.7 }, endLabel: "Put the brush down", onEnd: () => useGame.getState().say("signed. framed. hung in the louvre (my easel).") });
    useGame.getState().open({ type: "paint" });
  } });
  useInteractable({ id: "her-art", label: "Look at her paintings", at: [2.72, 1.3, -16.7], radius: 1.0, action: () => useGame.getState().say("all three are mine. made in lockdown.") });
  return (
    <>
      <MainEasel />{stands.map((s) => <Stand key={s.id} {...s} />)}
      <Batch>
        <group position={[TABLE[0], 0, TABLE[1]]} rotation={[0, -Math.PI / 2, 0]}>
          <Box s={[1.1, 0.04, 0.6]} b={0.01} p={[0, 0.74, 0]} {...honey()} />{[[-0.48, -0.23], [0.48, -0.23], [-0.48, 0.23], [0.48, 0.23]].map(([x, z], i) => <Cyl key={i} s={[0.026, 0.018, 0.72]} p={[x, 0.36, z]} {...teak()} seg={10} />)}<Box s={[0.96, 0.025, 0.46]} b={0.006} p={[0, 0.22, 0]} {...teak()} />
          <Box s={[1.0, 0.004, 0.52]} b={0} p={[0, 0.762, 0]} c="#e9e2d2" rough={1} />{[["#b3202a", -0.36, -0.12, 0.03], ["#3f8fb5", 0.28, -0.14, 0.022], ["#f2b72a", 0.4, 0.05, 0.026], ["#2f6b52", -0.05, -0.2, 0.018], ["#e27a9c", 0.18, 0.02, 0.016]].map(([c, x, z, s], i) => <Cyl key={i} s={[s as number, s as number, 0.0022]} p={[x as number, 0.7645, z as number]} c={c as string} rough={0.4} />)}
          {/* tubes */}
          {tubes.map(([c, x, z, a]) => <group key={c} position={[x, 0.778, z]} rotation={[0, a, 0]}><Loft rings={[[-0.055, 0.016, 0.003], [-0.02, 0.014, 0.011], [0.035, 0.013, 0.013], [0.042, 0.006, 0.006]]} r={[Math.PI / 2, 0, 0]} c="#eceae4" rough={0.35} metal={0.4} /><Box s={[0.028, 0.026, 0.035]} b={0.01} p={[0, 0, 0.005]} c={c} /><Cyl s={[0.007, 0.007, 0.014]} p={[0, 0, 0.05]} r={[Math.PI / 2, 0, 0]} c="#2a2624" seg={10} /></group>)}
          {/* palette */}
          <group position={[-0.02, 0.772, 0.0]} rotation={[0, 0.4, 0]}><Ball s={0.15} k={[1.15, 0.045, 0.8]} c="#a8764a" rough={0.6} seg={28} />{["#b3202a", "#e8701c", "#f2b72a", "#6f9a4e", "#3f8fb5", "#2b3f7a", "#ffffff"].map((c, i) => { const a = 0.7 + i * 0.66; return <Ball key={c} s={0.02} k={[1.1, 0.45, 0.9]} p={[Math.cos(a) * 0.115, 0.009, Math.sin(a) * 0.078]} c={c} rough={0.25} seg={10} />; })}</group>
          {/* brushes in a jar, water glass, rag, sketchbook */}
          <group position={[-0.42, 0.764, 0.02]}><Cyl s={[0.05, 0.045, 0.12]} p={[0, 0.06, 0]} c="#b5673f" rough={0.5} />{Array.from({ length: 8 }, (_, i) => <group key={i} rotation={[Math.sin(i * 2.1) * 0.24, 0, Math.cos(i * 2.1) * 0.24]}><Cyl s={[0.004, 0.0055, 0.24]} p={[0, 0.17, 0]} c={["#c9a26a", "#8a3a2a", "#2f3f52", "#d9a441"][i % 4]} seg={6} /><Cyl s={[0.006, 0.005, 0.022]} p={[0, 0.298, 0]} {...brass} seg={8} /><Ball s={0.009} k={[1, 2.1, 1]} p={[0, 0.322, 0]} c={["#3a2a22", "#b3202a", "#e9dcc0", "#2b3f7a"][i % 4]} seg={8} /></group>)}</group>
          <group position={[0.4, 0.764, -0.08]}><Cyl s={[0.038, 0.034, 0.1]} p={[0, 0.05, 0]} c="#dfeeee" opacity={0.4} rough={0.04} /><Cyl s={[0.034, 0.032, 0.065]} p={[0, 0.034, 0]} c="#7fa3b5" opacity={0.75} rough={0.1} /></group>
          <Box s={[0.24, 0.018, 0.17]} b={0.004} p={[0.36, 0.774, 0.16]} r={[0, 0.2, 0]} c="#3a3230" /><Box s={[0.225, 0.006, 0.158]} b={0} p={[0.36, 0.786, 0.16]} r={[0, 0.2, 0]} c="#fbf6ea" /><Strand pts={[[0.3, 0.79, 0.18], [0.34, 0.79, 0.12], [0.38, 0.79, 0.2], [0.42, 0.79, 0.13]]} w={0.0025} c="#6b5a48" sh={false} />
          {/* below: spare canvases and a box of supplies */}
          {[0, 1, 2].map((i) => <Box key={i} s={[0.42 - i * 0.05, 0.32 - i * 0.03, 0.018]} b={0.002} p={[-0.2 + i * 0.02, 0.4 - i * 0.015, -0.1 + i * 0.03]} r={[-0.16, 0, 0]} c="#f7f1e2" rough={1} />)}<Box s={[0.32, 0.16, 0.26]} b={0.01} p={[0.28, 0.315, 0.02]} c="#a34a2c" rough={0.8} /><Box s={[0.08, 0.02, 0.01]} b={0.004} p={[0.28, 0.34, 0.153]} {...brass} />
        </group>
        {/* drop cloth with honest splashes */}
        <Plane s={[1.5, 1.25]} p={[3.95, 0.019, -17.35]} r={[-Math.PI / 2, 0, 0.08]} map={dropCloth()} rough={1} />
      </Batch>
    </>
  );
}
const dropCloth = () => paint("dropcloth", 512, 426, (c, w, h) => { c.fillStyle = "#e6dcc6"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(120,100,70,.14)"; for (let i = 0; i < w; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } const cs = ["#b3202a", "#e8701c", "#f2b72a", "#2f6b52", "#3f8fb5", "#7b4a9a", "#e27a9c"]; for (let i = 0; i < 74; i++) { c.fillStyle = cs[i % 7]; c.globalAlpha = 0.8; c.beginPath(); c.ellipse(((i * 197) % 480) + 16, ((i * 131) % 390) + 16, 2 + ((i * 7) % 9), 2 + ((i * 5) % 8), i, 0, 7); c.fill(); } c.globalAlpha = 1; });
