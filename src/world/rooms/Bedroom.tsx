"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { useGame } from "@/store/game";
import { useInteractable } from "@/systems/interactions";
import { admireMirror, emote, sit, sleep } from "@/systems/routines";
import { OnWall } from "../house/Walls";
import { Batch } from "../lib/Batch";
import { poster } from "../lib/art";
import { chrome } from "../lib/materials";
import { Ball, Box, Cyl, Loft, Plane, Ring, Star, Strand } from "../lib/primitives";
import { Tome } from "../decor/Bookcase";
import { Gallery } from "../decor/Pictures";
import { Television, watchTv, type TvPlace } from "../decor/Television";
import { brass, cloth, honey, laminate, teak, walnut } from "../lib/finishes";
import { tex } from "../lib/textures";
import { PotPlant } from "../outdoors/plants";
import { block, Frame, Mirror, Room } from "./kit";
import { TvSet } from "./living/furniture";
import { Telephone } from "./living/Telephone";

const BED: [number, number] = [-6.95, -16.9];
/** A second television, between the mirror and the CD tower. The beanbag is its sofa. */
const TV: [number, number, number] = [-0.53, 1.04, -18.86];
const place: TvPlace = { room: "bedroom", at: TV, seat: [-3.9, 0.36, -19.7], turn: 1.32, exit: [-3.4, -18.7] };

