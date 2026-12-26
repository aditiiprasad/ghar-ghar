import { useFrame } from "@react-three/fiber";
import { useMemo, type RefObject } from "react";
import * as THREE from "three";
import type { Outfit } from "@/config/outfits";
import { brass, cloth } from "../lib/finishes";
import { chrome, mat, type Look } from "../lib/materials";
import { Ball, Box, Cyl, geo, Loft, Ring, Strand, type RingDef } from "../lib/primitives";
import { tex } from "../lib/textures";
import type { Joint } from "./poses";

export const SKIN = "#d39c76";
export const skin = { c: SKIN, rough: 0.6 };
const BLACK = "#1c1a1d", NAVY = "#232a3b";

/** Upper body, spine space: [height, half width, half depth]. */
export const TORSO: RingDef[] = [[-0.03, 0.124, 0.092], [0.05, 0.112, 0.083], [0.13, 0.119, 0.089], [0.21, 0.139, 0.106], [0.27, 0.147, 0.1], [0.315, 0.147, 0.084], [0.345, 0.114, 0.069], [0.365, 0.07, 0.055]];
export const PELVIS: RingDef[] = [[-0.075, 0.1, 0.092], [-0.03, 0.148, 0.12], [0.03, 0.155, 0.121], [0.08, 0.139, 0.103], [0.115, 0.124, 0.092]];
const grow = (r: RingDef[], k: number): RingDef[] => r.map(([y, a, b, x, z]) => [y, a * k, b * k, x, z]);
const from = (r: RingDef[], y0: number) => r.filter(([y]) => y >= y0);

type Fabric = Look & { c: string };
const denim = (): Fabric => cloth(tex.denim("#a9c3d8", "#6f93b3")), stripes = (n: number): Fabric => cloth(tex.stripes("#b5302c", "#f4e9df", n));
const blossom = (): Fabric => cloth(tex.blossom()), paisley = (): Fabric => cloth(tex.paisley());
const plain = (c: string): Fabric => ({ c, rough: 0.9 });

/** Depth of the torso surface at a point, for things that must lie on the body. */
function depthAt(x: number, y: number, k: number) {
  const i = Math.max(1, TORSO.findIndex(([h]) => h >= y)), [y0, a0, b0] = TORSO[i - 1], [y1, a1, b1] = TORSO[i], t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
  const a = (a0 + (a1 - a0) * t) * k, b = (b0 + (b1 - b0) * t) * k;
  return b * Math.sqrt(Math.max(0.02, 1 - (x / a) ** 2));
}
/** Patch between two edges running down the chest, e.g. an open neckline or a collar. */
const patch = (key: string, k: number, y0: number, y1: number, left: (t: number) => number, right: (t: number) => number) => geo(`patch-${key}`, () => {
  const g = new THREE.PlaneGeometry(1, 1, 6, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, t = 0.5 - p.getY(i), y = y0 + (y1 - y0) * t, x = left(t) + (right(t) - left(t)) * u; p.setXYZ(i, x, y, depthAt(x, y, k)); }
  g.computeVertexNormals(); return g;
});
/** Tube left open at the front. */
const openLoft = (key: string, rings: RingDef[], gap: number) => geo(`open-${key}`, () => {
  const seg = 34, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  rings.forEach(([y, rx, rz, ox = 0, oz = 0], r) => { for (let i = 0; i <= seg; i++) { const a = gap + (i / seg) * (Math.PI * 2 - gap * 2); pos.push(ox + Math.sin(a) * rx, y, oz + Math.cos(a) * rz); uv.push((i / seg) * 2, r / (rings.length - 1)); } });
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < seg; i++) { const a = r * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
});

const CROP: RingDef[] = [[0.095, 0.112, 0.083], [0.096, 0.123, 0.093], [0.13, 0.125, 0.095], [0.21, 0.145, 0.112], [0.27, 0.153, 0.106], [0.312, 0.151, 0.09], [0.342, 0.12, 0.075], [0.365, 0.076, 0.061], [0.4, 0.05, 0.05], [0.405, 0.043, 0.043]];
const BLOUSE: RingDef[] = [[0.12, 0.11, 0.08], [0.121, 0.124, 0.094], [0.21, 0.145, 0.112], [0.27, 0.152, 0.104], [0.292, 0.15, 0.094], [0.293, 0.13, 0.08]];

