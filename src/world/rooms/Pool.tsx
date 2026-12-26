"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { pool } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { sit } from "@/systems/routines";
import { Batch } from "../lib/Batch";
import { chrome, mat } from "../lib/materials";
import { Ball, Box, Cyl, Loft, Ring, Strand } from "../lib/primitives";
import { tex } from "../lib/textures";
import { meterBox } from "../house/uv";
import { Bush, PotPlant } from "../outdoors/plants";
import { block, Room } from "./kit";

const { x0, x1, z0, z1, depth, water } = pool;
const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;

/** Pool garden. Walk in to swim, walk out to dry off. */
export default function Pool() {
  useInteractable({ id: "lounger", label: "Sunbathe", at: [-6.3, 0.9, -21.85], radius: 1.4, action: () => { sit("lounger", [-6.3, 0.4, -21.7], Math.PI, [-6.3, -22.7], { face: "happy", cam: { yaw: 2.6, pitch: 0.35, dist: 3.6 }, onEnd: () => useGame.getState().need({ energy: 12, fun: 6 }) }); useGame.getState().say("status: buffering (peacefully)."); } });
  useInteractable({ id: "dive", label: "Cannonball!", at: [-1.35, 0.7, -22.6], radius: 1.1, enabled: () => !runtime.swimming, action: () => { Object.assign(runtime, { heading: Math.PI, vy: 4.6, speed: 3.4, grounded: false }); runtime.pos.x = -1.35; runtime.pos.z = -22.9; sfx("jump"); useGame.getState().say("cannonbaaaall!"); } });
  const tile = mat("#ffffff", { map: tex.tiles("#8edcf5", "#d9f6ff"), rough: 0.3 });
  return (
    <Room id="pool" solid={[block(-6.3, -21.75, 0.72, 1.5), block(-4.9, -21.75, 0.72, 1.5), block(-5.6, -21.4, 0.3, 0.3)]}>
      <Batch>
        <mesh geometry={meterBox(w, 0.1, d)} material={tile} position={[cx, -depth - 0.05, cz]} receiveShadow />
        {[z0 - 0.05, z1 + 0.05].map((z) => <mesh key={z} geometry={meterBox(w + 0.2, depth, 0.1)} material={tile} position={[cx, -depth / 2 - 0.02, z]} receiveShadow />)}
        {[x0 - 0.05, x1 + 0.05].map((x) => <mesh key={x} geometry={meterBox(0.1, depth, d)} material={tile} position={[x, -depth / 2 - 0.02, cz]} receiveShadow />)}
        {([[cx, z0 - 0.08, w + 0.4, 0.22], [cx, z1 + 0.08, w + 0.4, 0.22], [x0 - 0.08, cz, 0.22, d], [x1 + 0.08, cz, 0.22, d]] as const).map(([x, z, a, b], i) => <Box key={i} s={[a, 0.07, b]} b={0.03} p={[x, 0.01, z]} c="#ffffff" rough={0.4} />)}
        {/* ladder */}
        {[-1, 1].map((k) => <Strand key={k} pts={[[x0 + 0.12, -1, cz + k * 0.24], [x0 + 0.12, 0.35, cz + k * 0.24], [x0 - 0.1, 0.6, cz + k * 0.24], [x0 - 0.35, 0.35, cz + k * 0.24], [x0 - 0.35, 0, cz + k * 0.24]]} w={0.025} c="#e4e9f7" {...chrome} />)}
        {[-0.25, -0.55, -0.85].map((y) => <Box key={y} s={[0.06, 0.03, 0.48]} p={[x0 + 0.12, y, cz]} c="#e4e9f7" {...chrome} />)}
        {/* loungers */}
        {[-6.3, -4.9].map((x, i) => (
          <group key={x} position={[x, 0, -21.75]}>
            <Box s={[0.7, 0.07, 1]} b={0.03} p={[0, 0.33, -0.22]} c={i ? "#8fd9ff" : "#e2b795"} rough={0.9} /><Box s={[0.7, 0.07, 0.72]} b={0.03} p={[0, 0.54, 0.5]} r={[-0.7, 0, 0]} c={i ? "#8fd9ff" : "#e2b795"} rough={0.9} /><Box s={[0.4, 0.1, 0.2]} b={0.05} p={[0, 0.76, 0.66]} r={[-0.7, 0, 0]} c="#ffffff" />
            {[[-0.3, -0.65], [0.3, -0.65], [-0.3, 0.4], [0.3, 0.4]].map(([a, b], j) => <Cyl key={j} s={[0.02, 0.02, 0.32]} p={[a, 0.16, b]} c="#ffffff" seg={8} />)}
          </group>
        ))}
        <Cyl s={[0.03, 0.03, 2.3]} p={[-5.6, 1.15, -21.4]} c="#ffffff" />
        <group position={[-5.6, 2.2, -21.4]} rotation={[0.08, 0, 0.05]}>{Array.from({ length: 8 }, (_, i) => <mesh key={i} rotation={[0, (i * Math.PI) / 4, 0]} geometry={wedge()} material={mat(i % 2 ? "#ffffff" : "#e2b795", { rough: 0.9, side: THREE.DoubleSide })} castShadow />)}<Ball s={0.05} p={[0, 0.38, 0]} c="#ffe27a" /></group>
        <Cyl s={[0.2, 0.2, 0.04]} p={[-5.6, 0.45, -21.95]} c="#ffffff" /><Cyl s={[0.03, 0.03, 0.45]} p={[-5.6, 0.22, -21.95]} c="#e4e9f7" {...chrome} /><Cyl s={[0.045, 0.03, 0.13]} p={[-5.6, 0.53, -21.95]} c="#ffb02e" rough={0.1} /><Cyl s={[0.005, 0.005, 0.14]} p={[-5.58, 0.62, -21.95]} r={[0, 0, -0.3]} c="#c67f5e" seg={5} />
        {/* diving block */}
        <Box s={[0.5, 0.3, 0.5]} p={[-1.35, 0.15, -22.45]} c="#ffe27a" rough={0.5} /><Box s={[0.44, 0.04, 0.9]} p={[-1.35, 0.32, -22.75]} c="#ffffff" rough={0.4} />
        {[-7.6, -5.4, -3.2, -1].map((x, i) => <Bush key={x} p={[x, 0, -27.05]} k={0.75} bloom={["#e2b795", "#ffe27a", "#b7c3a3", "#ffffff"][i]} />)}
        <PotPlant p={[-7.8, 0, -21.4]} k={1.5} pot="#8fd9ff" /><PotPlant p={[-0.45, 0, -26.6]} k={1.3} />
      </Batch>
      <Water /><Floaties /><Splash />
    </Room>
  );
}

