"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { friends, type Friend } from "@/config/friends";
import { visibleFrom } from "@/config/house";
import { useParty } from "@/store/party";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { partyOver } from "@/systems/party";
import type { createFace, FaceName } from "../character/face";
import { emptyFrame, HIP, jointNames, samplePose, type Joint, type PoseName } from "../character/poses";
import { font, paint } from "../lib/textures";
import { Person } from "./Person";

type Spot = [number, number];
/** In through the front door, and later out through it, along the path to the gate. */
const IN: Spot[] = [[-3.47, -0.7], [-3.6, -3.9], [-4.4, -5.3]];
const OUT: Spot[] = [[-4.3, -5.3], [-3.6, -3.7], [-3.47, -0.7], [-3.47, 1.3], [-2.7, 3.5], [0.2, 4.3], [3, 4.9], [4.86, 6.9]];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const gone = new Set<string>();

/** Mounted only while there is a party, so a quiet house costs nothing. */
export function Friends() {
  const here = useParty((s) => s.phase !== "off");
  useEffect(() => { if (here) gone.clear(); }, [here]);
  return here ? friends.map((f, i) => <Guest key={f.id} who={f} n={i} />) : null;
}

/** Each guest is a tiny state machine: walk the queue, then do the current stop until it is time for the next. */
function Guest({ who, n }: { who: Friend; n: number }) {
  const root = useRef<THREE.Group>(null), pivot = useRef<THREE.Group>(null), glass = useRef<THREE.Group>(null), bubble = useRef<THREE.Sprite>(null);
  const joints = useRef({} as Record<Joint, THREE.Group>), face = useRef<ReturnType<typeof createFace>>(null), frame = useMemo(emptyFrame, []);
  const s = useRef({ x: -3.47 + (n % 2 ? 0.35 : -0.25), z: 1.3 + n * 0.75, head: Math.PI, queue: [...IN, who.stops[0].at] as Spot[], stop: 0, stay: 0, phase: n * 1.7, wait: n * 0.35, leaving: false, talk: 0, said: "", lift: 0, twist: 0, roll: 0, pitch: 0 });
  const words = useMemo(() => new THREE.SpriteMaterial({ transparent: true, depthTest: false, toneMapped: false }), []);
  useEffect(() => () => words.dispose(), [words]);
  const say = (line: string) => { const q = s.current; q.said = line; q.talk = 3.2; words.map = speech(line); words.needsUpdate = true; };

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05), t = clock.elapsedTime, q = s.current, { phase, veil } = useParty.getState();
    const g = root.current!;
    if (phase === "arriving" && veil) return;
    if (phase === "leaving" && !q.leaving) {
      q.leaving = true; q.wait = n * 0.45; q.talk = 0;
      q.queue = q.z > -4.5 ? OUT.slice(q.z > -0.5 ? 3 : 2) : [...OUT];
      if (n % 2 === 0) say(who.bye);
    }
    let pose: PoseName = "idle", mood: FaceName = "happy", speed = 0, holding = false;
    if (q.wait > 0) { q.wait -= dt; if (q.leaving) pose = "wave"; }
    else if (q.queue.length) {
      const [tx, tz] = q.queue[0], dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz);
      speed = q.leaving ? 3.1 : q.stop ? 1.7 : 3.1;
      if (d < 0.14) { q.queue.shift(); if (!q.queue.length && q.leaving) { g.visible = false; if (!gone.has(who.id)) { gone.add(who.id); if (gone.size === friends.length) { sfx("creak"); partyOver(); } } return; } if (!q.queue.length && !q.leaving) { q.stay = who.stops[q.stop].stay; const line = who.stops[q.stop].says; if (line) say(line); } }
      else {
        q.head += wrap(Math.atan2(dx, dz) - q.head) * Math.min(1, dt * 9);
        q.x += (dx / d) * speed * dt; q.z += (dz / d) * speed * dt; pose = "walk"; q.phase += dt * (4.2 + speed * 1.75);
      }
    } else if (!q.leaving) {
      const now = who.stops[q.stop];
      pose = now.pose; mood = now.mood; holding = !!now.glass;
      q.head += wrap(now.face - q.head) * Math.min(1, dt * 7);
      if ((q.stay -= dt) < 0 && q.stop < who.stops.length - 1) { q.stop++; q.queue = [who.stops[q.stop].at]; }
    }
    // Polite: they step aside for the host.
    const ax = q.x - runtime.pos.x, az = q.z - runtime.pos.z, near = Math.hypot(ax, az);
    if (near < 0.55 && near > 0.01) { q.x += (ax / near) * (0.55 - near) * 0.2; q.z += (az / near) * (0.55 - near) * 0.2; }

    g.visible = visibleFrom[runtime.room].includes(q.z > 0 ? "lawn" : "living");
    g.position.set(q.x, 0, q.z); g.rotation.y = q.head;
    samplePose(pose, frame, { t: t + n * 3.1, phase: q.phase, speed, still: 0 });
    const k = 1 - Math.exp(-frame.stiff * dt);
    q.lift += (frame.lift - q.lift) * k; q.pitch += (frame.pitch - q.pitch) * k; q.roll += (frame.roll - q.roll) * k; q.twist += Math.round((frame.twist - q.twist) / (Math.PI * 2)) * Math.PI * 2; q.twist += (frame.twist - q.twist) * k;
    pivot.current!.position.y = HIP + q.lift; pivot.current!.rotation.set(q.pitch, q.twist, q.roll);
    for (const name of jointNames) { const a = frame.joints[name], r = joints.current[name].rotation; r.set(r.x + (a[0] - r.x) * k, r.y + (a[1] - r.y) * k, r.z + (a[2] - r.z) * k); }
    glass.current!.visible = holding;
    face.current?.draw(mood, (t + n) % 3.9 < 0.13, false);
    q.talk -= dt;
    const b = bubble.current!, up = q.talk > 0; b.visible = up && g.visible;
    if (up) { const pop = Math.min(1, (3.2 - q.talk) * 6, q.talk * 5); b.scale.set(0.95 * pop, 0.24 * pop, 1); }
  });

  return (
    <group ref={root} position={[-3.47, 0, 1.3 + n * 0.75]} visible={false}>
      <group scale={who.look.height}><Person who={who} joints={joints} pivot={pivot} face={face} glass={glass} /></group>
      <sprite ref={bubble} material={words} position={[0, 1.92 * who.look.height, 0]} visible={false} renderOrder={20} />
    </group>
  );
}

const speech = (line: string) => paint(`says-${line}`, 512, 128, (c, w, h) => {
  c.font = `34px ${font("body")}`; const tw = Math.min(w - 50, c.measureText(line).width);
  c.fillStyle = "rgba(255,250,240,.96)"; c.beginPath(); c.roundRect((w - tw) / 2 - 22, 18, tw + 44, 70, 30); c.fill(); c.beginPath(); c.moveTo(w / 2 - 13, 84); c.lineTo(w / 2, h - 16); c.lineTo(w / 2 + 13, 84); c.fill();
  c.fillStyle = "#33231a"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(line, w / 2, 54, w - 50);
});
