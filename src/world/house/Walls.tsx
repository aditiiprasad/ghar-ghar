"use client";
import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import { DoubleSide, MeshBasicMaterial, type Group } from "three";
import { roomById, STOREY, WALL_H, WALL_T, walls, type Opening, type RoomId, type Side, type WallDef } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { Batch } from "../lib/Batch";
import { brass, teak, walnut } from "../lib/finishes";
import { Ball, Box, Cyl, Ring } from "../lib/primitives";
import { lampLevel } from "../lib/roomLight";
import { breeze, CurtainRod, curtainSides, Drapes } from "./Curtains";
import { frameWood as trim, skirting, wallMaterial } from "./looks";
import { meterBox } from "./uv";

const DOOR_H = 2.15, SILL = 0.85, HEAD = 2.15, LOW = 0.07;

/** Warm light behind the glass, seen from outside after dark. One per room, because each room has its own switch. */
const glows = new Map<RoomId, MeshBasicMaterial>();
const glowFor = (room: RoomId) => {
  if (!glows.has(room)) glows.set(room, new MeshBasicMaterial({ color: "#ffc983", transparent: true, opacity: 0, depthWrite: false, side: DoubleSide }));
  return glows.get(room)!;
};
const indoorSide = (w: WallDef) => w.sides.find((s): s is RoomId => s !== "out" && s !== "stone" && roomById[s].indoor)!;
/** Side 0 is local -z, side 1 local +z. */
const localSides = (w: WallDef): [Side, Side] => (w.axis === "x" ? w.sides : [w.sides[1], w.sides[0]]);

/** Does this wall stand between the camera and Aditi? */
function blocks(w: WallDef, base: number) {
  const { pos: p, cam } = runtime;
  const [cc, pc, ca, pa] = w.axis === "x" ? [cam.z, p.z, cam.x, p.x] : [cam.x, p.x, cam.z, p.z];
  if ((cc - w.c) * (pc - w.c) >= 0) return false;
  // Close behind the lens a wall fills the picture even when the line to her passes its end.
  const slack = w.bare && Math.abs(cc - w.c) < 3 ? 2.6 : 1.1;
  const t = (w.c - cc) / (pc - cc);
  const along = ca + (pa - ca) * t, top = cam.y - base, height = top + (0.15 - top) * t;
  return height < WALL_H + 0.15 && along > w.from - slack && along < w.to + slack;
}

const GROUND = [0];
/**
 * Dollhouse walls: whichever wall is in the way sinks into the floor. One set
 * serves every storey in `levels` and stands on whichever of them she is on.
 */
export function Walls({ list = walls, levels = GROUND }: { list?: WallDef[]; levels?: number[] }) {
  const refs = useRef<Record<string, Group | null>>({}), root = useRef<Group>(null), ground = levels === GROUND;
  useFrame((_, dt) => {
    const level = runtime.level, here = levels.includes(level);
    root.current!.visible = here || ground;
    if (!here && !ground) return;
    const base = here ? level * STOREY : 0;
    root.current!.position.y = base;
    if (ground) breeze.value += dt;
    const lit = runtime.inside ? 0 : runtime.night * 0.62;
    if (ground) glows.forEach((m, room) => { m.opacity += (lit * (lampLevel[room] ?? 1) - m.opacity) * Math.min(1, dt * 4); m.visible = m.opacity > 0.01; });
    const playing = useGame.getState().phase === "playing";
    for (const w of list) {
      const now = runtime.wallUp[w.id] ?? 1;
      const next = now + ((here && playing && blocks(w, base) ? LOW : 1) - now) * Math.min(1, dt * 9);
      runtime.wallUp[w.id] = next;
      const g = refs.current[w.id];
      // From upstairs only the outer walls of the ground floor can be seen.
      if (g) { g.scale.y = next; g.visible = here || w.sides.includes("out") || w.sides.includes("garden"); }
    }
  });
  return <group ref={root}>{list.map((w) => (
    <group key={w.id} ref={(g) => { refs.current[w.id] = g; }} position={w.axis === "x" ? [0, 0, w.c] : [w.c, 0, 0]} rotation={[0, w.axis === "x" ? 0 : -Math.PI / 2, 0]}>
      <Batch><WallBody wall={w} /></Batch>
      {!w.bare && w.openings.filter((o) => o.kind === "window").map((o) => <mesh key={`g${o.at}`} material={glowFor(indoorSide(w))} position={[o.at, (HEAD + SILL) / 2, 0]} renderOrder={2}><planeGeometry args={[o.width, HEAD - SILL]} /></mesh>)}
      {curtainSides(w, localSides(w)).map((s) => <Drapes key={`${s.room}${s.o.at}`} {...s} />)}
      {w.openings.filter((o) => o.kind === "door").map((o) => (o.color === "glass" ? <GlassDoors key={o.at} wall={w} o={o} levels={levels} /> : <Door key={o.at} wall={w} o={o} levels={levels} />))}
    </group>
  ))}</group>;
}

