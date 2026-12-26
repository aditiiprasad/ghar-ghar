import { books } from "@/config/books";
import { Tome } from "../../decor/Bookcase";
import { Batch } from "../../lib/Batch";
import { brass, cloth, laminate, steel, teak, walnut } from "../../lib/finishes";
import { Ball, Box, Cyl, Loft, Ring, Strand } from "../../lib/primitives";
import { paint } from "../../lib/textures";
import { PotPlant } from "../../outdoors/plants";

/** The whole wall: cupboards below, three open shelves, lofts above. Faces +z, centred on x = 0. */
export const LIB_W = 7.5, LIB_D = 0.36;
const BAYS = 5, BW = LIB_W / BAYS, rows = [0.92, 1.36, 1.8], TOP = 2.24;
const plainCloth = ["#7a4a34", "#4f5f55", "#8d7a5c", "#5b3a3a", "#39495a", "#a0866a", "#6b5a72", "#c9b893", "#2f3b36", "#94573c", "#b9a98c", "#47392f"];
const at = (bay: number) => -LIB_W / 2 + BW * (bay + 0.5);

/** Small repeatable randomness, so the shelves look lived-in but never reshuffle. */
const dice = (seed: number) => { let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };

/** One compartment: her books first, unnamed notebooks and old volumes leaning on them, one object. */
function Compartment({ x, y, mine, seed }: { x: number; y: number; mine: number[]; seed: number }) {
  const r = dice(seed), out: React.ReactNode[] = [], end = BW / 2 - 0.05;
  let u = -end;
  const plain = (n: number) => { for (let i = 0; i < n && u < end - 0.05; i++) { const t = 0.016 + r() * 0.026, h = 0.2 + r() * 0.13; out.push(<Box key={`n${u}`} s={[t, h, 0.17 + r() * 0.04]} b={0} p={[u + t / 2, h / 2, -0.03]} c={plainCloth[Math.floor(r() * plainCloth.length)]} rough={0.9} />); u += t + 0.001; } };
  const piled = seed % 3 === 1 ? mine.slice(-2) : [], standing = piled.length ? mine.slice(0, -2) : mine;
  plain(2 + Math.floor(r() * 5));
  standing.forEach((i, n) => { const t = 0.046 + r() * 0.022, h = 0.27 + r() * 0.08, last = n === standing.length - 1 && seed % 2 === 0; out.push(<Tome key={`b${i}`} i={i} p={[u + t / 2 + (last ? 0.02 : 0), 0, 0.03]} h={h} t={t} lean={last ? 0.1 : 0} />); u += t + 0.002 + (last ? 0.05 : 0); });
  if (piled.length) { let top = 0; piled.forEach((i, n) => { const t = 0.05 + n * 0.006; out.push(<Tome key={`p${i}`} i={i} flat p={[u + 0.17, top, 0.03]} h={0.29 - n * 0.02} t={t} turn={(r() - 0.5) * 0.16} />); top += t; }); u += 0.35; }
  else plain(4 + Math.floor(r() * 5));
  const o = u + 0.12;
  if (o < end - 0.07) out.push(<Thing key="thing" kind={seed % 9} x={o} />);
  u = Math.max(u, o + 0.1);
  if (u < end - 0.2) { u = Math.max(u, end - 0.36); plain(14); }
  return <group position={[x, y, 0.02]}>{out}</group>;
}

