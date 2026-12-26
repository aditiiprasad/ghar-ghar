import * as THREE from "three";
import { geo } from "../lib/primitives";

const R = 0.16;
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A soft round face: full cheeks, small chin. Every head layer (skin, face, hair) uses the same shaping. */
function shape(n: THREE.Vector3, k: number) {
  let x = n.x * R * 0.97, z = n.z * R * 1.0;
  const y = n.y * R * 1.13;
  if (n.y < 0) {
    const t = -n.y;
    x *= 1 - 0.3 * smooth(0.35, 1, t); z *= 1 - 0.08 * t;
    // cheeks
    if (n.z > 0) { x *= 1 + 0.045 * smooth(0, 0.3, t) * smooth(0.75, 0.4, t); z *= 1 + 0.02 * smooth(0.5, 0.95, t); }
  }
  return n.set(x * k, y * k, z * k);
}

function shaped(g: THREE.BufferGeometry, k: (n: THREE.Vector3) => number) {
  const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const s = k(v); shape(v, s); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  return g;
}

export const headGeo = () => geo("head", () => shaped(new THREE.SphereGeometry(1, 40, 32), () => 1));
export const faceGeo = () => geo("face", () => shaped(new THREE.SphereGeometry(1, 30, 24, Math.PI / 2 - 0.82, 1.64, 1.02, 1.42), () => 1.01));

/** Elevation of the hairline for an angle around the head (0 = front). */
const hairline = (a: number, fringe: number) => {
  if (a < 0.85) return mix(fringe, fringe - 0.16, (a / 0.85) ** 2);
  if (a < 1.45) return mix(fringe - 0.16, -0.4, smooth(0.85, 1.45, a));
  return mix(-0.4, -0.62, smooth(1.45, 2.4, a));
};

/** Hair on the skull. `part` moves the parting sideways (radians). */
export const capGeo = (volume: number, fringe: number, part = 0) => geo(`cap${volume}${fringe}${part}`, () =>
  shaped(new THREE.SphereGeometry(1, 80, 52), (n) => {
    const az = Math.atan2(n.x, n.z), el = Math.asin(Math.max(-1, Math.min(1, n.y)));
    const d = el - hairline(Math.abs(az), fringe);
    const strands = 0.012 * Math.sin(az * 17 + el * 3) * smooth(1.45, 0.9, el);
    const crown = 0.05 * smooth(0.35, 1.3, el);
    // a shallow groove from the forehead to the crown
    const groove = -0.035 * Math.exp(-(((az - part) * Math.cos(el)) ** 2) / 0.006) * smooth(0.3, 0.6, el) * (Math.abs(az) < 1.6 ? 1 : 0);
    return mix(0.9, 1.045 + volume + crown + strands + groove, smooth(-0.1, 0.14, d));
  }));

/** Loose wavy hair hanging from the temples round the back, open at the face. */
export const curtainGeo = (len: number, gap: number, wave = 1, slim = 0) => geo(`curtain${len}|${gap}|${wave}|${slim}`, () => {
  const seg = 88, rows = 26, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let i = 0; i <= seg; i++) {
      const a = gap + (i / seg) * (Math.PI * 2 - gap * 2), back = Math.max(0, -Math.cos(a));
      const y = 0.135 - v * (len + 0.055) * (0.88 + 0.12 * back) - 0.014 * Math.sin(a * 11) * v;
      const down = smooth(0, 0.3, v * len) * wave;
      const curl = down * (0.012 * Math.sin(v * len * 34 + a * 4) + 0.007 * Math.sin(a * 13 + v * 6));
      const body = 0.172 + 0.028 * Math.sin(Math.min(1, v * 1.15) * 2.6) - 0.035 * smooth(0.85, 1, v) - slim * smooth(0.25, 0.9, v) + curl;
      // near the crown, hug the skull so no edge shows
      const skull = y > -0.02 ? 0.155 * Math.sqrt(Math.max(0, 1 - (y / 0.181) ** 2)) * 1.1 + 0.004 : 9, q = Math.min(body, skull + 0.02 * smooth(0.12, 0, y));
      pos.push(Math.sin(a) * q, y, Math.cos(a) * q * (1 + 0.02 * back) - 0.012 - 0.012 * back * v);
      uv.push((i / seg) * 5, v);
    }
  }
  const w = seg + 1;
  for (let r = 0; r < rows; r++) for (let i = 0; i < seg; i++) { const a = r * w + i; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
});
