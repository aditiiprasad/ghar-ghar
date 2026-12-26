"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useInteractable } from "@/systems/interactions";
import { ruko } from "@/systems/ruko";
import { Batch } from "../lib/Batch";
import { chrome } from "../lib/materials";
import { Box, Cyl, Plane, Ring, Star } from "../lib/primitives";
import { sign } from "../lib/textures";
import { block, Room } from "./kit";

const at: [number, number] = [4.1, -24.2];
const Cone = ({ p }: { p: [number, number, number] }) => <group position={p}><Box s={[0.34, 0.03, 0.34]} p={[0, 0.015, 0]} c="#ff7a4d" /><Cyl s={[0.03, 0.13, 0.46]} p={[0, 0.25, 0]} c="#ff7a4d" rough={0.5} /><Cyl s={[0.067, 0.092, 0.11]} p={[0, 0.28, 0]} c="#ffffff" /></group>;

/** The empty lot from the sketch: a placeholder for whatever gets built next. */
export default function Yard() {
  const board = useRef<Group>(null);
  useInteractable({ id: "lot", label: "What's this going to be?", at: [at[0], 2.5, at[1] + 0.4], radius: 2, action: () => { ruko(); } });
  useFrame(({ clock }) => { board.current!.rotation.y = Math.sin(clock.elapsedTime * 0.7) * 0.18; });
  return (
    <Room id="yard" solid={[block(at[0], at[1], 0.4, 0.3), block(6.9, -26, 1.1, 1.1), block(1.6, -26, 0.9, 0.7)]}>
      <Batch>
        <Cyl s={[1.55, 1.55, 0.02]} p={[at[0], 0, at[1]]} c="#ff8f96" rough={0.9} seg={48} /><Ring s={[1.62, 0.035]} p={[at[0], 0.015, at[1]]} r={[Math.PI / 2, 0, 0]} c="#ffffff" />
        <Cyl s={[0.05, 0.06, 1.2]} p={[at[0], 0.6, at[1]]} c="#e4e9f7" {...chrome} />
        <Cone p={[2.7, 0, -23.2]} /><Cone p={[5.6, 0, -23.1]} /><Cone p={[2.6, 0, -25.4]} /><Cone p={[5.7, 0, -25.3]} />
        {[[6.9, 0.4, -26, "#e0ab7c"], [6.75, 1.05, -26.1, "#eec097"]].map(([x, y, z, c], i) => <group key={i} position={[x as number, y as number, z as number]} rotation={[0, i * 0.4, 0]}><Box s={[i ? 0.55 : 0.8, i ? 0.5 : 0.8, i ? 0.55 : 0.8]} b={0.03} c={c as string} rough={0.9} /><Star s={0.15} d={0.02} p={[0, 0, i ? 0.285 : 0.41]} c="#e2b795" /></group>)}
        {[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} s={[0.4, 0.13, 0.2]} b={0.015} p={[1.4 + (i % 2) * 0.42, 0.07 + Math.floor(i / 2) * 0.14, -26]} c={i % 3 ? "#f0a08a" : "#e88f7a"} rough={1} />)}
      </Batch>
      <group ref={board} position={[at[0], 1.75, at[1]]}>
        <Cyl s={[0.78, 0.78, 0.09]} r={[Math.PI / 2, 0, 0]} c="#c67f5e" rough={0.3} seg={48} /><Ring s={[0.77, 0.045]} c="#e4e9f7" {...chrome} />
        {[0, Math.PI].map((r) => <group key={r} rotation={[0, r, 0]}><Plane s={[1.06, 0.62]} p={[0, 0, 0.05]} map={sign("lot", 512, 300, { bg: "#c67f5e", fg: "#ffffff", lines: ["coming", "soon"], size: 130, font: "display" })} /></group>)}
      </group>
    </Room>
  );
}
