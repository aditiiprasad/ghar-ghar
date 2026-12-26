"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useGame } from "@/store/game";
import { useHome } from "@/store/home";
import { useLive } from "@/store/live";
import { useParty } from "@/store/party";
import { useRadio } from "@/store/radio";
import { runtime } from "@/store/runtime";
import { detectQuality, useSettings } from "@/store/settings";
import { Butterflies } from "./Butterflies";
import { CameraRig } from "./CameraRig";
import { Character } from "./character/Character";
import { Floors } from "./house/Floors";
import { Upper } from "./house/Upper";
import { Walls } from "./house/Walls";
import { Boundary } from "./outdoors/Boundary";
import { Life } from "./Life";
import { Electrics } from "./house/Electrics";
import { Scenery } from "./outdoors/Scenery";
import { roomModules } from "./rooms";
import { allInteractables } from "@/systems/interactions";
import { resolve } from "@/systems/collision";
import { TipsyFx } from "./TipsyFx";
import { Sky } from "./Sky";
import { Friends } from "./party/Friends";
import { Watering } from "./outdoors/Watering";
import { shutter } from "./shutter";

/** The 3D side of the game. It never renders UI; the two halves meet in the store. */
export default function World({ onProgress }: { onProgress: (p: number) => void }) {
  const quality = useSettings((s) => s.quality);
  const [ready, setReady] = useState(false);
  const [rooms, setRooms] = useState(0);
  // Textures draw text, so wait for the fonts before painting anything.
  useEffect(() => { detectQuality(); void Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(() => setReady(true)); }, []);
  useEffect(() => { onProgress(ready ? 0.15 + (rooms / roomModules.length) * 0.85 : 0.05); }, [ready, rooms, onProgress]);
  if (!ready) return null;
  return (
    <Canvas
      shadows="percentage"
      dpr={quality === "high" ? [1, 1.75] : [0.8, 1.15]}
      camera={{ fov: 48, near: 0.08, far: 330 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.92; }}
    >
      <Sky /><Scenery /><Floors /><Walls /><Upper /><Boundary />
      <Character /><CameraRig /><Electrics /><Butterflies /><Life /><TipsyFx /><Friends /><Watering />
      {roomModules.slice(0, rooms + 1).map((R, i) => <Suspense key={i} fallback={null}><R /><Loaded onLoad={() => setRooms((n) => Math.max(n, i + 1))} /></Suspense>)}
      <Governor />
      {process.env.NODE_ENV === "development" && <DevHook />}
    </Canvas>
  );
}

/** Mounts one room per frame so the page never freezes while loading. */
function Loaded({ onLoad }: { onLoad: () => void }) {
  const cb = useRef(onLoad);
  useEffect(() => { const id = setTimeout(() => cb.current(), 16); return () => clearTimeout(id); }, []);
  return null;
}

/** Lowers resolution if the device struggles, and raises it again when it recovers. */
function Governor() {
  const setDpr = useThree((s) => s.setDpr);
  const quality = useSettings((s) => s.quality);
  const m = useRef({ time: 0, frames: 0, scale: 1, tick: false });
  useFrame(({ gl, scene, camera }, dt) => {
    if (shutter.pending) { gl.render(scene, camera); shutter.pending(gl.domElement.toDataURL("image/jpeg", 0.9)); shutter.pending = null; }
    if (document.hidden || dt > 0.25 || useGame.getState().phase !== "playing") return;
    // On modest devices the shadows refresh every other frame.
    gl.shadowMap.autoUpdate = quality === "high";
    if (quality !== "high" && (m.current.tick = !m.current.tick)) gl.shadowMap.needsUpdate = true;
    const s = m.current;
    s.time += dt; s.frames++;
    if (s.time < 2.5) return;
    const fps = s.frames / s.time, max = Math.min(devicePixelRatio, quality === "high" ? 1.75 : 1.15);
    const next = fps < 38 ? Math.max(0.55, s.scale - 0.15) : fps > 56 ? Math.min(1, s.scale + 0.1) : s.scale;
    if (next !== s.scale) { s.scale = next; setDpr(max * next); }
    s.time = s.frames = 0;
  });
  return null;
}

/** Lets automated checks jump around: window.__world */
function DevHook() {
  const three = useThree();
  useEffect(() => { Object.assign(window, { __world: { runtime, game: useGame, settings: useSettings, live: useLive, party: useParty, home: useHome, radio: useRadio, three, allInteractables, resolve } }); }, [three]);
  return null;
}
