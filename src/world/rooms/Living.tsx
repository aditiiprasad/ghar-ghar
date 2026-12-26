"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGame } from "@/store/game";
import { useRadio } from "@/store/radio";
import { runtime } from "@/store/runtime";
import { useInteractable } from "@/systems/interactions";
import { eat, sit } from "@/systems/routines";
import { sfx } from "@/systems/audio/engine";
import { useParty } from "@/store/party";
import { Tome } from "../decor/Bookcase";
import { Gallery } from "../decor/Pictures";
import { Television, watchTv, type TvPlace } from "../decor/Television";
import { WallClock } from "../decor/WallClock";
import { OnWall } from "../house/Walls";
import { Batch } from "../lib/Batch";
import { brass, cloth, honey, sheesham, teak } from "../lib/finishes";
import { chrome, mat } from "../lib/materials";
import { Ball, Box, Cyl, Loft, Plane, Ring, Strand } from "../lib/primitives";
import { paint, sign, tex } from "../lib/textures";
import { poster } from "../lib/art";
import { PotPlant } from "../outdoors/plants";
import { block, Frame, Room } from "./kit";
import { Bar, barSolid } from "./living/Bar";
import { Basin, basinSolid } from "./living/Basin";
import { Parrot, parrotSolid } from "./living/Parrot";
import { PartyLights } from "./living/PartyLights";
import { Playstation, playstationSolid } from "./living/Playstation";
import { Telephone } from "./living/Telephone";
import { CarvedSofa, CoffeeTable, DiningSet, TvUnit } from "./living/furniture";

/** The set stands on the kitchen wall and looks across the room at the sofa. */
const TV: [number, number, number] = [-2.2, 1.12, -2.7];
const SOFA: [number, number] = [-7.52, -2.7];
const TABLE: [number, number] = [-3.95, -9.25];

const place: TvPlace = { room: "living", at: TV, seat: [SOFA[0] + 0.12, 0.46, SOFA[1]], turn: Math.PI / 2, exit: [-6.75, -1.25] };
const watch = () => watchTv(place);

