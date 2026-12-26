import * as THREE from "three";
import { Batch } from "../lib/Batch";
import { chrome, mat } from "../lib/materials";
import { Ball, Box, Cyl, Ring, Strand, type V3 } from "../lib/primitives";
import { tex } from "../lib/textures";
import { capGeo, curtainGeo } from "./headShape";

const strand = () => ({ c: "#ffffff", map: tex.hair(true), rough: 0.5, metal: 0.05 });
const sheet = () => mat("#ffffff", { map: tex.hair(), rough: 0.5, metal: 0.05, side: THREE.DoubleSide });
const mirror = (pts: V3[]): V3[] => pts.map(([x, y, z]) => [-x, y, z]);
const S = ({ pts, w, taper = 0.7 }: { pts: V3[]; w: number; taper?: number }) => <Strand pts={pts} w={w} taper={taper} {...strand()} />;

/** One wavy lock hanging at angle `a` (0 = front). */
const lock = (a: number, len: number, r = 0.176, top = 0.09): V3[] => Array.from({ length: 6 }, (_, i) => {
  const v = i / 5, q = r + 0.02 * Math.sin(v * 2.6) + (i ? 0.011 * Math.sin(v * len * 36 + a * 5) : 0), t = a + 0.07 * Math.sin(v * 7 + a * 3);
  if (!i) return [Math.sin(a) * 0.128, top + 0.03, Math.cos(a) * 0.128 - 0.012];
  return [Math.sin(t) * q, top - v * len, Math.cos(t) * q - 0.012];
});
/** Wispy fringe hair, falling from the hairline to just above the brows. */
const wisps: [from: number, to: number, y: number, w: number][] = [[-0.06, -0.108, 0.022, 0.012], [-0.04, -0.078, 0.04, 0.0085], [-0.024, -0.056, 0.05, 0.01], [-0.006, -0.022, 0.047, 0.008], [0.006, 0.012, 0.056, 0.0095], [0.026, 0.046, 0.044, 0.0085], [0.044, 0.07, 0.05, 0.01], [0.062, 0.108, 0.02, 0.013]];
const Fringe = () => wisps.map(([a, b, y, w], i) => { const z = (x: number, q: number) => Math.sqrt(Math.max(0, 1 - (x / 0.155) ** 2 - (q / 0.181) ** 2)) * 0.16; return <S key={i} w={w} pts={[[a, 0.128, z(a, 0.128) + 0.012], [(a + b) / 2, 0.095, z((a + b) / 2, 0.095) + 0.014], [b, y, z(b, y) + 0.008]]} taper={0.8} />; });
/** Face-framing pieces from the parting past the cheek. */
const frame = (len: number, out = 0): V3[] => [[0.03, 0.15, 0.098], [0.098, 0.112, 0.118], [0.146 + out, 0.03, 0.096], [0.156 + out, -0.06, 0.078], [0.142 + out, -0.06 - len * 0.5, 0.078], [0.15 + out, -0.06 - len, 0.07]];

function Waves() {
  return (
    <>
      <mesh geometry={capGeo(0.05, 0.6)} material={sheet()} castShadow /><mesh geometry={curtainGeo(0.37, 0.98)} material={sheet()} castShadow />
      {[1.02, 1.35, 1.8, 2.3, 2.8].flatMap((a, i) => [a, -a - 0.1].map((q, j) => <S key={`${i}${j}`} pts={lock(q, 0.35 + ((i + j) % 3) * 0.025)} w={0.03} />))}
      <S pts={frame(0.17)} w={0.026} /><S pts={mirror(frame(0.2))} w={0.026} /><Fringe />
    </>
  );
}

function HalfUp() {
  return (
    <>
      <mesh geometry={capGeo(0.045, 0.6)} material={sheet()} castShadow /><mesh geometry={curtainGeo(0.5, 1.5, 1.1, 0.03)} material={sheet()} castShadow />
      {[1.75, 2.2, 2.7, 3.2, -2.6, -2.1].map((a, i) => <S key={a} pts={lock(a, 0.48 + (i % 3) * 0.03, 0.166)} w={0.032} />)}
      {/* the part that falls over her left shoulder */}
      {[0, 1, 2].map((i) => <S key={i} w={0.034 - i * 0.005} pts={[[0.13, 0.02, -0.05 + i * 0.02], [0.162, -0.08, -0.01 + i * 0.025], [0.15 - i * 0.02, -0.19, 0.07 + i * 0.015], [0.125 - i * 0.02, -0.31, 0.125 + i * 0.008], [0.135 - i * 0.022, -0.42, 0.135], [0.115 - i * 0.02, -0.52 + i * 0.03, 0.13]]} />)}
      <S pts={frame(0.1, -0.004)} w={0.012} /><S pts={mirror(frame(0.13, -0.002))} w={0.013} /><Fringe />
      <group position={[0, 0.075, -0.172]}><Ball s={0.032} k={[1.5, 1, 0.8]} {...strand()} /><Ring s={[0.026, 0.01]} r={[0.2, 0, 0]} c="#8c3b3b" rough={0.8} /></group>
    </>
  );
}

