"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGame, type TvRoom } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { sit } from "@/systems/routines";
import { createScreen, isGame } from "@/systems/tv/screen";
import type { V3 } from "../lib/primitives";

export interface TvPlace { room: TvRoom; /** centre of the set, which faces -x */ at: V3; seat: V3; turn: number; exit: [number, number] }

/** Sit down, switch this set on (and the other one off), pick up the remote. */
export function watchTv({ room, at, seat, turn, exit }: TvPlace) {
  sfx("tv");
  useGame.setState((s) => ({ tvOn: true, tvRoom: room, tvChannel: Math.max(1, s.tvChannel) }));
  useGame.getState().unlock("couch");
  sit("tv", seat, turn, exit, {
    pose: "watch", face: "happy", prop: "remote", endLabel: "Get up",
    hold: () => { const g = useGame.getState(); return g.tvOn && isGame(g.tvChannel); },
    cam: { yaw: -Math.PI / 2, pitch: 0.05, dist: innerWidth < innerHeight ? 1.4 : 1.85, target: [at[0] - 0.3, at[1] - 0.02, at[2]] },
    onEnd: () => useGame.getState().need({ fun: 14 }),
  });
}

/** The glowing glass of a television, and nothing else: the shell is TvSet in living/furniture. */
export function Television({ room, at }: Pick<TvPlace, "room" | "at">) {
  const screen = useMemo(createScreen, []);
  const on = useGame((s) => s.tvOn && s.tvRoom === room);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ map: screen.texture, emissiveMap: screen.texture, emissive: "#ffffff", emissiveIntensity: 0, roughness: 0.12 }), [screen]);
  useEffect(() => { material.emissiveIntensity = on ? 0.95 : 0; material.color.set(on ? "#3a3a3a" : "#ffffff"); }, [on, material]);
  // Slightly bulging glass, like the real thing.
  const glass = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.84, 0.63, 16, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.045 * (1 - (p.getX(i) / 0.46) ** 2) * (1 - (p.getY(i) / 0.36) ** 2));
    g.computeVertexNormals();
    return g;
  }, []);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock, camera, size }, dt) => {
    const g = useGame.getState();
    screen.tick(clock.elapsedTime, dt, g.tvOn && g.tvRoom === room);
    if (g.tvRoom !== room) return;
    // Tells the page where the glass is, so a video can sit exactly on it.
    const watching = g.activity?.id === "tv", c = runtime.tv.corners;
    runtime.tv.visible = watching && runtime.activityTime > 0.3;
    if (!watching) return;
    [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([x, y], i) => { v.set(at[0] - 0.3, at[1] + 0.07 + y * 0.312, at[2] + x * 0.417).project(camera); if (v.z > 1) runtime.tv.visible = false; c[i * 2] = (v.x * 0.5 + 0.5) * size.width; c[i * 2 + 1] = (-v.y * 0.5 + 0.5) * size.height; });
  });
  return <mesh geometry={glass} material={material} position={[at[0] - 0.284, at[1] + 0.07, at[2]]} rotation={[0, -Math.PI / 2, 0]} />;
}
