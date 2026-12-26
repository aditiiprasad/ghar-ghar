import { Ball, Box, Cyl, type V3 } from "../lib/primitives";

export function Tree({ p, k = 1, tone = "green" }: { p: V3; k?: number; tone?: "green" | "pink" | "mint" | "champa" }) {
  const c = { green: ["#5f9450", "#74a85c", "#4f8145"], pink: ["#d8622f", "#e57d3c", "#6f9a4e"], mint: ["#7fa877", "#93b985", "#6d9a68"], champa: ["#3f6b3c", "#4d7c46", "#365f36"] }[tone];
  return (
    <group position={p} scale={k}>
      <Cyl s={[0.13, 0.22, 1.9]} p={[0, 0.95, 0]} c="#9a6a55" seg={10} />
      <Cyl s={[0.05, 0.08, 0.8]} p={[0.28, 1.7, 0]} r={[0, 0, -0.8]} c="#9a6a55" seg={8} />
      {tone === "champa" && [[0.5, 2.9, 0.75], [-0.4, 3.2, 0.7], [0.9, 2.4, 0.8], [-0.9, 2.5, 0.75], [0.1, 2.5, 1.2], [-0.3, 2.75, 1], [0.6, 3.4, 0.3], [-0.95, 2.9, 0.1], [1.2, 2.6, 0.1]].map((q, i) => <group key={i} position={q as V3} rotation={[0.9, i, 0]}>{[0, 1, 2, 3, 4].map((n) => <Ball key={n} s={0.085} k={[1, 0.35, 0.62]} p={[Math.cos(n * 1.257) * 0.08, 0, Math.sin(n * 1.257) * 0.08]} r={[0, -n * 1.257, 0]} c="#fbf6ea" seg={8} />)}<Ball s={0.035} p={[0, 0.03, 0]} c="#f2c84b" seg={8} /></group>)}
      <Ball s={0.95} k={[1, 0.86, 1]} p={[0, 2.55, 0]} c={c[0]} rough={1} />
      <Ball s={0.7} p={[0.68, 2.3, 0.2]} c={c[1]} rough={1} />
      <Ball s={0.68} p={[-0.62, 2.35, 0.25]} c={c[2]} rough={1} />
      <Ball s={0.62} p={[0.1, 3.12, 0.1]} c={c[1]} rough={1} />
      <Ball s={0.55} p={[-0.1, 2.3, 0.72]} c={c[1]} rough={1} />
    </group>
  );
}
export function Bush({ p, k = 1, c = "#5f9350", bloom }: { p: V3; k?: number; c?: string; bloom?: string }) {
  return (
    <group position={p} scale={k}>
      <Ball s={0.34} k={[1.1, 0.85, 1]} p={[0, 0.22, 0]} c={c} rough={1} />
      <Ball s={0.26} p={[0.32, 0.17, 0.05]} c={c} rough={1} />
      <Ball s={0.27} p={[-0.3, 0.17, 0.04]} c={c} rough={1} />
      {bloom && [[0.1, 0.46, 0.2], [-0.24, 0.36, 0.2], [0.36, 0.34, 0.2], [-0.05, 0.28, 0.34], [0.2, 0.22, 0.32], [-0.4, 0.22, 0.2]].map((q, i) => <Ball key={i} s={0.055} p={q as V3} c={i % 3 ? bloom : "#ffffff"} seg={8} />)}
    </group>
  );
}
export function Flower({ p, c, k = 1 }: { p: V3; c: string; k?: number }) {
  return (
    <group position={p} scale={k}>
      <Cyl s={[0.012, 0.014, 0.3]} p={[0, 0.15, 0]} c="#5fae66" seg={5} />
      <Ball s={0.05} k={[1.4, 0.4, 0.7]} p={[0.05, 0.1, 0]} r={[0, 0, 0.5]} c="#6cbf74" seg={8} />
      {[0, 1, 2, 3, 4].map((i) => <Ball key={i} s={0.045} k={[1, 0.5, 1]} p={[Math.cos(i * 1.257) * 0.058, 0.31, Math.sin(i * 1.257) * 0.058]} c={c} seg={8} />)}
      <Ball s={0.034} p={[0, 0.325, 0]} c="#ffe27a" seg={8} />
    </group>
  );
}
export function PotPlant({ p, k = 1, pot = "#b5673f" }: { p: V3; k?: number; pot?: string }) {
  return (
    <group position={p} scale={k}>
      <Cyl s={[0.17, 0.12, 0.26]} p={[0, 0.13, 0]} c={pot} rough={0.35} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Ball key={i} s={0.13} k={[0.5, 1.9, 0.18]} p={[Math.sin(i * 0.9) * 0.13, 0.48 + (i % 3) * 0.07, Math.cos(i * 0.9) * 0.13]} r={[Math.cos(i * 0.9) * 0.5, i * 0.9, -Math.sin(i * 0.9) * 0.5]} c={i % 2 ? "#5f9a55" : "#7bb066"} seg={10} />)}
    </group>
  );
}