/** Objects between the books. No photographs in here: this is the working room. */
function Thing({ kind, x }: { kind: number; x: number }) {
  return (
    <group position={[x, 0, 0.03]}>
      {kind === 0 && <PotPlant p={[0, 0, 0]} k={0.36} pot="#b5673f" />}
      {kind === 1 && <Loft rings={[[0, 0.04, 0.04], [0.05, 0.062, 0.062], [0.11, 0.045, 0.045], [0.16, 0.022, 0.022], [0.18, 0.03, 0.03]]} c="#3f6b63" rough={0.25} />}
      {kind === 2 && <><Cyl s={[0.045, 0.058, 0.018]} p={[0, 0.009, 0]} {...brass} /><Cyl s={[0.007, 0.007, 0.07]} p={[0, 0.045, 0]} {...brass} /><Ball s={0.082} p={[0, 0.16, 0]} c="#6d97a3" rough={0.35} /><Ball s={0.0833} k={[0.7, 0.55, 1]} p={[0.012, 0.18, 0]} c="#a3a56b" rough={0.6} /><Ring s={[0.096, 0.005]} p={[0, 0.16, 0]} r={[0.2, 0.5, 0.3]} {...brass} /></>}
      {kind === 3 && <><Box s={[0.18, 0.13, 0.17]} b={0.006} p={[0, 0.065, 0]} c="#c9a870" rough={0.95} /><Box s={[0.19, 0.03, 0.18]} b={0.006} p={[0, 0.14, 0]} c="#b98a55" rough={0.95} /><Box s={[0.07, 0.03, 0.004]} b={0} p={[0, 0.07, 0.087]} c="#f3e8cf" /></>}
      {kind === 4 && <group rotation={[0, 0.5, 0]}>{[[-0.05, 0.034], [0.05, 0.034], [-0.05, -0.034], [0.05, -0.034]].map(([a, b], i) => <Cyl key={i} s={[0.018, 0.02, 0.07]} p={[a, 0.035, b]} c="#8a5a3a" rough={0.4} seg={10} />)}<Ball s={0.078} k={[1.1, 0.8, 0.8]} p={[0, 0.11, 0]} c="#8a5a3a" rough={0.4} /><Ball s={0.048} p={[0.095, 0.135, 0]} c="#8a5a3a" rough={0.4} />{[-1, 1].map((k) => <Ball key={k} s={0.04} k={[0.4, 1.1, 0.9]} p={[0.073, 0.14, k * 0.046]} c="#74482c" rough={0.4} />)}<Cyl s={[0.017, 0.01, 0.1]} p={[0.142, 0.085, 0]} r={[0, 0, 0.2]} c="#8a5a3a" seg={10} /></group>}
      {kind === 5 && <><Box s={[0.14, 0.085, 0.06]} b={0.01} p={[0, 0.043, 0]} c="#2b2624" rough={0.5} /><Box s={[0.14, 0.024, 0.062]} b={0.006} p={[0, 0.084, 0]} c="#c9c6bf" rough={0.25} metal={0.8} /><Cyl s={[0.028, 0.03, 0.045]} p={[0, 0.042, 0.048]} r={[Math.PI / 2, 0, 0]} c="#1b1817" rough={0.2} /></>}
      {kind === 6 && [0, 1, 2, 3].map((i) => <Box key={i} s={[0.034, 0.26, 0.2]} b={0.004} p={[-0.06 + i * 0.038, 0.13, 0]} c={["#c67f5e", "#efe4cf", "#3f6b63", "#d9a441"][i]} rough={0.9} />)}
      {kind === 7 && <><Cyl s={[0.05, 0.045, 0.1]} p={[0, 0.05, 0]} c="#e6d3b5" rough={0.5} />{[0, 1, 2, 3, 4].map((i) => <Cyl key={i} s={[0.004, 0.004, 0.2]} p={[-0.02 + i * 0.01, 0.16, 0]} r={[0.1 * i - 0.2, 0, 0.12 * i - 0.24]} c={["#b5482f", "#d9a441", "#3f6b63", "#2b3f7a", "#8a5a3a"][i]} seg={6} />)}</>}
      {kind === 8 && <><Box s={[0.05, 0.16, 0.1]} b={0.01} p={[0, 0.08, 0]} c="#b9b3a6" rough={0.9} /><Ball s={0.045} p={[0, 0.19, 0]} c="#b9b3a6" rough={0.9} /></>}
    </group>
  );
}

const Handle = ({ x, y }: { x: number; y: number }) => <Strand pts={[[x, y - 0.07, LIB_D / 2 + 0.012], [x + 0.008, y - 0.045, LIB_D / 2 + 0.04], [x + 0.012, y, LIB_D / 2 + 0.046], [x + 0.008, y + 0.045, LIB_D / 2 + 0.04], [x, y + 0.07, LIB_D / 2 + 0.012]]} w={0.007} {...steel} />;
const dots = () => paint("polka", 256, 256, (c, w, h) => { c.fillStyle = "#3f7a58"; c.fillRect(0, 0, w, h); c.fillStyle = "#f1ead6"; for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { c.beginPath(); c.arc(i * 64 + 32 + (j % 2) * 32, j * 64 + 32, 12, 0, 7); c.fill(); } }, true);