/** Living and dining room: TV corner by the front door, dining table and bar at the back, basin by the washroom. */
export default function Living() {
  useInteractable({ id: "radio", label: () => (useRadio.getState().on ? "Tune the radio" : "Turn on the radio"), at: [-5.6, 1.62, -12.75], radius: 1.5, action: () => { if (!useRadio.getState().on) useRadio.getState().power(); useGame.getState().open({ type: "radio" }); } });
  useInteractable({ id: "tv", label: "Watch TV", at: [-2.45, 1.75, TV[2]], radius: 1.5, action: watch });
  useInteractable({ id: "sofa", label: "Sink into the sofa", at: [-7.2, 1.05, SOFA[1]], radius: 1.45, action: watch });
  useInteractable({ id: "snacks", label: "Steal a snack", at: [-6.1, 0.75, -2.35], radius: 1.0, action: () => eat({ id: "popcorn", name: "Popcorn", emoji: "🍿", fill: 8, energy: 2, color: "#ffeeb0", shape: "bowl", line: "one more. ok, two more." }) });
  useInteractable({ id: "dining", label: "Sit at the table", at: [TABLE[0], 1.05, TABLE[1]], radius: 1.6, action: () => { sit("dining", [TABLE[0] + 0.86, 0.47, TABLE[1] - 0.42], -Math.PI / 2, [TABLE[0] + 1.6, TABLE[1] - 0.42], { cam: { yaw: 0.7, pitch: 0.32, dist: 3.5 } }); useGame.getState().say("dinner is in the kitchen. ambience is here."); } });
  useInteractable({ id: "paintings", label: "Look at the paintings", at: [-6.55, 1.95, -12.9], radius: 1.1, action: () => useGame.getState().say("painted all three myself. during lockdown") });
  useInteractable({ id: "lava", label: "Stare at the lava lamp", at: [1.8, 1.45, -8.2], radius: 1.0, action: () => useGame.getState().say("it's just async blobs.") });
  useInteractable({ id: "clock", label: "Check the time", at: [-4.2, 2.3, -12.95], radius: 1.0, action: () => { const h = Math.floor(runtime.hour), m = Math.floor((runtime.hour % 1) * 60); useGame.getState().say(`${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}. ${h < 5 || h > 22 ? "go to sleep." : h < 12 ? "chai o'clock." : h < 17 ? "productive hours, allegedly." : "golden hour!"}`); } });

  return (
    <Room id="living" solid={[
      block(SOFA[0], SOFA[1], 0.86, 2.3), block(-6.1, SOFA[1], 0.62, 1.1), block(TV[0] + 0.02, TV[2], 0.56, 2.3), block(-6.25, -4.68, 0.78, 0.72),
      block(-5.6, -12.8, 1.9, 0.55), block(...TABLE, 1.15, 2.0), block(TABLE[0] + 0.86, TABLE[1] + 0.42, 0.45, 0.45), block(TABLE[0] + 0.86, TABLE[1] - 0.42, 0.45, 0.45), block(TABLE[0] - 0.86, TABLE[1] + 0.42, 0.45, 0.45), block(TABLE[0] - 0.86, TABLE[1] - 0.42, 0.45, 0.45), block(TABLE[0], TABLE[1] + 1.22, 0.45, 0.45), block(TABLE[0], TABLE[1] - 1.22, 0.45, 0.45),
      block(1.8, -8.2, 0.42, 0.9), block(-7.8, -12.7, 0.6, 0.6), block(-7.85, -0.55, 0.5, 0.5), block(-2.34, -0.32, 0.85, 0.36), ...barSolid, ...basinSolid, ...parrotSolid, ...playstationSolid,
      block(-7.85, -4.75, 0.35, 0.35), block(-5.05, -4.6, 0.42, 0.42),
    ]}>
      <Batch>
        <Plane s={[2.1, 3.1]} p={[-6.02, 0.014, -2.7]} r={[-Math.PI / 2, 0, 0]} map={tex.persian()} rough={1} />
        <group position={[SOFA[0], 0, SOFA[1]]} rotation={[0, Math.PI / 2, 0]}><CarvedSofa w={2.2} /></group>
        <group position={[-6.25, 0, -4.68]} rotation={[0, 0.12, 0]}><CarvedSofa w={0.78} /></group>
        <group position={[-6.1, 0, SOFA[1]]} rotation={[0, Math.PI / 2, 0]}><CoffeeTable /></group>
        <group position={[TABLE[0], 0, TABLE[1]]}><DiningSet /></group>
        <group position={[-1.86, 0, TV[2]]} rotation={[0, Math.PI, 0]}><TvUnit /></group>
        {/* radio cabinet */}
        <group position={[-5.6, 0, -12.8]}>
          <Box s={[1.9, 0.72, 0.5]} b={0.02} p={[0, 0.44, 0]} {...teak()} />
          {[-0.47, 0.47].map((x) => <group key={x}><Box s={[0.86, 0.56, 0.03]} p={[x, 0.44, 0.25]} {...honey()} /><Ball s={0.022} p={[x * 0.25, 0.46, 0.28]} {...brass} /></group>)}
          {[-0.8, 0.8].map((x) => [-0.15, 0.15].map((z) => <Cyl key={`${x}${z}`} s={[0.03, 0.02, 0.12]} p={[x, 0.05, z]} {...sheesham()} />))}
          {[3, 9, 16, 11, 19].map((b, i) => <Tome key={b} i={b} p={[0.63 + i * 0.05, 0.8, 0.02]} h={0.19 + (i % 3) * 0.02} t={0.044} d={0.15} lean={i === 4 ? 0.14 : 0} />)}
          <PotPlant p={[-0.76, 0.8, 0]} k={0.62} pot="#b5673f" />
        </group>
        {/* side console: lava lamp and the telephone */}
        <group position={[1.82, 0, -8.2]} rotation={[0, -Math.PI / 2, 0]}>
          <Box s={[0.9, 0.04, 0.36]} b={0.012} p={[0, 0.76, 0]} {...teak()} /><Box s={[0.82, 0.12, 0.32]} b={0.01} p={[0, 0.68, 0]} {...honey()} /><Box s={[0.78, 0.03, 0.3]} p={[0, 0.2, 0]} {...teak()} /><Ball s={0.016} p={[0, 0.68, 0.17]} {...brass} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cyl key={i} s={[0.024, 0.016, 0.74]} p={[a * 0.4, 0.37, b * 0.14]} {...teak()} seg={10} />)}
          <Tome i={7} flat p={[-0.22, 0.216, 0.02]} /><Tome i={12} flat p={[-0.2, 0.262, 0.02]} turn={0.1} /><Loft rings={[[0, 0.1, 0.08], [0.13, 0.13, 0.1], [0.14, 0.12, 0.09], [0.02, 0.08, 0.07]]} p={[0.2, 0.215, 0]} c="#c09a68" rough={1} />
          <Cyl s={[0.075, 0.105, 0.13]} p={[0.2, 0.845, 0]} {...brass} /><Cyl s={[0.042, 0.066, 0.08]} p={[0.2, 1.29, 0]} {...brass} />
        </group>
        {/* shoes and bags just inside the front door */}
        <group position={[-2.34, 0, -0.32]} rotation={[0, Math.PI, 0]}>
          {[0.14, 0.42].map((y) => <Box key={y} s={[0.82, 0.03, 0.32]} p={[0, y, 0]} {...teak()} />)}{[-0.4, 0.4].map((x) => <Box key={x} s={[0.03, 0.5, 0.32]} p={[x, 0.25, 0]} {...teak()} />)}
          {([[-0.24, 0.155, "#eadfd8"], [0.02, 0.155, "#7f8a80"], [0.26, 0.155, "#3a3230"], [-0.14, 0.435, "#b5673f"], [0.18, 0.435, "#e7dcc6"]] as const).map(([x, y, c], i) => [-0.05, 0.05].map((o) => <Ball key={`${i}${o}`} s={0.055} k={[0.72, 0.7, 2]} p={[x + o, y + 0.03, 0]} c={c} rough={0.6} />))}
        </group>
        <PotPlant p={[-7.8, 0, -12.65]} k={1.75} pot="#b5673f" />
        <PotPlant p={[-7.85, 0, -0.55]} k={1.4} pot="#6f7f5b" />
        <Cyl s={[0.008, 0.008, 0.3]} p={[-5.6, 2.62, -9.2]} c="#e8dcc4" />
        {/* reading corner: a pleated lamp, a cane stool with somebody's magazine */}
        <group position={[-7.85, 0, -4.75]}><Cyl s={[0.15, 0.17, 0.03]} p={[0, 0.015, 0]} {...brass} seg={26} /><Cyl s={[0.012, 0.012, 1.4]} p={[0, 0.72, 0]} {...brass} seg={10} /><Loft rings={[[1.38, 0.25, 0.25], [1.42, 0.245, 0.245], [1.7, 0.13, 0.13]]} seg={30} map={tex.stripes("#f3dfb4", "#e6c98e", 34, true)} glow={0.55} rough={1} side={THREE.DoubleSide} /><Strand pts={[[0.08, 1.38, 0.05], [0.082, 1.28, 0.05], [0.08, 1.22, 0.05]]} w={0.004} c="#b98f4c" /></group>
        <group position={[-5.05, 0, -4.6]}><Loft rings={[[0, 0.2, 0.2], [0.02, 0.21, 0.21], [0.2, 0.13, 0.13], [0.38, 0.2, 0.2], [0.4, 0.21, 0.21]]} seg={24} map={tex.stripes("#d3a868", "#a9773c", 30, true)} rough={1} /><Cyl s={[0.21, 0.21, 0.045]} p={[0, 0.42, 0]} {...cloth(tex.blockPrint("#b5482f", "#f0d9a4", "#3f6b63"))} seg={26} /><Box s={[0.17, 0.008, 0.22]} b={0} p={[0.01, 0.447, 0]} r={[0, 0.4, 0]} c="#e0a92e" rough={0.4} /><Cyl s={[0.032, 0.026, 0.07]} p={[-0.09, 0.485, 0.08]} c="#f7efe0" rough={0.3} /></group>
        {/* carrom board and a cricket bat, waiting for Sunday */}
        <group position={[-1.99, 0.37, -4.62]} rotation={[0, -Math.PI / 2, 0]}><group rotation={[-0.16, 0, 0]}><Box s={[0.74, 0.74, 0.035]} b={0.008} c="#2f1d14" rough={0.4} /><Plane s={[0.66, 0.66]} p={[0, 0, 0.019]} map={carrom()} rough={0.35} /></group></group>
        <group position={[-1.98, 0, -5.03]} rotation={[0.1, 0, -0.17]}><Box s={[0.05, 0.56, 0.11]} b={0.016} p={[0, 0.3, 0]} c="#e3c48d" rough={0.7} /><Cyl s={[0.014, 0.016, 0.3]} p={[0, 0.71, 0]} c="#c23a2e" rough={0.9} seg={10} /><Box s={[0.052, 0.1, 0.112]} b={0.01} p={[0, 0.44, 0]} c="#3a62a8" rough={0.6} /></group>
        {/* cane shade over the dining table, a rug under it */}
        <Cyl s={[0.004, 0.004, 0.5]} p={[TABLE[0], 2.5, TABLE[1]]} c="#3b241a" seg={6} /><Loft rings={[[1.98, 0.27, 0.27], [2.0, 0.265, 0.265], [2.14, 0.2, 0.2], [2.25, 0.05, 0.05]]} seg={30} p={[TABLE[0], 0, TABLE[1]]} map={tex.stripes("#cf9f5e", "#9c6b34", 40, true)} rough={1} side={THREE.DoubleSide} /><Ball s={0.06} p={[TABLE[0], 2.04, TABLE[1]]} c="#ffe0a3" glow={1.1} />
        <Plane s={[2.7, 3.3]} p={[TABLE[0], 0.012, TABLE[1]]} r={[-Math.PI / 2, 0, 0]} map={tex.persian()} rough={1} />
      </Batch>
      <OnWall id="mid-bed"><Batch>
        <Frame p={[-2.85, 2.02, -13.01]} s={[0.42, 0.28]} map={sign("oneday", 384, 256, { bg: "#f3e2bd", fg: "#8a3f28", lines: ["one day", "at a time"], size: 72, font: "display" })} frame="#5e3d2a" />
      </Batch><WallClock p={[-4.2, 2.1, -13.04]} />
        {/* little shelf of travel souvenirs between the two doors */}
        <Batch><group position={[-0.34, 1.42, -12.95]}>
          <Box s={[0.95, 0.03, 0.18]} b={0.008} {...teak()} />{[-0.36, 0.36].map((x) => <Box key={x} s={[0.025, 0.1, 0.13]} b={0.008} p={[x, -0.06, -0.01]} {...sheesham()} />)}
          {/* brass elephant */}
          <group position={[-0.31, 0.015, 0]}><Ball s={0.05} k={[1.25, 0.9, 0.8]} p={[0, 0.085, 0]} {...brass} /><Ball s={0.032} p={[0.066, 0.105, 0]} {...brass} /><Strand pts={[[0.09, 0.1, 0], [0.108, 0.06, 0], [0.104, 0.03, 0], [0.118, 0.018, 0]]} w={0.01} taper={0.5} {...brass} />{[-0.035, 0.035].flatMap((x) => [-0.02, 0.02].map((z) => <Cyl key={`${x}${z}`} s={[0.013, 0.014, 0.05]} p={[x, 0.025, z]} {...brass} seg={8} />))}<Box s={[0.05, 0.012, 0.075]} b={0.004} p={[-0.005, 0.127, 0]} c="#a5301f" /></group>
          {/* nesting dolls */}
          {[[-0.12, 1, "#c23a2e"], [-0.03, 0.78, "#2f6f63"], [0.04, 0.58, "#e0a92e"]].map(([x, k, c]) => <group key={x as number} position={[x as number, 0.015, 0]} scale={k as number}><Loft rings={[[0, 0.035, 0.035], [0.05, 0.047, 0.047], [0.09, 0.033, 0.033], [0.13, 0.033, 0.033], [0.155, 0.012, 0.012]]} c={c as string} rough={0.25} /><Ball s={0.024} k={[1, 1, 0.5]} p={[0, 0.118, 0.022]} c="#f3d2b0" rough={0.5} /></group>)}
          <Tome i={5} p={[0.16, 0.015, 0]} h={0.2} t={0.035} d={0.14} /><Tome i={14} p={[0.2, 0.015, 0]} h={0.18} t={0.035} d={0.14} /><Tome i={22} p={[0.245, 0.015, 0]} h={0.19} t={0.04} d={0.14} lean={0.18} /><PotPlant p={[0.39, 0.015, 0]} k={0.36} pot="#e6d3b5" />
        </group></Batch></OnWall>
      {/* block-printed wall hanging on a rod, with tassels */}
      <OnWall id="kitchen-north"><Batch><group position={[-1.08, 0, -5.33]} rotation={[0, Math.PI, 0]}>
        <Cyl s={[0.012, 0.012, 0.92]} p={[0, 2.22, 0.02]} r={[0, 0, Math.PI / 2]} {...brass} seg={10} /><Plane s={[0.8, 1.15]} p={[0, 1.63, 0.015]} map={tex.blockPrint("#f0dfbd", "#a4452c", "#2f6b66")} rough={1} /><Box s={[0.8, 0.05, 0.012]} b={0.004} p={[0, 1.04, 0.015]} c="#a4452c" rough={1} />{Array.from({ length: 9 }, (_, i) => <Cyl key={i} s={[0.008, 0.016, 0.09]} p={[-0.36 + i * 0.09, 0.975, 0.015]} c={i % 2 ? "#e0a92e" : "#a4452c"} rough={1} seg={8} />)}
      </group></Batch></OnWall>
      <OnWall id="front-living"><Batch>
        <group position={[-2.34, 1.6, -0.12]} rotation={[0, Math.PI, 0]}><Box s={[0.8, 0.09, 0.03]} {...teak()} />{[-0.3, -0.1, 0.1, 0.3].map((x, i) => <group key={x} position={[x, 0, 0.04]}><Ball s={0.02} {...brass} />{i === 0 && <><Loft rings={[[-0.62, 0.17, 0.05], [-0.3, 0.15, 0.06], [-0.26, 0.13, 0.05], [-0.255, 0.12, 0.04]]} c="#d9c7a3" rough={1} /><Strand pts={[[-0.1, -0.3, 0.02], [-0.03, -0.05, 0.02], [0, 0.02, 0.03], [0.03, -0.05, 0.02], [0.1, -0.3, 0.02]]} w={0.01} c="#b99f72" /></>}{i === 2 && <><Cyl s={[0.012, 0.012, 0.75]} p={[0.02, -0.42, 0.02]} c="#3a2a22" seg={8} /><Loft rings={[[-0.05, 0.02, 0.02], [-0.2, 0.05, 0.05], [-0.6, 0.012, 0.012]]} p={[0.02, -0.08, 0.02]} c="#b3302a" rough={0.6} /></>}</group>)}</group>
      </Batch></OnWall>
      {/* her three paintings, one row above the radio, all in the same frame */}
      <Gallery id="living-north" wall="mid-bed" room="living" p={[0, 0, -13.03]} pics={[
        { id: "mr-bean", at: [-6.29, 1.95], w: 0.6, style: "teak" }, { id: "hat-lady", at: [-5.51, 1.95], w: 0.51, style: "teak" }, { id: "cat-eye", at: [-4.86, 1.95], w: 0.38, style: "teak" },
      ]} />
      <OnWall id="mid-bed"><Batch>{[-6.29, -5.51, -4.86].map((x) => <group key={x} position={[x, 2.36, -12.97]}><Cyl s={[0.013, 0.013, 0.34]} r={[0, 0, Math.PI / 2]} {...brass} seg={8} /><Box s={[0.3, 0.008, 0.02]} b={0} p={[0, -0.012, 0]} c="#fff1cf" glow={0.9} /></group>)}</Batch></OnWall>
      {/* one calm line of travel photos on the long wall between the sofa and the bar */}
      <Gallery id="living-west" wall="west-living" room="living" p={[-8.19, 0, 0]} r={[0, Math.PI / 2, 0]} prompt={{ at: [-7.95, 1.7, -6.2], radius: 1.3 }} pics={[
        { id: "ganga", at: [4.86, 1.66], w: 0.4, style: "dark" }, { id: "howrah", at: [5.49, 1.66], w: 0.5, style: "dark" }, { id: "mirik", at: [6.3, 1.66], w: 0.76, style: "dark" }, { id: "darjeeling", at: [7.1, 1.66], w: 0.48, style: "dark" }, { id: "humayun", at: [7.71, 1.66], w: 0.4, style: "dark" },
      ]} />
      {/* three small ones on the way to the basin */}
      <Gallery id="living-east" wall="living-east" room="living" p={[2.03, 0, 0]} r={[0, -Math.PI / 2, 0]} prompt={{ at: [1.85, 1.75, -8.7], radius: 0.9 }} pics={[
        { id: "tea-garden", at: [-8.92, 1.72], w: 0.27, style: "honey" }, { id: "green-corner", at: [-8.35, 1.72], w: 0.52, style: "honey" }, { id: "balcony", at: [-7.77, 1.72], w: 0.31, style: "honey" },
      ]} />
      <OnWall id="kitchen-west"><Batch><Frame p={[-1.88, 1.7, -4.55]} r={[0, -Math.PI / 2, 0]} s={[0.5, 0.66]} map={poster("music")} frame="#5e3d2a" /></Batch></OnWall>
      <Bar /><Basin /><Television {...place} /><Radio /><Parrot /><LavaLamp /><Disco /><PartyLights /><Playstation /><Telephone />
    </Room>
  );
}