/** Cosy, slightly messy, very slept in. */
export default function Bedroom() {
  const g = () => useGame.getState();
  useInteractable({ id: "bed", label: "Go to sleep", at: [-6.3, 1.1, -16.9], radius: 1.75, action: () => sleep([-6.88, 0.6, -16.9], Math.PI / 2, [-5.35, -16.4]) });
  useInteractable({ id: "wardrobe", label: "Open the wardrobe", at: [-4.6, 2.3, -13.7], radius: 1.5, action: () => g().open({ type: "wardrobe" }) });
  useInteractable({ id: "vanity", label: "Look in the mirror", at: [-0.6, 1.9, -17.2], radius: 1.45, action: () => admireMirror(Math.PI / 2, -Math.PI / 2 - 0.45) });
  useInteractable({ id: "tv-bedroom", label: "Watch TV", at: [TV[0] - 0.3, 1.6, TV[2]], radius: 1.35, action: () => watchTv(place) });
  useInteractable({ id: "beanbag", label: "Play a round", at: [-3.9, 0.9, -19.75], radius: 1.3, action: () => { sit("beanbag", [-3.9, 0.36, -19.7], 0.3, [-3.6, -18.7], { pose: "play", face: "happy", cam: { yaw: 0.9, pitch: 0.3, dist: 2.9 }, onEnd: () => g().need({ fun: 14, energy: -4 }) }); g().say("mazze nahi arrhe"); } });
  useInteractable({ id: "plushies", label: "Hug a plushie", at: [-7.6, 1, -14.4], radius: 1.4, action: () => { emote("cheer", "happy", 2.2, "never mind, i was never a plushie person."); g().need({ fun: 6 }); } });
  useInteractable({ id: "posters", label: "Admire the posters", at: [-7.1, 2.4, -13.4], radius: 1.1, action: () => g().say("sab changa c.") });
  return (
    <Room id="bedroom" solid={[block(-7.05, -16.9, 2.35, 1.95), block(-7.9, -15.5, 0.5, 0.5), block(-4.6, -13.55, 1.9, 0.65), block(-0.5, -17.2, 0.6, 1.5), block(-0.5, TV[2], 0.6, 1.3), block(-7.75, -14, 0.8, 0.9), block(-0.55, -20.2, 0.6, 0.9), block(-7.85, -18.75, 0.42, 1.1), block(-7.75, -20.2, 0.55, 0.55), block(-2.95, -13.55, 0.5, 0.5)]}>
      <Batch>
        {/* bed: head against the west wall */}
        <group position={[BED[0], 0, BED[1]]}>
          <Box s={[2.3, 0.3, 1.9]} b={0.02} p={[0, 0.2, 0]} {...teak()} /><Box s={[2.2, 0.24, 1.78]} b={0.1} p={[0.02, 0.44, 0]} c="#fff6fb" rough={1} />
          <Box s={[1.5, 0.16, 1.92]} b={0.075} p={[0.42, 0.52, 0]} {...cloth(tex.blockPrint("#efe3cc", "#a4552f", "#6f7f5b"))} /><Box s={[0.34, 0.18, 1.93]} b={0.085} p={[-0.3, 0.53, 0]} c="#c98a6c" rough={1} />
          {[-0.45, 0.45].map((z) => <Box key={z} s={[0.44, 0.17, 0.72]} b={0.08} p={[-0.82, 0.62, z]} r={[0, 0, 0.2]} c="#ffffff" rough={1} />)}
          <Box s={[0.07, 1.0, 1.94]} b={0.02} p={[-1.17, 0.6, 0]} {...teak()} /><Box s={[0.09, 0.07, 2.02]} b={0.02} p={[-1.17, 1.12, 0]} {...walnut()} />{[-0.62, 0, 0.62].map((z) => <Box key={z} s={[0.03, 0.5, 0.52]} b={0.012} p={[-1.13, 0.82, z]} {...honey()} />)}
          <Ball s={0.13} p={[-0.62, 0.78, 0.62]} c="#ffd9a8" rough={1} /><Ball s={0.1} p={[-0.6, 0.95, 0.62]} c="#ffd9a8" rough={1} />{[-1, 1].map((k) => <Ball key={k} s={0.038} p={[-0.62, 1.04, 0.62 + k * 0.07]} c="#ffd9a8" rough={1} />)}
        </group>
        {/* nightstand */}
        <group position={[-7.92, 0, -15.5]}><Box s={[0.48, 0.52, 0.48]} b={0.015} p={[0, 0.29, 0]} {...teak()} /><Box s={[0.02, 0.18, 0.38]} p={[0.245, 0.4, 0]} {...honey()} /><Tome i={21} flat p={[0.1, 0.55, 0.12]} h={0.2} d={0.14} /><Tome i={1} flat p={[0.1, 0.592, 0.12]} h={0.19} d={0.13} turn={0.2} /><Cyl s={[0.05, 0.08, 0.2]} p={[-0.08, 0.65, -0.02]} {...brass} /><Cyl s={[0.1, 0.18, 0.2]} p={[-0.08, 0.84, -0.02]} c="#ffe3b0" glow={0.75} /><Box s={[0.14, 0.08, 0.1]} b={0.03} p={[0.12, 0.59, -0.14]} c="#8fd9ff" /></group>
        <Plane s={[2.2, 3]} p={[-3.7, 0.013, -17]} r={[-Math.PI / 2, 0, 0]} map={tex.persian()} rough={1} />
        {/* beanbag and handheld */}
        <Ball s={0.55} k={[1, 0.62, 1]} p={[-3.9, 0.27, -19.8]} c="#6f8f86" rough={1} seg={24} /><Ball s={0.38} k={[1.1, 0.95, 0.6]} p={[-4.0, 0.5, -20.05]} r={[-0.3, 0.3, 0]} c="#6f8f86" rough={1} />
        {/* plushies */}
        <group position={[-7.75, 0, -14]}><Box s={[0.7, 0.36, 0.75]} b={0.015} p={[0, 0.18, 0]} {...teak()} />
          <Ball s={0.2} k={[1, 0.95, 0.9]} p={[0, 0.54, 0.15]} c="#e2b795" rough={1} /><Ball s={0.15} p={[0.02, 0.79, 0.15]} c="#e2b795" rough={1} />{[-1, 1].map((k) => <Ball key={k} s={0.05} k={[1, 2.6, 0.7]} p={[0, 0.99, 0.15 + k * 0.07]} c="#e2b795" rough={1} />)}{[-1, 1].map((k) => <Ball key={k} s={0.016} p={[0.158, 0.82, 0.15 + k * 0.05]} c="#4a3a30" />)}
          <Ball s={0.16} p={[0.1, 0.5, -0.22]} c="#a5f3d0" rough={1} />{[-1, 1].map((k) => <Ball key={k} s={0.045} p={[0.16, 0.63, -0.22 + k * 0.08]} c="#ffffff" />)}{[-1, 1].map((k) => <Ball key={k} s={0.02} p={[0.198, 0.635, -0.22 + k * 0.08]} c="#4a3a30" />)}</group>
        {/* CD tower */}
        <group position={[-0.55, 0, -20.2]}><Box s={[0.42, 0.9, 0.7]} b={0.015} p={[0, 0.47, 0]} {...teak()} />{Array.from({ length: 24 }, (_, i) => <Box key={i} s={[0.02, 0.2, 0.05]} b={0} p={[-0.215, 0.25 + Math.floor(i / 8) * 0.26, -0.25 + (i % 8) * 0.07]} c={["#e2b795", "#8fd9ff", "#ffe27a", "#b7c3a3", "#a5f3d0"][(i * 3) % 5]} />)}<PotPlant p={[0, 0.92, -0.22]} k={0.42} /></group>
        {/* television on its own little cabinet, tapes underneath */}
        <group position={[TV[0], 0, TV[2]]} rotation={[0, Math.PI, 0]}>
          <Box s={[0.5, 0.035, 1.3]} b={0.01} p={[0, 0.56, 0]} {...walnut()} /><Box s={[0.46, 0.03, 1.22]} b={0.006} p={[0, 0.14, 0]} {...teak()} />{[-0.6, 0, 0.6].map((z) => <Box key={z} s={[0.46, 0.42, 0.03]} b={0.006} p={[0, 0.34, z]} {...teak()} />)}<Box s={[0.02, 0.42, 1.2]} b={0} p={[-0.22, 0.34, 0]} {...walnut()} />
          {[-1, 1].flatMap((z) => [-1, 1].map((x) => <Cyl key={`${x}${z}`} s={[0.024, 0.016, 0.13]} p={[x * 0.18, 0.065, z * 0.55]} {...walnut()} seg={10} />))}
          <Box s={[0.3, 0.09, 0.4]} b={0.015} p={[0.02, 0.2, -0.3]} c="#3a3634" rough={0.35} /><Box s={[0.006, 0.02, 0.2]} b={0} p={[0.172, 0.205, -0.34]} c="#7fe08a" glow={0.5} />
          {["#8c3b3b", "#e7d5ae", "#2f3f52", "#7d9678", "#c67f5e", "#d9a441", "#4a5f78"].map((c, i) => <Box key={c} s={[0.13, 0.2, 0.032]} b={0.003} p={[0.07, 0.257, 0.12 + i * 0.037]} r={[i === 6 ? -0.13 : 0, 0, 0]} c={c} />)}
          <group position={[0, TV[1], 0]}><TvSet /></group>
        </group>
        {/* low bookshelf under the fairy lights */}
        <group position={[-7.95, 0, -18.75]} rotation={[0, Math.PI / 2, 0]}>
          {[0.03, 0.38, 0.74].map((y) => <Box key={y} s={[1.1, 0.03, 0.32]} b={0.006} p={[0, y, 0]} {...teak()} />)}{[-0.535, 0, 0.535].map((x) => <Box key={x} s={[0.03, 0.74, 0.32]} b={0.006} p={[x, 0.37, 0]} {...teak()} />)}
          {[3, 7, 11, 16, 19].map((i, n) => <Tome key={i} i={i} p={[-0.47 + n * 0.062, 0.4, 0.02]} h={0.25 - (n % 3) * 0.02} t={0.05} d={0.19} lean={n === 4 ? 0.12 : 0} />)}{[9, 24, 30].map((i, n) => <Tome key={i} i={i} flat p={[0.25, 0.4 + n * 0.048, 0.02]} h={0.25 - n * 0.02} t={0.045} d={0.17} turn={n * 0.1} />)}
          <Box s={[0.44, 0.24, 0.27]} b={0.02} p={[-0.26, 0.165, 0.01]} map={tex.stripes("#c9a26a", "#a87c45", 24, true)} rough={1} /><Box s={[0.44, 0.24, 0.27]} b={0.02} p={[0.27, 0.165, 0.01]} map={tex.stripes("#c9a26a", "#a87c45", 24, true)} rough={1} />
          {/* record player, polaroid camera, candle */}
          <group position={[-0.25, 0.755, 0]}><Box s={[0.4, 0.09, 0.29]} b={0.014} p={[0, 0.045, 0]} c="#a8412a" rough={0.5} /><Cyl s={[0.125, 0.125, 0.01]} p={[-0.05, 0.096, 0]} c="#17130f" rough={0.25} seg={34} /><Cyl s={[0.04, 0.04, 0.003]} p={[-0.05, 0.103, 0]} c="#e0b04a" seg={20} /><Strand pts={[[0.14, 0.12, -0.09], [0.13, 0.125, 0.03], [0.05, 0.11, 0.07]]} w={0.005} c="#d5d8dc" {...chrome} /><Box s={[0.4, 0.25, 0.03]} b={0.012} p={[0, 0.2, -0.16]} r={[-0.2, 0, 0]} c="#a8412a" rough={0.5} /></group>
          <group position={[0.2, 0.755, 0.02]} rotation={[0, -0.3, 0]}><Box s={[0.13, 0.1, 0.09]} b={0.016} p={[0, 0.05, 0]} c="#f3ecdc" rough={0.45} /><Cyl s={[0.032, 0.036, 0.04]} p={[0, 0.05, 0.055]} r={[Math.PI / 2, 0, 0]} c="#1b1817" rough={0.2} /><Box s={[0.13, 0.012, 0.092]} b={0} p={[0, 0.09, 0]} c="#d0603a" /></group><Cyl s={[0.035, 0.035, 0.07]} p={[0.42, 0.79, 0]} c="#e9d3b0" rough={0.4} /><Ball s={0.007} k={[1, 2, 1]} p={[0.42, 0.838, 0]} c="#ffb84a" glow={1.4} />
        </group>
        {/* corner floor lamp in paper, guitar on its stand, laundry chair-in-waiting */}
        <group position={[-7.75, 0, -20.2]}>{[0, 1, 2].map((i) => <Cyl key={i} s={[0.01, 0.014, 0.42]} p={[Math.sin(i * 2.094) * 0.11, 0.2, Math.cos(i * 2.094) * 0.11]} r={[Math.cos(i * 2.094) * 0.3, 0, -Math.sin(i * 2.094) * 0.3]} {...teak()} seg={8} />)}<Ball s={0.24} k={[1, 1.35, 1]} p={[0, 0.7, 0]} c="#fff0d2" glow={0.6} rough={1} seg={26} />{Array.from({ length: 9 }, (_, i) => { const y = -0.28 + i * 0.07, r = 0.243 * Math.sqrt(Math.max(0, 1 - (y / 0.324) ** 2)); return <Ring key={i} s={[r, 0.0035]} p={[0, 0.7 + y, 0]} r={[Math.PI / 2, 0, 0]} c="#d9c39a" />; })}</group>
        <group position={[-2.95, 0, -13.5]} rotation={[0.14, Math.PI, 0]}>
          <Loft rings={[[-0.028, 0.0, 0.0], [-0.027, 0.17, 0.18], [0.028, 0.17, 0.18], [0.03, 0.0, 0.0]]} seg={30} p={[0, 0.3, 0]} r={[Math.PI / 2, 0, 0]} c="#c9803f" rough={0.25} /><Loft rings={[[-0.028, 0.0, 0.0], [-0.027, 0.13, 0.13], [0.028, 0.13, 0.13], [0.03, 0.0, 0.0]]} seg={30} p={[0, 0.52, 0]} r={[Math.PI / 2, 0, 0]} c="#c9803f" rough={0.25} />
          <Cyl s={[0.045, 0.045, 0.006]} p={[0, 0.45, 0.032]} r={[Math.PI / 2, 0, 0]} c="#241710" seg={24} /><Box s={[0.11, 0.02, 0.012]} b={0.003} p={[0, 0.27, 0.036]} c="#3b241a" /><Box s={[0.045, 0.52, 0.02]} b={0.004} p={[0, 0.86, 0.025]} c="#3b241a" rough={0.4} /><Box s={[0.065, 0.14, 0.016]} b={0.004} p={[0, 1.18, 0.018]} c="#8a5228" />{[-0.015, -0.005, 0.005, 0.015].map((x) => <Cyl key={x} s={[0.0009, 0.0009, 0.88]} p={[x, 0.7, 0.043]} c="#e8e4da" seg={4} />)}{[-1, 1].flatMap((k) => [0, 1, 2].map((i) => <Cyl key={`${k}${i}`} s={[0.006, 0.006, 0.02]} p={[k * 0.04, 1.14 + i * 0.04, 0.018]} r={[0, 0, Math.PI / 2]} c="#d5d8dc" {...chrome} seg={8} />))}{[-0.1, 0.1].map((x) => <Cyl key={x} s={[0.01, 0.01, 0.34]} p={[x, 0.14, -0.06]} r={[0.5, 0, 0]} c="#1b1817" seg={8} />)}
        </group>
        {/* knitted throw and slippers at the foot of the bed */}
        <Box s={[0.5, 0.03, 1.5]} b={0.012} p={[-6.12, 0.615, -16.9]} map={tex.stripes("#a8412a", "#e6c88f", 12, false)} rough={1} /><Box s={[0.03, 0.3, 1.5]} b={0.012} p={[-5.76, 0.46, -16.9]} map={tex.stripes("#a8412a", "#e6c88f", 12, false)} rough={1} />{[0, 1].map((i) => <group key={i} position={[-5.35, 0.02, -17.55 + i * 0.16]} rotation={[0, 0.15 - i * 0.25, 0]}><Ball s={0.06} k={[2, 0.3, 0.85]} c="#d9a07c" rough={1} /><Ball s={0.055} k={[0.9, 0.75, 1]} p={[0.05, 0.02, 0]} c="#c06a4c" rough={1} /></group>)}
        {/* stray sock, stray notebook: it is lived in */}
        <Ball s={0.07} k={[1.7, 0.4, 0.8]} p={[-5.3, 0.03, -18.5]} r={[0, 0.6, 0]} c="#ffe27a" /><Box s={[0.24, 0.025, 0.32]} p={[-2.6, 0.03, -18.6]} r={[0, 0.5, 0]} c="#7d9678" />
      </Batch>
      <OnWall id="mid-bed"><Batch>
        <group position={[-4.6, 0, -13.55]} rotation={[0, Math.PI, 0]}>
          <Box s={[1.85, 2.2, 0.58]} b={0.015} p={[0, 1.12, 0]} {...laminate()} />
          {[-1, 1].map((k) => <group key={k}><Box s={[0.9, 1.5, 0.025]} b={0.006} p={[k * 0.457, 1.42, 0.295]} {...laminate()} /><Box s={[0.9, 0.5, 0.025]} b={0.006} p={[k * 0.457, 0.4, 0.295]} {...laminate()} />{[[1.35, 0.2], [0.42, 0.12]].map(([y, h]) => <Strand key={y} pts={[[k * 0.07, y - h / 2, 0.31], [k * 0.1, y - h / 4, 0.345], [k * 0.1, y + h / 4, 0.345], [k * 0.07, y + h / 2, 0.31]]} w={0.011} c="#e4e6e8" {...chrome} />)}</group>)}
          {[0, 1].map((i) => <Box key={i} s={[0.52, 0.24, 0.42]} b={0.03} p={[-0.45 + i * 0.7, 2.35, 0]} c={i ? "#a9774a" : "#7d9678"} />)}
        </group>
        <Frame p={[-6.6, 1.65, -13.27]} r={[0, Math.PI, 0]} s={[0.66, 0.88]} map={poster("code")} frame="#5e3d2a" /><Frame p={[-7.6, 1.75, -13.27]} r={[0, Math.PI, 0]} s={[0.58, 0.77]} map={poster("changa")} frame="#a8683e" />
      </Batch></OnWall>
      <OnWall id="west-bed">
        <FairyLights />
        </OnWall>
      <Gallery id="bed-west" wall="west-bed" room="bedroom" p={[-8.19, 0, 0]} r={[0, Math.PI / 2, 0]} prompt={{ at: [-7.7, 1.6, -15.4], radius: 1.35 }} pics={[
        { id: "prayer-flags", at: [16.55, 1.72], w: 0.5, style: "teak" }, { id: "christmas", at: [17.25, 1.72], w: 0.42, style: "teak" },
        { id: "darjeeling", at: [15.42, 1.95], w: 0.26, style: "polaroid", tilt: 0.06 }, { id: "ganga", at: [15.78, 1.74], w: 0.26, style: "polaroid", tilt: -0.05 }, { id: "howrah", at: [15.4, 1.52], w: 0.26, style: "polaroid", tilt: -0.04 },
      ]} />
      <OnWall id="bed-study">
        {/* dupatta rack, and photo strings above the CD tower */}
        <Batch>
          <group position={[-0.28, 1.72, -15.1]} rotation={[0, -Math.PI / 2, 0]}><Box s={[0.9, 0.09, 0.025]} b={0.008} {...teak()} />{[-0.33, -0.11, 0.11, 0.33].map((x) => <Strand key={x} pts={[[x, -0.02, 0.012], [x, -0.05, 0.05], [x, -0.02, 0.065]]} w={0.006} {...brass} />)}
            <Box s={[0.15, 0.95, 0.03]} b={0.014} p={[-0.33, -0.5, 0.045]} {...cloth(tex.blockPrint("#c9482f", "#f6e0a8", "#2f6b66"))} /><Box s={[0.13, 0.8, 0.035]} b={0.014} p={[-0.1, -0.42, 0.047]} {...cloth(tex.blockPrint("#2f6b66", "#f0dfbd", "#d99a3a"))} />
            <Loft rings={[[-0.5, 0.0, 0.0], [-0.48, 0.13, 0.035], [-0.26, 0.12, 0.035], [-0.22, 0.09, 0.02]]} p={[0.2, 0, 0.055]} c="#e9d8b8" rough={1} /><Strand pts={[[0.12, -0.23, 0.055], [0.12, -0.03, 0.05], [0.28, -0.03, 0.05], [0.28, -0.23, 0.055]]} w={0.007} c="#8a5a34" /></group>
        </Batch>
        <Batch>
          <group position={[-0.48, 0, -17.2]} rotation={[0, -Math.PI / 2, 0]}>
            <Box s={[1.4, 0.05, 0.5]} b={0.012} p={[0, 0.74, 0]} {...walnut()} />{[-1, 1].map((k) => <Box key={k} s={[0.38, 0.62, 0.44]} b={0.03} p={[k * 0.48, 0.4, 0]} {...teak()} />)}
            <Cyl s={[0.56, 0.56, 0.05]} p={[0, 1.42, -0.23]} r={[Math.PI / 2, 0, 0]} {...teak()} seg={40} />{Array.from({ length: 12 }, (_, i) => <Ball key={i} s={0.03} p={[Math.sin(i * 0.5236) * 0.525, 1.42 + Math.cos(i * 0.5236) * 0.525, -0.19]} c="#fff1cf" glow={1} seg={8} />)}
            <Cyl s={[0.03, 0.03, 0.14]} p={[0.4, 0.84, 0]} c="#c67f5e" rough={0.2} /><Cyl s={[0.04, 0.04, 0.09]} p={[0.52, 0.82, 0.05]} c="#8fd9ff" rough={0.2} /><Ring s={[0.05, 0.012]} p={[-0.4, 0.79, 0.06]} r={[Math.PI / 2, 0, 0]} c="#f1d58a" {...chrome} /><Box s={[0.2, 0.09, 0.14]} b={0.02} p={[-0.5, 0.82, -0.08]} c="#b7c3a3" />
          </group>
          <Cyl s={[0.24, 0.24, 0.1]} p={[-1.15, 0.45, -17.2]} c="#e2b795" rough={1} /><Cyl s={[0.04, 0.16, 0.42]} p={[-1.15, 0.21, -17.2]} c="#e4e9f7" {...chrome} />
        </Batch>
        <Mirror p={[-0.281, 1.42, -17.2]} r={[0, -Math.PI / 2, 0]} s={[0.94, 0.94]} near={3} round />
      </OnWall>
      <Television {...place} /><Telephone id="landline-bedroom" at={[-0.56, 0.922, -20.05]} diary={false} />
      <Mobile />
    </Room>
  );
}

