"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { useInteractable } from "@/systems/interactions";
import { doPuja, TULSI } from "@/systems/puja";
import { Batch } from "../../lib/Batch";
import { Ball, Box, Cyl, Loft, Plane, Strand } from "../../lib/primitives";
import { font, paint } from "../../lib/textures";

const om = () => paint("om", 160, 160, (c, w, h) => { c.fillStyle = "#e9dfc9"; c.fillRect(0, 0, w, h); c.fillStyle = "#b5482f"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `112px "Kohinoor Devanagari", "Noto Sans Devanagari", ${font("body")}`; c.fillText("ॐ", w / 2, h / 2 + 10); });
const rangoli = () => paint("rangoli", 512, 512, (c, w) => {
  c.clearRect(0, 0, w, w); c.translate(w / 2, w / 2); c.lineWidth = 7; c.lineCap = "round";
  [[16, 205, "#e8701c"], [12, 150, "#fff6e4"], [8, 96, "#c8385a"]].forEach(([n, r, k]) => { for (let i = 0; i < (n as number); i++) { c.save(); c.rotate((i / (n as number)) * Math.PI * 2); c.strokeStyle = k as string; c.beginPath(); c.moveTo(0, -(r as number) * 0.62); c.quadraticCurveTo(34, -(r as number) * 0.86, 0, -(r as number)); c.quadraticCurveTo(-34, -(r as number) * 0.86, 0, -(r as number) * 0.62); c.stroke(); c.fillStyle = "#fff6e4"; c.beginPath(); c.arc(0, -(r as number) - 15, 5, 0, 7); c.fill(); c.restore(); } });
  c.setTransform(1, 0, 0, 1, 0, 0);
});

