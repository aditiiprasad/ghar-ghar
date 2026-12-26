import * as THREE from "three";
import { geo } from "../lib/primitives";

/** Box whose texture coordinates are in metres, so patterns stay the same size on every wall. */
export function meterBox(w: number, h: number, d: number, u0 = 0, v0 = 0, k = 1) {
  return geo(`mbox${[w, h, d, u0, v0, k]}`, () => {
    const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i) + u0, p.getY(i) + v0, p.getZ(i)];
      if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, z * k, y * k);
      else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, x * k, z * k);
      else uv.setXY(i, x * k, y * k);
    }
    return g;
  });
}

/** Flat floor with texture coordinates in metres (world-aligned). */
export function meterFloor(x0: number, z0: number, x1: number, z1: number, k = 1) {
  return geo(`floor${[x0, z0, x1, z1, k]}`, () => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    g.rotateX(-Math.PI / 2);
    g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * k, -p.getZ(i) * k);
    return g;
  });
}
