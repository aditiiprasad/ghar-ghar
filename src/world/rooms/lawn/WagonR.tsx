"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { runtime } from "@/store/runtime";
import { startActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { readMove } from "@/systems/input";
import { useInteractable } from "@/systems/interactions";
import { Batch } from "../../lib/Batch";
import { chrome, mat } from "../../lib/materials";
import { Ball, Box, Cyl, geo, Loft, Plane, Ring, Strand, type V3 } from "../../lib/primitives";
import { font, paint } from "../../lib/textures";
import { block } from "../kit";

/** Parked nose-in beside the letter box. Built facing +x with the driver on +z (right-hand drive), then turned round. */
const CAR: [number, number] = [-5.5, 5.4];
export const carSolid = [block(CAR[0], CAR[1], 3.62, 1.6)];
const world = (x: number, y: number, z: number): V3 => [CAR[0] - x, y, CAR[1] - z];
const SEAT = world(0.12, 0.5, 0.36), STAND = world(0.3, 0, 1.22);

const scold = () => { sfx("ignition"); useGame.getState().say("Pehle chalana to seekhle behan."); };

function getIn() {
  const door = (carDoor: boolean) => { useLive.setState({ carDoor }); sfx("cardoor"); };
  door(true);
  startActivity({
    id: "carin", pose: "reach", face: "happy", at: STAND, rot: 0, exit: [STAND[0], STAND[2]], duration: 0.75, locked: true,
    onEnd: () => {
      startActivity({
        id: "car", pose: "drive", face: "happy", at: SEAT, rot: -Math.PI / 2, exit: [STAND[0], STAND[2]], endLabel: "Get out", hold: () => true,
        cam: { yaw: Math.PI + 0.62, pitch: 0.13, dist: 2.9, target: [SEAT[0] - 0.05, 1.05, SEAT[2]] },
        onEnd: () => {
          // Door open, step out, door shut.
          door(true);
          runtime.teleport = null;
          startActivity({ id: "carout", pose: "idle", at: STAND, rot: Math.PI, exit: [STAND[0], STAND[2]], duration: 0.8, locked: true, onEnd: () => door(false) });
        },
      });
      setTimeout(() => { if (useGame.getState().activity?.id === "car") door(false); }, 650);
      setTimeout(() => { if (useGame.getState().activity?.id === "car") { scold(); useGame.getState().unlock("driver"); } }, 1700);
    },
  });
}

const ext = (key: string, draw: (s: THREE.Shape) => void, depth = 0.05) => geo(key, () => { const s = new THREE.Shape(); draw(s); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 14 }); g.translate(0, 0, -depth / 2); return g; });
const arch = (s: THREE.Shape, x: number) => { s.lineTo(x - 0.34, 0.31); s.absarc(x, 0.31, 0.34, Math.PI, 0, true); };
const nose = (s: THREE.Shape) => { arch(s, 1.2); s.lineTo(1.7, 0.31); s.lineTo(1.75, 0.5); s.lineTo(1.75, 0.76); s.quadraticCurveTo(1.72, 0.93, 1.5, 0.96); s.lineTo(1.0, 1.01); };
const tail = (s: THREE.Shape) => { s.lineTo(-1.74, 1.01); s.lineTo(-1.77, 0.5); s.lineTo(-1.72, 0.31); arch(s, -1.2); };
const whole = () => ext("wr-side", (s) => { s.moveTo(-0.1, 0.31); nose(s); tail(s); s.closePath(); });
const back = () => ext("wr-back", (s) => { s.moveTo(-0.13, 0.31); s.lineTo(-0.13, 1.01); tail(s); s.closePath(); });
const front = () => ext("wr-front", (s) => { s.moveTo(0.82, 0.31); nose(s); s.lineTo(0.82, 1.01); s.closePath(); });
/** Flat pane from four corners. */
const pane = (key: string, a: V3, b: V3, c: V3, d: V3) => geo(`wr-${key}`, () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; });