/**
 * Local space: x runs along the wall, +z is the positive side for x-walls and
 * the negative side for z-walls (because of the quarter turn).
 */
function WallBody({ wall: w }: { wall: WallDef }) {
  const [neg, posSide] = localSides(w);
  const pieces: { a: number; b: number; y0: number; y1: number }[] = [];
  let at = w.from;
  for (const o of [...w.openings].sort((p, q) => p.at - q.at)) {
    const a = o.at - o.width / 2, b = o.at + o.width / 2;
    pieces.push({ a: at, b: a, y0: 0, y1: WALL_H });
    if (o.kind === "window") pieces.push({ a, b, y0: 0, y1: SILL });
    pieces.push({ a, b, y0: o.kind === "window" ? HEAD : DOOR_H, y1: WALL_H });
    at = b;
  }
  pieces.push({ a: at, b: w.to, y0: 0, y1: WALL_H });
  const T = WALL_T / 2;
  return (
    <>
      {pieces.flatMap(({ a, b, y0, y1 }, i) => [neg, posSide].map((room, side) => {
        const wdt = b - a, h = y1 - y0, x = (a + b) / 2, y = (y0 + y1) / 2;
        return <mesh key={`${i}${side}`} geometry={meterBox(wdt, h, T, x, y)} material={wallMaterial(room)} position={[x, y, (side ? 1 : -1) * T / 2]} castShadow receiveShadow />;
      }))}
      {pieces.filter((q) => q.y0 === 0 && q.y1 === WALL_H).map(({ a, b }, i) => <Box key={`s${i}`} s={[b - a + 0.01, 0.11, WALL_T + 0.03]} b={0.01} p={[(a + b) / 2, 0.055, 0]} c={skirting} rough={0.4} />)}
      <Box s={[w.to - w.from + WALL_T, 0.06, WALL_T + 0.02]} b={0} p={[(w.from + w.to) / 2, WALL_H + 0.02, 0]} c="#e9d9b6" rough={0.6} />
      {curtainSides(w, [neg, posSide]).map((s) => <CurtainRod key={`${s.room}${s.o.at}`} {...s} />)}
      {w.openings.map((o) => (o.kind === "window" ? <WindowFrame key={o.at} o={o} /> : <DoorFrame key={o.at} o={o} />))}
    </>
  );
}

const ARCH = 0.36;
/** Dark frame, slim grille bars and an arched fanlight, after the windows at home. */
function WindowFrame({ o }: { o: Opening }) {
  const h = HEAD - SILL, y = (HEAD + SILL) / 2, D = WALL_T + 0.05, half = o.width / 2;
  const bars = Math.max(2, Math.round(o.width / 0.42));
  return (
    <group position={[o.at, 0, 0]}>
      <Box s={[o.width + 0.1, 0.08, D]} p={[0, HEAD, 0]} c={trim} rough={0.35} />
      <Box s={[o.width + 0.2, 0.06, D + 0.06]} p={[0, SILL, 0]} c={trim} rough={0.35} />
      {[-1, 1].map((k) => <Box key={k} s={[0.08, h, D]} p={[k * half, y, 0]} c={trim} rough={0.35} />)}
      {Array.from({ length: bars - 1 }, (_, i) => <Box key={i} s={[0.035, h, 0.05]} b={0} p={[-half + ((i + 1) * o.width) / bars, y, 0]} c={trim} rough={0.35} />)}
      {[0.33, 0.67].map((k) => <Box key={k} s={[o.width, 0.018, 0.03]} b={0} p={[0, SILL + h * k, 0]} c={trim} rough={0.35} />)}
      <Box s={[o.width, h, 0.02]} b={0} p={[0, y, 0]} c="#d8ecec" opacity={0.22} rough={0.05} />
      <group position={[0, HEAD + 0.03, 0]} scale={[1, ARCH / half, 1]}>
        <group rotation={[Math.PI / 2, Math.PI / 2, 0]}><Cyl s={[half, half, WALL_T + 0.015]} seg={32} c="#c4d9d6" rough={0.12} metal={0.2} half /></group>
        {[-1, 1].map((k) => <Ring key={k} s={[half, 0.035]} arc={Math.PI} p={[0, 0, k * (WALL_T / 2)]} c={trim} rough={0.35} />)}
      </group>
      {[-1, 1].flatMap((k) => [-0.75, 0, 0.75].map((a) => { const x = Math.sin(a) * half, t = Math.cos(a) * ARCH, len = Math.hypot(x, t); return <Box key={`${k}${a}`} s={[0.028, len, 0.02]} b={0} p={[x / 2, HEAD + 0.03 + t / 2, k * (WALL_T / 2 + 0.012)]} r={[0, 0, -Math.atan2(x, t)]} c={trim} rough={0.35} />; }))}
    </group>
  );
}
function DoorFrame({ o }: { o: Opening }) {
  const D = WALL_T + 0.08;
  return (
    <group position={[o.at, 0, 0]}>
      <Box s={[o.width + 0.16, 0.1, D]} p={[0, DOOR_H, 0]} c={trim} rough={0.4} />
      {[-1, 1].map((k) => <Box key={k} s={[0.08, DOOR_H, D]} p={[k * (o.width / 2), DOOR_H / 2, 0]} c={trim} rough={0.4} />)}
      <Box s={[o.width, 0.025, WALL_T + 0.02]} b={0} p={[0, 0.012, 0]} c="#3a3634" />
    </group>
  );
}

