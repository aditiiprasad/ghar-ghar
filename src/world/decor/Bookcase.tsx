import * as THREE from "three";
import { books } from "@/config/books";
import { mat } from "../lib/materials";
import { Box, geo, type V3 } from "../lib/primitives";
import { paint } from "../lib/textures";

const N = books.length, SW = 52, SH = 512;
/** Every spine painted side by side on one image, so a full shelf stays one draw call. */
const spines = () => paint("spines", SW * N, SH, (c) => books.forEach((b, i) => {
  const x = i * SW, [bg, fg] = b.look;
  c.fillStyle = bg; c.fillRect(x, 0, SW, SH);
  const g = c.createLinearGradient(x, 0, x + SW, 0); g.addColorStop(0, "rgba(0,0,0,.28)"); g.addColorStop(0.25, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(0,0,0,.25)"); c.fillStyle = g; c.fillRect(x, 0, SW, SH);
  c.fillStyle = fg; [22, 30, SH - 34, SH - 26].forEach((y) => c.fillRect(x + 6, y, SW - 12, i % 3 ? 3 : 5));
  c.save(); c.translate(x + SW / 2, SH / 2 - 10); c.rotate(Math.PI / 2); c.textAlign = "center"; c.textBaseline = "middle";
  // The subtitle stays inside the book; the spine carries the main title.
  const name = b.title.split(":")[0];
  let px = 36; do { c.font = `700 ${px}px Georgia, serif`; px -= 1; } while (c.measureText(name).width > SH - 110 && px > 17);
  c.fillText(name, 0, -9, SH - 104);
  c.font = "18px Georgia, serif"; c.globalAlpha = 0.85; c.fillText(b.by, 0, 18, SH - 120);
  c.restore();
}));
const spineGeo = (i: number) => geo(`spine${i}`, () => { const g = new THREE.PlaneGeometry(1, 1), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + 0.04 + uv.getX(k) * 0.92) / N); return g; });

/** One book. Stands upright with its spine to +z; `flat` lays it on its side. */
export function Tome({ i, p, h = 0.27, t = 0.045, d = 0.2, lean = 0, flat, turn = 0 }: { i: number; p: V3; h?: number; t?: number; d?: number; lean?: number; flat?: boolean; turn?: number }) {
  const b = books[i % N];
  return (
    <group position={p} rotation={[0, turn, flat ? Math.PI / 2 : lean]}>
      <group position={flat ? [t / 2, 0, 0] : [0, h / 2, 0]}>
        <Box s={[t, h, d]} b={0.004} c={b.look[0]} rough={0.75} />
        <Box s={[t * 0.78, h * 0.965, d * 0.98]} b={0} p={[0, 0.006, -0.006]} c="#efe5cf" rough={1} />
        <mesh geometry={spineGeo(i % N)} material={mat("#ffffff", { map: spines(), rough: 0.7 })} position={[0, 0, d / 2 + 0.0015]} scale={[t * 0.96, h * 0.99, 1]} receiveShadow />
      </group>
    </group>
  );
}
