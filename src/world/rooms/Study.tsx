"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { awards } from "@/config/profile";
import { projects, type Project } from "@/config/projects";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { sit } from "@/systems/routines";
import { OnWall } from "../house/Walls";
import { Batch } from "../lib/Batch";
import { certificate, label, projectArt } from "../lib/art";
import { chrome } from "../lib/materials";
import { Ball, Box, Cyl, Loft, Plane, Ring, Star, Strand } from "../lib/primitives";
import { font, paint, sign, tex } from "../lib/textures";
import { PotPlant } from "../outdoors/plants";
import { brass, glass, honey, laminate, sheesham, steel, teak, walnut } from "../lib/finishes";
import { block, Frame, Room, usePhoto } from "./kit";
import { ArtCorner, artSolid } from "./study/ArtCorner";
import { Library, LIB_D } from "./study/Library";
import { SkillsCupboard } from "./study/SkillsCupboard";

/** Six frames in one row on the west wall, opposite the library. */
const slots = projects.map((_, i) => ({ z: -20.05 + i * 1.22, x: 0.05, rot: Math.PI / 2, wall: "bed-study" }));

/** The professional life, disguised as a study. */
export default function Study() {
  const g = () => useGame.getState();
  useInteractable({
    id: "laptop", label: "Use the laptop", at: [5.2, 1.45, -20.2], radius: 1.6,
    action: () => { sfx("type"); sit("desk", [5.2, 0.48, -19.55], Math.PI, [4.3, -19], { pose: "type", face: "neutral", cam: { yaw: 0.35, pitch: 0.42, dist: 2.3 } }); g().open({ type: "laptop" }); },
  });
  useInteractable({ id: "awards", label: "Awards & Achievements", at: [3.9, 1.35, -13.5], radius: 1.7, action: () => g().open({ type: "awards" }) });
  for (const [i, z] of [-19.7, -17, -14.4].entries()) useInteractable({ id: `books-${i}`, label: "Browse the library", at: [7.8, 1.55, z], radius: 1.45, action: () => { sfx("grass"); g().open({ type: "books" }); } }); // eslint-disable-line react-hooks/rules-of-hooks
  return (
    <Room id="study" solid={[block(5.2, -20.35, 2.5, 0.8), block(5.2, -19.4, 0.45, 0.3), block(6.95, -20.5, 0.98, 0.62), block(3.9, -13.4, 2.7, 0.45), block(8.05, -17, 0.5, 7.7), block(7.95, -17, 0.75, 1.5), block(7.68, -19.25, 0.3, 0.45), block(5.75, -13.5, 0.42, 0.42), ...artSolid]}>
      {projects.map((p, i) => <Painting key={p.id} project={p} slot={slots[i]} />)}
      <Batch>
        <Plane s={[2.4, 3.4]} p={[3.9, 0.013, -17]} r={[-Math.PI / 2, 0, 0]} map={tex.persian()} rough={1} />
        {/* desk */}
        <group position={[5.2, 0, -20.35]}>
          <Box s={[2.5, 0.05, 0.78]} b={0.012} p={[0, 0.75, 0]} {...walnut()} /><Box s={[0.56, 0.68, 0.68]} b={0.012} p={[0.92, 0.38, 0]} {...teak()} />{[0.18, 0.4, 0.6].map((y) => <Box key={y} s={[0.16, 0.022, 0.02]} p={[0.92, y, 0.35]} c="#e4e9f7" {...chrome} />)}
          {[[-1.15, 0.3], [-1.15, -0.3]].map(([x, z], i) => <Cyl key={i} s={[0.03, 0.02, 0.72]} p={[x, 0.36, z]} {...teak()} />)}
          {/* laptop */}
          <Box s={[0.44, 0.022, 0.3]} b={0.01} p={[0, 0.79, 0.12]} c="#f2f4fb" rough={0.25} metal={0.4} /><Box s={[0.38, 0.004, 0.14]} b={0} p={[0, 0.803, 0.09]} c="#4a3a30" />
          <group position={[0, 0.8, -0.03]} rotation={[-0.28, 0, 0]}><Box s={[0.44, 0.3, 0.016]} b={0.007} p={[0, 0.15, 0]} c="#e2b795" rough={0.2} /><Plane s={[0.4, 0.26]} p={[0, 0.152, 0.01]} map={laptopArt()} glow={0.75} /></group>
          {/* the family computer and its radio */}
          <group position={[-0.78, 0.775, -0.12]} rotation={[0, 0.28, 0]}><Cyl s={[0.13, 0.14, 0.018]} p={[0, 0.01, 0]} c="#1b1817" rough={0.25} seg={28} /><Box s={[0.05, 0.12, 0.03]} b={0.006} p={[0, 0.08, -0.02]} c="#1b1817" rough={0.25} /><Box s={[0.56, 0.35, 0.035]} b={0.01} p={[0, 0.29, 0]} c="#1b1817" rough={0.2} /><Plane s={[0.52, 0.3]} p={[0, 0.297, 0.0185]} map={sign("crt", 512, 300, { bg: "#16232b", fg: "#8fe3c4", lines: ["> hello", "> world_"], size: 64 })} glow={0.55} /></group>
          <group position={[-1.12, 0.775, 0.02]} rotation={[0, 0.3, 0]}><Box s={[0.15, 0.17, 0.08]} b={0.012} p={[0, 0.085, 0]} c="#d8d0b4" rough={0.5} /><Cyl s={[0.045, 0.045, 0.006]} p={[0, 0.07, 0.042]} r={[Math.PI / 2, 0, 0]} c="#a89f80" /><Box s={[0.1, 0.02, 0.004]} b={0} p={[0, 0.14, 0.041]} c="#3a3230" /></group>
          <Cyl s={[0.045, 0.04, 0.095]} p={[0.36, 0.825, 0.18]} c="#e2b795" rough={0.25} /><Box s={[0.09, 0.1, 0.09]} b={0.004} p={[0.62, 0.825, -0.1]} c="#3a2a22" rough={0.5} />{[0, 1, 2, 3].map((i) => <Cyl key={i} s={[0.005, 0.005, 0.18]} p={[0.6 + i * 0.014, 0.93, -0.1]} r={[0.1 * i - 0.15, 0, 0.1 * i - 0.15]} c={["#c67f5e", "#ffe27a", "#3f8fb5", "#6f9a4e"][i]} seg={6} />)}
          {[0, 1, 2].map((i) => <Box key={i} s={[0.21, 0.016, 0.28]} b={0.002} p={[0.98, 0.786 + i * 0.017, 0.02]} r={[0, 0.15 - i * 0.12, 0]} c={["#f3efe2", "#3f6b63", "#c9a870"][i]} />)}
          <Ball s={0.032} k={[1, 0.8, 1.3]} p={[0.62, 0.803, 0.22]} c="#ffd83d" /><Ball s={0.023} p={[0.62, 0.84, 0.25]} c="#ffd83d" />
        </group>
        {/* two slatted chairs, like the ones at home */}
        <Chair p={[5.2, -19.52]} r={0} /><Chair p={[4.28, -19.62]} r={0.22} />
        <PotPlant p={[5.75, 0, -13.5]} k={1.2} pot="#b5673f" />
      </Batch>
      <OnWall id="east-study"><group position={[8.27 - LIB_D / 2, 0, -17]} rotation={[0, -Math.PI / 2, 0]}><Library /><JustAGirl /></group></OnWall>
      <OnWall id="north-study"><DeskUnit /><SkillsCupboard /></OnWall>
      <ArtCorner />
      <OnWall id="mid-wash"><Trophies /></OnWall>
    </Room>
  );
}

