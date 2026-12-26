"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from "three";
import { gate, LAWN_END } from "@/config/house";
import { useGame } from "@/store/game";
import { useInteractable } from "@/systems/interactions";
import { emote, tryGate } from "@/systems/routines";
import { Batch } from "../lib/Batch";
import { Ball, Box, Cyl, Plane } from "../lib/primitives";
import { font, paint, sign } from "../lib/textures";
import { Dodge } from "../outdoors/Scenery";
import { gateRattle, nameplate } from "../outdoors/Boundary";
import { Slab, wood } from "../house/Upper";
import { OnWall } from "../house/Walls";
import { Bush, Flower, PotPlant, Tree } from "../outdoors/plants";
import { PUMP } from "@/systems/motor";
import { block, Room } from "./kit";
import { Pump } from "./lawn/Pump";
import { Tulsi } from "./lawn/Tulsi";
import { carSolid, WagonR } from "./lawn/WagonR";

const MAIL: [number, number] = [-5.15, 2.75];

/** Front lawn: the red letter box, the path and the gate. */
export default function Lawn() {
  useInteractable({ id: "mailbox", label: "Write a letter", at: [MAIL[0], 1.12, MAIL[1]], radius: 1.9, action: () => useGame.getState().open({ type: "letter" }) });
  useInteractable({ id: "gate", label: "Open the gate", at: [gate.at, 1.3, LAWN_END], radius: 1.5, rooms: ["lawn"], action: () => { gateRattle.value = 1; tryGate(); } });
  useInteractable({ id: "gnome", label: "Greet the gnome", at: [7.2, 0.9, 1.3], action: () => emote("wave", "happy", 2, "he guards the main branch.") });
  const flowers = ["#e2b795", "#ffffff", "#b7c3a3", "#ffe27a", "#9bd8ff"];
  return (
    <Room id="lawn" solid={[block(MAIL[0], MAIL[1], 0.66, 0.66), block(MAIL[0] - 0.66, MAIL[1] + 0.29, 0.2, 0.2), block(-7.75, 6.85, 0.45, 0.45), block(7.3, 6.2, 0.45, 0.45), block(7.2, 1.3, 0.35, 0.35), block(2.5, 1.05, 0.72, 0.72), ...carSolid, block(PUMP[0], PUMP[1], 0.95, 0.5), block(-1.4, 0.55, 1.6, 0.5), block(-6.4, 0.55, 2, 0.5)]}>
      <Batch>
        {/* stepping-stone path: gate to front door */}
        {[[4.86, 6.9], [4.86, 6.05], [4.75, 5.2], [4.1, 4.55], [3.15, 4.35], [2.15, 4.3], [1.15, 4.33], [0.15, 4.3], [-0.85, 4.32], [-1.85, 4.25], [-2.8, 4], [-3.4, 3.3], [-3.5, 2.4], [-3.47, 1.5]].map(([x, z], i) => (
          <Cyl key={i} s={[0.42, 0.45, 0.07]} p={[x, -0.012, z]} r={[0, i * 1.3, 0]} seg={9} c={["#c98a68", "#d6a37e", "#bb7a5a"][i % 3]} rough={0.9} />
        ))}
        <Box s={[1.9, 0.1, 1]} p={[-3.47, 0.02, 0.6]} b={0.03} c="#cfc6b6" rough={0.9} />
        <Box s={[1.1, 0.03, 0.55]} p={[-3.47, 0.085, 0.65]} c="#e2b795" rough={1} />
        
        {/* beds under the windows */}
        {[[-6.4, 2.3], [-1.35, 1.7]].map(([x, w]) => (
          <group key={x} position={[x, 0, 0.5]}>
            <Box s={[w, 0.2, 0.5]} p={[0, 0.08, 0]} c="#e8c4b0" rough={0.95} /><Box s={[w - 0.1, 0.05, 0.4]} p={[0, 0.18, 0]} c="#8a5d4b" rough={1} />
            {Array.from({ length: Math.round(w * 6) }, (_, i) => <Flower key={i} p={[-w / 2 + 0.15 + i * 0.165, 0.19, ((i * 7) % 5) * 0.06 - 0.12]} c={flowers[i % 5]} k={0.85 + (i % 3) * 0.2} />)}
          </group>
        ))}
        {[[1.2, 2.2], [6.6, 3.2], [-7.75, 2.1], [-0.2, 6.6], [2.2, 6.6], [-2.6, 6.75]].map(([x, z], i) => <Bush key={i} p={[x, 0, z]} k={0.62} bloom={flowers[i % 5]} />)}
        {Array.from({ length: 26 }, (_, i) => [((i * 5.37) % 15.6) - 7.8, 5.5 + ((i * 1.91) % 1.7), i]).filter(([x, z]) => x > -3.4 || z > 6.45).map(([x, z, i]) => <Flower key={i} p={[x, 0, z]} c={flowers[(i * 2) % 5]} k={0.7 + (i % 4) * 0.13} />)}
        <PotPlant p={[-2.45, 0.05, 0.62]} /><PotPlant p={[-4.5, 0.05, 0.62]} pot="#b7c3a3" />
        {/* gnome */}
        <group position={[7.2, 0, 1.3]} rotation={[0, -0.5, 0]}>
          <Cyl s={[0.1, 0.16, 0.26]} p={[0, 0.13, 0]} c="#7aa7ff" /><Ball s={0.11} p={[0, 0.33, 0]} c="#f2c4a5" /><Ball s={0.1} k={[1, 1.4, 0.6]} p={[0, 0.25, 0.08]} c="#ffffff" /><Cyl s={[0.005, 0.13, 0.32]} p={[0, 0.53, 0]} c="#c67f5e" /><Ball s={0.025} p={[0, 0.33, 0.115]} c="#e89a85" />
        </group>
      </Batch>
      <Dodge box={[-9.2, 5.2, -6.2, 8.4]} h={4.4}><Tree p={[-7.75, 0, 6.85]} k={0.85} tone="champa" /></Dodge><Dodge box={[5.8, 4.7, 8.8, 7.8]} h={4.2}><Tree p={[7.3, 0, 6.2]} k={0.78} tone="green" /></Dodge>
      <PostBox /><WagonR /><Tulsi /><Pump />
      <Facade />
      <Bird />
    </Room>
  );
}