const carrom = () => paint("carrom", 512, 512, (c, w) => {
  c.fillStyle = "#e6c48c"; c.fillRect(0, 0, w, w); c.strokeStyle = "#2a1a12"; c.lineWidth = 4; c.strokeRect(86, 86, w - 172, w - 172); c.strokeRect(104, 104, w - 208, w - 208);
  for (const x of [34, w - 34]) for (const y of [34, w - 34]) { c.fillStyle = "#17110e"; c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill(); } for (const x of [95, w - 95]) for (const y of [95, w - 95]) { c.fillStyle = "#b3202a"; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); }
  c.beginPath(); c.arc(w / 2, w / 2, 62, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#17110e" : "#f6ead0"; c.beginPath(); c.arc(w / 2 + Math.sin(i * 0.785) * 32, w / 2 + Math.cos(i * 0.785) * 32, 14, 0, 7); c.fill(); c.stroke(); } c.fillStyle = "#c22f3a"; c.beginPath(); c.arc(w / 2, w / 2, 14, 0, 7); c.fill();
});

function Radio() {
  const { on, playing } = useRadio();
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const cones = useRef<(THREE.Group | null)[]>([]);
  const body = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const live = on && playing, t = clock.elapsedTime;
    let level = 0;
    bars.current.forEach((b, i) => {
      if (!b) return;
      // The previews cannot be analysed from the page, so the bars are choreographed.
      const v = !live ? 0.06 : 0.35 + 0.3 * Math.sin(t * (6 + i * 1.3) + i * 2) + 0.25 * Math.sin(t * 11 + i);
      level += v / 9;
      b.scale.y += (Math.max(0.06, v) - b.scale.y) * 0.4;
    });
    cones.current.forEach((c) => c?.scale.setScalar(1 + (live ? level * 0.14 : 0)));
    body.current!.position.y = 0.81 + (live ? Math.abs(Math.sin(t * 6)) * 0.008 : 0);
  });
  return (
    <group ref={body} position={[-5.6, 0.81, -12.75]}>
      <Batch>
        <Box s={[1.0, 0.44, 0.24]} b={0.07} p={[0, 0.24, 0]} c="#b5482f" rough={0.25} metal={0.05} />
        <Box s={[0.94, 0.04, 0.2]} p={[0, 0.03, 0]} c="#d6dcf0" {...chrome} />
        <Strand pts={[[-0.38, 0.44, 0], [-0.32, 0.58, 0], [0, 0.61, 0], [0.32, 0.58, 0], [0.38, 0.44, 0]]} w={0.02} c="#e4e9f7" {...chrome} />
        <Box s={[0.32, 0.15, 0.02]} p={[0, 0.34, 0.12]} c="#2b1f1a" rough={0.15} />
        <Box s={[0.32, 0.11, 0.02]} p={[0, 0.16, 0.12]} c="#efe0c2" rough={0.4} />
        {[-0.11, -0.04, 0.04, 0.11].map((x) => <Box key={x} s={[0.05, 0.03, 0.03]} p={[x, 0.445, 0.07]} c="#ffffff" />)}
        <Cyl s={[0.006, 0.006, 0.55]} p={[0.55, 0.62, -0.05]} r={[0, 0, -0.5]} c="#e4e9f7" {...chrome} />
      </Batch>
      {[-0.33, 0.33].map((x, i) => (
        <group key={x} ref={(g) => { cones.current[i] = g; }} position={[x, 0.24, 0.118]}>
          <Cyl s={[0.15, 0.15, 0.03]} r={[Math.PI / 2, 0, 0]} c="#e4e9f7" {...chrome} seg={28} /><Cyl s={[0.125, 0.125, 0.04]} r={[Math.PI / 2, 0, 0]} c="#2b1f1a" seg={28} /><Ball s={0.05} k={[1, 1, 0.5]} p={[0, 0, 0.02]} c="#c79a4b" {...chrome} />
        </group>
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} ref={(m) => { bars.current[i] = m; if (m) m.geometry.boundingSphere ?? m.geometry.computeBoundingSphere(); }} position={[-0.128 + i * 0.032, 0.275, 0.134]} material={mat(["#ffd98a", "#f0a35e", "#ffe9b8"][i % 3], { glow: on ? 1 : 0.1 })} geometry={barGeo()} scale={[1, 0.06, 1]} />
      ))}
    </group>
  );
}
let bar: THREE.BufferGeometry | null = null;
const barGeo = () => (bar ??= new THREE.BoxGeometry(0.022, 0.125, 0.006).translate(0, 0.0625, 0));

