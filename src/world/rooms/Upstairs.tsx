"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import type { Group } from "three";
import { balconies, footprint, roofWalls, stair, STOREY, terrace, upperWalls, type Rect } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { removeColliders, setColliders } from "@/systems/collision";
import { useInteractable } from "@/systems/interactions";
import { StoreyFloor } from "../house/Floors";
import { Staircase } from "../house/Stairs";
import { BackBalcony, cream, Deck, Rail, Slab, StairHeadRoof } from "../house/Upper";
import { OnWall, Walls } from "../house/Walls";
import { Batch } from "../lib/Batch";
import { brass, ceramic, granite, laminate, steel, teak, walnut } from "../lib/finishes";
import { chrome, mat } from "../lib/materials";
import { Ball, Box, Cyl, Disc, Plane, Strand, type V3 } from "../lib/primitives";
import { font, paint, tex } from "../lib/textures";
import { meterFloor } from "../house/uv";
import { block } from "./kit";

const [X0, Z0, X1] = footprint, [front, back] = balconies, BOTH = [1, 2], TOP = [3];
/** Where the dining table stands on the ground floor. */
const BOARD: [number, number] = [-3.95, -9.25], TURN = 0.75, BW = 3.2, BH = 2;

/** Things that only exist on some storeys. The group rides on whichever of them she is on. */
function Storey({ levels, children }: { levels: number[]; children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(() => { const g = ref.current!, l = runtime.level; g.visible = levels.includes(l); if (g.visible) g.position.y = l * STOREY; });
  return <group ref={ref}>{children}</group>;
}
function useSolid(id: string, rects: Rect[], levels: number[]) {
  const args = useRef({ rects, levels });
  useEffect(() => { setColliders(id, args.current.rects, args.current.levels); return () => removeColliders(id); }, [id]);
}

/**
 * The first and second floor: the ground floor's plan, finishes, doors and
 * windows, with nobody living there. One set of rooms serves both storeys.
 */
export default function Upstairs() {
  const along = [Math.cos(TURN), -Math.sin(TURN)];
  useSolid("up-edges", [[front[0] - 0.3, 0, front[0], 2], [front[0] - 0.3, 1.52, X1 + 0.2, 2], [X1 - 0.12, 0, X1 + 0.2, 2], [back[0] - 0.2, back[1] - 0.2, back[0] + 0.1, back[3]], [back[2] - 0.1, back[1] - 0.2, back[2] + 0.2, back[3]], [back[0], back[1] - 0.3, back[2], back[1] + 0.12]], BOTH);
  useSolid("up-built", [
    ...[-1.2, -0.6, 0, 0.6, 1.2].map((d) => block(BOARD[0] + along[0] * d, BOARD[1] + along[1] * d, 0.45, 0.45)),
    block(1.72, -2.35, 0.64, 3.9), block(-4.6, -13.52, 1.9, 0.6), block(8, -16.8, 0.44, 2), block(5.32, -9.6, 0.5, 0.6), block(2.6, -12.4, 0.75, 0.5),
  ], BOTH);
  useSolid("up-first", [block(-6.6, -4.4, 0.8, 0.8), block(-6.6, -5.2, 0.45, 0.45), block(-6.6, -3.6, 0.45, 0.45), block(6.9, -20.3, 0.9, 0.6)], [1]);
  useSolid("up-second", [block(-7.7, -11.6, 0.5, 1.8), block(-7.6, -20.2, 0.9, 0.8), block(4.4, -17.4, 0.42, 0.42)], [2]);
  useSolid("roof", [[X0, Z0, X0 + 0.2, 0], [X1 - 0.2, Z0, X1, 0], [X0, Z0, X1, Z0 + 0.2], [X0, -0.6, X1, 0.2], [X0, -4.6, -4.3, 0], block(-1.5, -4, 1.5, 1.5), block(0.3, -4.2, 1.5, 1.5), block(-3.4, -4, 0.4, 0.4), block(-7.4, -18.6, 0.2, 0.2), block(-0.6, -18.6, 0.2, 0.2)], TOP);
  return (
    <>
      <Staircase />
      <Walls list={upperWalls} levels={BOTH} />
      <Storey levels={BOTH}>
        <Batch>
          <Deck y0={-0.2} y1={-0.002} o={0.04} c="#1d1b1b" look={{ rough: 0.6 }} /><StoreyFloor />
          <Balcony /><BackBalcony y={0.004} />
          {/* edge of the terrace and the stairwell */}
          <Slab a={[terrace[2] - 0.1, -0.01, stair.z0 - 0.08]} b={[X1 - 0.1, 0.012, stair.z0]} c="#3a3634" />
          <BuiltIns />
        </Batch>
        <Board />
      </Storey>
      <Storey levels={[1]}><Batch><FirstFloorThings /></Batch></Storey>
      <Storey levels={[2]}><Batch><SecondFloorThings /></Batch></Storey>
      <OnWall id="up-front-living"><Storey levels={BOTH}><Batch>{[-5.05, -1.98].map((x) => <WallLight key={x} x={x} />)}</Batch></Storey></OnWall>
      <Rooftop />
    </>
  );
}

const WallLight = ({ x }: { x: number }) => <group position={[x, 1.95, 0.14]}><Box s={[0.1, 0.3, 0.09]} b={0.02} c="#1d1b1b" /><Box s={[0.07, 0.2, 0.02]} b={0} p={[0, 0, 0.045]} c="#ffe2a8" glow={0.8} /></group>;

/** Street-side balcony, the same cream curb and black railing that can be seen from the road. */
function Balcony() {
  const paved = { map: tex.paving("#dcb08a", "#b98863"), rough: 0.85 };
  return (
    <>
      <Slab a={[-6.3, -0.24, 0]} b={[X1 + 0.1, -0.002, 1.75]} look={cream()} /><mesh geometry={meterFloor(front[0], 0, X1, 1.56, 0.8)} material={mat("#ffffff", paved)} position={[0, 0.004, 0]} receiveShadow />
      <Slab a={[-6.3, -0.02, 1.55]} b={[X1 + 0.1, 0.16, 1.75]} look={cream()} /><Rail from={-5.4} to={X1} y={0.14} z={1.62} side={0} both />
      <Slab a={[-6.3, 0, 0.1]} b={[-5.45, 2.8, 1.75]} look={cream()} />
      <Slab a={[X0, -0.24, 0]} b={[-7.55, 2.8, 0.7]} look={cream()} />
    </>
  );
}

/** What came with the building: a kitchen slab, a basin, shelves and a wardrobe with nothing in them. */
function BuiltIns() {
  return (
    <>
      <group position={[1.74, 0, -2.35]}>
        <Box s={[0.6, 0.05, 3.9]} b={0.01} p={[0, 0.88, 0]} {...granite} />{[-1.9, -0.65, 0.65, 1.9].map((z) => <Box key={z} s={[0.54, 0.86, 0.09]} b={0} p={[0.01, 0.43, z]} c="#efe6d4" rough={0.9} />)}<Box s={[0.54, 0.04, 3.8]} b={0} p={[0.01, 0.42, 0]} c="#d8cdb8" rough={0.8} />
        <Box s={[0.42, 0.012, 0.6]} b={0.004} p={[-0.02, 0.909, 1.2]} {...steel} /><Box s={[0.34, 0.012, 0.5]} b={0.004} p={[-0.02, 0.912, 1.2]} c="#8d9294" rough={0.35} metal={0.7} /><Strand pts={[[0.23, 0.9, 1.2], [0.23, 1.16, 1.2], [0.12, 1.22, 1.2], [0.05, 1.14, 1.2]]} w={0.012} {...steel} />
      </group>
      {/* wardrobe frame */}
      <group position={[-4.6, 0, -13.52]}>{[-0.92, 0, 0.92].map((x) => <Box key={x} s={[0.04, 2.1, 0.55]} b={0.004} p={[x, 1.05, 0]} {...laminate()} />)}{[0.06, 2.08].map((y) => <Box key={y} s={[1.88, 0.04, 0.55]} b={0.004} p={[0, y, 0]} {...laminate()} />)}{[0.6, 1.1, 1.6].map((y) => <Box key={y} s={[0.9, 0.03, 0.52]} b={0.004} p={[0.46, y, 0]} {...laminate()} />)}<Cyl s={[0.014, 0.014, 0.9]} p={[-0.46, 1.85, 0]} r={[0, 0, Math.PI / 2]} {...steel} /><Box s={[1.86, 2.06, 0.02]} b={0} p={[0, 1.06, 0.26]} {...walnut()} /></group>
      {/* bare shelves in the study */}
      <group position={[8.0, 0, -16.8]}>{[-0.98, 0, 0.98].map((z) => <Box key={z} s={[0.36, 1.9, 0.04]} b={0.004} p={[0, 0.95, z]} {...teak()} />)}{[0.05, 0.5, 0.95, 1.4, 1.88].map((y) => <Box key={y} s={[0.36, 0.035, 1.98]} b={0.004} p={[0, y, 0]} {...teak()} />)}</group>
      {/* washroom: pedestal basin, shower, commode */}
      <group position={[5.36, 0, -9.6]}><Cyl s={[0.08, 0.13, 0.76]} p={[0, 0.38, 0]} {...ceramic} /><Box s={[0.44, 0.13, 0.58]} b={0.05} p={[0, 0.82, 0]} {...ceramic} /><Ball s={0.2} k={[0.8, 0.08, 1.05]} p={[-0.03, 0.882, 0]} c="#dfe3e1" rough={0.2} /><Strand pts={[[0.17, 0.88, 0], [0.17, 1.03, 0], [0.04, 1.03, 0], [0.02, 0.98, 0]]} w={0.012} {...steel} /></group>
      <group position={[2.6, 0, -12.4]}><Cyl s={[0.2, 0.14, 0.38]} p={[0.06, 0.2, 0]} {...ceramic} /><Cyl s={[0.23, 0.22, 0.04]} p={[0.06, 0.41, 0]} {...ceramic} /><Box s={[0.18, 0.36, 0.4]} b={0.03} p={[-0.22, 0.6, 0]} {...ceramic} /></group>
      <Strand pts={[[4.4, 1.0, -13.0], [4.4, 2.1, -13.0], [4.4, 2.2, -12.85], [4.4, 2.16, -12.65]]} w={0.012} {...steel} /><Cyl s={[0.1, 0.12, 0.02]} p={[4.4, 2.13, -12.64]} {...steel} /><Disc s={0.07} p={[4.4, 0.012, -12.5]} r={[-Math.PI / 2, 0, 0]} {...steel} />
    </>
  );
}

const Chair = ({ p, r = 0 }: { p: V3; r?: number }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box s={[0.42, 0.035, 0.42]} b={0.008} p={[0, 0.45, 0]} {...teak()} />{[-1, 1].flatMap((x) => [-1, 1].map((z) => <Box key={`${x}${z}`} s={[0.038, z < 0 ? 0.92 : 0.45, 0.038]} b={0.006} p={[x * 0.18, z < 0 ? 0.46 : 0.225, z * 0.18]} {...teak()} />))}
    {[0.62, 0.76, 0.9].map((y) => <Box key={y} s={[0.36, 0.06, 0.02]} b={0.006} p={[0, y, -0.18]} {...teak()} />)}
  </group>
);
const Tin = ({ p, c }: { p: V3; c: string }) => <group position={p}><Cyl s={[0.13, 0.12, 0.26]} p={[0, 0.13, 0]} c="#d5d8da" {...chrome} /><Cyl s={[0.132, 0.132, 0.13]} p={[0, 0.13, 0]} c={c} rough={0.6} /><Cyl s={[0.135, 0.135, 0.012]} p={[0, 0.262, 0]} c="#b9bdc0" {...chrome} /></group>;

/** First floor: a plain table and two chairs, and paint for whoever picks a colour. */
function FirstFloorThings() {
  return (
    <>
      <group position={[-6.6, 0, -4.4]}><Box s={[0.75, 0.04, 0.75]} b={0.008} p={[0, 0.73, 0]} {...teak()} />{[-1, 1].flatMap((x) => [-1, 1].map((z) => <Box key={`${x}${z}`} s={[0.05, 0.71, 0.05]} b={0.006} p={[x * 0.32, 0.355, z * 0.32]} {...teak()} />))}</group>
      <Chair p={[-6.6, 0, -5.2]} /><Chair p={[-6.6, 0, -3.6]} r={Math.PI} />
      <Tin p={[6.65, 0, -20.35]} c="#c67f5e" /><Tin p={[6.97, 0, -20.42]} c="#7d9678" /><Tin p={[7.1, 0, -20.1]} c="#e2b04a" />
    </>
  );
}
/** Second floor: one long bench under the window, a stool and a ladder. */
function SecondFloorThings() {
  return (
    <>
      <group position={[-7.75, 0, -11.6]}><Box s={[0.42, 0.05, 1.7]} b={0.01} p={[0, 0.45, 0]} {...teak()} />{[-0.7, 0.7].map((z) => <Box key={z} s={[0.36, 0.43, 0.05]} b={0.006} p={[0, 0.215, z]} {...teak()} />)}<Box s={[0.05, 0.07, 1.36]} b={0} p={[0, 0.2, 0]} {...teak()} /></group>
      <group position={[4.4, 0, -17.4]}><Cyl s={[0.19, 0.19, 0.04]} p={[0, 0.55, 0]} {...teak()} />{[0, 1, 2].map((i) => <Cyl key={i} s={[0.017, 0.02, 0.56]} p={[Math.sin(i * 2.094) * 0.13, 0.27, Math.cos(i * 2.094) * 0.13]} r={[-Math.cos(i * 2.094) * 0.14, 0, Math.sin(i * 2.094) * 0.14]} {...teak()} seg={8} />)}</group>
      {[-1, 1].map((k) => <group key={k} position={[-7.6, 0, -20.2]} rotation={[k * 0.2, 0, 0]}>{[-1, 1].map((x) => <Box key={x} s={[0.045, 1.75, 0.03]} b={0.004} p={[x * 0.24, 0.86, k * -0.34 + k * 0.34]} c="#c9a26a" rough={0.8} />)}{[0.3, 0.62, 0.94, 1.26, 1.58].map((y) => <Box key={y} s={[0.46, 0.03, 0.06]} b={0.004} p={[0, y, 0]} c="#c9a26a" rough={0.8} />)}</group>)}
    </>
  );
}

/* ---------- the board ---------- */
const poster = (n: 1 | 2) => paint(`rent-${n}`, 1280, 800, (c, w, h) => {
  c.fillStyle = "#fbf1da"; c.fillRect(0, 0, w, h);
  c.fillStyle = "#8c2f22"; c.fillRect(0, 0, w, 118); c.fillStyle = "#fbe6b8"; c.font = `76px ${font("pixel")}`; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText("TO LET", 44, 60); c.textAlign = "right"; c.fillText(n === 1 ? "FIRST FLOOR" : "SECOND FLOOR", w - 44, 60);
  // scalloped edge under the header, like a shop awning
  for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? "#8c2f22" : "#d99a3a"; c.beginPath(); c.arc(32 + i * 64, 118, 32, 0, Math.PI); c.fill(); }
  c.textAlign = "center"; c.fillStyle = "#8c2f22"; c.font = `118px ${font("display")}`; c.fillText("Want this floor", w / 2, 236); c.fillText("for rent?", w / 2, 352);
  c.save(); c.translate(w / 2, 455); c.rotate(-0.018); c.fillStyle = "#2f6b66"; c.beginPath(); c.roundRect(-300, -42, 600, 84, 10); c.fill(); c.fillStyle = "#fff6e2"; c.font = `800 52px ${font("body")}`; c.fillText("Help design it!", 0, 3); c.restore();
  c.fillStyle = "#4a2c1c"; c.font = `700 36px ${font("body")}`; c.fillText("Contribute something and customise this space your way.", w / 2, 543);
  // empty places, waiting for somebody's things
  const spots: [string, (x: number, y: number) => void][] = [
    ["your chair", (x, y) => { c.moveTo(x - 24, y - 46); c.lineTo(x - 24, y + 44); c.moveTo(x - 24, y + 4); c.lineTo(x + 26, y + 4); c.lineTo(x + 26, y + 44); }],
    ["your lamp", (x, y) => { c.moveTo(x - 32, y - 8); c.lineTo(x - 16, y - 46); c.lineTo(x + 16, y - 46); c.lineTo(x + 32, y - 8); c.closePath(); c.moveTo(x, y - 8); c.lineTo(x, y + 42); c.moveTo(x - 20, y + 42); c.lineTo(x + 20, y + 42); }],
    ["your plant", (x, y) => { c.moveTo(x - 22, y + 8); c.lineTo(x - 15, y + 44); c.lineTo(x + 15, y + 44); c.lineTo(x + 22, y + 8); c.closePath(); c.moveTo(x, y + 8); c.lineTo(x, y - 44); c.moveTo(x, y); c.quadraticCurveTo(x - 32, y - 8, x - 30, y - 34); c.moveTo(x, y - 6); c.quadraticCurveTo(x + 32, y - 14, x + 30, y - 40); }],
    ["your art", (x, y) => { c.rect(x - 36, y - 42, 72, 84); c.moveTo(x - 26, y + 26); c.lineTo(x - 6, y - 8); c.lineTo(x + 8, y + 12); c.lineTo(x + 16, y); c.lineTo(x + 28, y + 26); }],
    ["your idea", (x, y) => { c.moveTo(x - 12, y + 24); c.quadraticCurveTo(x - 34, y, x - 28, y - 18); c.arc(x, y - 16, 28, Math.PI, 0); c.quadraticCurveTo(x + 32, y + 2, x + 12, y + 24); c.closePath(); c.moveTo(x - 10, y + 38); c.lineTo(x + 10, y + 38); }],
  ];
  spots.forEach(([label, draw], i) => {
    const x = 160 + i * 240, y = 654; c.strokeStyle = "#b98f58"; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.roundRect(x - 98, y - 70, 196, 140, 14); c.stroke(); c.setLineDash([]);
    c.strokeStyle = "#8c2f22"; c.lineWidth = 6; c.lineJoin = c.lineCap = "round"; c.beginPath(); draw(x, y); c.stroke();
    c.fillStyle = "#6b4a2e"; c.font = `800 25px ${font("body")}`; c.fillText(label, x, 754);
  });
});