interface DoorProps { wall: WallDef; o: Opening; levels: number[] }
/** Swings open, away from her, whenever she comes close. `turn` receives the angle. */
function useSwing({ wall: w, o, levels }: DoorProps, turn: (angle: number) => void) {
  const open = useRef(false), dir = useRef(1), angle = useRef(0);
  useFrame((_, dt) => {
    const { pos: p } = runtime;
    const [across, along] = w.axis === "x" ? [p.z - w.c, p.x - o.at] : [-(p.x - w.c), p.z - o.at];
    const near = levels.includes(runtime.level) && Math.abs(across) < 1.35 && Math.abs(along) < o.width / 2 + 0.55;
    if (near !== open.current) { if (near) dir.current = across > 0 ? 1 : -1; open.current = near; sfx("door"); }
    angle.current += ((near ? dir.current * 1.75 : 0) - angle.current) * Math.min(1, dt * 7);
    turn(angle.current);
  });
}

function Door(props: DoorProps) {
  const { o } = props, ref = useRef<Group>(null);
  useSwing(props, (a) => { ref.current!.rotation.y = a; });
  const W = o.width - 0.1, wood = o.color === "main" ? teak() : walnut();
  return (
    <group ref={ref} position={[o.at - o.width / 2 + 0.05, 0, 0]}>
      <Batch>
        <Box s={[W, DOOR_H - 0.06, 0.05]} b={0.012} p={[W / 2, DOOR_H / 2 - 0.02, 0]} {...wood} />
        {[1, -1].map((k) => (
          <group key={k} position={[W / 2, 0, k * 0.027]}>
            {[-1, 1].flatMap((x) => [[0.5, 0.66], [1.18, 0.5], [1.76, 0.42]].map(([y, h]) => <Box key={`${x}${y}`} s={[W * 0.36, h, 0.022]} b={0.01} p={[x * W * 0.22, y, 0]} {...wood} />))}
            <Box s={[0.035, 0.2, 0.012]} b={0.005} p={[W / 2 - 0.09, 1.02, k * 0.006]} {...brass} />
            <Box s={[0.13, 0.022, 0.022]} b={0.01} p={[W / 2 - 0.14, 1.04, k * 0.04]} {...brass} />
            <Ball s={0.014} p={[W / 2 - 0.09, 1.04, k * 0.024]} {...brass} />
          </group>
        ))}
      </Batch>
    </group>
  );
}

/** Two glazed leaves with dark frames, for the balconies. */
function GlassDoors(props: DoorProps) {
  const { o } = props, refs = useRef<(Group | null)[]>([]), W = o.width / 2 - 0.05, H = DOOR_H - 0.06, frame = { c: trim, rough: 0.35, b: 0.006 };
  useSwing(props, (a) => refs.current.forEach((g, i) => { if (g) g.rotation.y = i ? -a : a; }));
  return [1, -1].map((k, i) => (
    <group key={k} ref={(g) => { refs.current[i] = g; }} position={[o.at - k * (o.width / 2 - 0.04), 0, 0]}>
      <Batch>
        {[0.04, W - 0.04].map((x) => <Box key={x} s={[0.08, H, 0.05]} p={[k * x, H / 2 + 0.02, 0]} {...frame} />)}{[0.09, 0.8, H - 0.03].map((y) => <Box key={y} s={[W, y < 0.1 ? 0.16 : 0.07, 0.05]} p={[k * W / 2, y, 0]} {...frame} />)}
        <Box s={[W - 0.1, H - 0.1, 0.014]} b={0} p={[k * W / 2, H / 2, 0]} c="#d8ecec" opacity={0.24} rough={0.05} />
        {[-1, 1].map((s) => <Box key={s} s={[0.022, 0.26, 0.022]} b={0.008} p={[k * (W - 0.04), 1.05, s * 0.045]} {...brass} />)}
      </Batch>
    </group>
  ));
}

/** Pictures, shelves and tall furniture that must vanish with the wall behind them. */
export function OnWall({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(() => { ref.current!.visible = (runtime.wallUp[id] ?? 1) > 0.6; });
  return <group ref={ref}>{children}</group>;
}
