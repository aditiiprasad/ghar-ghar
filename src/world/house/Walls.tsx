"use client";
import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import { DoubleSide, MeshBasicMaterial, type Group } from "three";
import { roomById, WALL_H, WALL_T, walls, type Opening, type RoomId, type WallDef } from "@/config/house";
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
const indoorSide = (w: WallDef) => w.sides.find((s): s is RoomId => s !== "out" && roomById[s].indoor)!;
/** Side 0 is local -z, side 1 local +z. */
const localSides = (w: WallDef): WallDef["sides"] => (w.axis === "x" ? w.sides : [w.sides[1], w.sides[0]]);

/** Does this wall stand between the camera and Aditi? */
function blocks(w: WallDef) {
  const { pos: p, cam } = runtime;
  const [cc, pc, ca, pa] = w.axis === "x" ? [cam.z, p.z, cam.x, p.x] : [cam.x, p.x, cam.z, p.z];
  if ((cc - w.c) * (pc - w.c) >= 0) return false;
  const t = (w.c - cc) / (pc - cc);
  const along = ca + (pa - ca) * t, height = cam.y + (0.15 - cam.y) * t;
  return height < WALL_H + 0.15 && along > w.from - 1.1 && along < w.to + 1.1;
}

/** Dollhouse walls: whichever wall is in the way sinks into the floor. */
export function Walls() {
  const refs = useRef<Record<string, Group | null>>({});
  useFrame((_, dt) => {
    breeze.value += dt;
    const lit = runtime.inside ? 0 : runtime.night * 0.62;
    glows.forEach((m, room) => { m.opacity += (lit * (lampLevel[room] ?? 1) - m.opacity) * Math.min(1, dt * 4); m.visible = m.opacity > 0.01; });
    const playing = useGame.getState().phase === "playing";
    for (const w of walls) {
      const now = runtime.wallUp[w.id] ?? 1;
      const next = now + ((playing && blocks(w) ? LOW : 1) - now) * Math.min(1, dt * 9);
      runtime.wallUp[w.id] = next;
      const g = refs.current[w.id];
      if (g) g.scale.y = next;
    }
  });
  return walls.map((w) => (
    <group key={w.id} ref={(g) => { refs.current[w.id] = g; }} position={w.axis === "x" ? [0, 0, w.c] : [w.c, 0, 0]} rotation={[0, w.axis === "x" ? 0 : -Math.PI / 2, 0]}>
      <Batch><WallBody wall={w} /></Batch>
      {w.openings.filter((o) => o.kind === "window").map((o) => <mesh key={`g${o.at}`} material={glowFor(indoorSide(w))} position={[o.at, (HEAD + SILL) / 2, 0]} renderOrder={2}><planeGeometry args={[o.width, HEAD - SILL]} /></mesh>)}
      {curtainSides(w, localSides(w)).map((s) => <Drapes key={`${s.room}${s.o.at}`} {...s} />)}
      {w.openings.filter((o) => o.kind === "door").map((o) => <Door key={o.at} wall={w} o={o} />)}
    </group>
  ));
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

/** Swings open, away from her, whenever she comes close. */
function Door({ wall: w, o }: { wall: WallDef; o: Opening }) {
  const ref = useRef<Group>(null);
  const open = useRef(false);
  const dir = useRef(1);
  useFrame((_, dt) => {
    const { pos: p } = runtime;
    const [across, along] = w.axis === "x" ? [p.z - w.c, p.x - o.at] : [-(p.x - w.c), p.z - o.at];
    const near = Math.abs(across) < 1.35 && Math.abs(along) < o.width / 2 + 0.55;
    if (near !== open.current) { if (near) dir.current = across > 0 ? 1 : -1; open.current = near; sfx("door"); }
    const g = ref.current!;
    g.rotation.y += ((near ? dir.current * 1.75 : 0) - g.rotation.y) * Math.min(1, dt * 7);
  });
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

/** Pictures, shelves and tall furniture that must vanish with the wall behind them. */
export function OnWall({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame(() => { ref.current!.visible = (runtime.wallUp[id] ?? 1) > 0.6; });
  return <group ref={ref}>{children}</group>;
}