/** Double-sided, in the middle of the living room, impossible to miss. */
function Board() {
  const floor = useGame((s) => (s.room === "second" ? 2 : 1));
  for (const [i, id] of (["first", "second"] as const).entries()) // eslint-disable-next-line react-hooks/rules-of-hooks
    useInteractable({ id: `rent-${id}`, label: "Contribute to this floor", at: [BOARD[0], STOREY * (i + 1) + 2.55, BOARD[1]], radius: 2.5, rooms: [id], action: () => { sfx("open"); useGame.getState().open({ type: "contribute", id }); } });
  const y = 0.55 + BH / 2;
  return (
    <group position={[BOARD[0], 0, BOARD[1]]} rotation={[0, TURN, 0]}>
      <Batch>
        <Box s={[BW + 0.2, BH + 0.2, 0.07]} b={0.02} p={[0, y, 0]} {...teak()} />
        {[-1, 1].map((k) => <group key={k}><Box s={[0.11, BH + 0.9, 0.11]} b={0.015} p={[k * (BW / 2 + 0.14), (BH + 0.9) / 2, 0]} {...walnut()} /><Ball s={0.085} p={[k * (BW / 2 + 0.14), BH + 0.95, 0]} {...brass} /><Box s={[0.16, 0.09, 0.62]} b={0.02} p={[k * (BW / 2 + 0.14), 0.045, 0]} {...walnut()} /></group>)}
        {/* a string of bulbs around the frame */}
        {[-1, 1].flatMap((f) => [...Array.from({ length: 13 }, (_, i) => [-1.56 + i * 0.26, 1] as const), ...Array.from({ length: 13 }, (_, i) => [-1.56 + i * 0.26, -1] as const)].map(([x, e]) => <Ball key={`${f}${x}${e}`} s={0.028} p={[x, y + e * (BH / 2 + 0.05), f * 0.05]} c="#ffe2a0" glow={1.1} seg={8} />))}
      </Batch>
      {[0, Math.PI].map((r) => <group key={r} rotation={[0, r, 0]}><Plane s={[BW, BH]} p={[0, y, 0.041]} map={poster(floor)} rough={0.75} glow={0.12} /></group>)}
    </group>
  );
}

