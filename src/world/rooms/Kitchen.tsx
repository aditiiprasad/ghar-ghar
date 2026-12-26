"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { eat } from "@/systems/routines";
import { OnWall } from "../house/Walls";
import { Batch } from "../lib/Batch";
import { chrome } from "../lib/materials";
import { Ball, Box, Cyl, Heart, Plane, Ring, Star, Strand } from "../lib/primitives";
import { cloth, granite, laminate, teak, walnut } from "../lib/finishes";
import { sign, tex } from "../lib/textures";
import { PotPlant } from "../outdoors/plants";
import { block, Room } from "./kit";

const Cupboard = ({ x, w = 0.6 }: { x: number; w?: number }) => (
  <group position={[x, 0, 0]}>
    <Box s={[w - 0.01, 0.8, 0.58]} b={0.02} p={[0, 0.46, 0]} {...walnut()} /><Box s={[w - 0.09, 0.62, 0.03]} b={0.012} p={[0, 0.46, 0.295]} {...laminate()} /><Box s={[0.16, 0.022, 0.03]} p={[0, 0.7, 0.325]} c="#e4e9f7" {...chrome} />
  </group>
);

/** Kitchen: fridge, stove, sink and a toaster with opinions. */
export default function Kitchen() {
  const g = () => useGame.getState();
  useInteractable({ id: "fridge", label: "Raid the fridge", at: [-1.2, 1.95, -1.7], radius: 1.5, action: () => { sfx("door"); g().open({ type: "fridge" }); } });
  useInteractable({ id: "stove", label: "Cook something", at: [1.7, 1.35, -2.4], radius: 1.35, action: () => g().open({ type: "cook" }) });
  useInteractable({ id: "tap", label: "Drink some water", at: [0.2, 1.3, -0.4], radius: 1.2, action: () => eat({ id: "water", name: "Water", emoji: "💧", fill: 2, energy: 10, color: "#bfeaff", shape: "cup", line: "hydrated. unstoppable." }) });
  useInteractable({ id: "toaster", label: "Poke the toaster", at: [1.5, 1.3, -0.5], radius: 1.0, action: () => { sfx("select"); g().say("ding! ...it was empty."); } });
  return (
    <Room id="kitchen" solid={[[-0.85, -0.72, 2.05, 0], [1.42, -3.7, 2.05, 0], block(-1.32, -1.7, 0.75, 0.85), block(1.62, -4.7, 0.36, 0.36)]}>
      <OnWall id="front-kitchen"><Batch>
        <group position={[0, 0, -0.4]} rotation={[0, Math.PI, 0]}>
          {[-1.1, -0.5, 0.1, 0.55].map((x) => <Cupboard key={x} x={x} />)}
          <Box s={[2.9, 0.06, 0.66]} b={0.02} p={[-0.6, 0.89, 0.01]} {...granite} />
          <Box s={[0.62, 0.02, 0.4]} p={[-0.2, 0.925, 0.03]} c="#b7c3a3" {...chrome} /><Strand pts={[[-0.2, 0.92, -0.2], [-0.2, 1.2, -0.2], [-0.2, 1.24, -0.06], [-0.2, 1.14, -0.02]]} w={0.02} c="#e4e9f7" {...chrome} />
          <group position={[-1.5, 0.92, 0]}><Box s={[0.32, 0.2, 0.2]} b={0.06} p={[0, 0.11, 0]} c="#e2b795" rough={0.2} /><Box s={[0.22, 0.02, 0.03]} p={[0, 0.21, 0.04]} c="#4a3a30" /><Box s={[0.22, 0.02, 0.03]} p={[0, 0.21, -0.04]} c="#4a3a30" /><Box s={[0.03, 0.05, 0.04]} p={[-0.17, 0.14, 0]} c="#e4e9f7" {...chrome} /></group>
          {[0, 1, 2].map((i) => <group key={i}><Cyl s={[0.065, 0.065, 0.17 + i * 0.03]} p={[0.35 + i * 0.16, 1.01 + i * 0.015, -0.12]} c={["#e2b795", "#ffe27a", "#8fd9ff"][i]} rough={0.3} /><Ball s={0.024} p={[0.35 + i * 0.16, 1.12 + i * 0.03, -0.12]} c="#ffffff" /></group>)}
        </group>
      </Batch></OnWall>
      <OnWall id="kitchen-east"><Batch>
        <group position={[1.74, 0, -2.2]} rotation={[0, -Math.PI / 2, 0]}>
          {[-1.15, 0.5, 1.1].map((x) => <Cupboard key={x} x={x} />)}
          <Box s={[3, 0.06, 0.66]} b={0.02} p={[0, 0.89, 0.01]} {...granite} />
          {/* stove */}
          <Box s={[0.86, 0.84, 0.62]} b={0.03} p={[-0.32, 0.46, 0.02]} c="#ffffff" rough={0.2} /><Box s={[0.6, 0.34, 0.03]} p={[-0.32, 0.42, 0.335]} c="#4a3a30" rough={0.1} /><Box s={[0.6, 0.03, 0.04]} p={[-0.32, 0.65, 0.35]} c="#e4e9f7" {...chrome} />
          {[-0.3, -0.1, 0.1, 0.3].map((x) => <Cyl key={x} s={[0.03, 0.03, 0.03]} p={[-0.32 + x * 0.9, 0.79, 0.34]} r={[Math.PI / 2, 0, 0]} c="#c67f5e" />)}
          <Box s={[0.82, 0.02, 0.56]} p={[-0.32, 0.925, 0.02]} c="#4a3a30" rough={0.15} />{[[-0.2, 0.12], [0.2, 0.12], [-0.2, -0.13], [0.2, -0.13]].map(([x, z], i) => <Ring key={i} s={[0.09, 0.01]} p={[-0.32 + x, 0.94, 0.02 + z]} r={[Math.PI / 2, 0, 0]} c="#ff7a7a" glow={0.3} />)}
          <Cyl s={[0.12, 0.11, 0.13]} p={[-0.52, 1.0, -0.11]} c="#8fc7ff" rough={0.2} /><Ball s={0.03} p={[-0.52, 1.1, -0.11]} c="#ffffff" /><Cyl s={[0.125, 0.125, 0.015]} p={[-0.52, 1.072, -0.11]} c="#a9d8ff" />
          <Cyl s={[0.13, 0.1, 0.05]} p={[-0.12, 0.965, 0.14]} c="#4a3a30" rough={0.3} /><Cyl s={[0.014, 0.014, 0.22]} p={[-0.12, 0.98, 0.36]} r={[Math.PI / 2, 0, 0]} c="#c58a5a" />
          {/* microwave */}
          <Box s={[0.56, 0.32, 0.36]} b={0.04} p={[0.95, 1.08, -0.08]} c="#f4f6fd" rough={0.25} /><Box s={[0.34, 0.2, 0.02]} p={[0.88, 1.08, 0.105]} c="#4a3a30" rough={0.1} /><Box s={[0.08, 0.05, 0.02]} p={[1.15, 1.15, 0.105]} c="#7cf0ff" glow={0.8} />
          <Cyl s={[0.1, 0.13, 0.2]} p={[-1.15, 1.02, -0.05]} c="#ffe27a" rough={0.2} /><Strand pts={[[-1.24, 1.05, -0.05], [-1.33, 1.1, -0.05], [-1.36, 1.16, -0.05]]} w={0.02} c="#ffe27a" /><Ring s={[0.08, 0.012]} arc={Math.PI} p={[-1.15, 1.13, -0.05]} c="#e4e9f7" {...chrome} />
        </group>
      </Batch></OnWall>
      <Batch>
        <Cyl s={[0.17, 0.17, 0.05]} p={[1.62, 0.55, -4.7]} {...teak()} /><Cyl s={[0.025, 0.12, 0.52]} p={[1.62, 0.27, -4.7]} c="#e4e9f7" {...chrome} /><PotPlant p={[1.62, 0.57, -4.7]} k={0.7} pot="#ffffff" />
        <Box s={[1.1, 0.012, 0.7]} p={[0.2, 0.01, -1.3]} {...cloth(tex.blockPrint("#e8d9b8", "#a4552f", "#6f7f5b"))} />
      </Batch>
      <OnWall id="kitchen-west"><Fridge />
        <Batch>
          <Box s={[0.24, 0.04, 1.3]} p={[-1.54, 1.55, -3.6]} {...walnut()} />{[0, 1, 2, 3, 4].map((i) => <Cyl key={i} s={[0.055, 0.045, 0.1]} p={[-1.54, 1.62, -4.1 + i * 0.25]} c={["#e2b795", "#8fd9ff", "#ffe27a", "#b7c3a3", "#a5f3d0"][i]} rough={0.25} />)}
          <Plane s={[0.95, 0.42]} p={[-1.65, 2.02, -3.6]} r={[0, Math.PI / 2, 0]} map={sign("kitchen", 512, 226, { bg: "#f3e2bd", fg: "#8a3f28", lines: ["will code", "for snacks"], size: 78, font: "display", border: "#8a3f28" })} />
        </Batch>
      </OnWall>
    </Room>
  );
}

