"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { admireMirror, brushTeeth, shower, washFace } from "@/systems/routines";
import { OnWall } from "../house/Walls";
import { Batch } from "../lib/Batch";
import { chrome } from "../lib/materials";
import { Ball, Box, Cyl, Ring, Strand } from "../lib/primitives";
import { granite, honey, teak } from "../lib/finishes";
import { PotPlant } from "../outdoors/plants";
import { block, Mirror, Room } from "./kit";

const SINK_Z = -11.2;
const stand: [number, number, number] = [4.72, 0, SINK_Z];

/** Washroom and dressing corner. */
export default function Wash() {
  const g = () => useGame.getState();
  useInteractable({ id: "brush", label: "Brush teeth", at: [5.2, 1.3, SINK_Z + 0.4], radius: 1.15, action: () => brushTeeth(stand, Math.PI / 2) });
  useInteractable({ id: "face", label: "Wash face", at: [5.2, 1.3, SINK_Z - 0.4], radius: 1.15, action: () => washFace(stand, Math.PI / 2) });
  useInteractable({ id: "shower", label: "Take a shower", at: [4.75, 1.6, -7.7], radius: 1.35, action: () => shower([4.75, 0.08, -7.25], [4.4, -8.55]) });
  useInteractable({ id: "closet", label: "Get dressed up", at: [2.65, 1.75, -8.0], radius: 1.4, action: () => g().open({ type: "wardrobe" }) });
  useInteractable({ id: "mirror-wash", label: "Check the mirror", at: [2.45, 1.8, -9.5], radius: 1.25, action: () => admireMirror(-Math.PI / 2, Math.PI / 2 - 0.45) });
  useInteractable({ id: "duck", label: "Consult the duck", at: [3.1, 1.2, -12.5], radius: 1.1, action: () => { sfx("squeak"); g().say("the rubber duck says: read the error message."); } });
  return (
    <Room id="wash" solid={[block(5.22, SINK_Z, 0.62, 1.4), [3.95, -7.9, 4.0, -6.6], block(2.62, -7.75, 0.55, 1.4), block(3.1, -12.6, 0.5, 0.75), block(5.2, -9.3, 0.42, 0.42)]}>
      <OnWall id="hall-west">
        <Batch>
          <group position={[5.26, 0, SINK_Z]} rotation={[0, -Math.PI / 2, 0]}>
            <Box s={[1.4, 0.72, 0.52]} b={0.015} p={[0, 0.42, 0]} {...teak()} />{[-0.34, 0.34].map((x) => <group key={x}><Box s={[0.6, 0.52, 0.03]} p={[x, 0.42, 0.26]} {...honey()} /><Ball s={0.024} p={[x * 0.3, 0.5, 0.29]} c="#e4e9f7" {...chrome} /></group>)}
            <Box s={[1.46, 0.06, 0.58]} b={0.025} p={[0, 0.8, 0]} {...granite} /><Ball s={0.24} k={[1.15, 0.35, 0.85]} p={[0, 0.84, 0.03]} c="#ffffff" rough={0.1} /><Ball s={0.2} k={[1.12, 0.12, 0.8]} p={[0, 0.915, 0.03]} c="#a9e1fa" rough={0.05} />
            <Strand pts={[[0, 0.82, -0.2], [0, 1.08, -0.2], [0, 1.1, -0.08], [0, 1.02, -0.04]]} w={0.02} c="#e4e9f7" {...chrome} />
            <Cyl s={[0.045, 0.04, 0.11]} p={[0.48, 0.88, 0]} c="#8fd9ff" rough={0.2} /><Box s={[0.012, 0.16, 0.012]} p={[0.47, 0.96, 0]} r={[0, 0, 0.2]} c="#c67f5e" /><Cyl s={[0.04, 0.04, 0.14]} p={[-0.48, 0.9, -0.05]} c="#e2b795" rough={0.15} /><Cyl s={[0.012, 0.012, 0.05]} p={[-0.48, 0.99, -0.05]} c="#ffffff" />
            {/* mirror frame with bulbs */}
            <Box s={[1.16, 0.96, 0.04]} b={0.02} p={[0, 1.62, -0.22]} {...teak()} />
            {Array.from({ length: 9 }, (_, i) => <Ball key={i} s={0.032} p={[-0.52 + i * 0.13, 2.07, -0.19]} c="#fff1cf" glow={1} seg={10} />)}
          </group>
        </Batch>
        <Mirror p={[5.455, 1.6, SINK_Z]} r={[0, -Math.PI / 2, 0]} s={[1.02, 0.8]} />
      </OnWall>
      <OnWall id="living-east">
        <Batch>
          {/* clothes rail */}
          <group position={[2.62, 0, -7.75]} rotation={[0, Math.PI / 2, 0]}>
            {[-0.68, 0.68].map((x) => <group key={x}><Cyl s={[0.02, 0.02, 1.65]} p={[x, 0.84, 0]} c="#e4e9f7" {...chrome} /><Box s={[0.05, 0.04, 0.46]} p={[x, 0.04, 0]} c="#e4e9f7" {...chrome} /></group>)}
            <Cyl s={[0.02, 0.02, 1.4]} p={[0, 1.66, 0]} r={[0, 0, Math.PI / 2]} c="#e4e9f7" {...chrome} />
            {["#1c1a1d", "#a9c3d8", "#b5302c", "#7d9678", "#f5f2ea", "#c79a4b", "#8e2748"].map((c, i) => <group key={c} position={[-0.54 + i * 0.18, 0, 0]}><Ring s={[0.03, 0.006]} p={[0, 1.65, 0]} c="#e4e9f7" {...chrome} /><Box s={[0.09, 0.5 + (i % 3) * 0.17, 0.4]} b={0.04} p={[0, 1.32 - (i % 3) * 0.085, 0]} c={c} rough={0.95} /></group>)}
            {[-0.35, 0, 0.35].map((x, i) => <Box key={x} s={[0.26, 0.13, 0.36]} b={0.02} p={[x, 0.1, 0]} c={["#f4e7d2", "#c4ecff", "#fff1a8"][i]} />)}
          </group>
          <group position={[2.3, 1.05, -9.5]} rotation={[0, Math.PI / 2, 0]}><Box s={[0.92, 1.92, 0.05]} b={0.02} {...teak()} /></group>
        </Batch>
        <Mirror p={[2.335, 1.03, -9.5]} r={[0, Math.PI / 2, 0]} s={[0.78, 1.74]} />
      </OnWall>
      <Batch>
        {/* toilet and duck shelf */}
        <group position={[3.1, 0, -12.62]}><Box s={[0.46, 0.4, 0.2]} b={0.05} p={[0, 0.62, -0.26]} c="#ffffff" rough={0.12} /><Cyl s={[0.21, 0.14, 0.38]} p={[0, 0.2, 0.06]} c="#ffffff" rough={0.12} /><Ball s={0.23} k={[0.95, 0.18, 1.15]} p={[0, 0.41, 0.08]} c="#e2b795" rough={0.3} /><Ball s={0.022} p={[0.16, 0.76, -0.15]} c="#e4e9f7" {...chrome} />
          <Ball s={0.06} k={[1, 0.8, 1.3]} p={[0, 0.87, -0.26]} c="#ffd83d" /><Ball s={0.042} p={[0, 0.94, -0.22]} c="#ffd83d" /><Ball s={0.018} k={[1.2, 0.5, 1.3]} p={[0, 0.935, -0.175]} c="#ff8f3d" /></group>
        {/* shower tray and rail */}
        <Box s={[1.6, 0.08, 1.3]} b={0.03} p={[4.76, 0.03, -7.28]} c="#ffffff" rough={0.2} />
        <Strand pts={[[5.5, 1.2, -7.2], [5.42, 2.1, -7.2], [5.2, 2.35, -7.2], [4.85, 2.3, -7.2]]} w={0.018} c="#e4e9f7" {...chrome} /><Cyl s={[0.05, 0.14, 0.06]} p={[4.8, 2.24, -7.2]} c="#e4e9f7" {...chrome} />
        <Cyl s={[0.014, 0.014, 1.65]} p={[4.76, 2.2, -7.95]} r={[0, 0, Math.PI / 2]} c="#e4e9f7" {...chrome} />
        <Box s={[0.03, 2.05, 1.3]} b={0} p={[3.97, 1.06, -7.28]} c="#d9f4ff" opacity={0.28} rough={0.05} />
        <Box s={[1, 0.03, 0.62]} b={0.012} p={[4.45, 0.02, -8.75]} c="#e2b795" rough={1} /><Box s={[0.9, 0.03, 0.55]} b={0.012} p={[4.35, 0.02, SINK_Z]} c="#b7c3a3" rough={1} />
        <Cyl s={[0.2, 0.17, 0.52]} p={[5.2, 0.27, -9.3]} c="#ffe3c4" rough={1} /><Ball s={0.18} k={[1, 0.5, 1]} p={[5.2, 0.53, -9.3]} c="#ffffff" rough={1} />
        <PotPlant p={[5.2, 0, -12.7]} k={1.25} pot="#b5673f" />
      </Batch>
      <ShowerFx />
    </Room>
  );
}

