"use client";
import { useLive } from "@/store/live";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { litByRoom } from "../lib/roomLight";
import { outfits } from "@/config/outfits";
import { mood, useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import type { PropName } from "@/systems/activities";
import { drinks } from "@/config/drinks";
import { mat, chrome } from "../lib/materials";
import { Ball, Box, Cyl, Loft, Ring, Strand } from "../lib/primitives";
import { Bottle } from "../rooms/living/Bar";
import { covered, Hips, Necklace, Shin, Shoe, SKIN, skin, Skirt, Sleeve, Thigh, Top, TORSO, Wrist } from "./Clothes";
import { stepPlayer } from "./controller";
import { createFace, type FaceName } from "./face";
import { Hair } from "./Hair";
import { faceGeo, headGeo } from "./headShape";
import { emptyFrame, HIP, jointNames, samplePose, type Joint, type PoseName } from "./poses";

export function Character() {
  const root = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const bulk = useRef<THREE.Group[]>([]);
  const joints = useRef({} as Record<Joint, THREE.Group>);
  const frame = useMemo(emptyFrame, []);
  const smooth = useRef({ lift: 0, pitch: 0, roll: 0, twist: 0, phase: 0, still: 0, soft: 0 });
  const face = useMemo(createFace, []);
  const faceMat = useMemo(() => litByRoom(new THREE.MeshStandardMaterial({ map: face.texture, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 })), [face]);
  useEffect(() => () => { faceMat.dispose(); face.texture.dispose(); }, [faceMat, face]);

  const outfitId = useGame((s) => s.outfit);
  const hair = useGame((s) => s.hair);
  const activity = useGame((s) => s.activity);
  const held = useGame((s) => s.held);
  const phone = useGame((s) => s.phoneOpen);
  const can = useLive((s) => s.can);
  const fit = outfits.find((o) => o.id === outfitId) ?? outfits[0];

  const joint = (name: Joint) => (g: THREE.Group | null) => { if (g) joints.current[name] = g; };
  const soft = (i: number) => (g: THREE.Group | null) => { if (g) bulk.current[i] = g; };

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05), t = clock.elapsedTime;
    stepPlayer(dt);
    const g = useGame.getState(), s = smooth.current, r = runtime;

    root.current!.position.set(r.pos.x, r.pos.y, r.pos.z);
    root.current!.rotation.y = r.heading;

    s.phase += dt * (r.speed > 3.2 ? 11.5 : 4.2 + r.speed * 1.75);
    s.still = r.speed > 0.1 || g.activity || g.panel || g.phoneOpen ? 0 : s.still + dt;
    let pose: PoseName = "idle";
    if (g.activity) pose = g.activity.pose;
    else if (r.swimming) pose = "swim";
    else if (!r.grounded) pose = "jump";
    else if (r.speed > 0.25) pose = "walk";
    else if (g.phoneOpen) pose = "phone";
    r.tipsy = Math.max(0, r.tipsy - dt / (g.activity?.id === "tipsy" ? 200 : 38));
    samplePose(pose, frame, { t: g.activity ? r.activityTime : t, phase: s.phase, speed: r.speed, still: s.still });

    if (r.tipsy > 0.02 && !g.activity && !r.swimming) { const w = r.tipsy; frame.roll += 0.13 * w * Math.sin(t * 1.9); frame.pitch += 0.06 * w * Math.sin(t * 1.3 + 1); frame.joints.neck[2] += 0.22 * w * Math.sin(t * 1.5); frame.joints.spine[1] += 0.12 * w * Math.sin(t * 1.1); }
    const k = 1 - Math.exp(-frame.stiff * dt);
    s.lift += (frame.lift - s.lift) * k; s.pitch += (frame.pitch - s.pitch) * k;
    s.roll += (frame.roll - s.roll) * k;
    // After a full spin, continue from the nearest turn instead of unwinding.
    s.twist += Math.round((frame.twist - s.twist) / (Math.PI * 2)) * Math.PI * 2; s.twist += (frame.twist - s.twist) * k;
    pivot.current!.position.y = HIP + s.lift;
    pivot.current!.rotation.set(s.pitch, s.twist, s.roll);
    for (const n of jointNames) {
      const a = frame.joints[n], q = joints.current[n].rotation;
      q.set(q.x + (a[0] - q.x) * k, q.y + (a[1] - q.y) * k, q.z + (a[2] - q.z) * k);
    }

    s.soft += (g.softness - s.soft) * Math.min(1, dt * 2);
    for (const b of bulk.current) b?.scale.set(1 + s.soft * 0.24, 1, 1 + s.soft * 0.34);

    let f: FaceName = g.activity?.face ?? "neutral";
    if (!g.activity) {
      const m = mood(g.needs);
      f = r.tipsy > 0.35 ? "tipsy" : r.swimming || r.speed > 3.4 || (s.still > 21 && s.still < 26) ? "happy" : m === "sleepy" ? "sleepy" : m === "hungry" ? "sad" : m === "sparkly" ? "happy" : "neutral";
    }
    face.draw(f, t % 3.7 < 0.13 || (t % 9.1 > 4 && t % 9.1 < 4.12), Math.sin(t * 12) > 0);
  }, -2);

  const prop: PropName | undefined = activity?.prop ?? (held ? "food" : phone ? "phone" : can && !activity ? "can" : undefined);
  const skirt = fit.bottom === "saree" || fit.bottom === "dress" ? fit.bottom : null;

  const arm = (side: 1 | -1) => {
    const L = side > 0 ? "L" : "R";
    return (
      <group position={[side * 0.156, 0.31, 0]} ref={joint(`arm${L}`)}>
        <group ref={soft(side > 0 ? 0 : 1)}>
          <Ball s={0.05} {...skin} />
          <Loft rings={[[0, 0.048, 0.05], [-0.08, 0.043, 0.046], [-0.17, 0.038, 0.04], [-0.24, 0.035, 0.036]]} {...skin} />
          <Sleeve fit={fit} side={side} />
        </group>
        <group position={[0, -0.24, 0]} ref={joint(`elbow${L}`)}>
          <Ball s={0.0355} {...skin} />
          <Loft rings={[[0, 0.0355, 0.036], [-0.06, 0.037, 0.038], [-0.2, 0.024, 0.026]]} {...skin} />
          <Wrist fit={fit} side={side} />
          {/* hand */}
          <group position={[0, -0.232, 0.004]}>
            <Ball s={0.033} k={[0.58, 1.15, 0.92]} {...skin} />
            {[0.02, 0.0065, -0.007, -0.02].map((z, i) => <Ball key={z} s={0.0085} k={[0.95, 3 - Math.abs(i - 1.3) * 0.35, 0.95]} p={[0, -0.047 + Math.abs(i - 1.3) * 0.004, z]} r={[z * 2, 0, side * 0.08]} {...skin} sh={false} />)}
            <Ball s={0.0095} k={[0.95, 2.3, 0.95]} p={[-side * 0.01, -0.012, 0.031]} r={[-0.55, 0, 0]} {...skin} sh={false} />
            {side < 0 && prop && <HandProp name={prop} color={held?.color} shape={held?.shape} id={held?.id} />}
          </group>
        </group>
      </group>
    );
  };

  const leg = (side: 1 | -1) => {
    const L = side > 0 ? "L" : "R", bare = !covered(fit);
    return (
      <group position={[side * 0.077, -0.03, 0]} ref={joint(`leg${L}`)}>
        <group ref={soft(side > 0 ? 2 : 3)}>
          {bare && <Loft rings={[[0.02, 0.075, 0.084], [-0.09, 0.076, 0.085], [-0.22, 0.065, 0.07], [-0.36, 0.05, 0.053]]} {...skin} />}
          <Thigh fit={fit} />
        </group>
        <group position={[0, -0.36, 0]} ref={joint(`knee${L}`)}>
          {bare && <><Ball s={0.051} {...skin} /><Loft rings={[[0, 0.05, 0.052], [-0.07, 0.048, 0.056, 0, -0.006], [-0.16, 0.044, 0.051, 0, -0.008], [-0.3, 0.03, 0.033], [-0.37, 0.028, 0.032]]} {...skin} /></>}
          <Shin fit={fit} />
          <group position={[0, -0.385, 0]} ref={joint(`foot${L}`)}><Shoe fit={fit} /></group>
        </group>
      </group>
    );
  };

  return (
    <group ref={root}>
      <group ref={pivot} position={[0, HIP, 0]}>
        <group ref={soft(4)} key={`hips-${fit.id}`}><Hips fit={fit} />{skirt && <Skirt kind={skirt} joints={joints} />}</group>
        {leg(1)}
        {leg(-1)}
        {/* torso */}
        <group position={[0, 0.1, 0]} ref={joint("spine")}>
          <group ref={soft(5)}><Loft rings={TORSO} seg={26} {...skin} /><Top key={fit.id} fit={fit} /></group>
          <Necklace fit={fit} />
          {arm(1)}
          {arm(-1)}
          <group position={[0, 0.355, 0]} ref={joint("neck")}>
            <Loft rings={[[-0.03, 0.058, 0.05], [0.01, 0.039, 0.04], [0.09, 0.038, 0.039]]} {...skin} />
            <group position={[0, 0.215, 0.012]}>
              <mesh geometry={headGeo()} material={mat(SKIN, { rough: 0.6 })} castShadow receiveShadow />
              <mesh geometry={faceGeo()} material={faceMat} />
              <Ball s={0.0135} k={[0.95, 0.8, 0.8]} p={[0, -0.032, 0.158]} {...skin} sh={false} />
              {[1, -1].map((s) => <Ball key={s} s={0.027} k={[0.42, 1, 0.68]} p={[s * 0.153, -0.012, -0.004]} {...skin} />)}
              <Hair style={hair} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

/** The console's pad, also lying on its stand. */
export const Pad = () => (
  <group><Box s={[0.13, 0.03, 0.07]} b={0.014} c="#f3f4f6" rough={0.35} />{[-1, 1].map((k) => <Ball key={k} s={0.03} k={[0.85, 0.7, 1.7]} p={[k * 0.058, -0.006, 0.035]} r={[0, k * 0.25, 0]} c="#f3f4f6" rough={0.35} />)}<Box s={[0.05, 0.032, 0.034]} b={0.005} p={[0, 0.002, -0.014]} c="#e2e5ea" rough={0.2} />{[-1, 1].map((k) => <Cyl key={k} s={[0.011, 0.009, 0.014]} p={[k * 0.026, 0.02, 0.02]} c="#17181c" seg={12} />)}<Box s={[0.054, 0.004, 0.003]} b={0} p={[0, 0.017, 0.004]} c="#5aa7ff" glow={1} /></group>
);
/** Galvanised-green watering can with a brass rose. Spout points along +z. */
export const WaterCan = ({ k = 1 }: { k?: number }) => (
  <group scale={k}><Cyl s={[0.1, 0.115, 0.2]} p={[0, -0.16, 0.05]} c="#4f7a5c" rough={0.35} metal={0.3} seg={24} /><Ring s={[0.105, 0.007]} p={[0, -0.065, 0.05]} r={[Math.PI / 2, 0, 0]} c="#c79a4b" rough={0.3} metal={0.7} /><Strand pts={[[0, -0.06, -0.03], [0, 0.0, 0.0], [0, 0.01, 0.05], [0, 0.0, 0.1], [0, -0.06, 0.13]]} w={0.011} c="#c79a4b" rough={0.3} metal={0.7} /><Strand pts={[[0, -0.2, 0.15], [0, -0.14, 0.24], [0, -0.03, 0.33]]} w={0.02} taper={0.3} c="#4f7a5c" rough={0.35} metal={0.3} /><Cyl s={[0.034, 0.016, 0.03]} p={[0, -0.018, 0.342]} r={[0.7, 0, 0]} c="#c79a4b" rough={0.3} metal={0.7} /></group>
);

function HandProp({ name, color = "#fff", shape, id }: { name: PropName; color?: string; shape?: string; id?: string }) {
  switch (name) {
    case "toothbrush": return <group position={[0, -0.03, 0.03]} rotation={[0, 0, 1.2]}><Box s={[0.012, 0.17, 0.012]} c="#8fd9ff" rough={0.3} /><Box s={[0.016, 0.035, 0.02]} p={[0, 0.075, 0.01]} c="#fff" /></group>;
    case "paintbrush": return <group position={[0, -0.05, 0.03]} rotation={[-1.2, 0, 0]}><Cyl s={[0.004, 0.006, 0.24]} c="#c9a26a" seg={8} /><Cyl s={[0.007, 0.006, 0.025]} p={[0, -0.13, 0]} c="#c9c6bf" rough={0.3} metal={0.7} seg={8} /><Ball s={0.01} k={[1, 2, 1]} p={[0, -0.155, 0]} c="#b3202a" seg={8} /></group>;
    case "phone": return <group position={[0, -0.05, 0.035]} rotation={[-1.1, 0, 0]}><Box s={[0.075, 0.14, 0.014]} b={0.012} c="#8c3b3b" rough={0.25} /><Box s={[0.062, 0.115, 0.003]} b={0} p={[0, 0.004, -0.009]} c="#c8f1ff" glow={0.7} /></group>;
    case "remote": return <group position={[0, -0.045, 0.03]} rotation={[0.2, 0, 0]}><Box s={[0.04, 0.03, 0.15]} b={0.01} c="#c9d0e6" {...chrome} /><Ball s={0.008} p={[0, 0.016, 0.045]} c="#ff4f8b" /></group>;
    case "pan": return <group position={[0, -0.05, 0.05]} rotation={[0.6, 0, 0]}><Cyl s={[0.01, 0.01, 0.22]} p={[0, 0, 0.08]} r={[Math.PI / 2, 0, 0]} c="#c58a5a" /><Ball s={0.03} k={[1, 0.4, 1.3]} p={[0, 0, 0.2]} c="#c58a5a" /></group>;
    case "soap": return <Ball s={0.035} k={[1.2, 0.6, 1]} p={[0, -0.05, 0.02]} c="#ffd1ea" rough={0.2} />;
    case "can": return <group position={[0, -0.07, 0.02]} rotation={[0, 0, 0]}><WaterCan k={0.78} /></group>;
    case "pour": return <group position={[0, -0.05, 0.03]} rotation={[1.72, 0, 0]}><WaterCan k={0.78} /></group>;
    case "thali": return <group position={[0.02, -0.075, 0.04]} rotation={[1.62, 0, 0]}><Cyl s={[0.12, 0.1, 0.018]} c="#d8b05e" {...chrome} seg={28} /><Loft rings={[[0.01, 0.02, 0.02], [0.03, 0.038, 0.038], [0.031, 0.03, 0.03]]} c="#a9512c" rough={0.9} /><Ball s={0.011} k={[1, 2.2, 1]} p={[0, 0.052, 0]} c="#ffc04a" glow={1.6} />{[0, 1, 2, 3, 4].map((i) => <Ball key={i} s={0.014} p={[Math.sin(i * 1.26) * 0.08, 0.018, Math.cos(i * 1.26) * 0.08]} c={i % 2 ? "#f0a020" : "#d8481f"} rough={1} />)}</group>;
    case "pad": return <group position={[0.075, -0.05, 0.05]} rotation={[1.0, 0, 0]}><Pad /></group>;
    case "receiver": return <group position={[0, -0.04, 0.02]} rotation={[0, 0, 0.1]}><Box s={[0.035, 0.17, 0.035]} b={0.012} c="#b3202a" rough={0.2} />{[-1, 1].map((k) => <Cyl key={k} s={[0.032, 0.028, 0.035]} p={[0.02, k * 0.085, 0]} r={[0, 0, -Math.PI / 2]} c="#b3202a" rough={0.2} />)}</group>;
    case "food": {
      const drink = drinks.find((d) => d.id === id);
      if (drink) return <group position={[0.03, -0.045, 0.03]} rotation={[0.88, 0.01, -0.12]}><Bottle d={drink} p={[0, drink.bottle === "ball" ? 0.015 : -0.105, 0]} k={drink.bottle === "ball" ? 1.05 : 0.85} /></group>;
      return (
        <group position={[0, -0.055, 0.03]}>
          {shape === "cup" && <Cyl s={[0.034, 0.026, 0.085]} c={color} rough={0.3} />}
          {shape === "bowl" && <><Cyl s={[0.06, 0.032, 0.045]} c="#ffffff" rough={0.3} /><Ball s={0.05} k={[1, 0.4, 1]} p={[0, 0.022, 0]} c={color} /></>}
          {shape === "box" && <Box s={[0.09, 0.035, 0.075]} b={0.01} c={color} />}
          {(shape === "round" || !shape) && <Ball s={0.034} c={color} />}
        </group>
      );
    }
  }
}
