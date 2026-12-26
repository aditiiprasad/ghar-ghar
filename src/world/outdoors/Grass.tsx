"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useSettings } from "@/store/settings";
import { runtime } from "@/store/runtime";

type Area = [number, number, number, number];
const areas: Area[] = [[-8.1, 0.5, 8.1, 7.1], [2.5, -6.2, 5.4, 0.5], [-8.1, -27.2, -0.3, -26.95]];
const clear: Area[] = [[-4.35, 0, -2.55, 5.2], [-4.35, 3.6, 6.7, 5.1], [3.1, 4, 6.6, 7.4]];
const open = (x: number, z: number) => !clear.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);

/** Instanced blades that sway in the wind and part around her feet. */
export function Grass() {
  const low = useSettings((s) => s.quality === "low");
  const count = low ? 900 : 3600;
  const u = useMemo(() => ({ t: { value: 0 }, me: { value: new THREE.Vector3() } }), []);
  const mesh = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const v: number[] = [];
    for (let i = 0; i < 4; i++) { const a = i * 1.7, c = Math.cos(a), s = Math.sin(a), o = 0.035; v.push(c * -0.018 + s * o, 0, s * -0.018 + c * o, c * 0.018 + s * o, 0, s * 0.018 + c * o, s * o * 2.3, 0.13 + (i % 2) * 0.05, c * o * 2.3); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(v.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const m = new THREE.MeshStandardMaterial({ color: "#ffffff", side: THREE.DoubleSide, roughness: 1 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = u.t; s.uniforms.uMe = u.me;
      s.vertexShader = "uniform float uT; uniform vec3 uMe;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        vec3 w0 = (instanceMatrix * vec4(0.,0.,0.,1.)).xyz;
        float bend = position.y * 7.;
        transformed.x += sin(uT * 1.7 + w0.x * .9 + w0.z * .6) * .018 * bend;
        vec2 away = w0.xz - uMe.xz; float near = smoothstep(.55, .1, length(away));
        transformed.xz += normalize(away + .001) * near * .06 * bend; transformed.y *= 1. - near * .5;`);
    };
    const im = new THREE.InstancedMesh(g, m, count);
    const o = new THREE.Object3D(), col = new THREE.Color(), shades = ["#93bd62", "#7aa851", "#a6c974", "#6f9c4a"];
    const total = areas.map(([a, b, c, d]) => (c - a) * (d - b)), sum = total.reduce((p, q) => p + q);
    for (let i = 0; i < count; i++) {
      let x = 0, z = 0;
      for (let tries = 0; tries < 12; tries++) {
        let r = Math.random() * sum, k = 0;
        while (r > total[k]) r -= total[k++];
        const [a, b, c, d] = areas[k];
        x = a + Math.random() * (c - a); z = b + Math.random() * (d - b);
        if (open(x, z)) break;
      }
      o.position.set(x, -0.02, z); o.rotation.y = Math.random() * 6.3; o.scale.setScalar(0.7 + Math.random() * 0.75); o.updateMatrix();
      im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(shades[i % 4]));
    }
    im.receiveShadow = true;
    im.frustumCulled = false;
    return im;
  }, [count, u]);
  useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); mesh.dispose(); }, [mesh]);
  useFrame(({ clock }) => { u.t.value = clock.elapsedTime; u.me.value.set(runtime.pos.x, 0, runtime.pos.z); });
  return <primitive object={mesh} />;
}
