"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { useInteractable } from "@/systems/interactions";
import { sit } from "@/systems/routines";
import { createMonitor } from "@/systems/tv/screen";
import { Pad } from "../../character/Character";
import { Batch } from "../../lib/Batch";
import { brass, honey, sheesham, teak, walnut } from "../../lib/finishes";
import { mat } from "../../lib/materials";
import { Ball, Box, Cyl, geo, Loft, Plane, Ring, Strand } from "../../lib/primitives";
import { font, paint, tex } from "../../lib/textures";
import { block } from "../kit";

const X = -3.45, Z = -12.82, BEAN: [number, number] = [X, -11.3];
export const playstationSolid = [block(X, Z, 1.62, 0.5), block(X + 0.05, BEAN[1], 0.6, 0.6)];

const play = () => {
  const tall = innerWidth < innerHeight;
  useGame.setState({ tvOn: false });
  sit("ps5", [BEAN[0], 0.27, BEAN[1] + 0.05], Math.PI, [X + 0.95, -11.75], {
    pose: "play", face: "happy", prop: "pad", endLabel: "Get up", hold: () => useLive.getState().ps5 !== "off",
    cam: { yaw: 0, pitch: tall ? 0.42 : 0.05, dist: tall ? 1.4 : 1.08, target: [X, tall ? 0.9 : 0.98, Z + 0.08] },
    onEnd: () => useGame.getState().need({ fun: 14, energy: -3 }),
  });
};