/** Everything above the waist, attached to the spine. */
export function Top({ fit }: { fit: Outfit }) {
  switch (fit.top) {
    case "crop": return <><Loft rings={CROP} seg={28} {...plain(BLACK)} />{[0.382, 0.392].map((y) => <Ring key={y} s={[0.0505, 0.0022]} p={[0, y, 0]} r={[Math.PI / 2, 0, 0]} c="#2c292e" />)}</>;
    case "tee": return <><Loft rings={[[-0.045, 0.122, 0.09], [-0.035, 0.137, 0.105], [0.0, 0.15, 0.118], [0.08, 0.15, 0.116], [0.21, 0.158, 0.122], [0.28, 0.162, 0.112], [0.322, 0.156, 0.092], [0.35, 0.112, 0.075], [0.366, 0.068, 0.059], [0.367, 0.055, 0.048]]} seg={28} {...plain("#f5f2ea")} /><Ring s={[0.064, 0.0055]} p={[0, 0.366, 0.003]} r={[Math.PI / 2 - 0.08, 0, 0]} c="#ebe6da" rough={0.9} /></>;
    case "blouse": return <><Loft rings={BLOUSE} seg={28} {...plain("#151317")} />{[-1, 1].map((s) => <Strand key={s} pts={[[s * 0.088, 0.285, 0.088], [s * 0.086, 0.335, 0.06], [s * 0.082, 0.362, 0], [s * 0.086, 0.335, -0.058], [s * 0.088, 0.285, -0.086]]} w={0.012} {...plain("#151317")} />)}<Pallu /></>;
    case "dress": return <><Loft rings={[...grow(from(TORSO, 0.05), 1.05).slice(0, 4), [0.3, 0.153, 0.095], [0.301, 0.135, 0.08]]} seg={28} {...blossom()} />{[-1, 1].map((s) => <Strand key={s} pts={[[s * 0.082, 0.292, 0.09], [s * 0.08, 0.34, 0.06], [s * 0.078, 0.364, 0], [s * 0.08, 0.34, -0.058], [s * 0.082, 0.292, -0.088]]} w={0.008} {...blossom()} />)}<Loft rings={[[0.035, 0.12, 0.09], [0.036, 0.123, 0.093], [0.062, 0.12, 0.091], [0.063, 0.115, 0.086]]} c="#6f94b8" rough={0.9} /></>;
    case "shirt": {
      const K = 1.2;
      return (
        <>
          <Loft rings={[[-0.175, 0.17, 0.142], [-0.174, 0.184, 0.155], [-0.08, 0.182, 0.15], [0.04, 0.162, 0.127], ...grow(from(TORSO, 0.13), K).slice(0, 3), [0.318, 0.168, 0.094], [0.35, 0.122, 0.077], [0.37, 0.078, 0.063]]} seg={30} {...stripes(16)} side={THREE.DoubleSide} />
          <mesh geometry={patch("vee", K * 1.012, 0.362, 0.2, (t) => -0.045 * (1 - t), (t) => 0.045 * (1 - t))} material={mat(SKIN, { rough: 0.6 })} />
          {[-1, 1].map((s) => <mesh key={s} geometry={patch(`lapel${s}`, K * 1.03, 0.368, 0.215, (t) => (s > 0 ? 0.042 * (1 - t) : -0.09 + 0.06 * t), (t) => (s > 0 ? 0.09 - 0.06 * t : -0.042 * (1 - t)))} material={mat("#ffffff", { ...stripes(16), side: THREE.DoubleSide })} castShadow />)}
          <mesh geometry={openLoft("collar", [[0.352, 0.1, 0.075], [0.392, 0.074, 0.064], [0.36, 0.098, 0.079]], 0.6)} material={mat("#ffffff", { ...stripes(16), side: THREE.DoubleSide })} castShadow />
          {[0.17, 0.09, 0.01, -0.07].map((y) => <Ball key={y} s={0.0065} p={[0, y, depthAt(0, Math.max(y, -0.02), K) + (y < 0.05 ? 0.018 : 0.004)]} c="#f7f0e4" rough={0.3} />)}
        </>
      );
    }
    case "shawl": return (
      <>
        <Loft rings={[[-0.03, 0.128, 0.096], ...grow(from(TORSO, 0.05), 1.035).slice(0, 5), [0.33, 0.13, 0.076], [0.331, 0.11, 0.06]]} seg={28} {...plain(BLACK)} />
        <mesh geometry={openLoft("shawl", [[0.376, 0.085, 0.066, 0, -0.008], [0.345, 0.15, 0.09], [0.29, 0.19, 0.122], [0.16, 0.196, 0.142], [0, 0.205, 0.158], [-0.17, 0.225, 0.18]], 0.62)} material={mat("#ffffff", { ...paisley(), side: THREE.DoubleSide })} castShadow receiveShadow />
      </>
    );
  }
}

