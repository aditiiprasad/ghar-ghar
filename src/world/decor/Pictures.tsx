"use client";
import { useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { memories, paintings, type Memory, type MemoryId, type PaintingId } from "@/config/memories";
import { links } from "@/config/profile";
import type { RoomId } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { OnWall } from "../house/Walls";
import { DARK_WOOD, honey, teak } from "../lib/finishes";
import { mat } from "../lib/materials";
import { Ball, Box, type V3 } from "../lib/primitives";
import { usePhoto } from "../rooms/kit";

/** Photographs lead to her Instagram. If the browser blocks the new tab, a small window offers the link instead. */
export function openInstagram() {
  sfx("select");
  const tab = window.open(links.instagram, "_blank");
  if (tab) tab.opener = null;
  else useGame.getState().open({ type: "photo", id: "instagram" });
}

/** Makes a picture clickable, but only from the room it hangs in and never at the end of a camera drag. */
export function photoClick(room: RoomId, wall: string) {
  const ready = () => { const g = useGame.getState(); return g.phase === "playing" && !g.panel && !g.activity?.locked && runtime.room === room && (runtime.wallUp[wall] ?? 1) > 0.6; };
  return {
    onClick: (e: ThreeEvent<MouseEvent>) => { if (e.delta < 6 && ready()) { e.stopPropagation(); openInstagram(); } },
    onPointerOver: () => { if (ready()) document.body.classList.add("on-photo"); },
    onPointerOut: () => document.body.classList.remove("on-photo"),
  };
}

type Style = "teak" | "honey" | "dark" | "cream" | "brass" | "polaroid" | "print";
export interface Picture { id: MemoryId | PaintingId; /** distance along the wall, height */ at: [number, number]; /** picture width in metres */ w: number; style?: Style; tilt?: number }

const isPainting = (id: string): id is PaintingId => id in paintings;
const look = (s: Style) => s === "teak" ? teak() : s === "honey" ? honey() : s === "dark" ? { c: DARK_WOOD, rough: 0.4 } : s === "brass" ? { c: "#b98f4c", rough: 0.3, metal: 0.75 } : { c: "#efe4cf", rough: 0.5 };

function Hung({ pic, room, wall }: { pic: Picture; room: RoomId; wall: string }) {
  const m: Memory = isPainting(pic.id) ? paintings[pic.id] : memories[pic.id as MemoryId];
  const map = usePhoto(m.src);
  const { w, style = "teak", tilt = 0 } = pic, h = (w * m.h) / m.w;
  const click = useMemo(() => (isPainting(pic.id) ? {} : photoClick(room, wall)), [pic.id, room, wall]);
  // Polaroids show a square: crop with the texture window instead of squashing.
  const square = style === "polaroid", ph = square ? w : h;
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, ph), uv = g.attributes.uv, ar = m.w / m.h;
    if (square) for (let i = 0; i < uv.count; i++) ar < 1 ? uv.setY(i, 1 - (1 - uv.getY(i)) * ar - (1 - ar) * 0.72) : uv.setX(i, uv.getX(i) / ar + (1 - 1 / ar) * 0.6);
    return g;
  }, [w, ph, square, m.w, m.h]);
  const mount = 0.035;
  return (
    <group position={[pic.at[0], pic.at[1], 0]} rotation={[0, 0, tilt]}>
      {square ? <><Box s={[w + 0.05, w + 0.12, 0.01]} b={0.003} p={[0, -0.03, 0.012]} c="#fbf7ee" rough={0.7} /><Ball s={0.012} p={[0, w / 2 + 0.018, 0.022]} c="#b5482f" rough={0.3} /></>
        : style === "print" ? <Box s={[w + 0.03, h + 0.03, 0.006]} b={0} p={[0, 0, 0.01]} c="#fbf7ee" rough={0.7} />
        : <><Box s={[w + 0.13, h + 0.13, 0.04]} b={0.012} p={[0, 0, 0.012]} {...look(style)} /><Box s={[w + mount * 2, h + mount * 2, 0.044]} b={0} p={[0, 0, 0.012]} c="#fbf7ee" rough={0.8} /></>}
      <mesh geometry={geometry} position={[0, 0, square ? 0.0185 : style === "print" ? 0.0145 : 0.0355]} material={map ? mat("#ffffff", { map, rough: 0.55 }) : mat("#e6dcc8")} {...click} />
    </group>
  );
}

/** A loose arrangement of pictures on one wall. `p` + `r` put its origin on the wall, facing out. */
export function Gallery({ id, wall, room, p, r = [0, 0, 0], pics, prompt }: { id: string; wall: string; room: RoomId; p: V3; r?: V3; pics: Picture[]; /** where the E prompt floats */ prompt?: { at: V3; radius?: number } }) {
  return (
    <OnWall id={wall}>
      <group position={p} rotation={r}>{pics.map((q) => <Hung key={q.id} pic={q} room={room} wall={wall} />)}</group>
      {prompt && <Prompt id={id} {...prompt} />}
    </OnWall>
  );
}
function Prompt({ id, at, radius = 1.2 }: { id: string; at: V3; radius?: number }) {
  useInteractable({ id: `gallery-${id}`, label: "See more photos on Instagram", at, radius, action: openInstagram });
  return null;
}
