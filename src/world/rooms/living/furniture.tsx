
import * as THREE from "three";
import { brass, cloth, DARK_WOOD, glass, honey, sheesham, teak, walnut } from "../../lib/finishes";
import { chrome, mat } from "../../lib/materials";
import { Ball, Box, Cyl, geo, Loft, Ring, Star, Strand } from "../../lib/primitives";
import { paint, starPath, tex } from "../../lib/textures";
import { Tome } from "../../decor/Bookcase";

/** A relief carving: lotus in the middle, vines to the sides. */
const carving = () => paint("carving", 1024, 160, (c, w, h) => {
  c.fillStyle = "#6a3a23"; c.fillRect(0, 0, w, h);
  const cut = (dx: number, dy: number, col: string) => {
    c.save(); c.translate(dx, dy); c.strokeStyle = c.fillStyle = col; c.lineWidth = 9; c.lineCap = "round";
    for (const s of [-1, 1]) {
      c.beginPath(); for (let i = 0; i <= 60; i++) { const x = w / 2 + s * (90 + i * 6.4), y = h / 2 + Math.sin(i / 5) * 30; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
      for (let i = 0; i < 12; i++) { const x = w / 2 + s * (108 + i * 32), y = h / 2 + (i % 2 ? -34 : 34); c.beginPath(); c.ellipse(x, y, 17, 9, s * (i % 2 ? 0.7 : -0.7), 0, 7); c.fill(); }
    }
    for (let i = 0; i < 9; i++) { c.save(); c.translate(w / 2, h / 2 + 34); c.rotate((i - 4) * 0.36); c.beginPath(); c.ellipse(0, -48, 13, 40, 0, 0, 7); c.fill(); c.restore(); }
    starPath(c, w / 2, h / 2 + 30, 20, 0.6, 8); c.fill(); c.restore();
  };
  cut(4, 5, "#33190e"); cut(-2, -3, "#a5684a"); cut(0, 0, "#82492d");
  c.strokeStyle = "#33190e"; c.lineWidth = 7; c.strokeRect(6, 6, w - 12, h - 12);
});

/** Turned wooden post: beads and a tapered foot. */
const Post = ({ x, z, h, y = 0, k = 1 }: { x: number; z: number; h: number; y?: number; k?: number }) => (
  <Loft rings={[[0, 0.02 * k, 0.02 * k], [0.05, 0.034 * k, 0.034 * k], [0.09, 0.022 * k, 0.022 * k], [0.12, 0.036 * k, 0.036 * k], [h - 0.09, 0.034 * k, 0.034 * k], [h - 0.06, 0.024 * k, 0.024 * k], [h - 0.03, 0.036 * k, 0.036 * k], [h, 0.03 * k, 0.03 * k]]} seg={14} p={[x, y, z]} {...sheesham()} />
);

/** Carved sheesham sofa with sprigged cream cushions, after the one at home. Faces +z. */
export function CarvedSofa({ w }: { w: number }) {
  const wood = sheesham(), n = Math.max(1, Math.round(w / 0.7)), cw = (w - 0.12) / n, half = w / 2, fabric = cloth(tex.sprig());
  const crest = Array.from({ length: 9 }, (_, i): [number, number, number] => { const u = i / 4 - 1; return [u * (half - 0.03), 0.98 + (1 - u * u) * (w > 1 ? 0.13 : 0.09), -0.36]; });
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Post x={s * (half - 0.03)} z={0.34} h={0.64} /><Post x={s * (half - 0.03)} z={-0.34} h={1.02} />
          {/* scrolled arm */}
          <Strand pts={[[s * (half - 0.03), 0.78, -0.33], [s * (half - 0.03), 0.7, -0.05], [s * (half - 0.03), 0.665, 0.25], [s * (half - 0.03), 0.64, 0.4], [s * (half - 0.03), 0.575, 0.42]]} w={0.036} {...wood} />
          <Ball s={0.045} p={[s * (half - 0.03), 0.585, 0.41]} {...wood} />
          {[-0.18, -0.05, 0.08, 0.21].map((z) => <Cyl key={z} s={[0.012, 0.016, 0.3]} p={[s * (half - 0.03), 0.52, z]} {...wood} seg={8} />)}
        </group>
      ))}
      <Box s={[w - 0.06, 0.13, 0.05]} b={0.015} p={[0, 0.3, 0.345]} {...wood} /><Box s={[w - 0.1, 0.05, 0.68]} b={0.01} p={[0, 0.32, 0]} {...wood} />
      <mesh geometry={geo(`apron${w}`, () => new THREE.PlaneGeometry(w - 0.16, 0.11))} material={mat("#ffffff", { map: carving(), rough: 0.4 })} position={[0, 0.3, 0.372]} receiveShadow />
      <Box s={[w - 0.08, 0.06, 0.05]} b={0.015} p={[0, 0.5, -0.36]} {...wood} /><Box s={[w - 0.08, 0.05, 0.045]} b={0.015} p={[0, 0.86, -0.36]} {...wood} />
      <Strand pts={crest} w={0.034} {...wood} />
      <mesh geometry={geo(`crest${w}`, () => new THREE.PlaneGeometry(w - 0.14, w > 1 ? 0.2 : 0.15))} material={mat("#ffffff", { map: carving(), rough: 0.4, side: THREE.DoubleSide })} position={[0, 0.965, -0.345]} castShadow receiveShadow />
      {Array.from({ length: Math.round(w / 0.13) }, (_, i, a = Math.round(w / 0.13)) => <Cyl key={i} s={[0.012, 0.012, 0.34]} p={[(i - (a - 1) / 2) * 0.13, 0.68, -0.37]} {...wood} seg={6} />)}
      {Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * cw; return (
        <group key={i}><Box s={[cw - 0.015, 0.14, 0.66]} b={0.05} p={[x, 0.41, 0.01]} {...fabric} /><Box s={[cw - 0.03, 0.44, 0.13]} b={0.055} p={[x, 0.68, -0.27]} r={[-0.16, 0, 0]} {...fabric} /></group>); })}
      {w > 1 && <><Box s={[0.36, 0.36, 0.13]} b={0.06} p={[-half + 0.27, 0.63, -0.12]} r={[-0.3, 0.35, 0.08]} {...cloth(tex.blockPrint("#8c3a2b", "#e3bd7c"))} /><Box s={[0.34, 0.34, 0.12]} b={0.055} p={[half - 0.28, 0.62, -0.12]} r={[-0.3, -0.4, -0.1]} {...cloth(tex.blockPrint("#5f7f74", "#ead9b2"))} /></>}
    </group>
  );
}

