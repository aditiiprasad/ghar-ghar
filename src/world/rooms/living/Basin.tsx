"use client";
import { useInteractable } from "@/systems/interactions";
import { admireMirror, brushTeeth, washFace } from "@/systems/routines";
import { OnWall } from "../../house/Walls";
import { Batch } from "../../lib/Batch";
import { brass, ceramic, cloth, granite, steel, stone, teak } from "../../lib/finishes";
import { Ball, Box, Cyl, Loft, Ring, Strand } from "../../lib/primitives";
import { tex } from "../../lib/textures";
import { PotPlant } from "../../outdoors/plants";
import { block, Mirror } from "../kit";

const Z = -9.95, stand: [number, number, number] = [1.18, 0, Z];
export const basinSolid = [block(1.8, Z, 0.5, 1.16)];

/** Wash basin on its brown marble panel, right next to the washroom door, like at home. */
export function Basin() {
  useInteractable({ id: "basin-brush", label: "Brush teeth", at: [1.72, 1.2, Z - 0.42], radius: 0.95, action: () => brushTeeth(stand, Math.PI / 2) });
  useInteractable({ id: "basin-face", label: "Wash face", at: [1.72, 1.2, Z + 0.02], radius: 0.95, action: () => washFace(stand, Math.PI / 2) });
  useInteractable({ id: "basin-mirror", label: "Check the mirror", at: [1.72, 1.75, Z + 0.46], radius: 0.95, action: () => admireMirror(Math.PI / 2, -Math.PI / 2 - 0.45, stand) });
  return (
    <OnWall id="living-east">
      <Batch>
        <group position={[2.04, 0, Z]} rotation={[0, -Math.PI / 2, 0]}>
          <Box s={[1.3, 2.25, 0.024]} b={0} p={[0, 1.13, 0.012]} {...stone()} /><Box s={[1.36, 0.05, 0.05]} b={0.01} p={[0, 2.27, 0.025]} {...granite} />
          {/* vanity */}
          <Box s={[1.08, 0.66, 0.42]} b={0.015} p={[0, 0.43, 0.24]} {...ceramic} />{[-1, 1].map((k) => <group key={k}><Box s={[0.51, 0.56, 0.02]} b={0.008} p={[k * 0.265, 0.43, 0.455]} c="#efe6d6" rough={0.25} /><Strand pts={[[k * 0.05, 0.5, 0.468], [k * 0.05, 0.53, 0.492], [k * 0.05, 0.6, 0.492], [k * 0.05, 0.63, 0.468]]} w={0.008} {...steel} /></group>)}
          <Box s={[1.04, 0.08, 0.38]} b={0} p={[0, 0.06, 0.22]} {...granite} /><Box s={[1.16, 0.04, 0.5]} b={0.012} p={[0, 0.78, 0.25]} {...granite} />
          {/* basin and tap */}
          <Loft rings={[[0.8, 0.15, 0.11], [0.83, 0.2, 0.145], [0.9, 0.25, 0.18], [0.925, 0.255, 0.185], [0.92, 0.235, 0.165], [0.86, 0.19, 0.13], [0.835, 0.1, 0.07], [0.834, 0.001, 0.001]]} seg={36} p={[0, 0, 0.27]} {...ceramic} />
          <Cyl s={[0.02, 0.02, 0.006]} p={[0, 0.84, 0.27]} {...steel} /><Strand pts={[[0, 0.8, 0.07], [0, 1.02, 0.07], [0, 1.08, 0.12], [0, 1.06, 0.2], [0, 1.02, 0.215]]} w={0.014} {...steel} /><Box s={[0.016, 0.012, 0.08]} b={0.004} p={[0, 1.09, 0.06]} r={[0.4, 0, 0]} {...steel} />
          {/* hand wash, toothbrushes, soap, folded towel, plant */}
          <Loft rings={[[0.8, 0.034, 0.024], [0.9, 0.034, 0.024], [0.925, 0.014, 0.014], [0.945, 0.014, 0.014]]} p={[0.36, 0, 0.18]} c="#7d9678" rough={0.2} /><Strand pts={[[0.36, 0.94, 0.18], [0.36, 0.97, 0.18], [0.36, 0.972, 0.225]]} w={0.006} c="#f4ead6" />
          <Cyl s={[0.036, 0.032, 0.1]} p={[-0.38, 0.85, 0.16]} c="#b5673f" rough={0.35} />{[["#c67f5e", 0.18], ["#6f94a8", -0.16]].map(([c, a]) => <Box key={c} s={[0.009, 0.17, 0.009]} b={0} p={[-0.38 + (a as number) * 0.08, 0.93, 0.16]} r={[0.05, 0, -(a as number)]} c={c as string} />)}
          <Loft rings={[[0.8, 0.05, 0.035], [0.815, 0.062, 0.045], [0.814, 0.05, 0.035]]} p={[0.4, 0, 0.36]} c="#efe0c2" /><Ball s={0.034} k={[1.2, 0.5, 0.8]} p={[0.4, 0.828, 0.36]} c="#e7b9a0" rough={0.4} />
          <Box s={[0.2, 0.05, 0.14]} b={0.02} p={[-0.4, 0.825, 0.37]} {...cloth(tex.blockPrint("#e8d9b8", "#7d9678"))} /><Box s={[0.19, 0.045, 0.13]} b={0.018} p={[-0.4, 0.87, 0.37]} c="#c67f5e" rough={1} />
          {/* mirror frame, light, shelf */}
          <Box s={[0.76, 0.92, 0.03]} b={0.01} p={[0, 1.62, 0.036]} {...teak()} />
          <Box s={[0.5, 0.035, 0.05]} b={0.015} p={[0, 2.15, 0.09]} {...brass} /><Box s={[0.46, 0.03, 0.036]} b={0.012} p={[0, 2.13, 0.1]} c="#fff0cf" glow={1} />
          {/* towel ring */}
          <Ball s={0.018} p={[-0.52, 1.42, 0.035]} {...steel} /><Ring s={[0.075, 0.006]} p={[-0.52, 1.345, 0.05]} {...steel} /><Box s={[0.15, 0.4, 0.028]} b={0.012} p={[-0.52, 1.1, 0.055]} c="#7a4a33" rough={1} /><Box s={[0.152, 0.03, 0.032]} b={0.01} p={[-0.52, 0.97, 0.055]} c="#e2c9a0" rough={1} />
          <PotPlant p={[0.52, 0.8, 0.12]} k={0.32} pot="#efe6d6" />
        </group>
      </Batch>
      <Mirror p={[1.984, 1.62, Z]} r={[0, -Math.PI / 2, 0]} s={[0.66, 0.82]} near={3} />
    </OnWall>
  );
}