/** Pillar-box red, straight off an Indian street corner. It breathes a little so nobody walks past it. */
function PostBox() {
  const lamp = useRef<Mesh>(null), halo = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const p = Math.pow(0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.4), 3);
    (lamp.current!.material as MeshStandardMaterial).emissiveIntensity = 0.25 + p * 2.2;
    (halo.current!.material as MeshBasicMaterial).opacity = 0.02 + p * 0.11;
  });
  const red = { c: "#d3141d", rough: 0.28 }, black = { c: "#161314", rough: 0.4 };
  return (
    <group position={[MAIL[0], 0, MAIL[1]]} rotation={[0, 0.42, 0]}>
      <Batch>
        <Cyl s={[0.36, 0.38, 0.07]} p={[0, 0.035, 0]} c="#a9a49a" rough={0.95} seg={28} />
        <Cyl s={[0.28, 0.3, 0.2]} p={[0, 0.16, 0]} {...black} seg={32} /><Cyl s={[0.255, 0.255, 1.0]} p={[0, 0.74, 0]} {...red} seg={36} />
        <Cyl s={[0.275, 0.275, 0.045]} p={[0, 0.3, 0]} {...red} seg={36} /><Cyl s={[0.275, 0.275, 0.04]} p={[0, 0.98, 0]} {...red} seg={36} />
        <Cyl s={[0.33, 0.33, 0.07]} p={[0, 1.27, 0]} {...red} seg={36} /><Cyl s={[0.345, 0.345, 0.025]} p={[0, 1.235, 0]} {...black} seg={36} /><Ball s={0.315} k={[1, 0.5, 1]} p={[0, 1.3, 0]} {...red} seg={32} />
        <Cyl s={[0.05, 0.07, 0.05]} p={[0, 1.46, 0]} {...red} seg={16} />
        {/* mouth, with a letter half in */}
        <Box s={[0.3, 0.1, 0.08]} b={0.02} p={[0, 1.12, 0.235]} {...red} /><Box s={[0.24, 0.035, 0.02]} b={0} p={[0, 1.115, 0.272]} c="#0d0b0b" /><Box s={[0.2, 0.012, 0.16]} b={0} p={[0.01, 1.118, 0.31]} r={[-0.22, 0.06, 0]} c="#fff8ec" />
        {/* door plate, lock and hinges */}
        <Box s={[0.3, 0.46, 0.05]} b={0.015} p={[0, 0.66, 0.24]} {...red} /><Plane s={[0.25, 0.36]} p={[0, 0.68, 0.268]} map={plate()} /><Cyl s={[0.016, 0.016, 0.02]} p={[0.12, 0.47, 0.268]} r={[Math.PI / 2, 0, 0]} c="#c79a4b" metal={0.8} rough={0.3} />
        {/* the invitation */}
        <Cyl s={[0.022, 0.026, 1.55]} p={[-0.72, 0.77, 0]} c="#3b241a" seg={10} /><Box s={[0.86, 0.5, 0.035]} b={0.012} p={[-0.72, 1.42, 0.03]} c="#3b241a" rough={0.6} />
        <Plane s={[0.79, 0.43]} p={[-0.72, 1.42, 0.05]} map={sign("mail3", 760, 414, { bg: "#fbf3df", fg: "#b3141c", lines: ["leave me an", "anonymous letter", "no name needed"], size: 78, font: "display" })} />
      </Batch>
      <mesh ref={lamp} position={[0, 1.5, 0]}><sphereGeometry args={[0.045, 16, 12]} /><meshStandardMaterial color="#ff2a2a" emissive="#ff1a1a" emissiveIntensity={1} /></mesh>
      <mesh ref={halo} position={[0, 0.73, 0]}><cylinderGeometry args={[0.37, 0.37, 1.45, 28, 1, true]} /><meshBasicMaterial color="#ff2b2b" transparent opacity={0.1} depthWrite={false} side={1} toneMapped={false} /></mesh>
    </group>
  );
}
const plate = () => paint("letterbox", 250, 360, (c, w, h) => {
  c.fillStyle = "#f7f1e0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c21a22"; c.lineWidth = 8; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = "#b3141c"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `700 50px "Kohinoor Devanagari", "Noto Sans Devanagari", sans-serif`; c.fillText("पत्र पेटी", w / 2, 78); c.font = `800 40px ${font("body")}`; c.fillText("LETTER", w / 2, 150); c.fillText("BOX", w / 2, 194);
  c.fillRect(34, 230, w - 68, 4); c.fillStyle = "#2a2021"; c.font = `700 24px ${font("body")}`; c.fillText("Next clearance", w / 2, 264); c.font = `700 27px ${font("body")}`; c.fillText("with chai", w / 2, 302);
});