let wedgeGeo: THREE.BufferGeometry | null = null;
function wedge() {
  if (wedgeGeo) return wedgeGeo;
  const a = Math.PI / 8, R = 1.15, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.36, 0, Math.sin(-a) * R, 0, Math.cos(a) * R, Math.sin(a) * R, 0, Math.cos(a) * R], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2));
  g.setIndex([0, 1, 2]);
  g.computeVertexNormals();
  return (wedgeGeo = g);
}

/** Animated caustics with ripples around her. */
function Water() {
  const m = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { t: { value: 0 }, me: { value: new THREE.Vector3() }, night: { value: 0 } },
    vertexShader: "varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: `varying vec3 w; uniform float t, night; uniform vec3 me;
      vec2 h(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5); }
      float cell(vec2 p){ vec2 i=floor(p), f=fract(p); float a=8., b=8.; for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++){ vec2 g=vec2(x,y); vec2 o=.5+.45*sin(t*.9+6.28*h(i+g)); float d=length(g+o-f); if(d<a){b=a;a=d;} else if(d<b) b=d; } return b-a; }
      void main(){
        vec2 p = w.xz * 1.5; p += .12*sin(p.yx*2.+t);
        float c = 1. - smoothstep(0., .14, cell(p));
        float d = distance(w.xz, me.xz);
        float ring = me.y * smoothstep(1.7,.2,d) * smoothstep(.55,1.,sin(d*13. - t*7.));
        vec3 v = normalize(cameraPosition - w);
        float fr = pow(1. - max(v.y, 0.), 3.);
        vec3 col = mix(vec3(.25,.76,.94), vec3(.8,.95,1.), fr*.7) + c*.32 + ring*.5;
        col = mix(col, col*vec3(.38,.42,.85) + vec3(.04,.14,.24)*c, night*.75);
        gl_FragColor = vec4(col, .6 + c*.2 + fr*.25 + ring*.2);
        #include <colorspace_fragment>
      }`,
  }), []);
  const g = useMemo(() => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), []);
  useFrame(({ clock }) => { m.uniforms.t.value = clock.elapsedTime; m.uniforms.night.value = runtime.night; m.uniforms.me.value.set(runtime.pos.x, runtime.swimming ? 1 : 0, runtime.pos.z); });
  return <mesh geometry={g} material={m} position={[cx, water, cz]} />;
}

function Floaties() {
  const flamingo = useRef<THREE.Group>(null), ring = useRef<THREE.Group>(null);
  const f = useRef({ x: -5.6, z: -24.2, vx: 0, vz: 0 }), q = useRef({ x: -2.6, z: -25.2, vx: 0, vz: 0 });
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05), t = clock.elapsedTime;
    for (const [o, ref, i] of [[f.current, flamingo, 0], [q.current, ring, 1]] as const) {
      // Drift, and get nudged when she swims past.
      const dx = o.x - runtime.pos.x, dz = o.z - runtime.pos.z, dd = Math.hypot(dx, dz);
      if (runtime.swimming && dd < 0.95) { o.vx += (dx / dd) * dt * 5; o.vz += (dz / dd) * dt * 5; }
      o.vx += Math.sin(t * 0.3 + i * 2) * 0.02 * dt; o.vz += Math.cos(t * 0.23 + i) * 0.02 * dt;
      o.vx *= 1 - dt * 0.8; o.vz *= 1 - dt * 0.8;
      o.x += o.vx * dt; o.z += o.vz * dt;
      if (o.x < x0 + 0.65 || o.x > x1 - 0.65) { o.vx *= -0.7; o.x = Math.max(x0 + 0.65, Math.min(x1 - 0.65, o.x)); }
      if (o.z < z0 + 0.65 || o.z > z1 - 0.65) { o.vz *= -0.7; o.z = Math.max(z0 + 0.65, Math.min(z1 - 0.65, o.z)); }
      ref.current!.position.set(o.x, water + 0.05 + Math.sin(t * 1.5 + i) * 0.025, o.z);
      ref.current!.rotation.set(Math.sin(t + i) * 0.04, t * 0.08 + i * 2, Math.cos(t * 1.2) * 0.04);
    }
  });
  return (
    <>
      <group ref={flamingo}><Batch>
        <Ring s={[0.42, 0.17]} r={[Math.PI / 2, 0, 0]} c="#e2b795" rough={0.25} /><Strand pts={[[0, 0.05, 0.45], [0, 0.4, 0.62], [0, 0.72, 0.5], [0, 0.82, 0.62], [0, 0.74, 0.76]]} w={0.075} c="#e2b795" rough={0.25} /><Ball s={0.105} p={[0, 0.78, 0.66]} c="#e2b795" rough={0.25} /><Loft rings={[[0, 0.055, 0.055], [-0.1, 0.04, 0.04], [-0.18, 0.01, 0.01, 0, -0.03]]} p={[0, 0.76, 0.75]} r={[-0.9, 0, 0]} c="#4a3a30" rough={0.3} />{[-1, 1].map((k) => <Ball key={k} s={0.018} p={[k * 0.088, 0.82, 0.7]} c="#4a3a30" />)}{[-1, 1].map((k) => <Ball key={k} s={0.2} k={[0.3, 0.6, 1.1]} p={[k * 0.55, 0.12, -0.05]} r={[0.3, 0, k * -0.3]} c="#c67f5e" rough={0.25} />)}
      </Batch></group>
      <group ref={ring}><Batch>{Array.from({ length: 8 }, (_, i) => <Ring key={i} s={[0.36, 0.13]} arc={Math.PI / 4} r={[Math.PI / 2, 0, (i * Math.PI) / 4]} c={i % 2 ? "#ffffff" : "#8fd9ff"} rough={0.25} />)}</Batch></group>
    </>
  );
}

function Splash() {
  const ref = useRef<THREE.Group>(null);
  const at = useRef({ x: 0, z: 0, last: 0 });
  useFrame(() => {
    const s = runtime.splash, g = ref.current!, a = at.current;
    if (s > a.last) { a.x = runtime.pos.x; a.z = runtime.pos.z; }
    a.last = s;
    g.visible = s > 0;
    const t = 1 - s;
    g.position.set(a.x, water, a.z);
    g.children.forEach((c, i) => { const ang = i * 2.4, v = 0.5 + (i % 4) * 0.32; c.position.set(Math.sin(ang) * v * t, Math.max(0, (1.2 + (i % 3) * 0.6) * t * 1.6 - 3.1 * t * t), Math.cos(ang) * v * t); c.scale.setScalar(s); });
  });
  return <group ref={ref} visible={false}>{Array.from({ length: 20 }, (_, i) => <Ball key={i} s={0.045 + (i % 3) * 0.02} c="#e6fbff" opacity={0.85} seg={8} />)}</group>;
}