/** The gaming corner next to the radio: low unit, monitor, console, headphones, games that are not GTA 6. */
export function Playstation() {
  useInteractable({ id: "ps5", label: "Play the PS5", at: [X, 1.42, Z + 0.1], radius: 1.55, action: play });
  const wood = teak(), white = { c: "#f1f2f5", rough: 0.35 }, black = { c: "#15161a", rough: 0.22 };
  return (
    <>
      <Batch>
        <Plane s={[1.7, 1.5]} p={[X, 0.013, -11.65]} r={[-Math.PI / 2, 0, 0]} map={tex.stripes("#2f4f5b", "#e0b06a", 9, false)} rough={1} />
        <group position={[X, 0, Z]}>
          <Box s={[1.6, 0.05, 0.44]} b={0.012} p={[0, 0.56, 0]} {...walnut()} /><Box s={[1.56, 0.05, 0.42]} b={0.01} p={[0, 0.16, 0]} {...wood} />{[-0.77, -0.26, 0.26, 0.77].map((x) => <Box key={x} s={[0.035, 0.4, 0.42]} b={0.008} p={[x, 0.36, 0]} {...wood} />)}<Box s={[1.56, 0.4, 0.015]} b={0} p={[0, 0.36, -0.2]} {...sheesham()} />
          {[-0.7, 0.7].flatMap((x) => [-0.15, 0.15].map((z) => <Cyl key={`${x}${z}`} s={[0.022, 0.015, 0.14]} p={[x, 0.07, z]} {...brass} seg={10} />))}
          {/* games on the left shelf, basket on the right */}
          {["#2456c9", "#1b1c22", "#c9352c", "#2456c9", "#3c8f5a", "#6a3fae", "#1b1c22", "#e0962b", "#2456c9", "#b03a6e"].map((c, i) => <group key={i} position={[-0.7 + i * 0.036, 0.275, 0.05]} rotation={[0, 0, i === 9 ? -0.16 : 0]}><Box s={[0.026, 0.18, 0.13]} b={0.003} c={c} rough={0.3} /><Box s={[0.027, 0.026, 0.131]} b={0} p={[0, 0.078, 0]} c="#e9edf5" rough={0.3} /></group>)}
          <Loft rings={[[0.19, 0.17, 0.12], [0.33, 0.2, 0.14], [0.335, 0.185, 0.13], [0.21, 0.15, 0.1]]} p={[0.52, 0, 0.02]} map={tex.stripes("#c9a26a", "#a87c45", 24, true)} rough={1} />{[0, 1, 2].map((i) => <Strand key={i} pts={[[0.44 + i * 0.05, 0.3, 0.05], [0.4 + i * 0.09, 0.39, 0.03], [0.5 + i * 0.05, 0.3, -0.03]]} w={0.007} c="#17181c" rough={0.6} />)}
          {/* console, standing up with its white collar */}
          <group position={[0.65, 0.585, -0.02]} rotation={[0, -0.22, 0]}>
            <Cyl s={[0.07, 0.075, 0.018]} p={[0, 0.009, 0]} {...black} seg={28} /><Box s={[0.06, 0.37, 0.24]} b={0.015} p={[0, 0.205, 0]} {...black} />
            {[-1, 1].map((k) => <group key={k}><Loft rings={[[0.015, 0.007, 0.12], [0.12, 0.009, 0.128], [0.3, 0.009, 0.133], [0.385, 0.009, 0.14], [0.41, 0.006, 0.138]]} seg={20} p={[k * 0.043, 0, 0]} r={[0, 0, -k * 0.035]} {...white} /><Box s={[0.004, 0.33, 0.006]} b={0} p={[k * 0.031, 0.21, 0.122]} c="#5aa7ff" glow={1.1} /></group>)}
            <Box s={[0.004, 0.13, 0.012]} b={0} p={[0.0, 0.13, 0.121]} c="#2b2d33" />
          </group>
          {/* pad on its charging stand, headphones on theirs */}
          <group position={[-0.62, 0.585, 0.08]}><Box s={[0.13, 0.02, 0.09]} b={0.006} p={[0, 0.01, 0]} {...black} /><Box s={[0.05, 0.06, 0.03]} b={0.006} p={[0, 0.04, -0.02]} {...black} /><group position={[0, 0.085, 0.01]} rotation={[0.75, 0, 0]}><Pad /></group></group>
          <group position={[-0.68, 0.585, -0.12]}><Cyl s={[0.05, 0.055, 0.012]} p={[0, 0.006, 0]} {...honey()} /><Cyl s={[0.008, 0.008, 0.27]} p={[0, 0.14, 0]} {...honey()} seg={8} /><Ring s={[0.075, 0.009]} arc={Math.PI} p={[0, 0.205, 0]} {...black} />{[-1, 1].map((k) => <Cyl key={k} s={[0.036, 0.036, 0.03]} p={[k * 0.076, 0.19, 0]} r={[0, 0, Math.PI / 2]} c="#e6e1d8" rough={0.5} />)}</group>
          {/* chai ring, energy drink and a tiny cactus: standard issue */}
          <Cyl s={[0.027, 0.027, 0.13]} p={[0.46, 0.65, 0.1]} c="#2c7a4d" rough={0.2} metal={0.5} /><Cyl s={[0.022, 0.022, 0.004]} p={[0.46, 0.717, 0.1]} c="#d5d8dc" rough={0.2} metal={0.8} />
          <Cyl s={[0.032, 0.024, 0.05]} p={[-0.47, 0.61, -0.08]} c="#b5673f" rough={0.9} /><Ball s={0.03} k={[0.85, 1.2, 0.85]} p={[-0.47, 0.665, -0.08]} c="#4f8145" rough={1} />
          {/* monitor */}
          <Box s={[0.3, 0.014, 0.18]} b={0.006} p={[0, 0.592, -0.04]} {...black} /><Box s={[0.05, 0.16, 0.03]} b={0.008} p={[0, 0.67, -0.07]} {...black} /><Box s={[0.94, 0.55, 0.035]} b={0.012} p={[0, 0.98, -0.04]} {...black} />
          <Box s={[0.07, 0.006, 0.004]} b={0} p={[0, 0.712, -0.021]} c="#8fb4ff" glow={0.6} />
        </group>
        {/* beanbag, properly slumped */}
        <Loft rings={[[0, 0.36, 0.36], [0.08, 0.42, 0.42], [0.2, 0.4, 0.4], [0.28, 0.3, 0.3], [0.3, 0.05, 0.05]]} seg={26} p={[X, 0, BEAN[1] + 0.05]} c="#2f5d63" rough={1} /><Ball s={0.34} k={[1.05, 0.95, 0.5]} p={[X, 0.4, BEAN[1] + 0.33]} r={[0.32, 0, 0]} c="#2f5d63" rough={1} seg={22} /><Ball s={0.03} k={[1, 0.5, 1]} p={[X, 0.7, BEAN[1] + 0.42]} c="#e0b06a" rough={1} />
      </Batch>
      <Screen />
    </>
  );
}

const idle = () => paint("ps-idle", 427, 240, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0a1540"); g.addColorStop(1, "#1a4a9c"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#cfe0ff"; c.textAlign = "center"; c.font = `30px ${font("pixel")}`; c.fillText("press E for player one", w / 2, h / 2 + 8); });

function Screen() {
  const monitor = useMemo(createMonitor, []), on = useLive((s) => s.ps5 !== "off");
  const material = useMemo(() => new THREE.MeshStandardMaterial({ map: monitor.texture, emissiveMap: monitor.texture, emissive: "#ffffff", emissiveIntensity: 0.95, color: "#222222", roughness: 0.15 }), [monitor]);
  useEffect(() => () => { material.dispose(); monitor.texture.dispose(); }, [material, monitor]);
  useFrame(({ clock }, dt) => monitor.tick(clock.elapsedTime, dt));
  return <mesh geometry={geo("ps-screen", () => new THREE.PlaneGeometry(0.9, 0.506))} material={on ? material : mat("#ffffff", { map: idle(), glow: 0.35, rough: 0.15 })} position={[X, 0.98, Z - 0.02]} />;
}
