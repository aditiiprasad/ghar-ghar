"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { visibleFrom, type Rect, type RoomId } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { useSettings } from "@/store/settings";
import { removeColliders, setColliders } from "@/systems/collision";
import { chrome } from "../lib/materials";
import { Box, Plane, type V3 } from "../lib/primitives";

/** Wraps a room: registers furniture collisions and hides the room when it cannot be seen. */
export function Room({ id, solid = [], children }: { id: RoomId; solid?: Rect[]; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const rects = useRef(solid);
  useEffect(() => { setColliders(id, rects.current); return () => removeColliders(id); }, [id]);
  useFrame(() => {
    const from = useGame.getState().phase === "playing" ? runtime.room : "lawn";
    ref.current!.visible = visibleFrom[from].includes(id);
  });
  return <group ref={ref}>{children}</group>;
}

/** Collision box from a centre point and size. */
export const block = (x: number, z: number, w: number, d: number): Rect => [x - w / 2, z - d / 2, x + w / 2, z + d / 2];

export function usePhoto(src: string) {
  const [map, setMap] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let live = true;
    new THREE.TextureLoader().load(src, (t) => { if (!live) return t.dispose(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; setMap(t); });
    return () => { live = false; };
  }, [src]);
  return map;
}

/** Framed picture. Faces +z; `s` is the picture size. */
export function Frame({ p, r, s, map, frame = "#ffffff", metal }: { p: V3; r?: V3; s: [number, number]; map: THREE.Texture | null; frame?: string; metal?: boolean }) {
  return (
    <group position={p} rotation={r}>
      <Box s={[s[0] + 0.14, s[1] + 0.14, 0.05]} b={0.02} c={frame} {...(metal ? chrome : { rough: 0.35 })} />
      <Box s={[s[0] + 0.05, s[1] + 0.05, 0.054]} b={0} c="#fffaf6" />
      {map && <Plane s={s} p={[0, 0, 0.029]} map={map} rough={0.6} />}
    </group>
  );
}

/**
 * A mirror that is always a mirror. It redraws while she is in the same room;
 * from further away it keeps its last reflection instead of turning blank.
 */
export function Mirror({ p, r, s, near = 9, round }: { p: V3; r?: V3; s: [number, number]; near?: number; round?: boolean }) {
  const high = useSettings((q) => q.quality === "high");
  const holder = useRef<THREE.Group>(null);
  useEffect(() => {
    const px = high ? 640 : 320, k = s[1] / s[0];
    const g = round ? new THREE.CircleGeometry(s[0] / 2, 48) : new THREE.PlaneGeometry(...s);
    const m = new Reflector(g, { textureWidth: Math.round(px * Math.min(1, 1 / k)), textureHeight: Math.round(px * Math.min(1, k)), color: 0xe3e6ea, clipBias: 0.003 });
    const draw = m.onBeforeRender;
    const eye = new THREE.Vector3();
    let drawn = false;
    m.onBeforeRender = (...a) => {
      if (drawn && Math.hypot(runtime.pos.x - p[0], runtime.pos.z - p[2]) > near) return;
      // Seen from behind there is nothing to draw, so that does not count as a first reflection.
      if (m.worldToLocal(eye.setFromMatrixPosition(a[2].matrixWorld)).z <= 0) return;
      drawn = true;
      draw.apply(m, a);
    };
    const h = holder.current!;
    h.add(m);
    return () => { h.remove(m); m.dispose(); g.dispose(); };
  }, [high, s[0], s[1], round]); // eslint-disable-line react-hooks/exhaustive-deps
  return <group position={p} rotation={r} ref={holder} />;
}
