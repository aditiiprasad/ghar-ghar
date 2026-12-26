import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { roomById, WALL_T, type Opening, type RoomId, type WallDef } from "@/config/house";
import { useHome } from "@/store/home";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { brass } from "../lib/finishes";
import { Ball, Cyl, geo } from "../lib/primitives";
import { curtainId, litByRoom } from "../lib/roomLight";
import { curtainFor } from "./looks";

const ROD_Y = 2.6, HALF = WALL_T / 2;
const CORD: [number, number, number] = [7.95, 1.3, -6.5], stairwell: Record<string, [number, number, number]> = { [curtainId("stairs", "front-stairs", 6.98)]: CORD, [curtainId("stairs", "stairs-west", -3.4)]: CORD, [curtainId("hall", "east-hall", -3.4)]: CORD };
/** The stove sits right under the kitchen's side window; reach for the cord beside it. */
const KITCHEN = curtainId("kitchen", "kitchen-east", -2.4), KITCHEN_CORD: [number, number, number] = [1.75, 1.55, -1.25];

/** Seconds, shared by every curtain: a slow draught from the window. */
export const breeze = { value: 0 };

const cloths = new Map<string, THREE.MeshStandardMaterial>();
function clothFor(room: RoomId) {
  let m = cloths.get(room);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: curtainFor[room]!.cloth(), roughness: 1, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.breeze = breeze;
      s.vertexShader = `uniform float breeze;\n${s.vertexShader}`.replace("#include <begin_vertex>", `#include <begin_vertex>
        float hang = clamp((${ROD_Y} - position.y) / 2.4, 0., 1.);
        transformed.z += sin(breeze * 1.1 + position.x * 2.3 + position.y * 1.4) * .035 * hang * hang;
        transformed.x += sin(breeze * .8 + position.y * 2.) * .012 * hang;`);
    };
    m.customProgramCacheKey = () => "curtain";
    litByRoom(m);
    cloths.set(room, m);
  }
  return m;
}

/**
 * One panel at its full, drawn width. It starts at x = 0 on the outer edge and
 * grows inwards, so sliding it along the rod is just a scale. Heights are the
 * wall's own, which keeps the draught shader honest.
 */
const panel = (w: number, h: number, end: number) => geo(`drape${w}|${h}`, () => {
  const g = new THREE.PlaneGeometry(1, h, 72, 8), p = g.attributes.position, uv = g.attributes.uv, folds = Math.round(w * 9);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, drop = 0.5 - p.getY(i) / h;
    p.setX(i, u * w);
    p.setZ(i, Math.sin(u * folds * 6.283) * (0.024 + 0.016 * drop) + Math.sin(u * folds * 3.1 + 1) * 0.01 * drop);
    uv.setXY(i, u * w * 1.5, (p.getY(i) + h / 2) * 1.5);
    p.setY(i, p.getY(i) + end + h / 2);
  }
  g.computeVertexNormals();
  return g;
});

export interface CurtainSide { wall: WallDef; o: Opening; room: RoomId; k: 1 | -1 }
const size = ({ o, room, k }: CurtainSide) => ({ end: curtainFor[room]!.short ? 0.96 : 0.13, edge: o.width / 2 + 0.2, z: k * (HALF + 0.115) });

/** Every indoor side of a wall's windows. Side 0 is local -z, side 1 is local +z. */
export const curtainSides = (wall: WallDef, sides: [RoomId | "out", RoomId | "out"]): CurtainSide[] =>
  wall.openings.filter((o) => o.kind === "window").flatMap((o) => sides.flatMap((room, i) => (room === "out" || !roomById[room].indoor || !curtainFor[room] ? [] : [{ wall, o, room, k: (i ? 1 : -1) as 1 | -1 }])));

/** The fixed part: rod, finials, brackets. Goes into the wall's batch. */
export function CurtainRod(side: CurtainSide) {
  const { edge, z } = size(side), { k } = side;
  return (
    <group position={[side.o.at, 0, z]}>
      <Cyl s={[0.014, 0.014, edge * 2 + 0.16]} p={[0, ROD_Y, 0]} r={[0, 0, Math.PI / 2]} {...brass} seg={8} />
      {[-1, 1].map((e) => <group key={e}><Ball s={0.032} p={[e * (edge + 0.09), ROD_Y, 0]} {...brass} /><Cyl s={[0.01, 0.01, 0.11]} p={[e * (edge - 0.04), ROD_Y, -k * 0.055]} r={[Math.PI / 2, 0, 0]} {...brass} seg={6} /></group>)}
    </group>
  );
}

/** Two panels that slide along the rod. Each window remembers its own state. */
export function Drapes(side: CurtainSide) {
  const { wall, o, room, k } = side, { end, edge, z } = size(side), id = curtainId(room, wall.id, o.at), h = ROD_Y - end;
  const parked = (0.16 + o.width * 0.2) / edge;
  const refs = useRef<(THREE.Mesh | null)[]>([]), open = useRef(useHome.getState().drawn[id] ? 1 : parked);
  // From the wall's local space to the world.
  const at = useMemo((): [number, number, number] => (wall.axis === "x" ? [o.at, 1.55, wall.c + k * 0.35] : [wall.c - k * 0.35, 1.55, o.at]), [wall, o, k]);
  // The stairwell is roped off, so one long cord by the rope works all three of its windows.
  const cord = stairwell[id] ?? (id === KITCHEN ? KITCHEN_CORD : at);
  useInteractable({
    id: `curtain-${id}`, label: () => `${useHome.getState().drawn[id] ? "Open" : "Close"} the ${id in stairwell ? "stairwell " : ""}curtains`, at: cord, radius: id in stairwell ? 1.1 : 1.35, rooms: id in stairwell ? ["hall", "stairs"] : [room],
    enabled: () => !(id in stairwell) || id === Object.keys(stairwell)[0],
    action: () => { sfx("curtain"); const h = useHome.getState(), shut = h.drawn[id]; for (const w of id in stairwell ? Object.keys(stairwell) : [id]) if (!h.drawn[w] === !shut) h.toggleCurtain(w); },
  });
  useFrame((_, dt) => {
    const to = useHome.getState().drawn[id] ? 1.02 : parked;
    open.current += (to - open.current) * Math.min(1, dt * 3.2);
    refs.current.forEach((m, i) => m?.scale.set((i ? -1 : 1) * open.current, 1, 1.35 - open.current * 0.45));
  });
  return [-1, 1].map((e, i) => <mesh key={e} ref={(m) => { refs.current[i] = m; }} geometry={panel(edge, h, end)} material={clothFor(room)} position={[o.at + e * edge, 0, z]} castShadow receiveShadow />);
}