/** The stair room: its roof lifts off while she is inside or behind it. */
function Rooftop() {
  const lid = useRef<Group>(null);
  useFrame(() => {
    const { cam, pos, level } = runtime, H = 11.78, [x0, z0] = [terrace[2] - 0.4, terrace[1] - 0.4];
    const over = (x: number, z: number) => x > x0 && z > z0, t = (cam.y - H) / Math.max(0.01, cam.y - pos.y - 1);
    lid.current!.visible = level === 3 && !over(pos.x, pos.z) && !(cam.y > H && over(cam.x + (pos.x - cam.x) * t, cam.z + (pos.z - cam.z) * t)) && !(over(cam.x, cam.z) && cam.y > 9);
  });
  return (
    <>
      <Walls list={roofWalls} levels={TOP} />
      <group ref={lid}><Batch><StairHeadRoof /></Batch></group>
      <Storey levels={TOP}><Batch>
        <mesh geometry={meterFloor(terrace[2], terrace[1], X1, stair.z0)} material={mat("#ffffff", { map: tex.marble(), rough: 0.24 })} position={[0, 0.006, 0]} receiveShadow />
        {/* rail where the next flight would have been */}
        <Rail from={stair.x0 + 0.06} to={stair.mid} y={0} z={stair.z0 + 0.04} />
      </Batch></Storey>
    </>
  );
}
