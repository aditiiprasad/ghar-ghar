import { bounds, levelOf, roofWalls, stair, STOREY, upperWalls, walls, WALL_T, type Rect, type WallDef } from "@/config/house";

/** Static axis-aligned boxes. Rooms register their furniture through useColliders. */
const groups = new Map<string, { rects: Rect[]; levels: number[] }>();

const solidWalls = (list: WallDef[]): Rect[] => list.flatMap((w) => {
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
groups.set("walls", { rects: solidWalls(walls), levels: [0] });
groups.set("walls-up", { rects: solidWalls(upperWalls), levels: [1, 2] });
groups.set("walls-top", { rects: solidWalls(roofWalls), levels: [3] });
const S = stair;
/** Rail between the two flights, and the one on the garden side. */
groups.set("stair-rails", { rects: [[S.mid - 0.05, S.z0, S.mid + 0.05, S.z1], [5.56, S.z0, S.x0, 0.1]], levels: [0, 1, 2, 3] });
/** Under the upper flight on the ground, and where a flight would go on above the roof. */
const under: Rect = [S.mid, S.z0, 8.4, S.z1], over: Rect = [5.56, S.z0, S.mid, S.z1];

/** Height of the floor under her. Flights overlap from storey to storey, so the nearest one to where she is wins. */
export function groundAt(x: number, y: number, z: number) {
  if (x < S.x0 - 0.1 || z < S.z0 || z > 0) return Math.max(0, Math.min(3, Math.round(y / STOREY))) * STOREY;
  const half = STOREY / 2, rise = half / S.steps, run = (S.z1 - S.z0) / S.steps;
  const step = (d: number) => Math.min(S.steps, Math.floor(d / run) + 1) * rise;
  const h = z >= S.z1 ? half : x < S.mid ? step(z - S.z0) : half + step(S.z1 - z);
  return Math.max(0, Math.min(2, Math.round((y - h) / STOREY))) * STOREY + h;
}

export const setColliders = (id: string, rects: Rect[], levels = [0]) => { groups.set(id, { rects, levels }); };
export const removeColliders = (id: string) => { groups.delete(id); };

const RADIUS = 0.24;

/** Slides a circle out of every box it overlaps on her storey. */
export function resolve(x: number, z: number, y = 0): [number, number] {
  const level = levelOf(y), extra = y < 1.2 ? [under] : y > 8.4 ? [over] : [];
  const near = [extra, ...[...groups.values()].filter((g) => g.levels.includes(level)).map((g) => g.rects)];
  x = Math.min(bounds[2] - RADIUS, Math.max(bounds[0] + RADIUS, x));
  z = Math.min(bounds[3] - RADIUS, Math.max(bounds[1] + RADIUS, z));
  for (let pass = 0; pass < 2; pass++) {
    for (const rects of near) {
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