/** Sleeve on the upper arm; hangs from the shoulder. */
export function Sleeve({ fit, side }: { fit: Outfit; side: 1 | -1 }) {
  if (fit.top === "tee") return <><Ball s={0.07} p={[-side * 0.004, 0, 0]} {...plain("#f5f2ea")} /><Loft rings={[[0.01, 0.069, 0.069], [-0.08, 0.071, 0.073], [-0.19, 0.075, 0.077], [-0.205, 0.075, 0.077], [-0.204, 0.066, 0.068]]} {...plain("#f5f2ea")} side={THREE.DoubleSide} /></>;
  if (fit.top === "shirt") return <><Ball s={0.069} p={[-side * 0.004, 0, 0]} {...stripes(7)} /><Loft rings={[[0.01, 0.068, 0.068], [-0.08, 0.068, 0.07], [-0.2, 0.066, 0.068]]} {...stripes(7)} /><Loft rings={[[-0.185, 0.066, 0.068], [-0.186, 0.073, 0.075], [-0.235, 0.071, 0.073], [-0.237, 0.055, 0.057]]} {...stripes(9)} /></>;
  if (fit.top === "shawl") return <><Ball s={0.08} p={[-side * 0.012, -0.004, 0]} {...paisley()} /><Loft rings={[[0.01, 0.079, 0.08], [-0.1, 0.082, 0.09], [-0.26, 0.094, 0.112], [-0.262, 0.08, 0.1]]} {...paisley()} side={THREE.DoubleSide} /></>;
  return null;
}

export function Wrist({ fit, side }: { fit: Outfit; side: 1 | -1 }) {
  const has = (x: NonNullable<Outfit["extras"]>[number]) => fit.extras?.includes(x);
  return (
    <group position={[0, -0.188, 0]}>
      {has("bracelet") && side > 0 && Array.from({ length: 11 }, (_, i) => <Ball key={i} s={0.0065} p={[Math.sin(i * 0.571) * 0.03, 0, Math.cos(i * 0.571) * 0.031]} c={i % 4 ? "#2f8f8f" : "#d9b56b"} rough={0.3} />)}
      {has("bangles") && [0, 0.011, 0.022].map((y) => <Ring key={y} s={[0.033, 0.0028]} p={[0, y, 0]} r={[Math.PI / 2, 0, 0]} {...brass} />)}
      {has("watch") && side > 0 && <><Ring s={[0.0285, 0.006]} r={[Math.PI / 2, 0, 0]} c="#3a2a22" rough={0.6} /><Cyl s={[0.015, 0.015, 0.009]} p={[0.032, 0, 0]} r={[0, 0, Math.PI / 2]} {...brass} /></>}
    </group>
  );
}
export const Necklace = ({ fit }: { fit: Outfit }) => fit.extras?.includes("necklace") ? <><Ring s={[0.066, 0.0022]} p={[0, 0.338, 0.02]} r={[1.05, 0, 0]} {...brass} /><Ball s={0.007} p={[0, 0.304, 0.092]} {...brass} /></> : null;

