import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { bakedMaterial } from "./materials";

/**
 * Collapses static children into a handful of draw calls.
 * Write rooms as readable JSX; the GPU sees a few merged meshes.
 * Children must not animate or change after mount (keep those outside).
 */
export function Batch({ children }: { children: ReactNode }) {
  const src = useRef<THREE.Group>(null);
  const out = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    const from = src.current!, to = out.current!;
    from.updateWorldMatrix(true, true);
    const inv = from.matrixWorld.clone().invert();
    const buckets = new Map<string, { material: THREE.Material; list: THREE.BufferGeometry[]; cast: boolean }>();

    from.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const material = m.material as THREE.MeshStandardMaterial;
      const bake = material.userData.bakeKey as string | undefined;
      const key = `${bake ?? material.uuid}|${m.castShadow}`;
      const g = m.geometry.clone();
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      const n = g.attributes.position.count;
      if (!g.index) g.setIndex([...Array(n).keys()]);
      for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
      if (bake) {
        const col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) material.color.toArray(col, i * 3);
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      }
      let b = buckets.get(key);
      if (!b) buckets.set(key, (b = { material: bake ? bakedMaterial(bake) : material, list: [], cast: m.castShadow }));
      b.list.push(g);
    });

    const made: THREE.BufferGeometry[] = [];
    for (const { material, list, cast } of buckets.values()) {
      const merged = mergeGeometries(list);
      list.forEach((g) => g.dispose());
      if (!merged) continue;
      made.push(merged);
      const mesh = new THREE.Mesh(merged, material);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      to.add(mesh);
    }
    from.visible = false;
    from.traverse((o) => { o.matrixAutoUpdate = false; });
    return () => { to.clear(); made.forEach((g) => g.dispose()); from.visible = true; };
  }, []);

  return (<><group ref={src}>{children}</group><group ref={out} /></>);
}
