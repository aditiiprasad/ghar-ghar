import * as THREE from "three";
import { litByRoom } from "./roomLight";

export interface Look { rough?: number; metal?: number; glow?: number; opacity?: number; map?: THREE.Texture; side?: THREE.Side }
const cache = new Map<string, THREE.MeshStandardMaterial>();

/** Shared materials: same look = same instance, which is what lets Batch merge meshes. */
export function mat(color: string, look: Look = {}) {
  const { rough = 0.75, metal = 0, glow = 0, opacity = 1, map, side = THREE.FrontSide } = look;
  const key = [color, rough, metal, glow, opacity, map?.uuid ?? "", side].join("|");
  let m = cache.get(key);
  if (!m) {
    m = litByRoom(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map: map ?? null, side }));
    if (glow) { m.emissive.set(color); m.emissiveIntensity = glow; if (map) { m.emissiveMap = map; m.emissive.set("#ffffff"); } }
    if (opacity < 1) { m.transparent = true; m.opacity = opacity; m.depthWrite = false; }
    // Plain opaque materials only differ by colour, so Batch can bake that into vertices.
    if (!map && !glow && opacity === 1) m.userData.bakeKey = `${rough}|${metal}|${side}`;
    cache.set(key, m);
  }
  return m;
}

const baked = new Map<string, THREE.MeshStandardMaterial>();
export function bakedMaterial(key: string) {
  let m = baked.get(key);
  if (!m) {
    const [rough, metal, side] = key.split("|").map(Number);
    m = litByRoom(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, side: side as THREE.Side }));
    baked.set(key, m);
  }
  return m;
}

export const chrome = { rough: 0.16, metal: 1 } satisfies Look;
export const glossy = { rough: 0.22, metal: 0.05 } satisfies Look;
