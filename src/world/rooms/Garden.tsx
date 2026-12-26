"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useGame } from "@/store/game";
import { useInteractable } from "@/systems/interactions";
import { sit } from "@/systems/routines";
import { sfx } from "@/systems/audio/engine";
import { Batch } from "../lib/Batch";
import { Ball, Box, Cyl, Strand } from "../lib/primitives";
import { Bush, Flower, PotPlant } from "../outdoors/plants";
import { block, Room } from "./kit";

/** Pocket garden between the kitchen and the staircase, with a swing. */
export default function Garden() {
  const swing = useRef<Group>(null);
  useInteractable({
    id: "swing", label: "Swing for a bit", at: [3.9, 1.1, -4.9], radius: 1.5,
    action: () => { sfx("creak"); sit("swing", [3.9, 0.48, -4.95], 0, [3.9, -3.9], { pose: "swing", face: "happy", cam: { yaw: 0.5, pitch: 0.2, dist: 4 }, onEnd: () => useGame.getState().need({ fun: 10, energy: 5 }) }); },
  });
  useFrame(({ clock }) => { const on = useGame.getState().activity?.id === "swing"; swing.current!.rotation.x = Math.sin(clock.elapsedTime * 1.7) * (on ? 0.09 : 0.02); });
  const cols = ["#e2b795", "#b7c3a3", "#ffffff", "#ffe27a"];
  return (
    <Room id="garden" solid={[block(3.9, -5.05, 1.9, 0.55), block(2.62, -1.95, 0.55, 2.1), [5.1, -4.6, 5.6, -0.6]]}>
      <Batch>
        {[-1, 1].map((k) => <Cyl key={k} s={[0.05, 0.05, 2.35]} p={[3.9 + k * 1.05, 1.17, -5.05]} c="#ffffff" rough={0.4} />)}
        <Box s={[2.4, 0.1, 0.9]} p={[3.9, 2.38, -5.05]} r={[0.1, 0, 0]} c="#b7c3a3" rough={0.6} />
        {[-0.5, 0, 0.5].map((z) => <Box key={z} s={[2.42, 0.03, 0.14]} p={[3.9, 2.435 - z * 0.2, -5.05 + z * 0.62]} r={[0.1, 0, 0]} c="#ffffff" />)}
        <Box s={[0.5, 0.42, 2.1]} p={[2.6, 0.2, -1.95]} c="#e8c4b0" rough={0.95} /><Box s={[0.42, 0.05, 2]} p={[2.6, 0.41, -1.95]} c="#7d5446" rough={1} />
        {Array.from({ length: 11 }, (_, i) => <Flower key={i} p={[2.52 + (i % 3) * 0.08, 0.42, -2.85 + i * 0.18]} c={cols[i % 4]} k={1 + (i % 3) * 0.15} />)}
        {[-4.2, -3.2, -2.1, -1].map((z, i) => <Bush key={z} p={[5.28, 0, z]} k={0.85} bloom={cols[i]} />)}
        <PotPlant p={[2.65, 0, -6]} k={1.2} pot="#8fd9ff" /><PotPlant p={[5.2, 0, -6.1]} k={1.1} />
        {[[3.9, -0.6], [3.7, -1.6], [4.05, -2.6], [3.85, -3.6]].map(([x, z], i) => <Cyl key={i} s={[0.32, 0.35, 0.06]} seg={8} p={[x, -0.012, z]} c={i % 2 ? "#efe7d6" : "#f4e7d2"} />)}
        <Strand pts={[[2.3, 2.5, -0.3], [3.2, 2.12, -0.3], [3.9, 2.05, -0.3], [4.7, 2.14, -0.3], [5.55, 2.5, -0.3]]} w={0.008} c="#ffffff" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Ball key={i} s={0.055} p={[2.55 + i * 0.45, 2.37 - Math.sin(((i + 0.55) / 7) * Math.PI) * 0.36, -0.3]} c={["#ffe9a8", "#f4e7d2", "#c4ecff"][i % 3]} glow={0.9} seg={10} />)}
      </Batch>
      <group ref={swing} position={[3.9, 2.3, -5.05]}>
        {[-1, 1].map((k) => <Cyl key={k} s={[0.012, 0.012, 1.9]} p={[k * 0.8, -0.95, 0]} c="#e4e9f7" seg={6} />)}
        <Box s={[1.75, 0.08, 0.5]} b={0.03} p={[0, -1.88, 0.03]} c="#e2b795" rough={0.8} /><Box s={[1.75, 0.5, 0.07]} b={0.03} p={[0, -1.6, -0.24]} r={[-0.15, 0, 0]} c="#e2b795" rough={0.8} />
        <Box s={[0.36, 0.34, 0.12]} b={0.05} p={[0.6, -1.66, -0.1]} r={[-0.2, -0.2, 0.1]} c="#fff1a8" rough={0.95} />
      </group>
    </Room>
  );
}