/** A little enamel sign hung on ribbon from the shelf edge. */
function JustAGirl() {
  return (
    <Batch><group position={[2.25, 1.55, LIB_D / 2 + 0.02]} rotation={[0, 0, -0.035]}>
      {[-1, 1].map((k) => <Strand key={k} pts={[[k * 0.13, 0.07, 0], [k * 0.06, 0.17, -0.004], [0, 0.235, -0.008]]} w={0.004} c="#b5482f" />)}<Ball s={0.011} p={[0, 0.235, -0.006]} {...brass} />
      <Box s={[0.4, 0.16, 0.012]} b={0.005} c="#f8ead2" rough={0.35} /><Plane s={[0.385, 0.146]} p={[0, 0, 0.0075]} map={sign("just-a-girl", 640, 242, { bg: "#f8ead2", fg: "#a8412a", lines: ["I'm just a girl."], size: 78, font: "display", border: "#d99a7c" })} rough={0.4} />
    </group></Batch>
  );
}

/** The chairs around the family desk: dark wood, tall slats, a printed cushion. */
function Chair({ p, r }: { p: [number, number]; r: number }) {
  const w = sheesham();
  return (
    <group position={[p[0], 0, p[1]]} rotation={[0, r, 0]}>
      <Box s={[0.46, 0.04, 0.44]} b={0.008} p={[0, 0.42, 0]} {...w} /><Box s={[0.42, 0.045, 0.4]} b={0.02} p={[0, 0.455, 0]} c="#8a6a4e" rough={1} />
      {[[-0.2, -0.19], [0.2, -0.19]].map(([x, z], i) => <Box key={i} s={[0.04, 0.42, 0.04]} b={0.005} p={[x, 0.21, z]} {...w} />)}{[-0.2, 0.2].map((x) => <Box key={x} s={[0.042, 0.98, 0.042]} b={0.006} p={[x, 0.49, 0.215]} r={[0.05, 0, 0]} {...w} />)}
      <Box s={[0.48, 0.09, 0.035]} b={0.012} p={[0, 0.95, 0.238]} r={[0.05, 0, 0]} {...w} /><Box s={[0.4, 0.04, 0.03]} b={0.006} p={[0, 0.56, 0.22]} r={[0.05, 0, 0]} {...w} />{[-0.14, -0.084, -0.028, 0.028, 0.084, 0.14].map((x) => <Box key={x} s={[0.022, 0.36, 0.016]} b={0.003} p={[x, 0.74, 0.229]} r={[0.05, 0, 0]} {...w} />)}
    </group>
  );
}