/** Hips. */
export function Hips({ fit }: { fit: Outfit }) {
  if (fit.bottom === "shorts") return <><Loft rings={grow(PELVIS, 1.02)} seg={28} {...denim()} /><Loft rings={[[0.075, 0.143, 0.107], [0.076, 0.147, 0.111], [0.118, 0.13, 0.098], [0.119, 0.12, 0.09]]} seg={28} {...denim()} />{[0.095, 0.065, 0.035, 0.005].map((y, i) => <Ball key={y} s={0.0075} p={[0, y, 0.108 + i * 0.0065]} c="#b9ab93" rough={0.25} metal={0.8} />)}{[-1, 1].map((s) => <Strand key={s} pts={[[s * 0.06, 0.07, 0.106], [s * 0.095, 0.045, 0.1], [s * 0.125, 0.04, 0.076]]} w={0.0025} c="#7d9db8" />)}</>;
  const c = fit.bottom === "wide" ? NAVY : fit.bottom === "slim" ? BLACK : fit.bottom === "saree" ? "#17151a" : "#eef0e4";
  return <Loft rings={PELVIS} seg={28} {...plain(c)} />;
}
export const covered = (fit: Outfit) => fit.bottom === "wide" || fit.bottom === "slim";
export function Thigh({ fit }: { fit: Outfit }) {
  if (fit.bottom === "shorts") return <><Loft rings={[[0.04, 0.085, 0.099], [-0.06, 0.09, 0.104], [-0.15, 0.092, 0.1], [-0.151, 0.07, 0.075]]} {...denim()} /><Loft rings={[[-0.125, 0.09, 0.098], [-0.126, 0.097, 0.105], [-0.166, 0.0965, 0.104], [-0.167, 0.075, 0.08]]} c="#c3d6e4" rough={0.95} /></>;
  if (fit.bottom === "wide") return <Loft rings={[[0.04, 0.086, 0.099], [-0.08, 0.094, 0.108], [-0.22, 0.094, 0.102], [-0.36, 0.093, 0.1]]} {...plain(NAVY)} />;
  if (fit.bottom === "slim") return <Loft rings={[[0.04, 0.083, 0.095], [-0.1, 0.081, 0.089], [-0.25, 0.066, 0.071], [-0.36, 0.057, 0.06]]} {...plain(BLACK)} />;
  return null;
}
export function Shin({ fit }: { fit: Outfit }) {
  if (fit.bottom === "wide") return <><Ball s={0.095} k={[1, 1, 1.05]} {...plain(NAVY)} /><Loft rings={[[0, 0.093, 0.1], [-0.14, 0.096, 0.108], [-0.28, 0.1, 0.116, 0, 0.004], [-0.39, 0.103, 0.124, 0, 0.012], [-0.391, 0.085, 0.1, 0, 0.012]]} {...plain(NAVY)} /></>;
  if (fit.bottom === "slim") return <><Ball s={0.0575} {...plain(BLACK)} /><Loft rings={[[0, 0.057, 0.06], [-0.1, 0.055, 0.062, 0, -0.005], [-0.25, 0.047, 0.05], [-0.35, 0.044, 0.048], [-0.351, 0.03, 0.034]]} {...plain(BLACK)} /></>;
  return null;
}
export function Shoe({ fit }: { fit: Outfit }) {
  const { kind, color, sole, accent, socks } = fit.shoes;
  if (kind === "sandal") return <><Box s={[0.078, 0.018, 0.215]} b={0.008} p={[0, -0.04, 0.04]} c={sole} rough={0.7} /><Ball s={0.046} k={[0.78, 0.52, 1.75]} p={[0, -0.016, 0.055]} {...skin} /><Ball s={0.04} k={[0.8, 0.9, 0.95]} p={[0, -0.006, -0.012]} {...skin} />{[0.075, 0.035].map((z) => <Strand key={z} pts={[[-0.037, -0.033, z], [-0.03, 0.0, z], [0, 0.013 + (0.075 - z) * 0.2, z], [0.03, 0.0, z], [0.037, -0.033, z]]} w={0.0065} c={color} rough={0.4} />)}<Ball s={0.007} p={[0, 0.016, 0.075]} c={accent} {...chrome} /></>;
  return (
    <>
      <Loft rings={[[-0.05, 0.043, 0.115], [-0.045, 0.048, 0.122], [-0.018, 0.047, 0.12], [-0.012, 0.043, 0.114]]} seg={26} p={[0, 0, 0.042]} c={sole} rough={0.6} />
      <Ball s={0.05} k={[0.84, 0.72, 1.4]} p={[0, -0.006, 0.08]} c={color} rough={0.55} /><Ball s={0.05} k={[0.8, 0.95, 1.02]} p={[0, 0.006, -0.012]} c={color} rough={0.55} /><Ball s={0.045} k={[0.78, 0.9, 1.2]} p={[0, 0.012, 0.03]} c={color} rough={0.55} />
      {[-1, 1].map((s) => <Strand key={s} pts={[[s * 0.036, -0.008, 0.085], [s * 0.043, 0.012, 0.045], [s * 0.04, 0.0, 0]]} w={0.006} c={accent} rough={0.5} />)}
      {[0.066, 0.05, 0.034].map((z, i) => <Strand key={z} pts={[[-0.022, 0.022 + i * 0.008, z], [0, 0.034 + i * 0.008, z], [0.022, 0.022 + i * 0.008, z]]} w={0.0038} c="#ffffff" />)}
      <Loft rings={[[0.03, 0.034, 0.038], [socks ? 0.085 : 0.045, 0.033, 0.037], [socks ? 0.086 : 0.046, 0.026, 0.03]]} c={socks ?? "#f7f2ea"} rough={0.95} />
    </>
  );
}

