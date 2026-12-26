"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Mesh, MeshStandardMaterial, SpriteMaterial } from "three";
import { useLive } from "@/store/live";
import { useInteractable } from "@/systems/interactions";
import { PUMP, toggleMotor } from "@/systems/motor";
import { OnWall } from "../../house/Walls";
import { Batch } from "../../lib/Batch";
import { Ball, Box, Cyl, Loft, Plane, Ring, Strand } from "../../lib/primitives";
import { font, paint } from "../../lib/textures";

/** Water motor on its little plinth, a switchboard on the wall, and the speaker that tells the whole street. */
export function Pump() {
  const body = useRef<Group>(null), fan = useRef<Group>(null), rocker = useRef<Group>(null), lamp = useRef<Mesh>(null), waves = useRef<Group>(null), words = useRef<SpriteMaterial>(null), spin = useRef(0);
  useInteractable({ id: "motor", label: () => (useLive.getState().motor ? "Turn the motor off" : "Turn the water motor on"), at: [PUMP[0], 0.85, PUMP[1]], radius: 1.35, rooms: ["lawn"], action: toggleMotor });
  useFrame(({ clock }, dt) => {
    const { motor, tankFull } = useLive.getState(), t = clock.elapsedTime;
    spin.current += ((motor ? 1 : 0) - spin.current) * Math.min(1, dt * (motor ? 2 : 1.2));
    fan.current!.rotation.x += dt * 34 * spin.current;
    body.current!.position.y = Math.sin(t * 74) * 0.0022 * spin.current; body.current!.rotation.z = Math.sin(t * 61) * 0.004 * spin.current;
    rocker.current!.rotation.x = motor ? 0.24 : -0.24;
    (lamp.current!.material as MeshStandardMaterial).emissiveIntensity = motor ? 2.4 : 0;
    waves.current!.visible = tankFull; words.current!.opacity = tankFull ? 1 : 0;
    if (tankFull) waves.current!.children.forEach((w, i) => { const u = (t * 0.9 + i / 3) % 1; w.scale.setScalar(0.5 + u * 1.7); w.position.z = 0.1 + u * 0.35; ((w as Mesh).material as MeshStandardMaterial).opacity = (1 - u) * 0.8; });
  });
  const green = { c: "#2f6f54", rough: 0.4, metal: 0.35 }, grey = { c: "#8d9491", rough: 0.45, metal: 0.55 }, pipe = { c: "#dfe3e2", rough: 0.4 };
  return (
    <>
      <group position={[PUMP[0], 0, PUMP[1]]}>
        <Batch>
          <Box s={[0.86, 0.13, 0.5]} b={0.01} p={[0, 0.065, 0]} c="#b9b2a4" rough={1} /><Box s={[0.6, 0.03, 0.26]} b={0.005} p={[-0.02, 0.145, 0]} {...grey} />
          {/* suction and delivery pipes */}
          <Strand pts={[[0.34, 0.31, 0], [0.5, 0.31, 0], [0.55, 0.26, 0], [0.55, 0.0, 0]]} w={0.028} {...pipe} /><Strand pts={[[0.24, 0.44, 0], [0.24, 0.6, 0], [0.24, 0.66, -0.06], [0.24, 0.66, -0.52]]} w={0.026} {...pipe} /><Cyl s={[0.026, 0.026, 2.1]} p={[0.24, 1.68, -0.53]} {...pipe} />{[1.1, 1.9].map((y) => <Ring key={y} s={[0.03, 0.007]} p={[0.24, y, -0.53]} r={[Math.PI / 2, 0, 0]} {...grey} />)}
          <Cyl s={[0.04, 0.04, 0.05]} p={[0.24, 0.55, 0]} c="#c79a4b" rough={0.3} metal={0.7} /><Ring s={[0.045, 0.008]} p={[0.24, 0.55, 0.06]} c="#b3202a" rough={0.4} /><Ball s={0.05} k={[1, 0.02, 1.6]} p={[0.55, 0.132, 0.14]} c="#8fb0b5" rough={0.05} />
        </Batch>
        <group ref={body}><Batch>
          <Cyl s={[0.135, 0.135, 0.34]} p={[-0.11, 0.31, 0]} r={[0, 0, Math.PI / 2]} {...green} seg={30} />{Array.from({ length: 11 }, (_, i) => <Ring key={i} s={[0.137, 0.006]} p={[-0.25 + i * 0.028, 0.31, 0]} r={[0, Math.PI / 2, 0]} {...green} />)}
          <Box s={[0.12, 0.07, 0.1]} b={0.012} p={[-0.1, 0.47, 0]} {...green} /><Loft rings={[[0, 0.12, 0.12], [0.05, 0.15, 0.15], [0.1, 0.15, 0.15], [0.14, 0.07, 0.07]]} seg={26} p={[0.1, 0.31, 0]} r={[0, 0, -Math.PI / 2]} {...grey} /><Cyl s={[0.04, 0.04, 0.16]} p={[0.18, 0.42, 0]} {...grey} />
          <Cyl s={[0.128, 0.128, 0.045]} p={[-0.32, 0.31, 0]} r={[0, 0, Math.PI / 2]} c="#1d2422" rough={0.6} open seg={26} /><Plane s={[0.13, 0.05]} p={[-0.1, 0.36, 0.13]} r={[-0.4, 0, 0]} map={paint("pump-plate", 260, 100, (c, w, h) => { c.fillStyle = "#e4c06f"; c.fillRect(0, 0, w, h); c.fillStyle = "#1b1a18"; c.textAlign = "center"; c.font = `44px ${font("body")}`; c.fillText("1 HP", w / 2, 48); c.font = `24px ${font("body")}`; c.fillText("Paani Express", w / 2, 82); })} rough={0.4} />
        </Batch>
          <group ref={fan} position={[-0.325, 0.31, 0]}>{[0, 1, 2, 3, 4].map((i) => <group key={i} rotation={[i * 1.257, 0, 0]}><Box s={[0.01, 0.1, 0.035]} b={0.002} p={[0, 0.06, 0]} r={[0, 0.5, 0]} c="#c9cdca" rough={0.4} /></group>)}</group>
        </group>
      </group>
      {/* on the wall behind */}
      <OnWall id="front-stairs">
        <group position={[PUMP[0] - 0.12, 1.32, 0.18]}>
          <Batch><Box s={[0.2, 0.26, 0.05]} b={0.01} c="#efe9db" rough={0.4} /><Box s={[0.072, 0.11, 0.012]} b={0.004} p={[-0.03, -0.02, 0.026]} c="#d8d1c0" /><Plane s={[0.15, 0.04]} p={[0, 0.095, 0.027]} map={paint("motor-label", 240, 64, (c, w, h) => { c.fillStyle = "#b3202a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `44px ${font("body")}`; c.fillText("MOTOR", w / 2, h / 2 + 3); })} /></Batch>
          <group ref={rocker} position={[-0.03, -0.02, 0.035]}><Box s={[0.052, 0.088, 0.022]} b={0.005} c="#2a2624" rough={0.3} /></group>
          <mesh ref={lamp} position={[0.055, -0.02, 0.03]}><sphereGeometry args={[0.012, 12, 10]} /><meshStandardMaterial color="#8f1f1f" emissive="#ff3a24" emissiveIntensity={0} /></mesh>
        </group>
        <group position={[PUMP[0] + 0.05, 2.36, 0.2]} rotation={[0.12, -0.3, 0]}>
          <Batch><Box s={[0.07, 0.07, 0.1]} b={0.01} p={[0, 0, -0.03]} c="#6f7674" metal={0.5} rough={0.4} /><Loft rings={[[0, 0.03, 0.03], [0.09, 0.05, 0.05], [0.17, 0.1, 0.1], [0.21, 0.155, 0.155]]} seg={28} r={[Math.PI / 2, 0, 0]} c="#c9cdc8" metal={0.4} rough={0.35} side={2} /><Ball s={0.035} p={[0, 0, 0.1]} c="#4d5452" /></Batch>
          <group ref={waves} visible={false} position={[0, 0, 0.15]}>{[0, 1, 2].map((i) => <mesh key={i}><torusGeometry args={[0.14, 0.006, 8, 28]} /><meshBasicMaterial color="#ffb52e" transparent opacity={0} depthWrite={false} toneMapped={false} /></mesh>)}</group>
        </group>
        <sprite position={[PUMP[0] - 0.75, 1.98, 0.75]} scale={[1.75, 0.39, 1]}><spriteMaterial ref={words} map={shout()} transparent opacity={0} depthWrite={false} toneMapped={false} /></sprite>
      </OnWall>
    </>
  );
}
const shout = () => paint("tanki", 900, 200, (c, w, h) => { c.fillStyle = "#ffd66b"; c.beginPath(); c.roundRect(8, 8, w - 16, h - 60, 40); c.fill(); c.beginPath(); c.moveTo(w / 2 - 20, h - 56); c.lineTo(w / 2 + 30, h - 12); c.lineTo(w / 2 + 34, h - 56); c.fill(); c.fillStyle = "#33200f"; c.textAlign = "center"; c.font = `54px ${font("display")}`; c.fillText("Paani ki tanki bhar gayi hai!", w / 2, 76); c.font = `30px ${font("body")}`; c.fillText("kripya motor band kar dijiye", w / 2, 120); });
