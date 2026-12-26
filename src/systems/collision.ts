import { bounds, walls, WALL_T, type Rect } from "@/config/house";

/** Static axis-aligned boxes. Rooms register their furniture through useColliders. */
const groups = new Map<string, Rect[]>();

const wallRects: Rect[] = walls.flatMap((w) => {
  const doors = w.openings.filter((o) => o.kind !== "window").sort((a, b) => a.at - b.at);
  const spans: [number, number][] = [];
  let start = w.from;
  for (const d of doors) {
    spans.push([start, d.at - d.width / 2 + 0.04]);
    start = d.at + d.width / 2 - 0.04;
  }
  spans.push([start, w.to]);
  const t = WALL_T / 2;
  return spans.map(([a, b]): Rect => (w.axis === "x" ? [a, w.c - t, b, w.c + t] : [w.c - t, a, w.c + t, b]));
});
groups.set("walls", wallRects);

export const setColliders = (id: string, rects: Rect[]) => { groups.set(id, rects); };
export const removeColliders = (id: string) => { groups.delete(id); };

const RADIUS = 0.24;

/** Slides a circle out of every box it overlaps. */
export function resolve(x: number, z: number): [number, number] {
  x = Math.min(bounds[2] - RADIUS, Math.max(bounds[0] + RADIUS, x));
  z = Math.min(bounds[3] - RADIUS, Math.max(bounds[1] + RADIUS, z));
  for (let pass = 0; pass < 2; pass++) {
    for (const rects of groups.values()) {
      for (const [x0, z0, x1, z1] of rects) {
        const nx = Math.max(x0, Math.min(x, x1));
        const nz = Math.max(z0, Math.min(z, z1));
        const dx = x - nx, dz = z - nz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= RADIUS * RADIUS) continue;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2);
          x = nx + (dx / d) * RADIUS;
          z = nz + (dz / d) * RADIUS;
        } else {
          const push = [x - x0, x1 - x, z - z0, z1 - z];
          const m = push.indexOf(Math.min(...push));
          if (m === 0) x = x0 - RADIUS;
          else if (m === 1) x = x1 + RADIUS;
          else if (m === 2) z = z0 - RADIUS;
          else z = z1 + RADIUS;
        }
      }
    }
  }
  return [x, z];
}
