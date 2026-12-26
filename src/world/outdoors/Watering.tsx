"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { visibleFrom } from "@/config/house";
import { canSpots, plants, THIRST, type PlantSpot } from "@/config/plants";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { runtime } from "@/store/runtime";
import { startActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { WaterCan } from "../character/Character";
import { litByRoom } from "../lib/roomLight";

const thirsty = (id: string) => { const at = useLive.getState().watered[id]; return !at || (performance.now() - at) / 1000 > THIRST; };
const lines = ["grow, my little dependencies.", "pi lo, pi lo.", "hydration check. passed.", "there you go, jaan.", "photosynthesis: enabled."];
let said = 0;
/** What is being watered right now, for the droplets. */
const target = new THREE.Vector3();

function water(p: PlantSpot) {
  if (!thirsty(p.id)) { useGame.getState().say("already had plenty. overwatering is also a crime."); return; }
  const [x, y, z] = p.at, dx = runtime.pos.x - x, dz = runtime.pos.z - z, d = Math.hypot(dx, dz) || 1, stand = Math.min(d, 0.72);
  target.set(x, y, z);
  sfx("water");
  startActivity({
    id: "water", pose: "pour", face: "happy", prop: "pour", rot: Math.atan2(-dx, -dz), at: d > 0.75 ? undefined : [x + (dx / d) * stand, 0, z + (dz / d) * stand], exit: [runtime.pos.x, runtime.pos.z], duration: 2.8,
    onEnd: (done) => {
      if (!done) return;
      const first = Object.keys(useLive.getState().watered).length;
      useLive.setState((s) => ({ watered: { ...s.watered, [p.id]: performance.now() } }));
      const g = useGame.getState();
      g.need({ fun: 4 }); g.say(lines[said++ % lines.length]); sfx("collect");
      if (first >= 4) g.unlock("gardener");
    },
  });
}

/** The can, and every plant in config/plants.ts. */
export function Watering() {
  return <>{canSpots.map((c, i) => <Can key={i} i={i} />)}{plants.map((p) => <Plant key={p.id} p={p} />)}<Drops /></>;
}

function Can({ i }: { i: number }) {
  const { room, at } = canSpots[i], can = useLive((s) => s.can), ref = useRef<THREE.Group>(null);
  useInteractable({ id: `can-${i}`, label: () => (useLive.getState().can ? "Put the watering can back" : "Pick up the watering can"), at: [at[0], 0.42, at[2]], radius: 1.05, rooms: [room], action: () => { sfx("collect"); const had = useLive.getState().can; useLive.setState({ can: !had }); if (!had) useGame.getState().say("who's thirsty?"); } });
  useFrame(() => { ref.current!.visible = !can && visibleFrom[runtime.room].includes(room); });
  return <group ref={ref} position={[at[0], 0.262, at[2]]} rotation={[0, 0.7 - i * 1.6, 0]}><WaterCan /></group>;
}

function Plant({ p }: { p: PlantSpot }) {
  const ref = useRef<THREE.Mesh>(null);
  useInteractable({ id: `plant-${p.id}`, label: () => (thirsty(p.id) ? `Water ${p.name}` : `${p.name[0].toUpperCase()}${p.name.slice(1)}: watered`), at: [p.at[0], p.at[1] + 0.45, p.at[2]], radius: p.reach ?? 1.15, rooms: [p.room], enabled: () => useLive.getState().can, action: () => water(p) });
  const mat = useMemo(() => litByRoom(new THREE.MeshStandardMaterial({ color: "#2a1a10", transparent: true, opacity: 0, roughness: 0.18, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })), []);
  useFrame((_, dt) => {
    const at = useLive.getState().watered[p.id], age = at ? (performance.now() - at) / 1000 : 1e9, m = ref.current!;
    const want = age < THIRST ? 0.62 * (1 - age / THIRST) + 0.12 : 0;
    mat.opacity += (want - mat.opacity) * Math.min(1, dt * 2);
    m.visible = mat.opacity > 0.01 && visibleFrom[runtime.room].includes(p.room);
  });
  // Soil goes dark and shiny, then slowly dries.
  return <mesh ref={ref} material={mat} position={[p.at[0], p.at[1] + 0.004, p.at[2]]} rotation={[-Math.PI / 2, 0, 0]} visible={false}><circleGeometry args={[p.spread, 26]} /></mesh>;
}

const N = 60;
/** An arc of drops from the rose of the can to the soil. */
function Drops() {
  const ref = useRef<THREE.InstancedMesh>(null), m = useMemo(() => new THREE.Matrix4(), []), q = useMemo(() => new THREE.Quaternion(), []), pos = useMemo(() => new THREE.Vector3(), []), size = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const on = useGame.getState().activity?.id === "water", t = runtime.activityTime, g = ref.current!;
    g.visible = on && t > 0.45;
    if (!g.visible) return;
    const s = Math.sin(runtime.heading), c = Math.cos(runtime.heading), ox = runtime.pos.x + s * 0.72 - c * 0.13, oz = runtime.pos.z + c * 0.72 + s * 0.13, oy = 0.86;
    for (let i = 0; i < N; i++) {
      const u = (t * 1.9 + i / N * 3.7 + (i * 0.618) % 1) % 1, live = t < 2.6 || u > 0.5, a = i * 2.4, r = 0.13 * Math.sqrt((i * 0.37) % 1) * (0.3 + u);
      pos.set(ox + (target.x - ox) * u * 0.92 + Math.sin(a) * r, oy + (target.y - oy) * u * u + 0.07 * Math.sin(u * Math.PI), oz + (target.z - oz) * u * 0.92 + Math.cos(a) * r);
      size.set(0.8, 1.9, 0.8).multiplyScalar(live ? 1 : 0);
      g.setMatrixAt(i, m.compose(pos, q, size));
    }
    g.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false} visible={false}><sphereGeometry args={[0.0085, 6, 5]} /><meshStandardMaterial color="#cfeaf5" roughness={0.05} metalness={0.1} emissive="#7fc4e0" emissiveIntensity={0.35} transparent opacity={0.85} /></instancedMesh>;
}
