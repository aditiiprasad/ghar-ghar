"use client";
import { useMemo } from "react";
import { photos } from "@/config/profile";
import { useGame } from "@/store/game";
import { useInteractable } from "@/systems/interactions";
import { OnWall } from "../house/Walls";
import { Batch } from "../lib/Batch";
import { Box, Cyl, Plane, Strand } from "../lib/primitives";
import { tex } from "../lib/textures";
import { PotPlant } from "../outdoors/plants";
import { Gallery, photoClick } from "../decor/Pictures";
import { brass, cloth, teak } from "../lib/finishes";
import { block, Frame, Room, usePhoto } from "./kit";

/** The Gallery: a salon wall of photographs on the way to the stairs. Swap or add ids from config/memories.ts. */
export default function Hall() {
  return (
    <Room id="hall" solid={[block(7.95, -11.9, 0.45, 0.45), block(6, -9.4, 0.34, 1.22)]}>
      <Photo z={-12.3} />
      <Batch>
        <Plane s={[1.1, 2.6]} p={[6.98, 0.012, -11.2]} r={[-Math.PI / 2, 0, 0]} map={tex.persian()} rough={1} /><Plane s={[1.1, 2.6]} p={[6.98, 0.012, -8.3]} r={[-Math.PI / 2, 0, 0]} map={tex.persian()} rough={1} />
        <PotPlant p={[7.95, 0, -11.9]} k={1.3} pot="#b5673f" />
      </Batch>
      <Gallery id="hall-west" wall="hall-west" room="hall" p={[5.79, 0, 0]} r={[0, Math.PI / 2, 0]} prompt={{ at: [6.05, 1.95, -9.1], radius: 1.7 }} pics={[
        { id: "mirik", at: [10.72, 1.86], w: 0.92, style: "teak" }, { id: "howrah", at: [11.0, 1.12], w: 0.42, style: "brass" }, { id: "ganga", at: [10.46, 1.1], w: 0.33, style: "cream" },
        { id: "humayun", at: [9.8, 1.72], w: 0.6, style: "dark" }, { id: "green-corner", at: [9.76, 0.98], w: 0.5, style: "honey" },
        { id: "darjeeling", at: [9.02, 1.98], w: 0.46, style: "brass" }, { id: "tea-garden", at: [9.02, 1.24], w: 0.4, style: "teak" },
        { id: "prayer-flags", at: [8.3, 1.72], w: 0.62, style: "teak" }, { id: "christmas", at: [7.58, 1.9], w: 0.42, style: "cream" }, { id: "balcony", at: [7.6, 1.18], w: 0.42, style: "honey" },
      ]} />
      <Gallery id="hall-east" wall="east-hall" room="hall" p={[8.19, 0, 0]} r={[0, -Math.PI / 2, 0]} prompt={{ at: [7.9, 1.95, -7.7], radius: 1.2 }} pics={[
        { id: "on-stage", at: [-12.05, 1.78], w: 0.78, style: "teak" }, { id: "hat-lady", at: [-11.12, 1.98], w: 0.36, style: "brass" }, { id: "cat-eye", at: [-11.12, 1.42], w: 0.3, style: "dark" },
        { id: "street-play", at: [-8.35, 1.72], w: 0.52, style: "teak" }, { id: "mr-bean", at: [-7.55, 1.9], w: 0.48, style: "honey" },
      ]} />
      <OnWall id="hall-west"><Batch>
        {/* picture rail and lamps, like a proper gallery, and a bench nobody sits on */}
        <Box s={[0.03, 0.035, 5.9]} b={0.008} p={[5.8, 2.42, -9.75]} {...teak()} />{[-12.3, -10.7, -9.4, -8].map((z) => <group key={z} position={[5.82, 2.42, z]}><Strand pts={[[0, 0, 0], [0.12, 0.07, 0], [0.2, 0.03, 0]]} w={0.007} {...brass} /><Cyl s={[0.024, 0.024, 0.26]} p={[0.2, 0.02, 0]} r={[Math.PI / 2, 0, 0]} {...brass} seg={14} /><Box s={[0.012, 0.012, 0.22]} b={0} p={[0.192, 0.002, 0]} c="#fff1cf" glow={1} /></group>)}
        <group position={[6.0, 0, -9.4]}><Box s={[0.32, 0.05, 1.2]} b={0.012} p={[0, 0.44, 0]} {...teak()} /><Box s={[0.3, 0.05, 1.14]} b={0.022} p={[0, 0.485, 0]} {...cloth(tex.blockPrint("#7a3f2a", "#e6c88f", "#3f6b63"))} />{[-0.5, 0.5].map((z) => <Box key={z} s={[0.27, 0.42, 0.045]} b={0.008} p={[0, 0.21, z]} {...teak()} />)}</group>
      </Batch></OnWall>
    </Room>
  );
}

function Photo({ z }: { z: number }) {
  const photo = photos[0], map = usePhoto(photo.src);
  useInteractable({ id: `photo-${photo.id}`, label: `Look at "${photo.title}"`, at: [5.95, 2.15, z], radius: 1.1, action: () => useGame.getState().open({ type: "photo", id: photo.id }) });
  const click = useMemo(() => photoClick("hall", "hall-west"), []);
  return <OnWall id="hall-west"><group {...click}><Frame p={[5.8, 1.66, z]} r={[0, Math.PI / 2, 0]} s={[0.85, 0.85]} map={map} frame="#6d3f26" /></group></OnWall>;
}

/** Foot of the staircase, open to the gallery on one side and the garden on the other. The flights are in house/Stairs. */
export function Stairs() {
  return (
    <Room id="stairs">
      <Batch>
        {/* one marble step down to the garden */}
        <Box s={[0.5, 0.05, 1.5]} b={0.015} p={[5.5, 0.005, -5.78]} c="#efe9dd" rough={0.3} />
        <PotPlant p={[7.65, 0, -4.6]} k={1.15} pot="#b5673f" />
      </Batch>
    </Room>
  );
}