function SidePart() {
  const over: V3[] = [[-0.05, 0.172, 0.07], [0.03, 0.166, 0.115], [0.11, 0.115, 0.12], [0.158, 0.02, 0.092], [0.166, -0.09, 0.075], [0.148, -0.2, 0.085]];
  const near: V3[] = [[-0.056, 0.17, 0.07], [-0.115, 0.125, 0.092], [-0.156, 0.03, 0.07], [-0.168, -0.08, 0.055], [-0.15, -0.19, 0.07]];
  return (
    <>
      <mesh geometry={capGeo(0.055, 0.58, -0.36)} material={sheet()} castShadow /><mesh geometry={curtainGeo(0.31, 1.05)} material={sheet()} castShadow />
      {[1.1, 1.5, 2, 2.5, 3].flatMap((a, i) => [a, -a].map((q, j) => <S key={`${i}${j}`} pts={lock(q, 0.28 + ((i + j) % 3) * 0.02)} w={0.031} />))}
      <S pts={over} w={0.034} taper={0.55} /><S pts={near} w={0.028} taper={0.6} /><S pts={[[-0.045, 0.168, 0.085], [0.02, 0.142, 0.132], [0.082, 0.09, 0.133], [0.12, 0.035, 0.112]]} w={0.024} />
    </>
  );
}

const sweep: V3[] = [[0.02, 0.142, 0.112], [0.055, 0.166, 0.07], [0.07, 0.172, 0], [0.045, 0.155, -0.09]];
function Updo() {
  return (
    <>
      <mesh geometry={capGeo(0.025, 0.6)} material={sheet()} castShadow />
      <S pts={frame(0.12)} w={0.015} /><S pts={mirror(frame(0.08))} w={0.017} /><S pts={[[0.05, 0.16, 0.08], [0.125, 0.1, 0.092], [0.158, 0, 0.06], [0.15, -0.09, 0.06]]} w={0.009} />
      <S pts={sweep} w={0.034} taper={0.6} /><S pts={mirror(sweep)} w={0.034} taper={0.6} /><S pts={[[0, 0.148, 0.112], [0.004, 0.18, 0.05], [0, 0.182, -0.05]]} w={0.03} taper={0.6} />
      <group position={[0, 0.12, -0.14]} rotation={[-0.85, 0, 0]}>
        <Ball s={0.078} k={[1.12, 0.74, 1.05]} {...strand()} /><Ring s={[0.052, 0.03]} p={[0, 0.02, 0]} r={[Math.PI / 2 + 0.2, 0, 0]} {...strand()} /><Ring s={[0.03, 0.022]} p={[0.012, 0.042, 0]} r={[Math.PI / 2 - 0.25, 0.2, 0]} {...strand()} />
        {[0.4, 1.7, 3.1, 4.4, 5.5].map((a, i) => { const x = Math.sin(a), z = Math.cos(a); return <S key={a} w={0.009} taper={0.8} pts={[[x * 0.05, 0.03, z * 0.05], [x * 0.095, 0.045 + (i % 2) * 0.02, z * 0.09], [x * 0.125, 0.01 + (i % 3) * 0.02, z * 0.115]]} />; })}
        {/* claw clip */}
        {[-1, 1].map((k) => <Box key={k} s={[0.12, 0.018, 0.02]} b={0.008} p={[0, 0.05, k * 0.03]} r={[k * 0.5, 0, 0]} c="#7a4526" rough={0.2} />)}{[-0.045, -0.015, 0.015, 0.045].map((x) => <Cyl key={x} s={[0.005, 0.003, 0.05]} p={[x, 0.032, 0.052]} r={[0.5, 0, 0]} c="#7a4526" rough={0.2} seg={6} />)}
      </group>
    </>
  );
}

function Clip({ p, r, c }: { p: V3; r: V3; c: string }) {
  return <group position={p} rotation={r}>{[[0.018, 0.011, 0.021], [-0.018, 0.011, 0.021], [0.013, -0.012, 0.014], [-0.013, -0.012, 0.014]].map(([x, y, s], i) => <Ball key={i} s={s} k={[1, 0.8, 0.25]} p={[x, y, 0]} c={c} rough={0.2} />)}</group>;
}
function Buns() {
  return (
    <>
      <mesh geometry={capGeo(0.02, 0.6)} material={sheet()} castShadow /><S pts={frame(0.08)} w={0.013} /><S pts={mirror(frame(0.08))} w={0.013} /><Fringe />
      {[1, -1].map((s) => <group key={s} position={[s * 0.108, 0.168, -0.03]} rotation={[0, 0, -s * 0.6]}><Ball s={0.064} k={[1, 0.85, 1]} {...strand()} /><Ring s={[0.042, 0.026]} p={[0, 0.02, 0]} r={[Math.PI / 2, 0, 0]} {...strand()} /><Ring s={[0.048, 0.01]} p={[0, -0.038, 0]} r={[Math.PI / 2, 0, 0]} c="#b5482f" rough={0.5} /></group>)}
      <Clip p={[0.104, 0.112, 0.118]} r={[-0.5, 0.6, -0.4]} c="#d9a441" /><Clip p={[-0.104, 0.112, 0.118]} r={[-0.5, -0.6, 0.4]} c="#7fa89c" />
    </>
  );
}

const styles = { waves: Waves, halfup: HalfUp, side: SidePart, updo: Updo, buns: Buns } as Record<string, () => React.JSX.Element>;
export function Hair({ style }: { style: string }) {
  const Style = styles[style] ?? Waves;
  return <Batch key={style}><Style />{[1, -1].map((s) => <Ball key={s} s={0.008} p={[s * 0.16, -0.05, 0.004]} c="#d9b56b" {...chrome} />)}</Batch>;
}