/** Tulsi vrindavan: a whitewashed pedestal with a niche for the diya, a rangoli in front, and room to stand quietly. */
export function Tulsi() {
  const flame = useRef<Group>(null), smoke = useRef<Group>(null), glow = useRef(0);
  useInteractable({ id: "tulsi", label: "Do Puja", at: [TULSI[0], 1.35, TULSI[1]], radius: 1.5, rooms: ["lawn"], enabled: () => !useLive.getState().can, action: doPuja });
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime, on = useLive.getState().diya, busy = useGame.getState().activity?.id === "puja";
    glow.current += ((on ? 1 : 0) - glow.current) * Math.min(1, dt * 2);
    flame.current!.visible = glow.current > 0.02;
    flame.current!.children.forEach((f, i) => { f.scale.set(1, (0.9 + 0.16 * Math.sin(t * 9 + i * 2.1) + 0.08 * Math.sin(t * 17 + i)) * glow.current, 1); });
    smoke.current!.visible = busy;
    smoke.current!.children.forEach((s, i) => { const u = (t * 0.22 + i / 6) % 1; s.position.set(Math.sin(u * 7 + i) * 0.03 * u, u * 0.75, Math.cos(u * 5) * 0.02); s.scale.setScalar((0.3 + u) * Math.sin(u * Math.PI)); });
  });
  const lime = { c: "#efe6d2", rough: 0.95 }, geru = { c: "#a8412a", rough: 0.95 };
  return (
    <group position={[TULSI[0], 0, TULSI[1]]}>
      <Batch>
        <Box s={[0.78, 0.1, 0.78]} b={0.01} p={[0, 0.05, 0]} {...geru} /><Box s={[0.62, 0.1, 0.62]} b={0.01} p={[0, 0.15, 0]} {...lime} /><Box s={[0.42, 0.5, 0.42]} b={0.012} p={[0, 0.45, 0]} {...lime} />
        {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Box key={`${x}${z}`} s={[0.045, 0.5, 0.045]} b={0.01} p={[x * 0.2, 0.45, z * 0.2]} {...geru} />))}
        <Box s={[0.52, 0.05, 0.52]} b={0.01} p={[0, 0.715, 0]} {...geru} /><Loft rings={[[0.73, 0.2, 0.2], [0.8, 0.25, 0.25], [0.83, 0.26, 0.26], [0.83, 0.21, 0.21], [0.8, 0.2, 0.2]]} seg={8} {...lime} /><Cyl s={[0.21, 0.21, 0.01]} p={[0, 0.8, 0]} c="#5b3d2a" rough={1} seg={20} />
        {/* the niche */}
        <Box s={[0.2, 0.2, 0.03]} b={0.004} p={[0, 0.4, 0.2]} c="#3a1f14" rough={1} /><Cyl s={[0.1, 0.1, 0.03]} p={[0, 0.5, 0.2]} r={[Math.PI / 2, 0, 0]} c="#3a1f14" rough={1} seg={24} /><Box s={[0.26, 0.02, 0.1]} b={0.004} p={[0, 0.295, 0.24]} {...geru} />
        {[-1, 1].map((s) => <Plane key={s} s={[0.24, 0.24]} p={[s * 0.212, 0.46, 0]} r={[0, (s * Math.PI) / 2, 0]} map={om()} rough={0.95} />)}
        <Loft rings={[[0.306, 0.018, 0.018], [0.33, 0.04, 0.04], [0.331, 0.03, 0.03]]} p={[0, 0, 0.245]} c="#a9512c" rough={0.9} />{[-0.27, 0.27].map((x) => <Loft key={x} rings={[[0.2, 0.018, 0.018], [0.222, 0.036, 0.036], [0.223, 0.028, 0.028]]} p={[x, 0, 0.27]} c="#a9512c" rough={0.9} />)}
        {/* the plant: woody stems, small leaves in whorls, purple flower spikes */}
        {Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.05 + (i % 3) * 0.045, h = 0.34 + (i % 4) * 0.06, x = Math.sin(a) * r, z = Math.cos(a) * r; return <group key={i}>
          <Strand pts={[[x * 0.3, 0.8, z * 0.3], [x, 0.8 + h * 0.5, z], [x * 1.5, 0.8 + h, z * 1.5]]} w={0.006} c="#6b4a35" rough={1} />
          {[0.35, 0.55, 0.75, 0.95].flatMap((u, k) => [0, 1, 2].map((q) => { const b = a + k + q * 2.1; return <Ball key={`${k}${q}`} s={0.036 - k * 0.003} k={[0.85, 0.35, 1.35]} p={[x * (0.4 + u * 1.1) + Math.sin(b) * 0.04, 0.8 + h * u, z * (0.4 + u * 1.1) + Math.cos(b) * 0.04]} r={[0.4, b, 0]} c={(i + k) % 3 ? "#4c7a3c" : "#6a9450"} rough={0.95} seg={8} />; }))}
          <Cyl s={[0.004, 0.009, 0.08]} p={[x * 1.52, 0.83 + h, z * 1.52]} c="#7b4a78" rough={1} seg={6} /></group>; })}
        {/* a garland round the rim */}
        {Array.from({ length: 30 }, (_, i) => { const a = i * 0.2094; return <Ball key={i} s={0.021} p={[Math.sin(a) * 0.263, 0.79 - Math.abs(Math.sin(a * 2)) * 0.035, Math.cos(a) * 0.263]} c={i % 2 ? "#f0a020" : "#e0571c"} rough={1} seg={7} />; })}
        <Cyl s={[0.045, 0.034, 0.1]} p={[0.36, 0.15, 0.3]} c="#b9793c" rough={0.25} metal={0.7} /><Cyl s={[0.026, 0.036, 0.03]} p={[0.36, 0.213, 0.3]} c="#b9793c" rough={0.25} metal={0.7} /><Cyl s={[0.003, 0.003, 0.17]} p={[-0.13, 0.41, 0.27]} r={[0.1, 0, 0.12]} c="#5a3a24" seg={5} />
      </Batch>
      <mesh position={[0, 0.021, 0.86]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.85, 0.85]} /><meshStandardMaterial map={rangoli()} transparent roughness={1} depthWrite={false} /></mesh>
      <group ref={flame} visible={false}>{([[0, 0.334, 0.262], [-0.27, 0.225, 0.29], [0.27, 0.225, 0.29]] as const).map(([x, y, z]) => <group key={x} position={[x, y, z]}><Ball s={0.013} k={[1, 2.3, 1]} p={[0, 0.026, 0]} c="#ffb02e" glow={2.2} sh={false} /><Ball s={0.05} p={[0, 0.03, 0]} c="#ff9a2e" opacity={0.14} glow={1} sh={false} /></group>)}</group>
      <group ref={smoke} position={[-0.14, 0.5, 0.28]} visible={false}>{[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i}><sphereGeometry args={[0.03, 8, 6]} /><meshBasicMaterial color="#f3ede2" transparent opacity={0.13} depthWrite={false} /></mesh>)}</group>
    </group>
  );
}