const plateArt = () => paint("wr-plate", 640, 180, (c, w, h) => { c.fillStyle = "#fbfbf6"; c.fillRect(0, 0, w, h); c.strokeStyle = "#15161a"; c.lineWidth = 7; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#1c3f94"; c.fillRect(16, 16, 46, h - 32); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `22px ${font("body")}`; c.fillText("IND", 39, h - 40); c.fillStyle = "#15161a"; c.font = `68px ${font("body")}`; c.fillText("wagon r", w / 2 + 24, 62); c.font = `50px ${font("body")}`; c.fillText("the real wagon", w / 2 + 24, 126); });
const badge = () => paint("wr-badge", 256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#e9edf0"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `italic 48px ${font("body")}`; c.fillText("WagonR", w / 2, h / 2 + 3); });

const paintwork = { c: "#b9c6cf", rough: 0.22, metal: 0.45 }, black = { c: "#17181b", rough: 0.5 }, trim = { c: "#26282c", rough: 0.75 }, seatCloth = { c: "#8f8776", rough: 1 };
const glassLook = { rough: 0.04, metal: 0.1, opacity: 0.26, side: THREE.DoubleSide };

function Wheel({ p }: { p: V3 }) {
  const out = Math.sign(p[2]);
  return (
    <group position={p}>
      <Cyl s={[0.285, 0.285, 0.17]} r={[Math.PI / 2, 0, 0]} c="#1a1a1c" rough={0.95} seg={34} /><Ring s={[0.245, 0.04]} p={[0, 0, out * 0.06]} c="#1a1a1c" rough={0.95} />
      <Cyl s={[0.195, 0.195, 0.02]} p={[0, 0, out * 0.082]} r={[Math.PI / 2, 0, 0]} c="#c9ced2" rough={0.3} metal={0.6} seg={30} />
      {Array.from({ length: 7 }, (_, i) => <Box key={i} s={[0.035, 0.15, 0.022]} b={0.006} p={[Math.sin(i * 0.8976) * 0.105, Math.cos(i * 0.8976) * 0.105, out * 0.092]} r={[0, 0, -i * 0.8976]} c="#8f979d" rough={0.35} metal={0.6} />)}<Cyl s={[0.045, 0.045, 0.03]} p={[0, 0, out * 0.095]} r={[Math.PI / 2, 0, 0]} c="#dfe3e6" rough={0.2} metal={0.7} />
    </group>
  );
}

export function WagonR() {
  const door = useRef<THREE.Group>(null), wheel = useRef<THREE.Group>(null), charm = useRef<THREE.Group>(null);
  useInteractable({ id: "wagonr", label: "Get in the WagonR", at: [STAND[0] + 0.15, 1.2, CAR[1] - 0.72], radius: 1.35, rooms: ["lawn"], action: getIn });
  const inside = useGame((s) => s.activity?.id === "car");
  // Any attempt to drive gets the same answer.
  useEffect(() => { if (!inside) return; let last = performance.now(); const id = setInterval(() => { if (readMove().len > 0.3 && performance.now() - last > 3200) { last = performance.now(); scold(); } }, 120); return () => clearInterval(id); }, [inside]);
  useFrame(({ clock }, dt) => {
    const open = useLive.getState().carDoor, d = door.current!.rotation, t = clock.elapsedTime;
    d.y += ((open ? 1.12 : 0) - d.y) * Math.min(1, dt * 8);
    wheel.current!.rotation.z = inside ? 0.14 * Math.sin(runtime.activityTime * 2.6) : 0;
    charm.current!.rotation.x = Math.sin(t * 2.2) * (inside ? 0.16 : 0.03);
  });
  const z = 0.735;
  return (
    <group position={[CAR[0], 0, CAR[1]]} rotation={[0, Math.PI, 0]}>
      <Batch>
        {/* body shell */}
        <mesh geometry={whole()} material={mat(paintwork.c, paintwork)} position={[0, 0, -z]} castShadow receiveShadow /><mesh geometry={back()} material={mat(paintwork.c, paintwork)} position={[0, 0, z]} castShadow receiveShadow /><mesh geometry={front()} material={mat(paintwork.c, paintwork)} position={[0, 0, z]} castShadow receiveShadow />
        <Box s={[0.97, 0.07, 0.07]} b={0.012} p={[0.345, 0.335, z]} {...paintwork} />{[-1, 1].map((k) => <Box key={k} s={[1.76, 0.05, 0.03]} b={0.01} p={[0, 0.3, k * (z + 0.022)]} {...trim} />)}
        <Box s={[0.72, 0.045, 1.46]} b={0.02} p={[1.24, 0.985, 0]} r={[0, 0, -0.085]} {...paintwork} />{[-0.35, 0.35].map((q) => <Box key={q} s={[0.55, 0.012, 0.03]} b={0.005} p={[1.24, 1.012, q]} r={[0, 0, -0.085]} {...paintwork} />)}
        <Box s={[0.1, 0.42, 1.46]} b={0.045} p={[1.74, 0.72, 0]} {...paintwork} /><Box s={[0.15, 0.24, 1.52]} b={0.06} p={[1.76, 0.43, 0]} {...paintwork} /><Box s={[0.02, 0.09, 0.86]} b={0.008} p={[1.835, 0.42, 0]} {...black} />
        <Box s={[0.02, 0.11, 0.78]} b={0.008} p={[1.787, 0.76, 0]} {...black} /><Box s={[0.022, 0.016, 0.8]} b={0.004} p={[1.796, 0.79, 0]} c="#e6eaec" {...chrome} /><Box s={[0.022, 0.012, 0.8]} b={0.004} p={[1.796, 0.735, 0]} c="#e6eaec" {...chrome} /><Ring s={[0.036, 0.008]} p={[1.802, 0.762, 0]} r={[0, Math.PI / 2, 0]} c="#eef1f3" {...chrome} />
        {[-1, 1].map((k) => <group key={k}><Box s={[0.07, 0.2, 0.27]} b={0.03} p={[1.752, 0.8, k * 0.575]} c="#dfe8ec" rough={0.05} metal={0.3} /><Ball s={0.062} k={[0.4, 1, 1]} p={[1.785, 0.79, k * 0.56]} c="#fdf8e6" glow={0.25} rough={0.05} /><Ball s={0.025} k={[0.5, 1, 1]} p={[1.783, 0.86, k * 0.655]} c="#f0a03a" rough={0.1} /><Cyl s={[0.04, 0.04, 0.02]} p={[1.838, 0.42, k * 0.6]} r={[0, 0, Math.PI / 2]} c="#eef3f5" rough={0.1} /></group>)}
        {/* tailgate, tall lamps either side */}
        <Box s={[0.08, 0.7, 1.46]} b={0.03} p={[-1.765, 0.68, 0]} {...paintwork} /><Box s={[0.14, 0.22, 1.52]} b={0.05} p={[-1.78, 0.42, 0]} {...paintwork} />{[-1, 1].map((k) => <group key={k}><Box s={[0.075, 0.46, 0.115]} b={0.02} p={[-1.755, 1.2, k * 0.655]} c="#c2202a" rough={0.12} /><Box s={[0.078, 0.09, 0.1]} b={0.01} p={[-1.757, 1.14, k * 0.655]} c="#f6e9e4" rough={0.12} /></group>)}
        <Plane s={[0.52, 0.146]} p={[-1.861, 0.62, 0]} r={[0, -Math.PI / 2, 0]} map={plateArt()} rough={0.4} /><Box s={[0.012, 0.165, 0.54]} b={0.003} p={[-1.853, 0.62, 0]} {...black} /><Plane s={[0.52, 0.146]} p={[1.856, 0.44, 0]} r={[0, Math.PI / 2, 0]} map={plateArt()} rough={0.4} />
        <Box s={[0.02, 0.035, 0.5]} b={0.008} p={[-1.812, 0.76, 0]} c="#e6eaec" {...chrome} /><Plane s={[0.24, 0.06]} p={[-1.808, 0.9, 0.48]} r={[0, -Math.PI / 2, 0]} map={badge()} c="#ffffff" />
        {/* roof, rails and pillars */}
        <Box s={[2.26, 0.06, 1.34]} b={0.028} p={[-0.6, 1.63, 0]} {...paintwork} />{[-1, 1].map((k) => <group key={k}><Strand pts={[[-1.55, 1.665, k * 0.6], [-1.4, 1.71, k * 0.6], [0.1, 1.71, k * 0.6], [0.3, 1.665, k * 0.6]]} w={0.014} {...trim} />
          <Strand pts={[[1.03, 0.99, k * 0.715], [0.8, 1.32, k * 0.685], [0.5, 1.615, k * 0.64]]} w={0.03} {...paintwork} /><Strand pts={[[-0.13, 1.0, k * 0.72], [-0.13, 1.32, k * 0.69], [-0.12, 1.61, k * 0.645]]} w={0.033} {...black} /><Strand pts={[[-0.98, 1.0, k * 0.72], [-0.97, 1.32, k * 0.69], [-0.94, 1.61, k * 0.645]]} w={0.03} {...black} /><Strand pts={[[-1.73, 1.0, k * 0.7], [-1.72, 1.32, k * 0.675], [-1.66, 1.61, k * 0.635]]} w={0.045} {...paintwork} />
          <Box s={[1.8, 0.024, 0.03]} b={0.006} p={[-0.8, 1.015, k * 0.735]} {...black} /></group>)}
        <Strand pts={[[-1.5, 1.66, 0.3], [-1.62, 1.86, 0.3]]} w={0.005} {...black} />
        {/* glass */}
        <mesh geometry={pane("wind", [1.02, 1.01, -0.7], [1.02, 1.01, 0.7], [0.5, 1.61, 0.62], [0.5, 1.61, -0.62])} material={mat("#a9c4c8", glassLook)} /><mesh geometry={pane("rear", [-1.77, 1.03, 0.62], [-1.77, 1.03, -0.62], [-1.68, 1.6, -0.58], [-1.68, 1.6, 0.58])} material={mat("#5f7478", { ...glassLook, opacity: 0.5 })} />
        <mesh geometry={pane("l1", [-0.1, 1.02, -0.73], [1.0, 1.02, -0.73], [0.52, 1.6, -0.645], [-0.1, 1.6, -0.645])} material={mat("#a9c4c8", glassLook)} />{[-1, 1].map((k) => <group key={k}><mesh geometry={pane(`m${k}`, [-0.96, 1.02, k * 0.73], [-0.16, 1.02, k * 0.73], [-0.16, 1.6, k * 0.645], [-0.94, 1.6, k * 0.645])} material={mat("#5f7478", { ...glassLook, opacity: 0.42 })} /><mesh geometry={pane(`q${k}`, [-1.7, 1.02, k * 0.72], [-1, 1.02, k * 0.73], [-0.97, 1.6, k * 0.645], [-1.64, 1.6, k * 0.635])} material={mat("#5f7478", { ...glassLook, opacity: 0.42 })} /></group>)}
        {/* passenger-side seams, handles and mirrors */}
        {[-0.13, 0.82, -0.95].map((x) => <Box key={x} s={[0.007, 0.6, 0.005]} b={0} p={[x, 0.69, -0.773]} c="#5c666c" />)}{[0.02, -0.82].map((x) => <Box key={x} s={[0.15, 0.028, 0.025]} b={0.01} p={[x, 0.9, -0.778]} {...paintwork} />)}<Box s={[0.007, 0.6, 0.005]} b={0} p={[-0.95, 0.69, 0.773]} c="#5c666c" /><Box s={[0.15, 0.028, 0.025]} b={0.01} p={[-0.82, 0.9, 0.778]} {...paintwork} />
        <Box s={[0.1, 0.13, 0.17]} b={0.035} p={[0.82, 1.08, -0.87]} {...paintwork} />
        {/* inside */}
        <Box s={[3.2, 0.04, 1.42]} b={0} p={[-0.05, 0.32, 0]} {...trim} /><Box s={[0.05, 0.62, 1.4]} b={0} p={[0.99, 0.66, 0]} {...trim} /><Box s={[0.3, 0.2, 1.38]} b={0.05} p={[0.85, 0.9, 0]} c="#3a3b3e" rough={0.8} /><Box s={[0.1, 0.09, 0.32]} b={0.03} p={[0.74, 1.0, 0.36]} c="#2a2b2e" /><Box s={[0.02, 0.12, 0.24]} b={0.006} p={[0.695, 0.93, -0.02]} c="#0f1a22" rough={0.1} glow={0.05} />
        {[0.36, -0.36].map((q) => <group key={q}><Box s={[0.5, 0.15, 0.48]} b={0.05} p={[0.08, 0.5, q]} {...seatCloth} /><Box s={[0.13, 0.6, 0.47]} b={0.05} p={[-0.2, 0.82, q]} r={[0, 0, 0.12]} {...seatCloth} /><Box s={[0.08, 0.16, 0.26]} b={0.035} p={[-0.25, 1.2, q]} {...seatCloth} /></group>)}
        <Box s={[0.5, 0.15, 1.3]} b={0.05} p={[-0.95, 0.52, 0]} {...seatCloth} /><Box s={[0.13, 0.6, 1.3]} b={0.05} p={[-1.24, 0.82, 0]} r={[0, 0, 0.12]} {...seatCloth} /><Box s={[0.24, 0.03, 0.3]} b={0.012} p={[-1.45, 1.03, 0.2]} c="#b5482f" rough={0.9} /><Ball s={0.08} p={[-1.45, 1.12, -0.25]} c="#e6c08a" rough={1} /><Ball s={0.055} p={[-1.42, 1.22, -0.25]} c="#e6c08a" rough={1} />
        <Cyl s={[0.02, 0.02, 0.15]} p={[0.42, 0.58, 0.02]} r={[0, 0, 0.2]} {...black} /><Ball s={0.028} p={[0.4, 0.66, 0.02]} {...black} /><Loft rings={[[0, 0.022, 0.018], [0.03, 0.026, 0.02], [0.05, 0.016, 0.014], [0.07, 0.018, 0.015]]} p={[0.84, 1.0, 0]} c="#d8a33a" rough={0.3} metal={0.6} /><Box s={[0.02, 0.06, 0.2]} b={0.01} p={[0.6, 1.5, 0]} {...black} />
        {[[1.2, z - 0.06], [1.2, -z + 0.06], [-1.2, z - 0.06], [-1.2, -z + 0.06]].map(([x, q]) => <Wheel key={`${x}${q}`} p={[x, 0.285, q]} />)}{[1.2, -1.2].map((x) => <Box key={x} s={[0.68, 0.34, 1.32]} b={0.02} p={[x, 0.46, 0]} c="#121214" rough={1} />)}
      </Batch>
      {/* driver's door, hinged at the front */}
      <group ref={door} position={[0.82, 0, z]}><Batch>
        <Box s={[0.94, 0.63, 0.05]} b={0.014} p={[-0.475, 0.69, 0.006]} {...paintwork} /><Box s={[0.84, 0.5, 0.03]} b={0.012} p={[-0.475, 0.66, -0.032]} {...trim} /><Box s={[0.15, 0.028, 0.025]} b={0.01} p={[-0.8, 0.9, 0.043]} {...paintwork} />
        <Strand pts={[[0.17, 1.01, -0.01], [-0.02, 1.32, -0.045], [-0.31, 1.59, -0.09]]} w={0.018} {...black} /><Strand pts={[[-0.93, 1.0, -0.01], [-0.93, 1.32, -0.045], [-0.92, 1.59, -0.09]]} w={0.018} {...black} /><Strand pts={[[-0.92, 1.59, -0.09], [-0.31, 1.59, -0.09]]} w={0.018} {...black} />
        <mesh geometry={pane("door", [-0.92, 1.01, -0.008], [0.16, 1.01, -0.008], [-0.31, 1.59, -0.09], [-0.92, 1.59, -0.09])} material={mat("#a9c4c8", { ...glassLook, opacity: 0.16 })} /><Box s={[0.1, 0.13, 0.17]} b={0.035} p={[0.0, 1.08, 0.13]} {...paintwork} />
      </Batch></group>
      <group position={[0.6, 0.88, 0.36]} rotation={[0, -Math.PI / 2, 0]}><group rotation={[0.42, 0, 0]}><group ref={wheel}><Ring s={[0.165, 0.014]} {...black} /><Box s={[0.31, 0.03, 0.02]} b={0.008} {...black} /><Box s={[0.03, 0.15, 0.02]} b={0.008} p={[0, -0.08, 0]} {...black} /><Cyl s={[0.045, 0.045, 0.03]} r={[Math.PI / 2, 0, 0]} c="#33353a" /></group></group></group>
      {/* nimbu mirchi, for the evil eye */}
      <group ref={charm} position={[0.6, 1.47, 0]}><Cyl s={[0.002, 0.002, 0.14]} p={[0, -0.07, 0]} c="#2a1a12" seg={5} /><Ball s={0.02} p={[0, -0.15, 0]} c="#e8cf3a" rough={0.6} />{[-1, 0, 1].map((k) => <Loft key={k} rings={[[0, 0.003, 0.003], [0.02, 0.007, 0.007], [0.05, 0.002, 0.002]]} p={[0, -0.1, k * 0.012]} r={[k * 0.5, 0, 0]} c="#4d8a3a" rough={0.5} />)}</group>
    </group>
  );
}
