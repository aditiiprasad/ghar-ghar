"use client";
import { useEffect, useMemo, type RefObject } from "react";
import * as THREE from "three";
import type { Friend, FriendLook } from "@/config/friends";
import { createFace } from "../character/face";
import { capGeo, curtainGeo, faceGeo, headGeo } from "../character/headShape";
import { HIP, type Joint } from "../character/poses";
import { Batch } from "../lib/Batch";
import { chrome, mat } from "../lib/materials";
import { Ball, Box, Cyl, Loft, Ring, type RingDef } from "../lib/primitives";
import { litByRoom } from "../lib/roomLight";
import { tex } from "../lib/textures";

/** Glasses, a beard, a bindi: painted on after the expression. */
const extras = (l: FriendLook) => (c: CanvasRenderingContext2D) => {
  c.lineCap = "round";
  if (l.beard) {
    c.fillStyle = l.hairColor; c.globalAlpha = 0.82;
    c.beginPath(); c.moveTo(40, 262); c.quadraticCurveTo(110, 300, 168, 306); c.quadraticCurveTo(256, 286, 344, 306); c.quadraticCurveTo(402, 300, 472, 262); c.lineTo(472, 420); c.lineTo(40, 420); c.closePath();
    // leave the mouth free
    c.moveTo(322, 336); c.ellipse(256, 336, 66, 24, 0, 0, Math.PI * 2, true); c.fill("evenodd"); c.globalAlpha = 1;
  }
  if (l.glasses) { c.strokeStyle = "#241a17"; c.lineWidth = 9; for (const x of [152, 360]) { c.beginPath(); c.roundRect(x - 74, 142, 148, 112, 46); c.stroke(); } c.beginPath(); c.moveTo(226, 186); c.quadraticCurveTo(256, 172, 286, 186); c.moveTo(78, 184); c.lineTo(6, 176); c.moveTo(434, 184); c.lineTo(506, 176); c.stroke(); c.fillStyle = "rgba(255,255,255,.13)"; for (const x of [152, 360]) { c.beginPath(); c.roundRect(x - 70, 146, 140, 104, 42); c.fill(); } }
  if (l.bindi) { c.fillStyle = "#b0182c"; c.beginPath(); c.arc(256, 118, 8, 0, 7); c.fill(); }
};
const wider = (rings: RingDef[], k: number): RingDef[] => rings.map(([y, x, z, a, b]) => [y, x * k, z * (1 + (k - 1) * 0.8), a ?? 0, b ?? 0]);