const oval = (a: number, b: number, t: number) => geo(`oval${a}|${b}|${t}`, () => { const g = new THREE.CylinderGeometry(1, 1, t, 56); g.scale(a, 1, b); g.computeVertexNormals(); return g; });

/** Oval glass on a carved wooden base. Long side along x. */
export function CoffeeTable() {
  const wood = honey(), pane = mat(glass.c, glass);
  return (
    <group>
      <mesh geometry={oval(0.56, 0.31, 0.014)} material={pane} position={[0, 0.43, 0]} />
      <mesh geometry={oval(0.565, 0.315, 0.007)} material={mat("#7fa89c", { rough: 0.05, metal: 0.2, opacity: 0.35 })} position={[0, 0.43, 0]} />
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Strand key={`${x}${z}`} pts={[[x * 0.42, 0.42, z * 0.2], [x * 0.46, 0.33, z * 0.22], [x * 0.37, 0.18, z * 0.17], [x * 0.35, 0.07, z * 0.16], [x * 0.41, 0.015, z * 0.2]]} w={0.028} {...wood} />))}
      <Box s={[0.8, 0.05, 0.035]} b={0.012} p={[0, 0.385, 0.2]} {...wood} /><Box s={[0.8, 0.05, 0.035]} b={0.012} p={[0, 0.385, -0.2]} {...wood} />{[-1, 1].map((k) => <Box key={k} s={[0.035, 0.05, 0.4]} b={0.012} p={[k * 0.4, 0.385, 0]} {...wood} />)}
      <mesh geometry={oval(0.36, 0.17, 0.022)} material={mat("#ffffff", { map: tex.timber("#c08a55", "#8a5a30"), rough: 0.4 })} position={[0, 0.15, 0]} castShadow receiveShadow />
      {/* popcorn, books, remote */}
      <Loft rings={[[0.437, 0.06, 0.06], [0.46, 0.1, 0.1], [0.53, 0.14, 0.14], [0.53, 0.13, 0.13], [0.47, 0.09, 0.09]]} p={[-0.3, 0, 0.02]} c="#b5673f" rough={0.3} />
      {Array.from({ length: 18 }, (_, i) => <Ball key={i} s={0.03} p={[-0.3 + Math.sin(i * 2.4) * 0.08, 0.53 + (i % 3) * 0.018, 0.02 + Math.cos(i * 2.4) * 0.08]} c={i % 4 ? "#fff3cf" : "#ffe08a"} seg={7} />)}
      <Tome i={0} flat p={[0.2, 0.437, -0.02]} h={0.24} d={0.17} turn={0.15} /><Tome i={21} flat p={[0.2, 0.483, -0.02]} h={0.21} d={0.15} turn={-0.1} />
      <Box s={[0.05, 0.02, 0.16]} b={0.008} p={[0.02, 0.448, 0.12]} r={[0, 0.5, 0]} c="#2b2624" rough={0.4} />
      <Loft rings={[[0.17, 0.07, 0.05], [0.21, 0.09, 0.07], [0.22, 0.08, 0.06]]} c="#e6d3b5" rough={0.5} />
    </group>
  );
}