/** Rest shape of a skirt: [distance down the leg, half width, half depth]. */
const SKIRTS: Record<"saree" | "dress", [number, number, number][]> = {
  saree: [[-0.145, 0.127, 0.096], [-0.1, 0.146, 0.112], [-0.03, 0.166, 0.134], [0.06, 0.172, 0.138], [0.16, 0.168, 0.13], [0.26, 0.162, 0.122], [0.36, 0.158, 0.118], [0.46, 0.158, 0.122], [0.56, 0.162, 0.13], [0.66, 0.168, 0.14], [0.735, 0.174, 0.148]],
  dress: [[-0.145, 0.127, 0.096], [-0.1, 0.146, 0.112], [-0.03, 0.17, 0.138], [0.06, 0.185, 0.152], [0.15, 0.196, 0.16], [0.24, 0.206, 0.167], [0.33, 0.214, 0.172], [0.41, 0.222, 0.178]],
};
const THIGH = 0.36, SEG = 40, ease = (t: number) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/** Cloth that follows both legs: each ring sits between them and widens as they part, whatever the pose. */
export function Skirt({ kind, joints }: { kind: "saree" | "dress"; joints: RefObject<Record<Joint, THREE.Group>> }) {
  const rings = SKIRTS[kind];
  const g = useMemo(() => {
    const b = new THREE.BufferGeometry(), idx: number[] = [], uv: number[] = [], len = rings[rings.length - 1][0] - rings[0][0];
    rings.forEach(([d], r) => { for (let i = 0; i <= SEG; i++) { uv.push((i / SEG) * (kind === "saree" ? 2 : 1.5), 1 - (d - rings[0][0]) / len); if (r && i < SEG) { const a = (r - 1) * (SEG + 1) + i, c = a + SEG + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); } } });
    b.setAttribute("position", new THREE.BufferAttribute(new Float32Array(rings.length * (SEG + 1) * 3), 3));
    b.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); b.setIndex(idx);
    return b;
  }, [rings, kind]);
  const m = useMemo(() => mat("#ffffff", { ...(kind === "saree" ? { ...cloth(tex.saree()), rough: 0.7 } : blossom()), side: THREE.DoubleSide }), [kind]);
  useFrame(() => {
    const j = joints.current, p = g.attributes.position as THREE.BufferAttribute;
    if (!j?.legL || !j.kneeL) return;
    const leg = (s: 1 | -1, d: number) => {
      const h = s > 0 ? j.legL.rotation : j.legR.rotation, k = (s > 0 ? j.kneeL : j.kneeR).rotation.x, a = h.x, t = Math.min(d, THIGH), u = Math.max(0, d - THIGH), b = a + k;
      return { x: s * 0.077 + d * Math.sin(h.z), y: -0.03 - t * Math.cos(a) - u * Math.cos(b), z: -t * Math.sin(a) - u * Math.sin(b), o: a + k * ease((d - THIGH + 0.09) / 0.18) };
    };
    rings.forEach(([d, rx, rz], r) => {
      const w = ease((d + 0.03) / 0.13), dd = Math.max(0, d), l = leg(1, dd), q = leg(-1, dd);
      const o = ((l.o + q.o) / 2) * w, ny = -Math.sin(o), nz = Math.cos(o);
      const cy = d > 0 ? (l.y + q.y) / 2 : -0.03 - d, cz = ((l.z + q.z) / 2) * w;
      const apart = (Math.abs((l.y - q.y) * ny + (l.z - q.z) * nz) / 2) * w, wide = Math.max(0, (Math.abs(l.x - q.x) - 0.154) / 2) * w;
      for (let i = 0; i <= SEG; i++) {
        const a = (i / SEG) * Math.PI * 2, front = Math.max(0, Math.cos(a));
        // pressed pleats down the front of a saree, soft folds all round a dress
        const fold = kind === "saree" ? 0.007 * Math.cos(a * 26) * front ** 6 * ease(d / 0.12) : 0.007 * Math.cos(a * 11) * ease(d / 0.35);
        const n = Math.cos(a) * (rz + apart + fold);
        p.setXYZ(r * (SEG + 1) + i, Math.sin(a) * (rx + wide + fold), cy + n * ny, cz + n * nz);
      }
    });
    p.needsUpdate = true;
    g.computeVertexNormals();
  }, -1.5);
  return <mesh geometry={g} material={m} castShadow receiveShadow frustumCulled={false} />;
}