/** A guest: the same skeleton as Aditi, but their own body, face, hair and clothes. */
export function Person({ who, joints, pivot, face, glass }: { who: Friend; joints: RefObject<Record<Joint, THREE.Group>>; pivot: RefObject<THREE.Group | null>; face: RefObject<ReturnType<typeof createFace> | null>; glass: RefObject<THREE.Group | null> }) {
  const l = who.look, w = l.wide, girl = l.fit === "skirt" || l.fit === "dress";
  const paint = useMemo(() => createFace({ eye: girl ? [1.14, 1.16] : [0.98, 0.94], lash: girl, brow: girl ? 0.8 : 1.35, lip: l.lip, lipDark: l.lip, iris: l.iris, extras: extras(l) }, 1), [l, girl]);
  const faceMat = useMemo(() => litByRoom(new THREE.MeshStandardMaterial({ map: paint.texture, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 })), [paint]);
  useEffect(() => { face.current = paint; return () => { faceMat.dispose(); paint.texture.dispose(); }; }, [face, faceMat, paint]);
  const j = (n: Joint) => (g: THREE.Group | null) => { if (g) joints.current[n] = g; };
  const skin = { c: l.skin, rough: 0.6 };
  const print = l.pattern === "blockPrint" ? { c: "#ffffff", map: tex.blockPrint(l.bottom, l.accent), rough: 0.95 } : l.pattern === "blossom" ? { c: l.top, map: tex.blossom(), rough: 0.9 } : { c: l.bottom, rough: 0.9 };
  const cloth = l.fit === "dress" ? print : { c: l.top, rough: 0.9 }, trousers = { c: l.bottom, rough: 0.9 };
  const hair = { c: l.hairColor, rough: 0.62 }, bareLegs = l.fit === "dress";

  const arm = (s: 1 | -1) => (
    <group position={[s * 0.158 * w, 0.31, 0]} ref={j(s > 0 ? "armL" : "armR")}>
      <Batch>
        <Ball s={0.056 * w} {...cloth} /><Loft rings={wider([[0.01, 0.052, 0.055], [-0.08, 0.05, 0.053], [-0.15, 0.052, 0.055]], w)} {...cloth} />
        {l.fit === "kurta" ? <Loft rings={wider([[-0.14, 0.052, 0.055], [-0.25, 0.043, 0.045]], w)} {...cloth} /> : <><Loft rings={wider([[-0.12, 0.04, 0.043], [-0.24, 0.034, 0.036]], w)} {...skin} /><Ring s={[0.052 * w, 0.006]} p={[0, -0.148, 0]} r={[Math.PI / 2, 0, 0]} c={l.accent} rough={0.8} /></>}
      </Batch>
      <group position={[0, -0.24, 0]} ref={j(s > 0 ? "elbowL" : "elbowR")}>
        <Batch>
          <Ball s={0.036 * w} {...(l.fit === "kurta" ? cloth : skin)} />
          {l.fit === "kurta" ? <Loft rings={wider([[0, 0.041, 0.043], [-0.1, 0.042, 0.044], [-0.12, 0.037, 0.039]], w)} {...cloth} /> : null}
          <Loft rings={wider([[0, 0.035, 0.036], [-0.06, 0.036, 0.038], [-0.2, 0.025, 0.027]], w)} {...skin} />
          <Ball s={0.034} k={[0.62, 1.2, 0.95]} p={[0, -0.232, 0.004]} {...skin} />{[0.018, 0.004, -0.01].map((z) => <Ball key={z} s={0.0105} k={[0.95, 2.7, 0.95]} p={[0, -0.278, z]} {...skin} />)}<Ball s={0.011} k={[0.95, 2.2, 0.95]} p={[-s * 0.01, -0.244, 0.034]} r={[-0.55, 0, 0]} {...skin} />
          {girl && s > 0 && [0, 1, 2].map((i) => <Ring key={i} s={[0.031, 0.0035]} p={[0, -0.176 + i * 0.011, 0]} r={[Math.PI / 2, 0, 0]} c="#d9b56b" {...chrome} />)}
          {!girl && s > 0 && <><Cyl s={[0.031, 0.031, 0.016]} p={[0, -0.185, 0]} c="#2a2320" /><Cyl s={[0.016, 0.016, 0.008]} p={[0, -0.185, 0.031]} r={[Math.PI / 2, 0, 0]} c="#d9c9a0" /></>}
        </Batch>
        {s < 0 && <group ref={glass} visible={false} position={[0, -0.27, 0.035]} rotation={[0.9, 0, 0]}><Cyl s={[0.034, 0.028, 0.1]} c="#e3f0ee" opacity={0.45} rough={0.04} /><Cyl s={[0.03, 0.026, 0.055]} p={[0, -0.018, 0]} c="#d98a2b" opacity={0.85} rough={0.1} /></group>}
      </group>
    </group>
  );
  const leg = (s: 1 | -1) => (
    <group position={[s * 0.077 * w, -0.03, 0]} ref={j(s > 0 ? "legL" : "legR")}>
      <Batch><Loft rings={wider([[0.03, 0.082, 0.092], [-0.1, 0.082, 0.09], [-0.24, 0.07, 0.076], [-0.37, 0.058, 0.062]], bareLegs ? 0.92 : w)} {...(bareLegs ? skin : trousers)} /></Batch>
      <group position={[0, -0.36, 0]} ref={j(s > 0 ? "kneeL" : "kneeR")}>
        <Batch><Ball s={0.057} {...(bareLegs ? skin : trousers)} /><Loft rings={wider([[0, 0.057, 0.061], [-0.1, 0.055, 0.061], [-0.3, bareLegs ? 0.034 : 0.05, bareLegs ? 0.037 : 0.055], [-0.37, bareLegs ? 0.03 : 0.052, bareLegs ? 0.034 : 0.058]], bareLegs ? 0.95 : 1)} {...(bareLegs ? skin : trousers)} /></Batch>
        <group position={[0, -0.385, 0]} ref={j(s > 0 ? "footL" : "footR")}>
          <Batch><Ball s={0.052} k={[0.88, 0.78, 2.05]} p={[0, -0.012, 0.045]} c={l.shoe} rough={0.6} /><Box s={[0.09, 0.022, 0.215]} b={0.01} p={[0, -0.04, 0.045]} c={l.fit === "tee" ? "#ffffff" : "#4a3024"} rough={0.7} />{bareLegs && <Loft rings={[[-0.02, 0.043, 0.05], [0.1, 0.044, 0.048]]} c={l.shoe} rough={0.55} />}</Batch>
        </group>
      </group>
    </group>
  );

  return (
    <group ref={pivot} position={[0, HIP, 0]}>
      <Batch>
        <Loft rings={wider([[-0.1, 0.13, 0.108], [-0.03, 0.146, 0.118], [0.06, 0.132, 0.1], [0.13, 0.118, 0.088]], w)} {...(l.fit === "dress" || l.fit === "kurta" ? cloth : trousers)} />
        {l.fit === "skirt" && <><Loft rings={[[0.1, 0.12, 0.09], [0.02, 0.152, 0.125], [-0.18, 0.21, 0.2], [-0.42, 0.27, 0.27], [-0.62, 0.32, 0.32]]} seg={26} {...print} side={THREE.DoubleSide} /><Loft rings={[[-0.6, 0.317, 0.317], [-0.635, 0.324, 0.324]]} seg={26} c={l.accent} rough={0.4} metal={0.4} side={THREE.DoubleSide} /></>}
        {l.fit === "dress" && <Loft rings={[[0.1, 0.122, 0.09], [0.0, 0.156, 0.13], [-0.15, 0.2, 0.19], [-0.31, 0.24, 0.235]]} seg={26} {...print} side={THREE.DoubleSide} />}
        {l.fit === "kurta" && <><Loft rings={wider([[0.1, 0.124, 0.093], [0, 0.15, 0.124], [-0.2, 0.17, 0.158], [-0.37, 0.182, 0.176]], w)} seg={24} {...cloth} side={THREE.DoubleSide} /><Loft rings={wider([[-0.35, 0.183, 0.177], [-0.375, 0.185, 0.179]], w)} seg={24} c={l.accent} rough={0.5} metal={0.3} side={THREE.DoubleSide} /></>}
      </Batch>
      {leg(1)}{leg(-1)}
      <group position={[0, 0.1, 0]} ref={j("spine")}>
        <Batch>
          <Loft rings={wider([[-0.03, 0.124, 0.094], [0.08, 0.122, 0.092], [0.18, girl ? 0.138 : 0.142, girl ? 0.112 : 0.1], [0.27, 0.15, 0.098], [0.325, 0.128, 0.078], [0.36, 0.062, 0.055]], w)} seg={24} {...cloth} />
          {l.fit === "tee" && <><Box s={[0.15, 0.03, 0.01]} b={0.004} p={[0, 0.2, 0.119]} r={[-0.05, 0, 0]} c={l.accent} /><Box s={[0.1, 0.03, 0.01]} b={0.004} p={[-0.025, 0.16, 0.121]} c={l.accent} /></>}
          {l.fit === "kurta" && <><Box s={[0.03, 0.17, 0.008]} b={0.003} p={[0, 0.25, 0.106]} r={[-0.16, 0, 0]} c={l.accent} rough={0.5} metal={0.3} /><Loft rings={[[0.345, 0.062, 0.057], [0.39, 0.05, 0.05]]} {...cloth} /></>}
          {girl && <Ring s={[0.062, 0.005]} p={[0, 0.335, 0.014]} r={[1.15, 0, 0]} c="#d9b56b" {...chrome} />}
        </Batch>
        {arm(1)}{arm(-1)}
        <group position={[0, 0.355, 0]} ref={j("neck")}>
          <Batch><Loft rings={wider([[-0.03, 0.056, 0.05], [0.01, 0.043, 0.044], [0.09, 0.042, 0.043]], girl ? 0.95 : 1.08)} {...skin} /></Batch>
          <group position={[0, 0.215, 0.012]}>
            <mesh geometry={headGeo()} material={mat(l.skin, { rough: 0.6 })} castShadow />
            <mesh geometry={faceGeo()} material={faceMat} />
            <Batch>
              <Ball s={girl ? 0.0135 : 0.017} k={[1, 0.85, 0.85]} p={[0, -0.032, 0.158]} {...skin} />
              {[1, -1].map((s) => <Ball key={s} s={0.028} k={[0.42, 1, 0.68]} p={[s * 0.153, -0.012, -0.004]} {...skin} />)}
              <mesh geometry={capGeo(l.hair === "curly" ? 0.06 : l.hair === "short" ? 0.035 : 0.03, l.hair === "short" ? 0.68 : 0.6, l.hair === "short" ? 0.4 : 0)} material={mat(l.hairColor, { rough: 0.62 })} />
              {l.hair === "curly" && Array.from({ length: 46 }, (_, i) => { const y = 1 - (i / 46) * 1.15, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, z = Math.cos(a) * r; return z > 0.55 && y < 0.62 ? null : <Ball key={i} s={0.036 + (i % 3) * 0.006} p={[Math.sin(a) * r * 0.172, y * 0.188 + 0.02, z * 0.17 - 0.012]} {...hair} seg={9} />; })}
              {l.hair === "short" && [[-0.05, 0.176, 0.085], [0, 0.186, 0.075], [0.05, 0.182, 0.066], [0.09, 0.165, 0.055]].map(([x, y, z], i) => <Ball key={i} s={0.04} k={[1.25, 0.62, 1.1]} p={[x, y, z]} r={[0.3, 0, -0.3]} {...hair} />)}
              {l.hair === "long" && <><mesh geometry={curtainGeo(0.52, 1.05, 0.25, 0.02)} material={mat(l.hairColor, { rough: 0.55, side: THREE.DoubleSide })} />{[1, -1].map((s) => <Cyl key={s} s={[0.012, 0.004, 0.045]} p={[s * 0.158, -0.075, 0.012]} c="#d9b56b" {...chrome} />)}</>}
              {l.hair === "bun" && <><Ball s={0.082} k={[1.05, 0.9, 1]} p={[0, 0.235, -0.045]} {...hair} /><Ring s={[0.055, 0.013]} p={[0, 0.18, -0.03]} r={[Math.PI / 2 - 0.2, 0, 0]} c={l.accent} rough={0.7} />{[1, -1].map((s) => <Ring key={s} s={[0.026, 0.0035]} p={[s * 0.16, -0.075, 0.01]} r={[0, 0.7 * s, 0]} c="#e4c06f" {...chrome} />)}</>}
            </Batch>
          </group>
        </group>
      </group>
    </group>
  );
}
