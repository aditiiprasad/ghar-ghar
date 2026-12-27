import { rooms, pool, stair, terrace, type Rect } from "@/config/house";
import { Batch } from "../lib/Batch";
import { mat } from "../lib/materials";
import { tex } from "../lib/textures";
import { meterFloor } from "./uv";

const marble = (): [ReturnType<typeof mat>, number] => [mat("#ffffff", { map: tex.marble(), rough: 0.24 }), 0.4];

/** Black stone line set into the marble, a hand's width in from the walls. */
const inlays: [number, number][][] = [
  [[-7.86, -12.7], [1.7, -12.7], [1.7, -5.64], [-2.2, -5.64], [-2.2, -0.44], [-7.86, -0.44]],
  [[-7.86, -20.42], [-0.54, -20.42], [-0.54, -13.58], [-7.86, -13.58]],
  [[6.02, -12.78], [7.94, -12.78], [7.94, -6.2], [6.02, -6.2]],
];
const inlayRects = inlays.flatMap((pts) => pts.map((a, i): Rect => { const b = pts[(i + 1) % pts.length], t = 0.035; return [Math.min(a[0], b[0]) - t, Math.min(a[1], b[1]) - t, Math.max(a[0], b[0]) + t, Math.max(a[1], b[1]) + t]; }));

const floorFor: Record<string, () => [ReturnType<typeof mat>, number] | null> = {
  living: () => marble(), hall: () => marble(), stairs: () => marble(), bedroom: () => marble(), kitchen: () => marble(),
  study: () => [mat("#ffffff", { map: tex.wood("#a8714a", "#7a4a2c"), rough: 0.45 }), 0.5],
  wash: () => [mat("#ffffff", { map: tex.checker("#b9a184", "#efe6d6"), rough: 0.25 }), 1.1],
  yard: () => [mat("#ffffff", { map: tex.paving("#d8d0c0", "#bdb3a0"), rough: 0.9 }), 0.7],
};

/** Marble, wood and tile again for an upper storey, leaving the stairwell open. Local height 0. */
export function StoreyFloor() {
  const open: [ReturnType<typeof mat>, number] = [mat("#ffffff", { map: tex.paving("#dcb08a", "#b98863"), rough: 0.85 }), 0.8];
  return (
    <>
      {inlayRects.map((q, i) => <mesh key={`i${i}`} geometry={meterFloor(...q)} material={mat("#2b2826", { rough: 0.2 })} receiveShadow position={[0, 0.008, 0]} />)}
      {rooms.filter((r) => r.indoor).flatMap((r) => { const f = floorFor[r.id]()!; return r.rects.map(([a, b, c, d], i) => <mesh key={r.id + i} geometry={meterFloor(a, b, c, r.id === "stairs" ? stair.z0 : d, f[1])} material={f[0]} receiveShadow position={[0, 0.004, 0]} />); })}
      <mesh geometry={meterFloor(...terrace, open[1])} material={open[0]} receiveShadow position={[0, 0.004, 0]} />
    </>
  );
}

export function Floors() {
  const deck = mat("#ffffff", { map: tex.paving("#e6d2b4", "#c9ad88"), rough: 0.85 });
  const { x0, x1, z0, z1 } = pool;
  return (
    <Batch>
      {inlayRects.map((q, i) => <mesh key={`i${i}`} geometry={meterFloor(...q)} material={mat("#2b2826", { rough: 0.2 })} receiveShadow position={[0, 0.008, 0]} />)}
      {rooms.flatMap((r) => {
        const f = floorFor[r.id]?.();
        return f ? r.rects.map((q, i) => <mesh key={r.id + i} geometry={meterFloor(...q, f[1])} material={f[0]} receiveShadow position={[0, r.indoor ? 0.004 : -0.012, 0]} />) : [];
      })}
      {([[x0 - 0.75, z1, x1 + 0.75, -20.86], [x0 - 0.75, z0 - 0.75, x1 + 0.75, z0], [x0 - 0.75, z0, x0, z1], [x1, z0, x1 + 0.75, z1]] as const).map((q, i) => (
        <mesh key={i} geometry={meterFloor(q[0], q[1], q[2], q[3], 0.8)} material={deck} receiveShadow position={[0, -0.008, 0]} />
      ))}
    </Batch>
  );
}
