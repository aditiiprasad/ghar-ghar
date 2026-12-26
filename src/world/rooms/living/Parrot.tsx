"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { parrotName } from "@/config/fun";
import { useGame } from "@/store/game";
import { partying } from "@/store/party";
import { useRadio } from "@/store/radio";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { parrot, PERCH, setParrot } from "@/systems/parrot";
import { Batch } from "../../lib/Batch";
import { brass, teak } from "../../lib/finishes";
import { Ball, Cyl, Loft, Ring, Strand } from "../../lib/primitives";
import { block } from "../kit";

export const parrotSolid = [block(PERCH[0], PERCH[2], 0.42, 0.42)];
const G = { c: "#58b947", rough: 0.75 }, DEEP = { c: "#2f8f3f", rough: 0.8 }, BLUE = { c: "#2a86a8", rough: 0.75 }, BEAK = { c: "#d8342b", rough: 0.35 };

/** Mithu: a ringneck parrot with opinions. He idles, follows her with his eyes, dances to the radio and flies laps. */
export function Parrot() {
  useInteractable({ id: "parrot", label: `Say hi to ${parrotName}`, at: [PERCH[0], PERCH[1] + 0.34, PERCH[2]], radius: 1.35, action: () => { sfx("chirp"); setParrot("greet", 1.6); useGame.getState().open({ type: "parrot" }); } });
  const bird = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), head = useRef<THREE.Group>(null), jaw = useRef<THREE.Group>(null), tail = useRef<THREE.Group>(null), wings = useRef<(THREE.Group | null)[]>([]), feet = useRef<THREE.Group>(null), chilli = useRef<THREE.Group>(null), lids = useRef<THREE.Group>(null);
  const s = useRef({ x: 0, goal: 0, yaw: 0, look: 0, tilt: 0, wing: 0, next: 2, call: 14, flutter: 0, was: false });
  const spot = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05), t = clock.elapsedTime, now = performance.now() / 1000, q = s.current, r = runtime;
    if (parrot.mood !== "idle" && now > parrot.until) parrot.mood = "idle";
    const m = parrot.mood, age = now - parrot.since, act = useGame.getState().activity?.id, radio = useRadio.getState();
    const party = act === "tipsy" || partying() || (radio.on && radio.playing), dist = Math.hypot(r.pos.x - PERCH[0], r.pos.z - PERCH[2]), here = r.room === "living";
    const k = (n: number) => 1 - Math.exp(-n * dt);

    // Small decisions: shuffle along the perch, look somewhere else, ruffle.
    if (t > q.next) { q.next = t + 1.6 + Math.random() * 3; q.goal = (Math.random() - 0.5) * 0.24; q.look = (Math.random() - 0.5) * 1.6; q.tilt = (Math.random() - 0.5) * 0.7; if (Math.random() < 0.28) q.flutter = 1; }
    // Speaks up now and then, only when she is around to hear it.
    if (here && dist < 7 && useGame.getState().phase === "playing" && !useGame.getState().panel && t > q.call) { q.call = t + 16 + Math.random() * 22; if (m === "idle" && !party) { sfx(Math.random() < 0.7 ? "chirp" : "whistle"); setParrot("greet", 1.1); } }
    // Happy to see her come closer.
    if (dist < 1.6 !== q.was) { q.was = dist < 1.6; if (q.was) q.flutter = 1; }
    q.flutter = Math.max(0, q.flutter - dt * 1.6);

    const flying = m === "fly";
    q.x += ((flying ? 0 : q.goal) - q.x) * k(2.2);
    if (flying) {
      // Two laps around the two of them, starting and ending on the perch.
      const u = Math.min(1, age / 4.8), e = u * u * (3 - 2 * u), a = e * Math.PI * 4, R = 1.15 * Math.sin(Math.PI * Math.min(1, u * 1.02));
      spot.set(PERCH[0] - 0.55 * Math.sin(Math.PI * u) - Math.sin(a) * R * 0.7, PERCH[1] + 0.65 * Math.sin(Math.PI * u) + 0.1 * Math.sin(t * 9), PERCH[2] + (1 - Math.cos(a)) * 0.3 * Math.sin(Math.PI * u) + Math.cos(a) * R * 0.55 - 0.55 * R);
      const b = bird.current!, dx = spot.x - b.position.x, dz = spot.z - b.position.z;
      if (Math.hypot(dx, dz) > 0.002) { const want = Math.atan2(dx, dz); b.rotation.y += Math.atan2(Math.sin(want - b.rotation.y), Math.cos(want - b.rotation.y)) * k(9); }
      b.position.copy(spot);
    } else {
      bird.current!.position.set(PERCH[0], PERCH[1] + (party ? Math.abs(Math.sin(t * 6.18)) * 0.02 : 0), PERCH[2] + q.x);
      const rest = -Math.PI / 2 + 0.25; bird.current!.rotation.y += Math.atan2(Math.sin(rest - bird.current!.rotation.y), Math.cos(rest - bird.current!.rotation.y)) * k(6);
    }

    // Watches her when she is near, otherwise wherever he feels like.
    const toHer = Math.atan2(r.pos.x - PERCH[0], r.pos.z - PERCH[2]) - bird.current!.rotation.y, near = here && dist < 4.5;
    const look = m === "eat" ? 0.15 : flying ? 0 : near ? Math.max(-1.3, Math.min(1.3, Math.atan2(Math.sin(toHer), Math.cos(toHer)))) : q.look;
    const h = head.current!.rotation;
    h.y += (look - h.y) * k(6);
    h.z += ((m === "scratch" ? 0.75 : party ? Math.sin(t * 6.18) * 0.35 : q.tilt) - h.z) * k(m === "scratch" ? 5 : 8);
    h.x += ((m === "eat" ? 0.5 + Math.sin(t * 13) * 0.3 : m === "scratch" ? 0.35 : party ? Math.sin(t * 12.36) * 0.3 : m === "greet" ? Math.sin(age * 9) * 0.35 : 0) - h.x) * k(12);
    jaw.current!.rotation.x = m === "eat" ? 0.25 + Math.sin(t * 22) * 0.25 : m === "talk" ? Math.max(0, Math.sin(t * 17)) * 0.5 : m === "greet" ? Math.max(0, Math.sin(age * 16)) * 0.4 : 0;
    body.current!.rotation.x = flying ? 1.05 : 0.28 + (party ? Math.sin(t * 6.18) * 0.08 : Math.sin(t * 1.3) * 0.02);
    body.current!.scale.setScalar(1 + Math.sin(t * 2.4) * 0.012 + (m === "scratch" ? 0.07 : 0));
    const spread = flying ? 1.15 + Math.sin(t * 30) * 0.75 : q.flutter > 0 ? Math.sin(q.flutter * Math.PI) * (0.7 + Math.sin(t * 38) * 0.4) : party ? 0.12 + Math.abs(Math.sin(t * 6.18)) * 0.25 : 0;
    q.wing += (spread - q.wing) * k(26);
    wings.current.forEach((w, i) => { if (w) w.rotation.z = (i ? -1 : 1) * q.wing; });
    tail.current!.rotation.x = flying ? 0.1 : Math.sin(t * 2.1) * 0.05 + (m === "talk" ? Math.sin(t * 11) * 0.12 : 0);
    feet.current!.visible = !flying;
    chilli.current!.visible = m === "eat" && age > 0.4;
    chilli.current!.scale.setScalar(Math.max(0.15, 1 - age / 3.6));
    lids.current!.visible = m === "scratch" || t % 4.7 < 0.12;
  });

  return (
    <>
      <Batch>
        {/* perch: turned wood, brass, a food cup at each end, a swing ring and a bell */}
        <group position={[PERCH[0], 0, PERCH[2]]}>
          <Cyl s={[0.2, 0.23, 0.05]} p={[0, 0.025, 0]} {...teak()} seg={28} /><Loft rings={[[0.05, 0.07, 0.07], [0.12, 0.03, 0.03], [0.3, 0.036, 0.036], [0.34, 0.022, 0.022], [0.9, 0.022, 0.022], [0.94, 0.036, 0.036], [1.0, 0.024, 0.024], [1.27, 0.018, 0.018]]} {...teak()} />
          <Cyl s={[0.0185, 0.0185, 0.7]} p={[0, 1.3, 0]} r={[Math.PI / 2, 0, 0]} c="#9a6a42" rough={0.95} seg={12} />
          {[-0.36, 0.36].map((z, i) => <group key={z} position={[0, 1.3, z]}><Loft rings={[[-0.03, 0.02, 0.02], [0, 0.045, 0.045], [0.045, 0.05, 0.05], [0.044, 0.044, 0.044], [0.01, 0.03, 0.03]]} {...brass} />{Array.from({ length: 7 }, (_, n) => <Ball key={n} s={0.011} p={[Math.sin(n * 2.4) * 0.024, 0.034, Math.cos(n * 2.4) * 0.024]} c={i ? "#d9a441" : "#c9e2e6"} seg={6} />)}</group>)}
          <Strand pts={[[0, 1.32, -0.34], [0, 1.78, -0.26], [0, 1.94, 0], [0, 1.78, 0.26], [0, 1.32, 0.34]]} w={0.008} {...brass} /><Cyl s={[0.002, 0.002, 0.08]} p={[0, 1.9, 0]} {...brass} seg={5} /><Loft rings={[[1.8, 0.028, 0.028], [1.815, 0.022, 0.022], [1.845, 0.017, 0.017], [1.858, 0.004, 0.004]]} {...brass} /><Ball s={0.007} p={[0, 1.797, 0]} {...brass} />
          <Cyl s={[0.21, 0.19, 0.02]} p={[0, 0.94, 0]} c="#c9a870" rough={0.9} seg={28} />{[[0.08, 0.05], [-0.09, 0.07], [0.02, -0.11], [-0.05, -0.04]].map(([x, z], i) => <Ball key={i} s={0.008} p={[x, 0.955, z]} c="#4a3426" seg={6} />)}<Ring s={[0.2, 0.008]} p={[0, 0.955, 0]} r={[Math.PI / 2, 0, 0]} {...brass} />
        </group>
      </Batch>
      <group ref={bird} position={PERCH} scale={1.12}>
        <group ref={feet}>{[-0.028, 0.028].map((x) => <group key={x} position={[x, 0, 0]}><Cyl s={[0.007, 0.008, 0.045]} p={[0, 0.022, 0]} c="#b9a08c" seg={8} />{[-0.009, 0.009].map((o) => <Ball key={o} s={0.0075} k={[0.8, 0.8, 2.2]} p={[o, 0.002, 0.012]} r={[0.6, 0, 0]} c="#b9a08c" seg={8} />)}</group>)}</group>
        <group ref={body} position={[0, 0.04, 0]}>
          <Loft rings={[[-0.005, 0.025, 0.028, 0, -0.012], [0.03, 0.055, 0.06, 0, 0.002], [0.08, 0.068, 0.07, 0, 0.008], [0.14, 0.06, 0.06, 0, 0.004], [0.19, 0.043, 0.043], [0.215, 0.036, 0.036]]} {...G} />
          <Ball s={0.05} k={[0.95, 1.35, 0.5]} p={[0, 0.085, 0.045]} c="#a6dc6d" rough={0.8} />
          {/* long ringneck tail */}
          <group ref={tail} position={[0, 0.012, -0.03]}><group rotation={[0.42, 0, 0]}>{[[0, 0.2, BLUE], [-0.016, 0.15, DEEP], [0.016, 0.15, DEEP], [-0.028, 0.1, G], [0.028, 0.1, G]].map(([x, l, c], i) => <Ball key={i} s={l as number} k={[0.07, 1, 0.04]} p={[x as number, -(l as number) * 0.85, -0.004 * i]} {...(c as typeof G)} seg={12} />)}</group></group>
          {[0, 1].map((i) => { const e = i ? -1 : 1; return (
            <group key={i} ref={(g) => { wings.current[i] = g; }} position={[e * 0.052, 0.165, -0.006]}>
              <Ball s={0.05} k={[0.32, 1.15, 0.95]} p={[e * 0.008, -0.045, 0]} {...G} /><Ball s={0.075} k={[0.16, 1.15, 0.55]} p={[e * 0.009, -0.095, -0.018]} r={[0.18, 0, 0]} {...DEEP} /><Ball s={0.06} k={[0.14, 1.25, 0.32]} p={[e * 0.005, -0.135, -0.036]} r={[0.3, 0, 0]} {...BLUE} /><Ball s={0.02} k={[0.5, 0.8, 0.8]} p={[e * 0.016, -0.018, 0.012]} c="#c94b3a" />
            </group>); })}
          <group ref={head} position={[0, 0.235, 0.004]}>
            <Ball s={0.056} k={[0.96, 1, 1.02]} p={[0, 0.022, 0.004]} {...G} seg={24} />
            <Ring s={[0.041, 0.0075]} p={[0, -0.018, 0]} r={[Math.PI / 2, 0, 0]} c="#1d1b1b" /><Ring s={[0.043, 0.005]} p={[0, -0.029, 0]} r={[Math.PI / 2, 0, 0]} c="#e88a9a" />
            <Ball s={0.027} k={[0.78, 1.05, 0.95]} p={[0, 0.02, 0.058]} {...BEAK} /><Loft rings={[[0, 0.015, 0.014], [-0.022, 0.009, 0.009, 0, 0.002], [-0.036, 0.001, 0.001, 0, -0.005]]} p={[0, 0.012, 0.074]} {...BEAK} />
            <group ref={jaw} position={[0, -0.004, 0.044]}><Ball s={0.014} k={[0.9, 0.7, 1.1]} p={[0, -0.004, 0.01]} c="#3a2422" /></group>
            {[1, -1].map((e) => <group key={e} position={[e * 0.0455, 0.034, 0.026]}><Ball s={0.0165} k={[0.5, 1, 1]} c="#f6e4c8" /><Ball s={0.0115} k={[0.6, 1, 1]} p={[e * 0.004, 0, 0.001]} c="#171313" rough={0.1} /><Ball s={0.0035} p={[e * 0.0095, 0.005, 0.004]} c="#ffffff" glow={0.6} seg={8} /></group>)}
            <group ref={lids} visible={false}>{[1, -1].map((e) => <Ball key={e} s={0.0175} k={[0.62, 1, 1]} p={[e * 0.0465, 0.035, 0.026]} {...DEEP} />)}</group>
            <group ref={chilli} position={[0.004, -0.012, 0.09]} rotation={[0.3, 0, 1.3]} visible={false}><Loft rings={[[-0.035, 0.002, 0.002], [-0.01, 0.0095, 0.0095], [0.02, 0.011, 0.011], [0.035, 0.006, 0.006]]} c="#d8281c" rough={0.2} /><Cyl s={[0.003, 0.005, 0.02]} p={[0, 0.042, 0]} c="#3c7a34" seg={6} /></group>
          </group>
        </group>
      </group>
    </>
  );
}