/** Curtain slides shut, water falls, bubbles rise. */
function ShowerFx() {
  const curtain = useRef<THREE.Group>(null), drops = useRef<THREE.Points>(null), bubbles = useRef<THREE.Group>(null);
  const cloth = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.6, 1.95, 60, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * 0.035);
    g.translate(0.8, 0, 0); g.computeVertexNormals();
    return g;
  }, []);
  const cloths = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f4e7d2", roughness: 0.8, side: THREE.DoubleSide }), []);
  const water = useMemo(() => { const a = new Float32Array(120 * 3); for (let i = 0; i < 120; i++) { a[i * 3] = (Math.random() - 0.5) * 0.45; a[i * 3 + 1] = Math.random() * 2.1; a[i * 3 + 2] = (Math.random() - 0.5) * 0.45; } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g; }, []);
  useFrame(({ clock }, dt) => {
    const on = useGame.getState().activity?.id === "shower", c = curtain.current!;
    // Draws about two thirds of the way: enough for steam and song.
    c.scale.x += ((on ? 0.62 : 0.16) - c.scale.x) * Math.min(1, dt * 4);
    drops.current!.visible = bubbles.current!.visible = on;
    if (!on) return;
    const a = water.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < 120; i++) { const y = a.getY(i) - dt * 4.5; a.setY(i, y < 0 ? 2.1 : y); }
    a.needsUpdate = true;
    bubbles.current!.children.forEach((b, i) => { const t = (clock.elapsedTime * 0.35 + i * 0.137) % 1; b.position.set(Math.sin(i * 2.4 + t * 3) * 0.6, 0.4 + t * 1.9, Math.cos(i * 3.1) * 0.45); b.scale.setScalar(Math.sin(t * Math.PI)); });
  });
  return (
    <>
      <group ref={curtain} position={[3.96, 1.2, -7.95]} scale={[0.16, 1, 1]}><mesh geometry={cloth} material={cloths} castShadow receiveShadow /></group>
      <points ref={drops} geometry={water} position={[4.78, 0.08, -7.2]} visible={false}><pointsMaterial color="#bfeaff" size={0.035} transparent opacity={0.85} /></points>
      <group ref={bubbles} position={[4.75, 0, -7.25]} visible={false}>{Array.from({ length: 12 }, (_, i) => <Ball key={i} s={0.05 + (i % 3) * 0.025} c="#ffffff" opacity={0.5} rough={0.05} seg={10} />)}</group>
    </>
  );
}
