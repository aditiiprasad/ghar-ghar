import { Ball, Box, Cyl, Plane, type V3 } from "../lib/primitives";
import { paint, tex } from "../lib/textures";
import { Slab, wood } from "../house/Upper";
import { PotPlant } from "./plants";

export interface KothiProps { p: V3; r?: number; w?: number; d?: number; floors?: number; wall: string; accent: "wood" | "stone" | "brick" | "tile"; rail: "steel" | "glass" | "wall"; seed?: number }

const pane = () => paint("pane", 128, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#93abb5"); g.addColorStop(0.5, "#5c7480"); g.addColorStop(1, "#7b929b"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(240,228,205,.75)"; c.fillRect(6, 8, 34, h); c.fillRect(w - 34, 8, 28, h); });

/** A builder-floor house of the kind that lines every sector road: stilt parking, balconies, tanks on the roof. Faces +z. */
export function Kothi({ p, r = 0, w = 9, d = 11, floors = 3, wall, accent, rail, seed = 0 }: KothiProps) {
  const X = w / 2, base = 2.6, fh = 2.95, top = base + floors * fh, plain = { map: tex.plaster(wall), rough: 0.95 };
  const trim = accent === "wood" ? wood() : accent === "stone" ? { map: tex.stoneTile("#c9b48c"), rough: 0.7 } : accent === "brick" ? { map: tex.pavers("#a5533a", "#8f4430", "#cdb9a2"), rough: 0.95 } : { map: tex.stoneTile("#8d8a86"), rough: 0.5 };
  const flip = seed % 2 ? -1 : 1, ground = ["#5a5552", "#6d635a", "#4f4b4a"][seed % 3];
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Slab a={[-X, base, -d]} b={[X, top, 0]} look={plain} /><Slab a={[-X + 0.1, 0, -d]} b={[X - 0.1, base, -1.6]} c={ground} look={{ rough: 0.9 }} />
      {[-X + 0.2, 0, X - 0.2].map((x) => <Box key={x} s={[0.35, base, 0.35]} b={0} p={[x, base / 2, -0.3]} c={wall} />)}
      <Slab a={flip > 0 ? [-X, base, 0] : [X - w * 0.26, base, 0]} b={flip > 0 ? [-X + w * 0.26, top + 0.5, 0.45] : [X, top + 0.5, 0.45]} look={trim} />
      {Array.from({ length: floors }, (_, i) => {
        const y = base + i * fh, a = flip > 0 ? -X + w * 0.28 : -X, b = flip > 0 ? X : X - w * 0.28, m = (a + b) / 2, len = b - a;
        return (
          <group key={i}>
            <Box s={[len, 0.24, 1.3]} b={0} p={[m, y, 0.65]} c="#e6ddcc" rough={0.9} />
            {rail === "steel" && <>{[0.35, 0.6, 0.85, 1.05].map((h) => <Box key={h} s={[len, 0.035, 0.035]} b={0} p={[m, y + h, 1.24]} c="#b9bcc0" rough={0.3} metal={0.7} />)}{Array.from({ length: 6 }, (_, n) => <Box key={n} s={[0.05, 0.98, 0.05]} b={0} p={[a + 0.05 + (n * (len - 0.1)) / 5, y + 0.6, 1.24]} c="#b9bcc0" rough={0.3} metal={0.7} />)}</>}
            {rail === "glass" && <><Box s={[len, 0.85, 0.03]} b={0} p={[m, y + 0.58, 1.24]} c="#7fa3a0" opacity={0.45} rough={0.05} /><Box s={[len, 0.05, 0.07]} b={0} p={[m, y + 1.03, 1.24]} c="#2b2a2b" /></>}
            {rail === "wall" && <Slab a={[a, y, 1.16]} b={[b, y + 0.98, 1.3]} look={i % 2 ? plain : trim} />}
            <Plane s={[1.9, 2.1]} p={[m - flip * len * 0.18, y + 1.2, 0.03]} map={pane()} rough={0.15} /><Box s={[2.05, 0.09, 0.1]} b={0} p={[m - flip * len * 0.18, y + 2.28, 0.04]} c="#4a3022" />
            <Plane s={[1.2, 1.15]} p={[m + flip * len * 0.27, y + 1.55, 0.03]} map={pane()} rough={0.15} /><Box s={[1.5, 0.08, 0.4]} b={0} p={[m + flip * len * 0.27, y + 2.24, 0.2]} c="#e6ddcc" />
            {(i + seed) % 2 === 0 ? <group position={[m + flip * len * 0.44, y + 0.5, 0.2]}><Box s={[0.75, 0.55, 0.3]} b={0.03} c="#e6e4de" /><Cyl s={[0.2, 0.2, 0.02]} p={[-0.1, 0, 0.16]} r={[Math.PI / 2, 0, 0]} c="#4a4a4a" /></group>
              : <PotPlant p={[m + flip * len * 0.42, y + 0.12, 0.95]} k={1.1} pot="#a5533a" />}
            {(i * 3 + seed) % 4 === 1 && <Box s={[0.75, 0.6, 0.03]} b={0} p={[m, y + 0.86, 1.3]} c={["#c94b3a", "#d9a441", "#3f6b8c"][seed % 3]} rough={1} />}
            {[-1, 1].map((k) => <Plane key={k} s={[1.3, 1.1]} p={[k * (X + 0.02), y + 1.5, -d * 0.45]} r={[0, (k * Math.PI) / 2, 0]} map={pane()} rough={0.15} />)}
          </group>
        );
      })}
      {/* terrace */}
      {[[-X, -X + 0.14], [X - 0.14, X]].map(([a, b]) => <Slab key={a} a={[a, top, -d]} b={[b, top + 0.8, 0]} look={plain} />)}<Slab a={[-X, top, -0.14]} b={[X, top + 0.8, 0.1]} look={plain} />
      <Slab a={[-1.4, top, -d * 0.75]} b={[1.6, top + 2.2, -d * 0.4]} look={plain} />
      <Cyl s={[0.6, 0.6, 1.05]} p={[flip * -X * 0.6, top + 1.1, -d * 0.4]} c={seed % 3 ? "#1f2022" : "#e9e6dd"} rough={0.6} /><Cyl s={[0.25, 0.58, 0.2]} p={[flip * -X * 0.6, top + 1.72, -d * 0.4]} c={seed % 3 ? "#1f2022" : "#e9e6dd"} rough={0.6} />
      {/* front wall and gate */}
      <Slab a={[-X, 0, 1.9]} b={[-X + w * 0.42, 1.35, 2.1]} look={trim} /><Slab a={[X - w * 0.14, 0, 1.9]} b={[X, 1.35, 2.1]} look={trim} />
      {Array.from({ length: 12 }, (_, i) => <Box key={i} s={[0.05, 1.3, 0.05]} b={0} p={[-X + w * 0.43 + (i * w * 0.42) / 11, 0.72, 2]} c="#2b2a2b" metal={0.4} rough={0.4} />)}{[0.15, 1.35].map((y) => <Box key={y} s={[w * 0.43, 0.06, 0.06]} b={0} p={[-X + w * 0.64, y, 2]} c="#2b2a2b" />)}
      <Ball s={0.5} k={[1.1, 0.9, 0.7]} p={[-X + 1, 1.3, 1.6]} c="#5f9450" rough={1} /><Ball s={0.4} k={[1.2, 0.8, 0.7]} p={[-X + 1.8, 1.25, 1.6]} c={["#c9407a", "#4f8145", "#d8622f"][seed % 3]} rough={1} />
    </group>
  );
}