function FairyLights() {
  const pts: [number, number, number][] = Array.from({ length: 9 }, (_, i) => [-8.15, 2.48 - (i % 2) * 0.16, -20.4 + i * 0.88]);
  return <Batch><Strand pts={pts} w={0.007} c="#ffffff" />{Array.from({ length: 25 }, (_, i) => <Ball key={i} s={0.035} p={[-8.13, 2.36 + Math.cos((i / 24) * 8 * Math.PI) * 0.08, -20.4 + (i / 24) * 7.04]} c={["#ffe9a8", "#e2b795", "#b8e8ff", "#efe7d6"][i % 4]} glow={1} seg={8} />)}</Batch>;
}

/** Stars and hearts turning slowly over the rug. */
function Mobile() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => { ref.current!.rotation.y = clock.elapsedTime * 0.25; });
  return (
    <group ref={ref} position={[-3.7, 2.45, -17]}>
      <Ring s={[0.45, 0.012]} r={[Math.PI / 2, 0, 0]} c="#e4e9f7" {...chrome} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.047, d = 0.2 + (i % 3) * 0.12; return <group key={i} position={[Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45]}><Cyl s={[0.003, 0.003, d]} p={[0, -d / 2, 0]} c="#ffffff" seg={4} />{i % 2 ? <Ball s={0.05} p={[0, -d - 0.05, 0]} c="#c98a6c" /> : <Star s={0.09} d={0.03} p={[0, -d - 0.06, 0]} c="#ffe27a" glow={0.35} />}</group>; })}
    </group>
  );
}
