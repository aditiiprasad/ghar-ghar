"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { skills } from "@/config/profile";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { startActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { Batch } from "../../lib/Batch";
import { brass, sheesham, steel, walnut } from "../../lib/finishes";
import { chrome } from "../../lib/materials";
import { Ball, Box, Cyl, Plane, Ring, Strand } from "../../lib/primitives";
import { font, paint, sign } from "../../lib/textures";

const X = 6.95, Z = -20.55, FRONT = -20.262;
/** Everything from config/profile.ts, so a new skill there falls out of here as well. */
const things = Object.entries(skills).flatMap(([kind, list]) => list.map((name) => ({ kind, name })));
const tones: Record<string, string[]> = {
  Languages: ["#b5482f", "#2f6b52", "#d9a02e", "#2f5f9a", "#4d5a66", "#3f97a8"], Frontend: ["#3f97a8", "#d0603a", "#5a8fb0"], Backend: ["#5c8a3c", "#3d3a38", "#2f8a78", "#7a4a2f", "#8a5a9a", "#b98f2c", "#a8342a", "#4a6a8a"],
  Databases: ["#4f8a4a", "#3f6a94", "#c98a3a"], "AI / ML": ["#8a5a9a", "#c05a78", "#d9a02e", "#d0603a", "#e0b04a", "#5a8a94", "#6f7f5b"], Tools: ["#d0603a", "#3f7fb0", "#e08a3a", "#2b2826", "#7a5fb0", "#5a8fd0", "#e0a02e"],
};
const tag = (name: string, bg: string) => paint(`skill-${name}`, 384, 128, (c, w, h) => {
  c.fillStyle = "#fdf6e6"; c.fillRect(0, 0, w, h); c.fillStyle = bg; c.fillRect(0, 0, w, 13); c.fillRect(0, h - 13, w, 13);
  c.fillStyle = "#2c1c14"; c.textAlign = "center"; c.textBaseline = "middle"; let size = 62; do { c.font = `700 ${size}px ${font("body")}`; size -= 3; } while (c.measureText(name).width > w - 30); c.fillText(name, w / 2, h / 2 + 3);
});

/** A small thing for each kind of skill: books to read, windows to look at, blocks to build with, drums of data, odd little robots, tins. */
function Thing({ kind, name, tone }: { kind: string; name: string; tone: string }) {
  const map = tag(name, tone);
  return (
    <Batch>
      {kind === "Languages" && <><Box s={[0.25, 0.2, 0.06]} b={0.006} p={[0, 0.1, 0]} c={tone} rough={0.75} /><Box s={[0.235, 0.185, 0.046]} b={0} p={[0.012, 0.1, 0]} c="#f7efdc" /></>}
      {kind === "Frontend" && <><Box s={[0.27, 0.19, 0.022]} b={0.008} p={[0, 0.1, 0]} c={tone} rough={0.4} /><Box s={[0.25, 0.022, 0.024]} b={0} p={[0, 0.18, 0]} c="#fdf6e6" />{[0, 1, 2].map((i) => <Ball key={i} s={0.008} p={[-0.11 + i * 0.022, 0.18, 0.012]} c={["#e0563f", "#e8b23a", "#5fa84a"][i]} />)}</>}
      {kind === "Backend" && <><Box s={[0.24, 0.12, 0.13]} b={0.012} p={[0, 0.06, 0]} c={tone} rough={0.35} />{[-0.075, 0, 0.075].flatMap((x) => [-0.03, 0.03].map((z) => <Cyl key={`${x}${z}`} s={[0.022, 0.022, 0.022]} p={[x, 0.13, z]} c={tone} rough={0.35} seg={14} />))}</>}
      {kind === "Databases" && [0, 1, 2].map((i) => <group key={i}><Cyl s={[0.1, 0.1, 0.052]} p={[0, 0.028 + i * 0.06, 0]} c={tone} rough={0.4} seg={26} /><Ring s={[0.1, 0.004]} p={[0, 0.056 + i * 0.06, 0]} r={[Math.PI / 2, 0, 0]} c="#fdf6e6" /></group>)}
      {kind === "AI / ML" && <><Box s={[0.2, 0.15, 0.12]} b={0.03} p={[0, 0.1, 0]} c={tone} rough={0.4} />{[-0.045, 0.045].map((x) => <Ball key={x} s={0.021} p={[x, 0.138, 0.055]} c="#fff3c4" glow={0.7} />)}<Cyl s={[0.004, 0.004, 0.06]} p={[0, 0.2, 0]} c="#c9cdd2" {...chrome} seg={6} /><Ball s={0.015} p={[0, 0.235, 0]} c="#e0563f" glow={0.4} />{[-1, 1].map((k) => <Cyl key={k} s={[0.022, 0.022, 0.02]} p={[k * 0.108, 0.11, 0]} r={[0, 0, Math.PI / 2]} c="#c9cdd2" {...chrome} />)}</>}
      {kind === "Tools" && <><Cyl s={[0.085, 0.085, 0.17]} p={[0, 0.085, 0]} c={tone} rough={0.3} metal={0.25} seg={26} />{[0.004, 0.17].map((y) => <Cyl key={y} s={[0.089, 0.089, 0.01]} p={[0, y, 0]} c="#d5d8da" rough={0.25} metal={0.7} seg={26} />)}</>}
      <Plane s={[0.225, 0.075]} p={[0, kind === "AI / ML" ? 0.075 : kind === "Backend" ? 0.062 : 0.09, { Languages: 0.032, Frontend: 0.013, Backend: 0.067, Databases: 0.104, "AI / ML": 0.063, Tools: 0.092 }[kind] ?? 0.08]} map={map} rough={0.8} />
    </Batch>
  );
}