const TEAK_LEG = { map: undefined, c: "#a35f31", rough: 0.32 };
/** High-back chair with spindles and a rust cushion. Faces +z. */
function Chair() {
  const wood = teak();
  return (
    <group>
      {[-1, 1].map((s) => <group key={s}><Strand pts={[[s * 0.19, 0, -0.24], [s * 0.19, 0.25, -0.2], [s * 0.19, 0.46, -0.19], [s * 0.185, 0.8, -0.22], [s * 0.175, 1.08, -0.27]]} w={0.02} {...TEAK_LEG} /><Loft rings={[[0, 0.014, 0.014], [0.1, 0.02, 0.02], [0.16, 0.016, 0.016], [0.42, 0.024, 0.024]]} seg={10} p={[s * 0.19, 0, 0.18]} {...TEAK_LEG} /></group>)}
      <Box s={[0.43, 0.04, 0.42]} b={0.015} p={[0, 0.42, 0]} {...wood} /><Box s={[0.41, 0.065, 0.4]} b={0.03} p={[0, 0.465, 0.01]} c="#96452b" rough={0.95} />
      <Box s={[0.38, 0.09, 0.028]} b={0.012} p={[0, 1.03, -0.26]} r={[-0.13, 0, 0]} {...wood} /><Box s={[0.36, 0.035, 0.024]} b={0.01} p={[0, 0.62, -0.202]} {...wood} />
      {[-0.12, -0.06, 0, 0.06, 0.12].map((x) => <Strand key={x} pts={[[x, 0.62, -0.202], [x, 0.8, -0.222], [x, 1, -0.25]]} w={0.008} {...TEAK_LEG} />)}
    </group>
  );
}

/** Oval glass-topped teak dining table, long side along z, six chairs tucked in. */
export function DiningSet() {
  const wood = teak();
  return (
    <group>
      <mesh geometry={oval(0.56, 1.0, 0.045)} material={mat("#ffffff", { map: tex.timber("#9a5b34", "#5f3218"), rough: 0.38 })} position={[0, 0.715, 0]} castShadow receiveShadow />
      <mesh geometry={oval(0.545, 0.985, 0.012)} material={mat("#2c2320", { rough: 0.06, metal: 0.2 })} position={[0, 0.744, 0]} receiveShadow />
      {[-1, 1].map((k) => (
        <group key={k} position={[0, 0, k * 0.55]}>
          {[-1, 1].map((s) => <Strand key={s} pts={[[s * 0.34, 0.7, 0], [s * 0.3, 0.5, 0], [s * 0.18, 0.3, 0], [s * 0.24, 0.12, 0], [s * 0.36, 0.02, 0]]} w={0.034} {...TEAK_LEG} />)}
          <Box s={[0.64, 0.05, 0.07]} b={0.02} p={[0, 0.68, 0]} {...wood} />{[-0.12, 0, 0.12].map((x) => <Cyl key={x} s={[0.012, 0.012, 0.36]} p={[x, 0.48, 0]} {...TEAK_LEG} seg={8} />)}<Box s={[0.4, 0.04, 0.05]} b={0.015} p={[0, 0.3, 0]} {...wood} />
        </group>
      ))}
      <Box s={[0.05, 0.05, 1.1]} b={0.015} p={[0, 0.3, 0]} {...wood} />
      {[[-0.86, -0.42, 1], [-0.86, 0.42, 1], [0.86, -0.42, -1], [0.86, 0.42, -1]].map(([x, z, s], i) => <group key={i} position={[x, 0, z]} rotation={[0, (s * Math.PI) / 2 + (i === 1 ? 0.12 : 0), 0]}><Chair /></group>)}
      <group position={[0, 0, -1.22]}><Chair /></group><group position={[0, 0, 1.22]} rotation={[0, Math.PI - 0.1, 0]}><Chair /></group>
      {/* runner, brass diya bowl with marigolds, plates */}
      <Box s={[0.3, 0.006, 1.5]} b={0} p={[0, 0.753, 0]} {...cloth(tex.blockPrint("#e8d9b8", "#a4552f", "#6f7f5b"))} />
      <Loft rings={[[0.755, 0.07, 0.07], [0.775, 0.05, 0.05], [0.8, 0.11, 0.11], [0.845, 0.15, 0.15], [0.84, 0.135, 0.135], [0.8, 0.08, 0.08]]} {...brass} />
      {Array.from({ length: 11 }, (_, i) => <Ball key={i} s={0.032} k={[1, 0.75, 1]} p={[Math.sin(i * 2.4) * (0.03 + (i % 4) * 0.026), 0.845 + (i % 2) * 0.012, Math.cos(i * 2.4) * (0.03 + (i % 4) * 0.026)]} c={i % 3 ? "#ee9a2a" : "#d9601f"} rough={0.9} seg={8} />)}
      {[[-0.37, -0.42], [-0.37, 0.42], [0.37, -0.42], [0.37, 0.42]].map(([x, z], i) => <group key={i} position={[x, 0.753, z]}><Cyl s={[0.115, 0.08, 0.012]} p={[0, 0.006, 0]} c="#f4ead6" rough={0.2} seg={28} /><Ring s={[0.105, 0.003]} p={[0, 0.013, 0]} r={[Math.PI / 2, 0, 0]} c="#7d9678" /><Cyl s={[0.026, 0.022, 0.085]} p={[0.02 * Math.sign(-x), 0.042, 0.17]} {...chrome} c="#d8d4cc" /></group>)}
    </group>
  );
}

