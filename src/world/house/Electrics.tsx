"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { visibleFrom, type RoomId } from "@/config/house";
import { useGame } from "@/store/game";
import { useHome } from "@/store/home";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { Batch } from "../lib/Batch";
import { brass } from "../lib/finishes";
import { mat } from "../lib/materials";
import { Ball, Box, Cyl, type V3 } from "../lib/primitives";
import { OnWall } from "./Walls";

/** Where each room's switchboard hangs: next to the door you come in by. `r` turns it to face the room. */
const boards: { room: RoomId; wall: string; p: V3; r: number; lamp?: V3 }[] = [
  { room: "living", wall: "front-living", p: [-4.6, 1.3, -0.1], r: Math.PI },
  { room: "kitchen", wall: "kitchen-north", p: [-0.72, 1.3, -5.1], r: 0 },
  { room: "wash", wall: "living-east", p: [2.24, 1.3, -12.32], r: Math.PI / 2 },
  { room: "hall", wall: "mid-hall", p: [6.05, 1.3, -13.04], r: 0 },
  { room: "stairs", wall: "stairs-west", p: [5.76, 1.3, -6.15], r: Math.PI / 2 },
  { room: "bedroom", wall: "mid-bed", p: [-2.7, 1.3, -13.24], r: Math.PI },
  { room: "study", wall: "mid-study", p: [0.12, 1.3, -13.24], r: Math.PI },
];

export function Electrics() {
  return boards.map((b) => <OnWall key={b.room} id={b.wall}><Board {...b} /></OnWall>);
}

/** A modular switchboard: three rockers, a fan regulator and a socket, with a small wall lamp above. */
function Board({ room, p, r }: (typeof boards)[number]) {
  const root = useRef<Group>(null), rocker = useRef<Group>(null);
  const off = useHome((s) => !!s.dark[room]);
  useInteractable({
    id: `switch-${room}`, label: () => (useHome.getState().dark[room] ? "Switch on the light" : "Switch off the light"), rooms: [room], radius: 1.05,
    at: [p[0] + Math.sin(r) * 0.12, p[1], p[2] + Math.cos(r) * 0.12],
    action: () => { sfx("switch"); useHome.getState().toggleLight(room); },
  });
  useFrame((_, dt) => {
    root.current!.visible = visibleFrom[useGame.getState().phase === "playing" ? runtime.room : "lawn"].includes(room);
    const x = rocker.current!.rotation; x.x += ((off ? -0.2 : 0.2) - x.x) * Math.min(1, dt * 22);
  });
  return (
    <group ref={root} position={p} rotation={[0, r, 0]}>
      <Batch>
        <Box s={[0.3, 0.17, 0.02]} b={0.008} p={[0, 0, 0.012]} c="#f7f4ec" rough={0.35} /><Box s={[0.27, 0.13, 0.012]} b={0.004} p={[0, 0, 0.022]} c="#dfdacd" rough={0.5} />
        {[-0.05, -0.012].map((x) => <Box key={x} s={[0.032, 0.085, 0.014]} b={0.004} p={[x, 0, 0.03]} r={[-0.14, 0, 0]} c="#fffdf6" rough={0.3} />)}
        <Cyl s={[0.026, 0.028, 0.02]} p={[0.045, 0, 0.034]} r={[Math.PI / 2, 0, 0]} c="#fffdf6" /><Box s={[0.006, 0.022, 0.006]} b={0} p={[0.045, 0.01, 0.046]} c="#b5482f" />
        {[[0.105, 0.02], [0.093, -0.012], [0.117, -0.012]].map(([x, y]) => <Cyl key={`${x}`} s={[0.005, 0.005, 0.004]} p={[x, y, 0.03]} r={[Math.PI / 2, 0, 0]} c="#2a2422" />)}
        {/* wall lamp */}
        <group position={[0, 0.78, 0]}><Box s={[0.1, 0.16, 0.03]} b={0.012} p={[0, 0, 0.015]} {...brass} /><Cyl s={[0.012, 0.012, 0.12]} p={[0, 0, 0.08]} r={[Math.PI / 2, 0, 0]} {...brass} /><Cyl s={[0.05, 0.09, 0.15]} p={[0, 0.06, 0.15]} c="#ffe2ad" glow={0.85} rough={0.8} /><Ball s={0.022} p={[0, -0.03, 0.15]} {...brass} /></group>
      </Batch>
      <group ref={rocker} position={[-0.095, 0, 0.032]}><Box s={[0.042, 0.09, 0.016]} b={0.005} c="#fffdf6" rough={0.3} /></group>
      <mesh position={[-0.095, 0.054, 0.032]} material={mat(off ? "#ff4a32" : "#5fd07a", { glow: 1.6 })}><sphereGeometry args={[0.0055, 8, 8]} /></mesh>
    </group>
  );
}