/** Built-in unit from the real study: wood back panel, a long shelf of stacks, and two glass shelves. The tall cupboard next to it is SkillsCupboard. */
function DeskUnit() {
  const wood = laminate(), Z = -20.62;
  return (
    <Batch>
      <Box s={[2.6, 2.6, 0.03]} b={0} p={[5.2, 1.3, -20.83]} {...wood} />{[3.92, 6.44].map((x) => <Box key={x} s={[0.045, 2.6, 0.44]} b={0.005} p={[x, 1.3, Z]} {...teak()} />)}
      {[1.92, 2.58].map((y) => <Box key={y} s={[2.56, 0.04, 0.42]} b={0.005} p={[5.18, y, Z]} {...teak()} />)}<Box s={[0.03, 0.62, 0.4]} b={0.004} p={[5.2, 2.25, Z]} {...teak()} />
      {/* stacks of papers and files, a clear box, upright registers */}
      {[[4.3, 9], [5.5, 6], [6.05, 4]].map(([x, n], q) => Array.from({ length: n }, (_, i) => <Box key={`${q}${i}`} s={[0.3 - (i % 3) * 0.014, 0.018, 0.23]} b={0.002} p={[x, 1.949 + i * 0.019, Z + 0.04]} r={[0, ((i * 5) % 7) * 0.025 - 0.08, 0]} c={["#f3efe2", "#d9d2bd", "#b9573f", "#f3efe2", "#5b6f8c", "#efe6cf"][(i + q) % 6]} rough={0.95} />))}
      <Box s={[0.26, 0.14, 0.2]} b={0.015} p={[6.05, 2.09, Z + 0.04]} c="#dfe9e4" opacity={0.5} rough={0.1} /><Box s={[0.2, 0.05, 0.15]} b={0.02} p={[6.05, 2.05, Z + 0.04]} c="#4f9a5b" />
      {[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} s={[0.045, 0.3 - (i % 3) * 0.03, 0.22]} b={0.004} p={[4.72 + i * 0.05, 2.09 - (i % 3) * 0.015, Z + 0.03]} c={["#2f4f46", "#2b2624", "#8fa3b5", "#f3efe2", "#f3efe2", "#e6dcc6"][i]} rough={0.8} />)}
      {/* glass shelves */}
      {[4.3, 6.08].map((x) => <group key={x}><Box s={[0.46, 0.012, 0.18]} b={0.002} p={[x, 1.52, -20.72]} {...glass} /><Box s={[0.46, 0.014, 0.008]} b={0} p={[x, 1.52, -20.63]} c="#8fb5a6" rough={0.1} />{[-0.18, 0.18].map((o) => <Box key={o} s={[0.02, 0.03, 0.04]} b={0.003} p={[x + o, 1.51, -20.795]} {...steel} />)}</group>)}
      <Cyl s={[0.001, 0.085, 0.14]} p={[4.2, 1.597, -20.72]} c="#1f1c1b" rough={0.15} seg={3} /><Box s={[0.11, 0.14, 0.05]} b={0.004} p={[4.4, 1.597, -20.72]} r={[0, -0.2, 0]} c="#2b2624" rough={0.3} /><Box s={[0.085, 0.1, 0.004]} b={0} p={[4.394, 1.6, -20.693]} r={[0, -0.2, 0]} c="#c9cfcd" rough={0.2} metal={0.6} />
      <Box s={[0.1, 0.13, 0.05]} b={0.006} p={[5.96, 1.592, -20.72]} c="#c9cfcd" rough={0.2} metal={0.6} /><Loft rings={[[0, 0.035, 0.03], [0.04, 0.05, 0.035], [0.09, 0.02, 0.02], [0.12, 0.028, 0.026], [0.15, 0.008, 0.008]]} p={[6.16, 1.527, -20.72]} c="#a8342a" rough={0.3} />
      {/* this month, taped up */}
      <Plane s={[0.36, 0.46]} p={[5.2, 1.58, -20.813]} map={calendar()} rough={0.95} />
    </Batch>
  );
}
const calendar = () => paint("study-calendar", 288, 368, (c, w, h) => { c.fillStyle = "#f6f4ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#b5482f"; c.fillRect(24, 24, w - 48, 44); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `700 24px ${font("body")}`; c.fillText("this month", w / 2, 54); c.strokeStyle = "#b9b3a6"; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) c.strokeRect(24 + i * 34.3, 86 + j * 38, 34.3, 38); c.strokeStyle = "#2b3f7a"; c.lineWidth = 3; c.beginPath(); c.arc(24 + 34.3 * 3.5, 86 + 38 * 2.5, 15, 0, 7); c.stroke(); c.fillStyle = "#4a3f36"; c.font = `600 19px ${font("body")}`; c.fillText("ship it. then sleep.", w / 2, 320); });