/** The set itself: silver shell, wood cheeks, rabbit ears. Faces +x; the picture is decor/Television. */
export function TvSet() {
  return (
    <>
      <Box s={[0.46, 0.92, 1.1]} b={0.08} p={[0.02, 0, 0]} c="#c9c5bd" rough={0.3} metal={0.35} />{[-1, 1].map((k) => <Box key={k} s={[0.44, 0.84, 0.04]} b={0.015} p={[0.02, 0, k * 0.555]} {...walnut()} />)}
      <Box s={[0.05, 0.72, 0.94]} b={0.024} p={[0.235, 0.07, 0]} c="#2b2624" rough={0.3} />
      {[0, 1, 2].map((i) => <Ball key={i} s={0.024} p={[0.255, -0.37, 0.14 + i * 0.1]} c={["#b5482f", "#d9a441", "#7d9678"][i]} rough={0.2} />)}<Box s={[0.02, 0.05, 0.3]} p={[0.25, -0.37, -0.25]} c="#8f8a80" />
      {[-1, 1].map((k) => <Strand key={k} pts={[[0, 0.45, 0], [0, 0.65, k * 0.18], [0, 0.88, k * 0.34]]} w={0.008} c="#d8d4cc" {...chrome} />)}{[-1, 1].map((k) => <Ball key={k} s={0.018} p={[0, 0.89, k * 0.345]} c="#b5482f" />)}
    </>
  );
}

/** Living-room TV cabinet with the set on it. Faces +x, back against x = 0. */
export function TvUnit() {
  const wood = teak();
  return (
    <group position={[0.34, 0, 0]}>
      <Box s={[0.5, 0.44, 2.2]} b={0.02} p={[-0.05, 0.36, 0]} {...wood} /><Box s={[0.54, 0.035, 2.26]} b={0.01} p={[-0.04, 0.59, 0]} {...walnut()} />
      {[-0.72, 0, 0.72].map((z) => <group key={z}><Box s={[0.022, 0.34, 0.66]} b={0.008} p={[0.205, 0.36, z]} {...honey()} /><Cyl s={[0.01, 0.01, 0.12]} p={[0.232, 0.42, z + 0.22]} {...brass} seg={8} /></group>)}
      {[-1, 1].flatMap((z) => [-1, 1].map((x) => <Cyl key={`${x}${z}`} s={[0.024, 0.016, 0.15]} p={[-0.05 + x * 0.18, 0.07, z * 1]} c={DARK_WOOD} seg={10} />))}
      <group position={[0, 1.12, 0]}><TvSet /></group>
      {/* game console with its pad on the floor, DVDs, a little plant */}
      <Box s={[0.28, 0.09, 0.32]} b={0.02} p={[0.03, 0.65, 0.86]} c="#5f5a68" rough={0.3} /><Cyl s={[0.1, 0.1, 0.012]} p={[0.03, 0.7, 0.86]} c="#77717f" />
      <Strand pts={[[0.17, 0.64, 0.86], [0.27, 0.45, 0.95], [0.32, 0.04, 1.0], [0.55, 0.02, 0.85]]} w={0.007} c="#3a3230" /><Box s={[0.1, 0.035, 0.17]} b={0.015} p={[0.6, 0.03, 0.82]} r={[0, 0.3, 0]} c="#5f5a68" />
      {["#8c3b3b", "#e7d5ae", "#2f3f52", "#7d9678", "#c67f5e"].map((c, i) => <Box key={c} s={[0.14, 0.19, 0.022]} b={0.003} p={[0.03, 0.705, -0.98 + i * 0.026]} r={[i === 4 ? -0.15 : 0, 0, 0]} c={c} />)}
      <Star s={0.05} d={0.02} p={[0.12, 0.66, -0.76]} r={[0, Math.PI / 2, 0]} {...brass} />
    </group>
  );
}