/** Timber cladding and the nameplate on the ground floor front. Belongs to the walls, so it sinks with them. */
function Facade() {
  const clad = (x0: number, x1: number, y0 = 0.1, y1 = 2.7) => <Slab a={[x0, y0, 0.1]} b={[x1, y1, 0.16]} look={wood()} />;
  return (
    <>
      <OnWall id="front-living"><Batch>
        {clad(-8.28, -7.5)}{clad(-5.3, -4.32)}{clad(-2.62, -1.78)}
        <Box s={[0.62, 0.24, 0.03]} b={0.006} p={[-2.2, 1.72, 0.18]} c="#141212" rough={0.4} /><Plane s={[0.58, 0.2]} p={[-2.2, 1.72, 0.2]} map={nameplate()} rough={0.3} metal={0.3} />
        {[-4.55, -2.42].map((x) => <group key={x} position={[x, 2.12, 0.2]}><Box s={[0.1, 0.3, 0.09]} b={0.02} c="#1d1b1b" /><Box s={[0.07, 0.2, 0.02]} b={0} p={[0, 0, 0.045]} c="#ffe2a8" glow={0.8} /></group>)}
        {/* marigold toran over the door */}
        {Array.from({ length: 23 }, (_, i) => { const u = i / 22 - 0.5; return <Ball key={i} s={0.045} p={[-3.47 + u * 1.62, 2.36 - Math.abs(Math.sin(i * 0.571)) * 0.1, 0.17]} c={i % 2 ? "#f0a020" : "#e8701c"} rough={1} seg={8} />; })}
        {[0, 1, 2, 3, 4].map((i) => <Ball key={i} s={0.07} k={[0.42, 1.2, 0.15]} p={[-4.15 + i * 0.34, 2.2, 0.17]} c="#4f8145" rough={0.8} seg={8} />)}
      </Batch></OnWall>
      <OnWall id="front-kitchen"><Batch>{clad(-1.74, -0.95)}{clad(1.35, 2.12)}</Batch></OnWall>
      <OnWall id="front-stairs"><Batch>{clad(5.68, 6.25)}{clad(7.72, 8.28)}</Batch></OnWall>
    </>
  );
}

/** Hops about on the path. */
function Bird() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, g = ref.current!, a = Math.floor(t * 0.5) * 1.7;
    const hop = Math.abs(Math.sin(t * 5)) * (Math.sin(t * 0.7) > 0 ? 0.09 : 0);
    g.position.set(1.4 + Math.sin(a * 0.31) * 1.3 + Math.sin(t * 0.3) * 0.4, hop, 1.9 + Math.cos(t * 0.24) * 0.5);
    g.rotation.y += (a - g.rotation.y) * 0.06;
  });
  return (
    <group ref={ref}>
      <Ball s={0.075} k={[1, 0.95, 1.3]} p={[0, 0.09, 0]} c="#8fc7ff" /><Ball s={0.055} p={[0, 0.17, 0.065]} c="#8fc7ff" /><Cyl s={[0.001, 0.016, 0.045]} p={[0, 0.165, 0.13]} r={[Math.PI / 2, 0, 0]} c="#ffb347" /><Ball s={0.05} k={[0.8, 0.3, 1.5]} p={[0, 0.11, -0.12]} c="#6fa9f0" />
      {[1, -1].map((k) => <Ball key={k} s={0.009} p={[k * 0.035, 0.185, 0.105]} c="#4a3a30" />)}
    </group>
  );
}
