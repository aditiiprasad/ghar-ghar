import { Ball, Box, Cyl, Plane, Ring, Strand, type V3 } from "../lib/primitives";
import { mat } from "../lib/materials";
import { font, paint } from "../lib/textures";

/** Things you would actually see from the gate. Everything is built facing +x along the road. */
const rubber = { c: "#1c1b1c", rough: 0.9 }, dark = { c: "#26282b", rough: 0.15, metal: 0.2 };
const Wheel = ({ p, r = 0.3 }: { p: V3; r?: number }) => <group position={p}><Cyl s={[r, r, 0.18]} r={[Math.PI / 2, 0, 0]} {...rubber} seg={18} /><Cyl s={[r * 0.55, r * 0.55, 0.19]} r={[Math.PI / 2, 0, 0]} c="#b9bcc0" metal={0.6} rough={0.35} seg={12} /></group>;

export const Car = ({ p, r = 0, c }: { p: V3; r?: number; c: string }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box s={[3.7, 0.62, 1.6]} b={0.16} p={[0, 0.62, 0]} c={c} rough={0.22} metal={0.25} /><Box s={[2.1, 0.62, 1.42]} b={0.2} p={[-0.15, 1.12, 0]} {...dark} /><Box s={[1.7, 0.08, 1.3]} b={0.035} p={[-0.18, 1.45, 0]} c={c} rough={0.22} metal={0.25} />
    {[-1.15, 1.15].flatMap((x) => [-0.74, 0.74].map((z) => <Wheel key={`${x}${z}`} p={[x, 0.3, z]} />))}
    {[-0.5, 0.5].map((z) => <group key={z}><Box s={[0.08, 0.16, 0.34]} b={0.03} p={[1.82, 0.72, z]} c="#fff6dc" glow={0.3} /><Box s={[0.08, 0.2, 0.22]} b={0.03} p={[-1.82, 0.76, z * 1.2]} c="#b3202a" /></group>)}
    <Box s={[0.03, 0.12, 0.5]} b={0} p={[1.86, 0.48, 0]} c="#f4f1e6" />
  </group>
);

export const Auto = ({ p, r = 0 }: { p: V3; r?: number }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box s={[1.9, 0.55, 1.2]} b={0.12} p={[-0.1, 0.62, 0]} c="#2f7d43" rough={0.4} /><Box s={[0.5, 0.75, 0.9]} b={0.2} p={[0.95, 0.72, 0]} c="#2f7d43" rough={0.4} />
    <Box s={[1.9, 0.2, 1.26]} b={0.09} p={[-0.05, 1.72, 0]} c="#e9b62a" rough={0.6} /><Box s={[0.1, 0.9, 1.2]} b={0.03} p={[-0.98, 1.28, 0]} c="#e9b62a" rough={0.6} />
    <Box s={[0.04, 0.6, 1.0]} b={0} p={[0.82, 1.35, 0]} r={[0, 0, 0.18]} c="#b9d0cc" opacity={0.4} rough={0.05} />{[-0.55, 0.55].map((z) => <Cyl key={z} s={[0.025, 0.025, 0.8]} p={[0.84, 1.3, z]} r={[0, 0, 0.18]} c="#222" />)}
    <Box s={[0.5, 0.14, 1.0]} b={0.05} p={[-0.6, 0.98, 0]} c="#3a2a22" /><Box s={[0.12, 0.5, 1.0]} b={0.05} p={[-0.86, 1.22, 0]} c="#3a2a22" />
    <Wheel p={[1.0, 0.24, 0]} r={0.24} /><Wheel p={[-0.65, 0.24, 0.56]} r={0.24} /><Wheel p={[-0.65, 0.24, -0.56]} r={0.24} /><Ball s={0.1} p={[1.2, 0.86, 0]} c="#fff6dc" glow={0.3} />
  </group>
);

export const Scooter = ({ p, r = 0, c = "#3f6b8c" }: { p: V3; r?: number; c?: string }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Wheel p={[0.6, 0.24, 0]} r={0.24} /><Wheel p={[-0.6, 0.24, 0]} r={0.24} /><Box s={[0.75, 0.42, 0.32]} b={0.13} p={[-0.45, 0.56, 0]} c={c} rough={0.25} /><Box s={[0.7, 0.1, 0.28]} b={0.04} p={[0.1, 0.32, 0]} c="#2b2a2b" /><Box s={[0.12, 0.7, 0.34]} b={0.05} p={[0.48, 0.66, 0]} r={[0, 0, 0.18]} c={c} rough={0.25} />
    <Box s={[0.66, 0.1, 0.26]} b={0.045} p={[-0.42, 0.82, 0]} c="#2a1f1a" /><Cyl s={[0.016, 0.016, 0.6]} p={[0.4, 1.06, 0]} r={[Math.PI / 2, 0, 0]} c="#222" /><Ball s={0.08} p={[0.5, 0.98, 0]} c="#fff6dc" glow={0.2} />
  </group>
);