function Fridge() {
  const door = useRef<Group>(null);
  useFrame((_, dt) => { const open = useGame.getState().panel?.type === "fridge"; const d = door.current!; d.rotation.y += ((open ? 1.75 : 0) - d.rotation.y) * Math.min(1, dt * 7); });
  return (
    <group position={[-1.32, 0, -1.7]} rotation={[0, Math.PI / 2, 0]}>
      <Batch>
        <Box s={[0.82, 1.78, 0.56]} b={0.07} p={[0, 0.91, -0.06]} c="#4b4e52" rough={0.28} metal={0.45} />
        <Box s={[0.7, 1.05, 0.02]} p={[0, 0.66, 0.225]} c="#fdfeff" glow={0.35} />
        {[0.4, 0.75].map((y) => <Box key={y} s={[0.68, 0.015, 0.04]} p={[0, y, 0.24]} c="#d6e6f2" />)}
        {[[-0.2, 0.47, "#c67f5e"], [0, 0.46, "#ffe27a"], [0.2, 0.49, "#8fd98a"], [-0.18, 0.84, "#ffb27a"], [0.12, 0.83, "#e2b795"], [-0.05, 0.22, "#b7c3a3"]].map(([x, y, c], i) => <Ball key={i} s={0.06} k={[1, 1.1, 0.5]} p={[x as number, y as number, 0.25]} c={c as string} />)}
        <Box s={[0.8, 0.48, 0.08]} b={0.035} p={[0, 1.5, 0.27]} c="#4b4e52" rough={0.28} metal={0.45} /><Cyl s={[0.018, 0.018, 0.26]} p={[0.32, 1.42, 0.34]} c="#e4e9f7" {...chrome} />
        <Star s={0.06} d={0.015} p={[-0.2, 1.55, 0.32]} c="#ffe27a" /><Heart s={0.06} d={0.015} p={[-0.02, 1.45, 0.32]} c="#c67f5e" />
      </Batch>
      <group ref={door} position={[-0.4, 0, 0.23]}><Batch>
        <Box s={[0.8, 1.16, 0.08]} b={0.035} p={[0.4, 0.66, 0.04]} c="#4b4e52" rough={0.28} metal={0.45} /><Cyl s={[0.018, 0.018, 0.42]} p={[0.72, 0.9, 0.11]} c="#e4e9f7" {...chrome} />
        <Box s={[0.2, 0.24, 0.006]} b={0} p={[0.3, 0.82, 0.084]} r={[0, 0, 0.08]} c="#fff9ea" /><Heart s={0.035} d={0.012} p={[0.3, 0.93, 0.09]} c="#c67f5e" /><Box s={[0.15, 0.12, 0.006]} b={0} p={[0.52, 0.64, 0.084]} r={[0, 0, -0.1]} c="#ffe27a" /><Star s={0.03} d={0.012} p={[0.52, 0.69, 0.09]} c="#7d9678" />
      </Batch></group>
    </group>
  );
}
