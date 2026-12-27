"use client";
import { Batch } from "../lib/Batch";
import { Ball, Box, Cyl, Strand } from "../lib/primitives";
import { Bush, Flower, PotPlant } from "../outdoors/plants";
import { block, Room } from "./kit";

/** Pocket garden between the kitchen and the staircase. The path runs from the lawn to the first step. */
export default function Garden() {
  const cols = ["#e2b795", "#b7c3a3", "#ffffff", "#ffe27a"];
  return (
    <Room id="garden" solid={[block(2.62, -1.95, 0.55, 2.1), [5.1, -4.6, 5.6, -0.6]]}>
      <Batch>
        <Box s={[0.5, 0.42, 2.1]} p={[2.6, 0.2, -1.95]} c="#e8c4b0" rough={0.95} /><Box s={[0.42, 0.05, 2]} p={[2.6, 0.41, -1.95]} c="#7d5446" rough={1} />
        {Array.from({ length: 11 }, (_, i) => <Flower key={i} p={[2.52 + (i % 3) * 0.08, 0.42, -2.85 + i * 0.18]} c={cols[i % 4]} k={1 + (i % 3) * 0.15} />)}
        {[-4.2, -3.2, -2.1, -1].map((z, i) => <Bush key={z} p={[5.28, 0, z]} k={0.85} bloom={cols[i]} />)}
        <PotPlant p={[2.65, 0, -6]} k={1.2} pot="#8fd9ff" /><PotPlant p={[3.35, 0, -6.1]} k={1} />
        {[[3.9, -0.6], [3.7, -1.6], [4.05, -2.6], [3.85, -3.6], [4.2, -4.6], [4.85, -5.4]].map(([x, z], i) => <Cyl key={i} s={[0.32, 0.35, 0.06]} seg={8} p={[x, -0.012, z]} c={i % 2 ? "#efe7d6" : "#f4e7d2"} />)}
        <Strand pts={[[2.3, 2.5, -0.3], [3.2, 2.12, -0.3], [3.9, 2.05, -0.3], [4.7, 2.14, -0.3], [5.55, 2.5, -0.3]]} w={0.008} c="#ffffff" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Ball key={i} s={0.055} p={[2.55 + i * 0.45, 2.37 - Math.sin(((i + 0.55) / 7) * Math.PI) * 0.36, -0.3]} c={["#ffe9a8", "#f4e7d2", "#c4ecff"][i % 3]} glow={0.9} seg={10} />)}
      </Batch>
    </Room>
  );
}
