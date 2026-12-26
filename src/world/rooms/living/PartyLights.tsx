"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useParty } from "@/store/party";
import { geo } from "../../lib/primitives";
import { paint } from "../../lib/textures";

const colors = ["#ff5f8f", "#ffc24a", "#4ad0ff", "#9dff7a"];
/** Four soft beams swinging from the mirror ball, and flecks of light crawling over the walls. No real lights, so nothing slows down. */
export function PartyLights() {
  const ref = useRef<THREE.Group>(null), glow = useRef(0);
  const fade = () => paint("beam", 8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.clearRect(0, 0, 8, 128); c.fillStyle = g; c.fillRect(0, 0, 8, 128); });
  const beams = useMemo(() => colors.map((color) => new THREE.MeshBasicMaterial({ color, map: fade(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })), []);
  const dot = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff3d0", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), []);
  useEffect(() => () => { beams.forEach((m) => m.dispose()); dot.dispose(); }, [beams, dot]);
  const flecks = useRef<THREE.InstancedMesh>(null), m4 = useMemo(() => new THREE.Matrix4(), []);
  useFrame(({ clock }, dt) => {
    const on = useParty.getState().phase === "on", t = clock.elapsedTime, g = ref.current!;
    glow.current += ((on ? 1 : 0) - glow.current) * Math.min(1, dt * 2.5);
    g.visible = glow.current > 0.01;
    if (!g.visible) return;
    beams.forEach((m, i) => { m.opacity = glow.current * (0.13 + 0.06 * Math.sin(t * 6.18 + i * 1.6)); });
    dot.opacity = glow.current * 0.55;
    g.children.forEach((c, i) => { if (i < 4) c.rotation.set(0.62 + 0.22 * Math.sin(t * 0.9 + i), t * (i % 2 ? 0.7 : -0.55) + i * 1.571, 0, "YXZ"); });
    // West wall: a slow drift of mirror-ball spots.
    for (let i = 0; i < 46; i++) { const z = -((i * 1.37 + t * 0.55) % 11.5) - 1.2, y = 0.5 + ((i * 0.77) % 2) + 0.08 * Math.sin(t + i); m4.makeRotationY(Math.PI / 2).setPosition(-8.17, y, z); flecks.current!.setMatrixAt(i, m4); }
    flecks.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={ref} visible={false}>
      {beams.map((m, i) => <group key={i} position={[-5.6, 2.3, -9.2 + 1.2]}><mesh material={m} geometry={geo("beam", () => new THREE.CylinderGeometry(0.03, 0.55, 3, 24, 1, true).translate(0, -1.5, 0))} /></group>)}
      <instancedMesh ref={flecks} args={[undefined, undefined, 46]} material={dot} frustumCulled={false}><circleGeometry args={[0.035, 6]} /></instancedMesh>
    </group>
  );
}