/** The saree's end: across the chest, over the left shoulder, down the back. */
function Pallu() {
  const g = geo("pallu", () => {
    const path: [number, number, number, number][] = [[-0.12, 0.0, 0.1, 0.085], [-0.055, 0.1, 0.12, 0.09], [0.015, 0.2, 0.135, 0.085], [0.066, 0.29, 0.118, 0.07], [0.09, 0.362, 0.05, 0.058], [0.094, 0.384, -0.015, 0.056], [0.09, 0.33, -0.095, 0.06], [0.082, 0.2, -0.128, 0.072], [0.078, 0.03, -0.135, 0.082], [0.076, -0.16, -0.158, 0.09], [0.076, -0.36, -0.168, 0.094]];
    const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x, y, z))), L = 48, W = 8;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
    for (let i = 0; i <= L; i++) {
      const u = i / L, f = u * (path.length - 1), k = Math.min(path.length - 2, Math.floor(f)), half = path[k][3] + (path[k + 1][3] - path[k][3]) * (f - k);
      curve.getPoint(u, P); curve.getTangent(u, T); N.set(P.x * 0.4, Math.max(0, P.y - 0.3) * 1.6, P.z).normalize(); B.crossVectors(T, N).normalize();
      for (let j = 0; j <= W; j++) {
        const s = (j / W) * 2 - 1, x = P.x + B.x * s * half, y = P.y + B.y * s * half;
        let z = P.z + B.z * s * half;
        // keep it lying on the body
        if (y < 0.34) { const d = depthAt(x, Math.max(-0.03, y), 1.1) + 0.006 + 0.003 * Math.sin(s * 11); if (P.z > 0) z = Math.max(d, z * 0.35 + d * 0.65); else z = Math.min(-d, z); }
        pos.push(x, y, z); uv.push(j / W, 1 - u);
      }
    }
    for (let i = 0; i < L; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + W + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); return q;
  });
  return <mesh geometry={g} material={mat("#ffffff", { ...cloth(tex.pallu()), rough: 0.7, side: THREE.DoubleSide })} castShadow receiveShadow />;
}
