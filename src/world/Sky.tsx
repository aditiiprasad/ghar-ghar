"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { useSettings } from "@/store/settings";
import { roomById, STOREY } from "@/config/house";
import { Batch } from "./lib/Batch";
import { Ball } from "./lib/primitives";
import { lampLevel, updateRoomLight } from "./lib/roomLight";

const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const C = (h: string) => new THREE.Color(h);
const pal = {
  dayTop: C("#5fb0ff"), dayLow: C("#f7ecdc"), duskTop: C("#8d7bea"), duskLow: C("#ffb18f"), nightTop: C("#151040"), nightLow: C("#57409a"),
  sunDay: C("#fff3de"), sunDusk: C("#ffb98a"), moon: C("#a9b8ff"),
  hemiDay: C("#e4f1ff"), hemiNight: C("#6d66c8"), gDay: C("#cfe8c0"), gNight: C("#3a2f66"),
};

/** Sky dome, sun and moon, room lamp, clouds, weather and the clock. */
export function Sky() {
  const { scene, gl } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const clouds = useRef<THREE.Group>(null);
  const quality = useSettings((s) => s.quality);
  const dome = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: C("#5fb0ff") }, low: { value: C("#f7ecdc") }, night: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) }, glow: { value: C("#fff") }, t: { value: 0 } },
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `varying vec3 d; uniform vec3 top, low, sun, glow; uniform float night, t;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99,78.23,45.16))) * 43758.55); }
      void main(){
        vec3 n = normalize(d);
        vec3 c = mix(low, top, smoothstep(-.05, .62, n.y));
        float s = max(dot(n, normalize(sun)), 0.);
        c += glow * (smoothstep(.9975,.9985,s) * .9 + pow(s, 28.) * .22);
        vec3 g = floor(n * 90.); float r = h(g);
        float star = step(.9965, r) * smoothstep(.5, .1, length(fract(n * 90.) - .5));
        c += star * night * smoothstep(.05,.3,n.y) * (.7 + .5 * sin(t * 2. + r * 900.));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }), []);

  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.05).texture;
    scene.environment = env;
    scene.fog = new THREE.Fog("#f7ecdc", 45, 120);
    return () => { env.dispose(); pm.dispose(); scene.environment = null; };
  }, [scene, gl]);

  const top = useMemo(() => new THREE.Color(), []), low = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock }, dt) => {
    const r = runtime, g = useGame.getState();
    // One day is about ten minutes; nights pass faster.
    if (g.phase === "playing" && !g.panel) r.hour = (r.hour + Math.min(dt, 0.1) * (r.night > 0.5 ? 0.075 : 0.032)) % 24;
    const target = r.hour < 12 ? 1 - smooth(5, 6.8, r.hour) : smooth(18, 19.8, r.hour);
    r.night += (target - r.night) * Math.min(1, dt * 2.5);
    const dusk = Math.max(0, 1 - Math.abs(r.hour - 18.4) / 1.5, 1 - Math.abs(r.hour - 6.2) / 1.2);
    const n = r.night, wet = g.weather === "rain" ? 1 : 0;

    top.copy(pal.dayTop).lerp(pal.duskTop, dusk).lerp(pal.nightTop, n);
    low.copy(pal.dayLow).lerp(pal.duskLow, dusk * 0.8).lerp(pal.nightLow, n);
    if (wet) { const grey = 0.55 * (1 - n); top.lerp(C("#8fa3c4"), grey); low.lerp(C("#cdd3e6"), grey); }
    dome.uniforms.top.value.copy(top); dome.uniforms.low.value.copy(low);
    dome.uniforms.night.value = n * (1 - wet); dome.uniforms.t.value = clock.elapsedTime;
    scene.fog!.color.copy(low);

    const a = ((r.hour - 6) / 12) * Math.PI;
    const dir = n > 0.5 ? new THREE.Vector3(0.45, 0.8, 0.5) : new THREE.Vector3(Math.cos(a) * 0.75, Math.max(0.42, Math.sin(a)), 0.55);
    dir.normalize();
    dome.uniforms.sun.value.copy(dir);
    dome.uniforms.glow.value.copy(n > 0.5 ? pal.moon : pal.sunDay).multiplyScalar(wet ? 0.2 : 1);
    const L = sun.current!;
    const fx = Math.round(r.pos.x), fz = Math.round(r.pos.z);
    const px = g.phase === "playing" ? fx : 0, pz = g.phase === "playing" ? fz : -3;
    const up = r.level * STOREY;
    L.position.set(px + dir.x * 26, up + dir.y * 26, pz + dir.z * 26);
    L.target.position.set(px, up, pz);
    L.target.updateMatrixWorld();
    L.color.copy(pal.sunDay).lerp(pal.sunDusk, dusk).lerp(pal.moon, n);
    L.intensity = (2.3 - n * 1.6) * (wet ? 0.5 : 1);
    hemi.current!.color.copy(pal.hemiDay).lerp(pal.hemiNight, n);
    hemi.current!.groundColor.copy(pal.gDay).lerp(pal.gNight, n);
    hemi.current!.intensity = 0.95 - n * 0.3;
    scene.environmentIntensity = 0.34 - n * 0.16;

    // A single warm lamp follows her from room to room: cheap, and no shader recompiles.
    const sleeping = g.activity?.pose === "sleep";
    const p = lamp.current!;
    const [x0, z0, x1, z1] = r.level ? [r.pos.x, r.pos.z, r.pos.x, r.pos.z] : roomById[r.room].rects[0];
    const porch = r.room === "lawn";
    p.position.y = up + (porch ? 2.1 : 2.5);
    p.position.x += ((porch ? -3.47 : (x0 + x1) / 2) - p.position.x) * Math.min(1, dt * 4);
    p.position.z += ((porch ? 1.9 : (z0 + z1) / 2) - p.position.z) * Math.min(1, dt * 4);
    updateRoomLight(dt, n, r.room);
    const on = r.inside ? (sleeping ? 0 : 8 + n * 26) * (lampLevel[r.room] ?? 1) : n * 24;
    p.intensity += (on - p.intensity) * Math.min(1, dt * 3);
    if (clouds.current) clouds.current.position.x = Math.sin(clock.elapsedTime * 0.008) * 22;
  });

  const extent = quality === "high" ? 15 : 12;
  return (
    <>
      <mesh material={dome} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[160, 32, 20]} /></mesh>
      <directionalLight key={quality} ref={sun} castShadow shadow-mapSize={quality === "high" ? [2048, 2048] : [1024, 1024]} shadow-bias={-0.0005} shadow-normalBias={0.035}>
        <orthographicCamera attach="shadow-camera" args={[-extent, extent, extent, -extent, 1, 60]} />
      </directionalLight>
      <hemisphereLight ref={hemi} />
      <pointLight ref={lamp} color="#ffd9b0" distance={13} decay={1.6} position={[0, 2.5, -8]} />
      <group ref={clouds}>
        <Batch>
          {[[-34, 24, -62, 1.5], [12, 28, -74, 1.9], [44, 22, -50, 1.3], [-52, 20, -20, 1.4], [52, 25, 8, 1.6], [-18, 26, 60, 1.7], [28, 21, 58, 1.2]].map(([x, y, z, k], i) => (
            <group key={i} position={[x, y, z]} scale={k}>
              {[[0, 0, 0, 3], [3, -0.4, 0.4, 2.2], [-3.1, -0.5, 0, 2.3], [1.4, 1.3, -0.3, 2], [-1.4, 1, 0.4, 1.9], [5, -0.9, 0, 1.4], [-5, -0.9, 0.2, 1.4]].map(([a, b, c, s], j) => <Ball key={j} s={s} k={[1, 0.72, 0.8]} p={[a, b, c]} c="#ffffff" rough={1} sh={false} seg={14} />)}
            </group>
          ))}
        </Batch>
      </group>
      <Weather />
    </>
  );
}

/** Rain streaks or drifting petals, in a box that follows her. */
function Weather() {
  const kind = useGame((s) => s.weather);
  const low = useSettings((s) => s.quality === "low");
  const box = useRef<THREE.Group>(null);
  const rain = kind === "rain", count = low ? 260 : 700;
  const geometry = useMemo(() => {
    const seeds = Array.from({ length: count }, () => [(Math.random() - 0.5) * 26, Math.random() * 10, (Math.random() - 0.5) * 26]);
    const g = new THREE.BufferGeometry();
    // Rain draws a short line per drop, petals a point.
    g.setAttribute("position", new THREE.Float32BufferAttribute(seeds.flatMap(([x, y, z]) => (rain ? [x, y, z, x + 0.03, y + 0.5, z] : [x, y, z])), 3));
    return g;
  }, [count, rain]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }, dt) => {
    const o = box.current!;
    // Under a roof the weather stays outside.
    o.visible = kind !== "clear" && !runtime.inside;
    if (!o.visible) return;
    const a = geometry.attributes.position as THREE.BufferAttribute, step = Math.min(dt, 0.05) * (rain ? 13 : 0.9), stride = rain ? 2 : 1;
    for (let i = 0; i < a.count; i += stride) {
      const y = a.getY(i) - step, up = y < 0 ? 10 : 0;
      a.setY(i, y + up);
      if (rain) a.setY(i + 1, y + up + 0.5);
      else a.setX(i, a.getX(i) + Math.sin(clock.elapsedTime + i) * 0.006);
    }
    a.needsUpdate = true;
    o.position.set(runtime.pos.x, runtime.level * STOREY, runtime.pos.z);
  });
  return (
    <group ref={box} visible={false}>
      {rain
        ? <lineSegments key="rain" geometry={geometry} frustumCulled={false}><lineBasicMaterial color="#e6f1ff" transparent opacity={0.55} depthWrite={false} /></lineSegments>
        : <points key="petals" geometry={geometry} frustumCulled={false}><pointsMaterial size={0.1} color="#ffb3d6" transparent opacity={0.9} depthWrite={false} /></points>}
    </group>
  );
}