const laptopArt = () => paint("laptop-screen", 320, 208, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#8fc7ff"); g.addColorStop(0.62, "#d9f0ff"); g.addColorStop(0.63, "#8fd98a"); g.addColorStop(1, "#5fb868"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "#ffffff"; c.fillRect(70, 34, 190, 122); c.fillStyle = "#c67f5e"; c.fillRect(70, 34, 190, 20); c.fillStyle = "#b7c3a3"; [70, 86, 102, 118, 134].forEach((y, i) => c.fillRect(84, y, 150 - i * 18, 8)); c.fillStyle = "#7d9678"; c.fillRect(0, h - 18, w, 18);
});

function Painting({ project, slot }: { project: Project; slot: (typeof slots)[number] }) {
  const ref = useRef<Group>(null);
  const out = Math.sign(Math.sin(slot.rot));
  useInteractable({
    id: `project-${project.id}`, label: `View "${project.name}"`, at: [slot.x + out * 0.3, 2.2, slot.z], radius: 1.25,
    action: () => {
      useGame.setState((s) => (s.seenProjects.includes(project.id) ? s : { seenProjects: [...s.seenProjects, project.id] }));
      if (useGame.getState().seenProjects.length >= projects.length) useGame.getState().unlock("curator");
      useGame.getState().open({ type: "project", id: project.id });
    },
  });
  const shot = usePhoto(project.image?.src ?? ""), w = 0.96, h = project.image ? (w * project.image.h) / project.image.w : 0.72;
  // Leans out a little when she comes close.
  useFrame((_, dt) => { const near = Math.hypot(runtime.pos.x - slot.x, runtime.pos.z - slot.z) < 1.5; const s = ref.current!.scale; s.setScalar(s.x + ((near ? 1.06 : 1) - s.x) * Math.min(1, dt * 8)); });
  return (
    <OnWall id={slot.wall}>
      <group ref={ref} position={[slot.x, 1.6, slot.z]} rotation={[0, slot.rot, 0]}>
        <Frame p={[0, 0, 0]} s={[w, h]} map={project.image ? shot : projectArt(project)} frame="#5a3422" />
        <Batch><Plane s={[0.77, 0.12]} p={[0, -h / 2 - 0.16, 0.02]} map={label(project.id, project.name)} />
        <Cyl s={[0.02, 0.02, 0.5]} p={[0, h / 2 + 0.17, 0.12]} r={[0, 0, Math.PI / 2]} {...brass} seg={8} /><Box s={[0.46, 0.012, 0.03]} p={[0, h / 2 + 0.155, 0.12]} c="#fff1cf" glow={1} />
      </Batch></group>
    </OnWall>
  );
}