function LavaLamp() {
  const blobs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => blobs.current.forEach((b, i) => { if (b) { const t = clock.elapsedTime * (0.35 + i * 0.09) + i * 2; b.position.y = 1.17 + Math.sin(t) * 0.15; const k = 1 + Math.cos(t) * 0.25; b.scale.set(k, 1.4 - k * 0.3, k); } }));
  return (
    <group position={[1.82, -0.1, -8.0]}>
      <Cyl s={[0.055, 0.092, 0.42]} p={[0, 1.18, 0]} c="#f3c9a0" opacity={0.4} glow={0.35} rough={0.05} />
      {[0, 1, 2].map((i) => <group key={i} ref={(g) => { blobs.current[i] = g; }}><Ball s={0.034 + i * 0.007} c="#e8743c" glow={0.9} sh={false} /></group>)}
    </group>
  );
}

function Disco() {
  const ref = useRef<THREE.Mesh>(null);
  const on = useRadio((s) => s.on && s.playing), tipsy = useGame((s) => s.activity?.id === "tipsy"), party = useParty((s) => s.phase === "on") || tipsy;
  const g = useMemo(() => new THREE.IcosahedronGeometry(0.2, 3), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#dfe6fb", metalness: 1, roughness: 0.12, flatShading: true }), []);
  useFrame((_, dt) => { ref.current!.rotation.y += dt * (party ? 4 : on ? 1.6 : 0.15); });
  return <mesh ref={ref} geometry={g} material={m} position={[-5.6, 2.3, -9.2]} castShadow />;
}