const open = () => {
  sfx("select");
  useLive.setState({ cupboard: true });
  startActivity({
    id: "cupboard", pose: "idle", face: "wow", at: [5.8, 0, -18.72], rot: 2.55, exit: [5.8, -18.6], endLabel: "Shove it all back in",
    cam: { yaw: -0.06, pitch: innerWidth < innerHeight ? 0.82 : 0.8, dist: innerWidth < innerHeight ? 3.1 : 3.0, target: [6.72, 0.2, -19.12] },
    onEnd: () => { useLive.setState({ cupboard: false }); sfx("clatter"); },
  });
  setTimeout(() => sfx("clatter"), 420);
  setTimeout(() => sfx("clatter"), 1150);
  setTimeout(() => { if (useLive.getState().cupboard) { useGame.getState().say("okay. so that's where I kept everything."); useGame.getState().unlock("skills"); } }, 2300);
};

/** The tall cupboard beside the desk. Badly packed. */
export function SkillsCupboard() {
  const left = useRef<THREE.Group>(null), right = useRef<THREE.Group>(null), pile = useRef<THREE.Group>(null), clock = useRef(0);
  useInteractable({ id: "skills", label: "Open the skills cupboard", at: [X, 1.5, -20.1], radius: 1.45, enabled: () => !useLive.getState().cupboard, action: open });
  // Where each thing starts in the cupboard and where it comes to rest: rows on the floor, slightly off, labels facing out.
  const paths = useMemo(() => things.map((_, i) => {
    const r = (k: number) => Math.abs(Math.sin((i + 1) * k * 12.9898) * 43758.5453) % 1, cols = 6, row = Math.floor(i / cols), col = i % cols, last = things.length - row * cols, n = Math.min(cols, last);
    return { from: new THREE.Vector3(X + (r(1) - 0.5) * 0.6, 0.3 + r(2) * 1.9, Z + 0.05), to: new THREE.Vector3(6.77 + (col - (n - 1) / 2) * 0.29 + (r(3) - 0.5) * 0.03, 0.012, -19.93 + row * 0.315 + (r(4) - 0.5) * 0.04), turn: (r(5) - 0.5) * 0.4, spin: (r(6) - 0.5) * 9, late: 0.35 + i * 0.045 + r(7) * 0.12, up: 0.35 + r(8) * 0.7 };
  }), []);
  useFrame((_, dt) => {
    const on = useLive.getState().cupboard, k = Math.min(1, dt * (on ? 7 : 4));
    left.current!.rotation.y += ((on ? -1.95 : 0) - left.current!.rotation.y) * k; right.current!.rotation.y += ((on ? 1.95 : 0) - right.current!.rotation.y) * k;
    clock.current = on ? clock.current + Math.min(dt, 0.05) : Math.max(0, Math.min(clock.current, 1.1) - dt * 1.6);
    const g = pile.current!, back = !on;
    g.visible = clock.current > 0.02;
    if (!g.visible) return;
    g.children.forEach((c, i) => {
      const p = paths[i];
      if (back) { const u = Math.min(1, clock.current / 1.1), e = u * u * (3 - 2 * u); c.position.lerpVectors(p.from, p.to, e); c.position.y += Math.sin(e * Math.PI) * 0.4; c.rotation.set(0, p.turn, 0); c.scale.setScalar(0.4 + 0.6 * e); return; }
      const t = clock.current - p.late, u = Math.max(0, Math.min(1, t / 0.72));
      c.scale.setScalar(1);
      c.position.set(p.from.x + (p.to.x - p.from.x) * u, p.from.y + (p.to.y - p.from.y) * u * u + p.up * Math.sin(u * Math.PI) * (1 - u * 0.4), p.from.z + (p.to.z - p.from.z) * u);
      const b = t - 0.72, hop = b > 0 && b < 0.5 ? Math.abs(Math.sin(b * 12.6)) * 0.07 * (1 - b * 2) : 0;
      c.position.y += hop;
      c.rotation.set((1 - u) * p.spin * 0.6 - 0.16 * u, p.turn, (1 - u) * p.spin * 0.4 + hop * 1.6);
    });
  });
  const inside = { c: "#e2cba4", rough: 0.85 };
  const leaf = (k: number) => <Batch><Box s={[0.455, 2.46, 0.022]} b={0.005} p={[-k * 0.2275, 1.33, 0]} {...sheesham()} /><Strand pts={[[-k * 0.415, 1.02, 0.012], [-k * 0.405, 1.06, 0.052], [-k * 0.4, 1.14, 0.062], [-k * 0.405, 1.22, 0.052], [-k * 0.415, 1.26, 0.012]]} w={0.008} {...steel} />
    {k < 0 && <group position={[0.2275, 1.68, 0.014]}><Box s={[0.29, 0.095, 0.007]} b={0.003} {...brass} /><Plane s={[0.27, 0.078]} p={[0, 0, 0.0045]} map={sign("skills-plate", 432, 124, { bg: "#c9a25a", fg: "#3a2414", lines: ["SKILLS"], size: 84, font: "body" })} rough={0.35} metal={0.5} />{[-0.133, 0.133].map((x) => <Ball key={x} s={0.005} p={[x, 0, 0.005]} c="#5a3d1c" />)}</group>}</Batch>;
  return (
    <>
      <Batch>
        {[-1, 1].map((k) => <Box key={k} s={[0.025, 2.6, 0.56]} b={0.004} p={[X + k * 0.4675, 1.3, Z]} {...walnut()} />)}<Box s={[0.96, 0.03, 0.56]} b={0.004} p={[X, 2.585, Z]} {...walnut()} /><Box s={[0.96, 0.09, 0.54]} b={0.004} p={[X, 0.045, Z]} {...walnut()} /><Box s={[0.93, 2.5, 0.015]} b={0} p={[X, 1.33, Z - 0.26]} {...inside} />
        {[0.7, 1.25, 1.8].map((y) => <Box key={y} s={[0.93, 0.024, 0.46]} b={0.004} p={[X, y, Z - 0.03]} {...inside} />)}
        {/* the few things that stayed put */}
        {[[-0.33, 0.712, 4], [0.1, 1.262, 5], [-0.3, 1.812, 5]].flatMap(([x, y, n], q) => Array.from({ length: n }, (_, i) => <Box key={`${q}${i}`} s={[0.035, 0.24 - (i % 3) * 0.03, 0.18]} b={0.003} p={[X + x + i * 0.04, y + 0.12 - (i % 3) * 0.015, Z - 0.08]} c={["#5b3a3a", "#c9b893", "#39495a", "#94573c", "#4f5f55"][(i + q) % 5]} rough={0.9} />))}<Box s={[0.3, 0.16, 0.24]} b={0.01} p={[X + 0.22, 0.795, Z - 0.06]} c="#b98a55" rough={0.95} />
      </Batch>
      <group ref={left} position={[X - 0.4615, 0, FRONT]}>{leaf(-1)}</group><group ref={right} position={[X + 0.4615, 0, FRONT]}>{leaf(1)}</group>
      <group ref={pile} visible={false}>{things.map((t, i) => <group key={t.name}><Thing {...t} tone={tones[t.kind]?.[things.filter((o) => o.kind === t.kind).indexOf(t) % (tones[t.kind]?.length ?? 1)] ?? "#8a5a3a"} /></group>)}</group>
    </>
  );
}
