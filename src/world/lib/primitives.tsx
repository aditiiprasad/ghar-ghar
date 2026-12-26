import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mat, type Look } from "./materials";

export type V3 = [number, number, number];
const geos = new Map<string, THREE.BufferGeometry>();
export function geo(key: string, make: () => THREE.BufferGeometry) {
  let g = geos.get(key);
  if (!g) geos.set(key, (g = make()));
  return g;
}

interface Common extends Look { p?: V3; r?: V3; c?: string; sh?: boolean; children?: ReactNode }

function Shape({ geometry, p, r, c = "#ffffff", sh = true, rough, metal, glow, opacity, map, side, scale, children }: Common & { geometry: THREE.BufferGeometry; scale?: V3 }) {
  const material = mat(c, { rough, metal, glow, opacity, map, side });
  const solid = sh && (opacity ?? 1) === 1;
  return <mesh geometry={geometry} material={material} position={p} rotation={r} scale={scale} castShadow={solid} receiveShadow>{children}</mesh>;
}

/** Box with softened edges. `b` is the bevel radius in metres (0 = sharp). */
export function Box({ s, b = 0.02, ...rest }: Common & { s: V3; b?: number }) {
  const bevel = Math.min(b, Math.min(...s) / 2.01);
  const g = geo(`box${s}|${bevel}`, () => (bevel > 0.001 ? new RoundedBoxGeometry(...s, bevel > 0.05 ? 3 : 1, bevel) : new THREE.BoxGeometry(...s)));
  return <Shape geometry={g} {...rest} />;
}
/** Cylinder: top radius, bottom radius, height. */
export function Cyl({ s, seg = 20, open = false, half = false, ...rest }: Common & { s: [number, number, number]; seg?: number; open?: boolean; half?: boolean }) {
  return <Shape geometry={geo(`cyl${s}|${seg}|${open}|${half}`, () => new THREE.CylinderGeometry(...s, seg, 1, open, 0, half ? Math.PI : Math.PI * 2))} {...rest} />;
}
/** Sphere, optionally squashed with `k`. */
export function Ball({ s, k, seg = s < 0.04 ? 10 : 16, ...rest }: Common & { s: number; k?: V3; seg?: number }) {
  return <Shape geometry={geo(`ball${s}|${seg}`, () => new THREE.SphereGeometry(s, seg, Math.max(8, seg - 4)))} scale={k} sh={s >= 0.022} {...rest} />;
}
export function Ring({ s, arc = Math.PI * 2, ...rest }: Common & { s: [radius: number, tube: number]; arc?: number }) {
  return <Shape geometry={geo(`ring${s}|${arc}`, () => new THREE.TorusGeometry(...s, 8, 28, arc))} {...rest} />;
}
export function Plane({ s, ...rest }: Common & { s: [number, number] }) {
  return <Shape geometry={geo(`plane${s}`, () => new THREE.PlaneGeometry(...s))} sh={false} {...rest} />;
}
export function Disc({ s, ...rest }: Common & { s: number }) {
  return <Shape geometry={geo(`disc${s}`, () => new THREE.CircleGeometry(s, 36))} sh={false} {...rest} />;
}

export function starShape(outer: number, inner = outer * 0.5, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i <= points * 2; i++) {
    const a = (i * Math.PI) / points + Math.PI / 2, r = i % 2 ? inner : outer;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
}
export function heartShape(k: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.28 * k);
  s.bezierCurveTo(0, 0.62 * k, -0.5 * k, 0.72 * k, -0.52 * k, 0.28 * k);
  s.bezierCurveTo(-0.54 * k, -0.02 * k, -0.2 * k, -0.22 * k, 0, -0.45 * k);
  s.bezierCurveTo(0.2 * k, -0.22 * k, 0.54 * k, -0.02 * k, 0.52 * k, 0.28 * k);
  s.bezierCurveTo(0.5 * k, 0.72 * k, 0, 0.62 * k, 0, 0.28 * k);
  return s;
}
/** Tiny ones get fewer facets; there are hundreds of them. */
const puffy = (shape: THREE.Shape, depth: number, size: number) => {
  const fine = size > 0.2;
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: depth * 0.5, bevelThickness: depth * 0.5, bevelSegments: fine ? 3 : 1, curveSegments: fine ? 10 : 4 });
  g.translate(0, 0, -depth / 2);
  return g;
};
export function Star({ s, d = 0.04, points = 5, ...rest }: Common & { s: number; d?: number; points?: number }) {
  return <Shape geometry={geo(`star${s}|${d}|${points}`, () => puffy(starShape(s, s * 0.52, points), d, s))} {...rest} />;
}
export function Heart({ s, d = 0.04, ...rest }: Common & { s: number; d?: number }) {
  return <Shape geometry={geo(`heart${s}|${d}`, () => puffy(heartShape(s), d, s))} {...rest} />;
}

/**
 * Skins a smooth tube through elliptical rings: [y, radiusX, radiusZ, offsetX?, offsetZ?].
 * Used for limbs, clothes, cushions and lamps.
 */
export type RingDef = [y: number, rx: number, rz: number, ox?: number, oz?: number];
export function loft(rings: RingDef[], seg = 18) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const y0 = rings[0][0], y1 = rings[rings.length - 1][0];
  rings.forEach(([y, rx, rz, ox = 0, oz = 0]) => {
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      pos.push(ox + Math.sin(a) * rx, y, oz + Math.cos(a) * rz);
      uv.push(i / seg, (y - y0) / (y1 - y0 || 1));
    }
  });
  const up = y1 > y0;
  const row = seg + 1;
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < seg; i++) {
    const a = r * row + i, b = a + 1, c = a + row, d = c + 1;
    if (up) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Weld the seam so it does not show as a hard line.
  const n = g.attributes.normal as THREE.BufferAttribute;
  for (let r = 0; r < rings.length; r++) {
    const a = r * row, b = a + seg;
    const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}
export function Loft({ rings, seg, ...rest }: Common & { rings: RingDef[]; seg?: number }) {
  const key = `loft${JSON.stringify(rings)}|${seg}`;
  return <Shape geometry={geo(key, () => loft(rings, seg))} {...rest} />;
}
/** Tapered tube along a curve: hair strands, cables, tap spouts. */
export function Strand({ pts, w, taper = 0, ...rest }: Common & { pts: V3[]; w: number; taper?: number }) {
  const g = useMemo(() => geo(`strand${JSON.stringify(pts)}${w}|${taper}`, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
    const seg = 14, rad = 8;
    const t = new THREE.TubeGeometry(curve, seg, 1, rad);
    const a = t.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      curve.getPointAt(i / seg, c);
      const u = i / seg, r = w * (taper ? Math.max(0.02, Math.sin(Math.PI * Math.min(1, 0.28 + u * 0.72)) ** taper) : 1);
      for (let j = 0; j <= rad; j++) {
        const k = i * (rad + 1) + j;
        v.fromBufferAttribute(a, k).sub(c).multiplyScalar(r).add(c);
        a.setXYZ(k, v.x, v.y, v.z);
      }
    }
    t.computeVertexNormals();
    return t;
  }), [pts, w, taper]);
  return <Shape geometry={g} {...rest} />;
}