/** Small keepsakes on a wooden cabinet, sharing space with books, a plant and a mug. Every one the same size. */
function Trophies() {
  return (
    <Batch><group position={[3.9, 0, -13.42]} rotation={[0, Math.PI, 0]}>
      <Box s={[2.7, 0.86, 0.4]} b={0.015} p={[0, 0.47, 0]} {...teak()} />{[-0.9, 0, 0.9].map((x) => <group key={x}><Box s={[0.82, 0.68, 0.02]} b={0.008} p={[x, 0.47, 0.205]} {...honey()} /><Ball s={0.018} p={[x, 0.66, 0.225]} {...brass} /></group>)}<Box s={[2.76, 0.035, 0.44]} b={0.01} p={[0, 0.915, 0]} {...walnut()} />
      {awards.map((a, i) => <group key={a.id} position={[-1.08 + i * 0.3 + (i > 3 ? 0.28 : 0), 0.932, (i % 2) * 0.06 - 0.02]} rotation={[0, ((i * 5) % 7) * 0.05 - 0.15, 0]} scale={1.75}><Keepsake shape={a.shape} /></group>)}
      {/* a little everyday life between them */}
      <Box s={[0.2, 0.035, 0.15]} b={0.004} p={[0.04, 0.95, 0.02]} r={[0, 0.12, 0]} c="#3f6b63" rough={0.9} /><Box s={[0.18, 0.03, 0.14]} b={0.004} p={[0.04, 0.983, 0.02]} r={[0, -0.1, 0]} c="#c9a870" rough={0.9} /><PotPlant p={[0.04, 0.998, 0.02]} k={0.36} pot="#e6d3b5" />
      {[0, 1, 2].map((i) => <Frame key={i} p={[[-0.78, 0, 0.78][i], 1.72, -0.13]} s={[0.5, 0.359]} map={certificate(i)} frame={["#6d3f26", "#4a2e20", "#6d3f26"][i]} />)}
    </group></Batch>
  );
}

function Keepsake({ shape }: { shape: (typeof awards)[number]["shape"] }) {
  const m = { c: "#b99252", rough: 0.35, metal: 0.8 };
  return (
    <>
      <Box s={[0.085, 0.028, 0.075]} b={0.004} p={[0, 0.014, 0]} {...sheesham()} />
      {shape === "cup" && <><Cyl s={[0.008, 0.02, 0.045]} p={[0, 0.05, 0]} {...m} /><Loft rings={[[0.07, 0.012, 0.012], [0.085, 0.03, 0.03], [0.135, 0.038, 0.038], [0.136, 0.033, 0.033], [0.09, 0.02, 0.02]]} {...m} />{[-1, 1].map((k) => <Ring key={k} s={[0.018, 0.004]} p={[k * 0.042, 0.11, 0]} {...m} />)}</>}
      {shape === "star" && <><Cyl s={[0.005, 0.008, 0.06]} p={[0, 0.055, 0]} {...m} /><Star s={0.036} d={0.012} p={[0, 0.112, 0]} {...m} /></>}
      {shape === "plaque" && <><Box s={[0.07, 0.1, 0.012]} b={0.004} p={[0, 0.076, 0]} r={[-0.12, 0, 0]} c="#cfdcd8" rough={0.08} /><Star s={0.014} d={0.004} p={[0, 0.095, 0.008]} {...m} /></>}
      {shape === "knight" && <><Loft rings={[[0.028, 0.028, 0.028], [0.04, 0.026, 0.026], [0.047, 0.015, 0.015], [0.085, 0.016, 0.022], [0.115, 0.014, 0.021, 0, -0.002], [0.137, 0.008, 0.012, 0, -0.002]]} {...m} /><Ball s={0.013} k={[0.85, 0.85, 1.9]} p={[0, 0.115, 0.022]} r={[0.4, 0, 0]} {...m} />{[-1, 1].map((k) => <Cyl key={k} s={[0.001, 0.005, 0.016]} p={[k * 0.006, 0.143, 0]} {...m} />)}</>}
    </>
  );
}