export function Library() {
  const wood = laminate(), edge = walnut();
  // Every open compartment except the window seat's lowest one.
  const cells = rows.flatMap((y, j) => Array.from({ length: BAYS }, (_, b) => ({ y, x: at(b), b, j }))).filter((c) => !(c.b === 2 && c.j === 0)).sort((p, q) => q.y - p.y || p.x - q.x);
  const share = (n: number) => { const a = Math.round((n * books.length) / cells.length), b = Math.round(((n + 1) * books.length) / cells.length); return Array.from({ length: b - a }, (_, i) => a + i); };
  return (
    <Batch>
      <Box s={[LIB_W, 2.7, 0.025]} b={0} p={[0, 1.35, -LIB_D / 2 + 0.012]} {...edge} />
      {Array.from({ length: BAYS + 1 }, (_, i) => <Box key={i} s={[0.04, 2.7, LIB_D]} b={0.004} p={[Math.max(-LIB_W / 2 + 0.02, Math.min(LIB_W / 2 - 0.02, -LIB_W / 2 + i * BW)), 1.35, 0]} {...wood} />)}
      {[...rows, TOP].map((y) => <Box key={y} s={[LIB_W, 0.035, LIB_D]} b={0.004} p={[0, y - 0.0175, 0]} {...wood} />)}
      <Box s={[LIB_W + 0.04, 0.05, LIB_D + 0.05]} b={0.008} p={[0, 2.72, 0.01]} {...edge} /><Box s={[LIB_W, 0.09, LIB_D - 0.05]} b={0} p={[0, 0.045, -0.02]} c="#2b2321" />
      {/* cupboards below and lofts above, with curved chrome handles */}
      {Array.from({ length: BAYS }, (_, b) => [-1, 1].map((k) => (
        <group key={`${b}${k}`} position={[at(b) + (k * BW) / 4, 0, 0]}>
          {b !== 2 && <><Box s={[BW / 2 - 0.03, 0.76, 0.024]} b={0.006} p={[0, 0.49, LIB_D / 2]} {...wood} /><Handle x={-k * (BW / 4 - 0.07)} y={0.66} /></>}
          <Box s={[BW / 2 - 0.03, 0.41, 0.024]} b={0.006} p={[0, TOP + 0.24, LIB_D / 2]} {...wood} /><Handle x={-k * (BW / 4 - 0.07)} y={TOP + 0.15} />
        </group>)))}
      {/* reading seat in the middle bay */}
      <Box s={[BW - 0.04, 0.36, 0.5]} b={0.01} p={[0, 0.21, 0.08]} {...wood} /><Box s={[BW - 0.1, 0.1, 0.5]} b={0.045} p={[0, 0.44, 0.08]} {...cloth(dots())} /><Box s={[BW - 0.06, 0.4, 0.02]} b={0.004} p={[0, 0.7, -LIB_D / 2 + 0.03]} {...teak()} />
      <Box s={[0.36, 0.32, 0.12]} b={0.055} p={[-0.48, 0.66, -0.04]} r={[-0.22, 0.12, 0.05]} c="#d9a441" rough={1} /><Box s={[0.34, 0.3, 0.12]} b={0.055} p={[0.5, 0.65, -0.04]} r={[-0.22, -0.15, -0.06]} c="#b5482f" rough={1} />
      <Box s={[BW - 0.12, 0.01, 0.014]} b={0} p={[0, 1.318, 0.12]} c="#ffdf9e" glow={1.1} />
      {rows.map((y) => [0, 1, 3, 4].map((b) => <Box key={`${y}${b}`} s={[BW - 0.12, 0.006, 0.01]} b={0} p={[at(b), y + 0.4, 0.13]} c="#ffdf9e" glow={0.8} />))}
      {cells.map((c, n) => <Compartment key={n} x={c.x} y={c.y} mine={share(n)} seed={n + 1} />)}
      {/* rolling ladder on a brass rail */}
      <Cyl s={[0.012, 0.012, LIB_W - 0.1]} p={[0, 2.2, LIB_D / 2 + 0.05]} r={[0, 0, Math.PI / 2]} {...brass} seg={8} />
      <group position={[-2.25, 0, LIB_D / 2 + 0.3]} rotation={[-0.112, 0, 0]}>{[-0.2, 0.2].map((x) => <group key={x}><Box s={[0.04, 2.24, 0.055]} b={0.006} p={[x, 1.13, 0]} {...teak()} /><Cyl s={[0.035, 0.035, 0.025]} p={[x, 0.03, 0.02]} r={[0, 0, Math.PI / 2]} c="#2b2624" /></group>)}{[0.3, 0.6, 0.9, 1.2, 1.5, 1.8].map((y) => <Box key={y} s={[0.4, 0.026, 0.08]} b={0.004} p={[0, y, 0]} {...teak()} />)}</group>
    </Batch>
  );
}