/** The vegetable thela, parked in its usual shade. */
export const Thela = ({ p, r = 0 }: { p: V3; r?: number }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box s={[1.9, 0.08, 1.05]} b={0.01} p={[0, 0.82, 0]} c="#8a5a30" rough={0.9} />{[-0.5, 0.5].map((z) => <Box key={z} s={[1.9, 0.14, 0.04]} b={0} p={[0, 0.92, z]} c="#3f6b8c" />)}
    {[-0.6, 0.6].flatMap((x) => [-0.55, 0.55].map((z) => <Ring key={`${x}${z}`} s={[0.32, 0.03]} p={[x, 0.36, z]} c="#2a2a2a" />))}{[-0.6, 0.6].map((x) => <Cyl key={x} s={[0.02, 0.02, 1.1]} p={[x, 0.36, 0]} r={[Math.PI / 2, 0, 0]} c="#444" />)}
    {(["#c2392b", "#5f9450", "#e08a2e", "#6b3a7a", "#e9d9a8", "#4f8145"] as const).map((c, i) => <group key={c} position={[-0.68 + (i % 3) * 0.66, 0.9, i > 2 ? 0.24 : -0.24]}>{Array.from({ length: 9 }, (_, n) => <Ball key={n} s={0.075} p={[(n % 3) * 0.14 - 0.14, 0.05 + (n === 4 ? 0.09 : 0), Math.floor(n / 3) * 0.13 - 0.13]} c={c} seg={8} />)}</group>)}
    {[-0.9, 0.9].flatMap((x) => [-0.48, 0.48].map((z) => <Cyl key={`p${x}${z}`} s={[0.018, 0.018, 1.2]} p={[x, 1.45, z]} c="#8a5a30" seg={6} />))}<Box s={[2.2, 0.03, 1.4]} b={0} p={[0, 2.06, 0]} r={[0.07, 0, 0]} c="#d8622f" rough={1} />
  </group>
);

/** Fast asleep in the middle of everything, as is tradition. */
export const IndieDog = ({ p, r = 0 }: { p: V3; r?: number }) => {
  const c = { c: "#b98a5a", rough: 1 };
  return <group position={p} rotation={[0, r, 0]}><Ball s={0.22} k={[1.6, 0.6, 1]} p={[0, 0.13, 0]} {...c} /><Ball s={0.12} k={[1.2, 0.85, 0.9]} p={[0.36, 0.11, 0.12]} {...c} /><Ball s={0.06} k={[1.3, 0.8, 0.8]} p={[0.47, 0.09, 0.15]} c="#e8d5b5" /><Ball s={0.018} p={[0.54, 0.1, 0.16]} c="#1b1817" />{[-1, 1].map((k) => <Ball key={k} s={0.045} k={[0.7, 1.2, 0.4]} p={[0.31, 0.2, 0.12 + k * 0.08]} c="#8f6238" />)}<Strand pts={[[-0.3, 0.1, 0], [-0.42, 0.06, 0.14], [-0.3, 0.05, 0.28]]} w={0.028} {...c} />{[0, 0.14].map((z) => <Ball key={z} s={0.04} k={[2.6, 0.8, 1]} p={[0.2, 0.05, 0.22 + z * 0.4]} c="#e8d5b5" />)}</group>;
};

export const Pole = ({ p, light }: { p: V3; light?: boolean }) => (
  <group position={p}>
    <Cyl s={[0.08, 0.13, 7.4]} p={[0, 3.7, 0]} c={light ? "#8f9498" : "#a39c90"} rough={0.8} seg={10} />
    {light ? <><Strand pts={[[0, 7.2, 0], [0, 7.7, 0.5], [0, 7.75, 1.5]]} w={0.05} c="#8f9498" /><Box s={[0.24, 0.1, 0.62]} b={0.04} p={[0, 7.72, 1.8]} c="#d8dadc" /><Box s={[0.18, 0.02, 0.5]} b={0} p={[0, 7.66, 1.8]} c="#fff1cc" glow={0.9} /></>
      : <><Box s={[0.08, 0.1, 1.9]} b={0} p={[0, 6.9, 0]} c="#6b5a48" /><Box s={[0.08, 0.1, 1.4]} b={0} p={[0, 6.4, 0]} c="#6b5a48" />{[-0.85, -0.35, 0.35, 0.85].map((z) => <Cyl key={z} s={[0.04, 0.05, 0.14]} p={[0, 7.02, z]} c="#e9e2d2" seg={8} />)}<Box s={[0.5, 0.7, 0.35]} b={0.02} p={[0.2, 4.6, 0]} c="#7c8a7c" /></>}
  </group>
);
export const wires = [[-0.85, 7.08], [-0.35, 7.08], [0.35, 7.08], [0.85, 7.08], [0.5, 6.5]] as const;
export const Wire = ({ x0, x1, z, y }: { x0: number; x1: number; z: number; y: number }) => <Strand pts={[[x0, y, z], [(x0 + x1) / 2, y - 0.55, z], [x1, y, z]]} w={0.014} c="#201d1c" sh={false} />;

/** Green city board. Says the city, never the address. */
export const CityBoard = ({ p, r = 0 }: { p: V3; r?: number }) => (
  <group position={p} rotation={[0, r, 0]}>{[-0.7, 0.7].map((x) => <Cyl key={x} s={[0.035, 0.035, 2.5]} p={[x, 1.25, 0]} c="#b9bcc0" seg={8} />)}
    <mesh material={mat("#ffffff", { map: board(), rough: 0.5 })} position={[0, 2.1, 0.045]}><planeGeometry args={[1.8, 0.78]} /></mesh><Box s={[1.86, 0.84, 0.05]} b={0.01} p={[0, 2.1, 0]} c="#1f6b45" /></group>
);
const board = () => paint("cityboard", 640, 278, (c, w, h) => { c.fillStyle = "#1f6b45"; c.fillRect(0, 0, w, h); c.strokeStyle = "#f4f1e6"; c.lineWidth = 7; c.beginPath(); c.roundRect(14, 14, w - 28, h - 28, 18); c.stroke(); c.fillStyle = "#f4f1e6"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 72px "Kohinoor Devanagari", "Noto Sans Devanagari", sans-serif`; c.fillText("गुरुग्राम", w / 2, 98); c.font = `800 62px ${font("body")}`; c.fillText("GURUGRAM", w / 2, 192); });
