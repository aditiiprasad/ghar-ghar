"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { drinks, type Drink } from "@/config/drinks";
import { useGame } from "@/store/game";
import { useParty } from "@/store/party";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { OnWall } from "../../house/Walls";
import { Batch } from "../../lib/Batch";
import { brass, granite, sheesham, steel, teak, walnut } from "../../lib/finishes";
import { Ball, Box, Cyl, Loft, Plane, Ring, Strand, type V3 } from "../../lib/primitives";
import { font, paint } from "../../lib/textures";
import { PotPlant } from "../../outdoors/plants";
import { block } from "../kit";

const X = -6.85, Z = -9.2;
export const barSolid = [block(X, Z, 0.5, 2.0), block(-8.02, Z, 0.36, 2.0), ...[-0.62, 0, 0.62].map((z) => block(-6.28, Z - 0.05 + z, 0.3, 0.3))];

/** Wrap-around label, drawn for this house rather than copied from a bottle. */
export const drinkLabel = (d: Drink) => paint(`drink-${d.id}`, 512, 256, (c, w, h) => {
  const [liquid, paper, accent] = d.colors, m = w / 2;
  c.fillStyle = d.id === "buzzball" ? liquid : paper; c.fillRect(0, 0, w, h);
  c.textAlign = "center"; c.textBaseline = "middle";
  if (d.id === "jamun") {
    c.fillStyle = liquid; c.fillRect(0, 0, w, 40); c.fillRect(0, h - 40, w, 40);
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? "#7a3482" : liquid; c.beginPath(); c.ellipse(m + s * (128 + i * 22), 112 + (i % 2) * 34, 18, 25, 0.2 * s, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(m + s * (128 + i * 22) - 6, 102 + (i % 2) * 34, 4, 8, 0.3, 0, 7); c.fill(); } c.fillStyle = accent; for (const a of [-0.6, 0.5]) { c.save(); c.translate(m + s * 150, 78); c.rotate(a); c.beginPath(); c.ellipse(0, -14, 9, 21, 0, 0, 7); c.fill(); c.restore(); } }
    c.fillStyle = accent; c.font = `46px ${font("display")}`; c.fillText("Minty", m, 88); c.fillStyle = liquid; c.font = `64px ${font("display")}`; c.fillText("Jamun", m, 150);
    c.fillStyle = paper; c.font = `28px ${font("pixel")}`; c.fillText("VODKA", m, h - 19);
  } else if (d.id === "stag") {
    c.fillStyle = accent; c.fillRect(0, 0, w, 30); c.fillRect(0, h - 58, w, 58); c.fillStyle = "#c79a4b"; c.fillRect(0, 30, w, 6); c.fillRect(0, h - 64, w, 6);
    // antlers, drawn from memory
    c.strokeStyle = accent; c.lineCap = "round"; for (const q of [-1, 1]) { c.lineWidth = 6; c.beginPath(); c.moveTo(m + q * 7, 92); c.bezierCurveTo(m + q * 18, 74, m + q * 50, 78, m + q * 48, 46); c.stroke(); c.lineWidth = 5; for (const [x, y, u, v] of [[24, 77, 20, 56], [40, 70, 66, 58]]) { c.beginPath(); c.moveTo(m + q * x, y); c.lineTo(m + q * u, v); c.stroke(); } }
    c.fillStyle = accent; c.beginPath(); c.moveTo(m - 13, 90); c.quadraticCurveTo(m, 84, m + 13, 90); c.quadraticCurveTo(m + 9, 112, m, 120); c.quadraticCurveTo(m - 9, 112, m - 13, 90); c.fill();
    c.font = `56px ${font("display")}`; c.fillText("Royal Stag", m, 152, 300); c.fillStyle = "#f3e4c0"; c.font = `34px ${font("pixel")}`; c.fillText("RS  WHISKY", m, h - 28);
  } else if (d.id === "magic") {
    c.strokeStyle = accent; c.lineWidth = 6; c.strokeRect(m - 165, 14, 330, h - 28);
    c.fillStyle = accent; for (let i = 0; i < 9; i++) { const a = i * 1.1; c.beginPath(); c.arc(m + Math.cos(a) * (120 + (i % 3) * 14), 58 + Math.sin(a) * 24, 3 + (i % 3), 0, 7); c.fill(); }
    c.fillStyle = "#ffffff"; c.font = `58px ${font("display")}`; c.fillText("Magic", m, 92); c.fillText("Moments", m, 154); c.fillStyle = accent; c.font = `30px ${font("pixel")}`; c.fillText("PREMIUM VODKA", m, 210);
  } else {
    c.fillStyle = accent; c.fillRect(0, 62, w, 132); c.fillStyle = paper; c.fillRect(0, 54, w, 8); c.fillRect(0, 194, w, 8);
    for (const q of [m, 0, w]) { c.font = `66px ${font("display")}`; c.fillText("BuzzBallz", q, 118, 190); } c.font = `28px ${font("pixel")}`; for (const q of [m, 0, w]) c.fillText("ORANGE COCKTAIL", q, 168, 170);
  }
});

/** A recognisable bottle (or ball). Base at y = 0, label to +z. */
export function Bottle({ d, p, r, k = 1 }: { d: Drink; p?: V3; r?: V3; k?: number }) {
  const [liquid, , accent] = d.colors, label = { c: "#ffffff", map: drinkLabel(d), rough: 0.5 };
  // Lofts and cylinders start their texture at +z, so turn the label's middle to the front.
  return (
    <group position={p} rotation={r} scale={k}>
      {d.bottle === "ball" ? <><Ball s={0.062} p={[0, 0.062, 0]} r={[0, -Math.PI / 2, 0]} {...label} rough={0.25} /><Cyl s={[0.034, 0.04, 0.014]} p={[0, 0.125, 0]} {...steel} /><Ring s={[0.012, 0.003]} p={[0.008, 0.134, 0]} r={[Math.PI / 2, 0, 0]} {...steel} /><Cyl s={[0.034, 0.028, 0.012]} p={[0, 0.006, 0]} c={accent} /></>
        : d.bottle === "broad" ? <><Loft rings={[[0, 0.044, 0.03], [0.008, 0.05, 0.035], [0.165, 0.05, 0.035], [0.195, 0.044, 0.031], [0.222, 0.018, 0.018], [0.275, 0.0155, 0.0155]]} c={liquid} rough={0.06} metal={0.15} /><Plane s={[0.086, 0.105]} p={[0, 0.088, 0.0362]} {...label} map={flatFront(d)} /><Plane s={[0.086, 0.105]} p={[0, 0.088, -0.0362]} r={[0, Math.PI, 0]} {...label} map={flatFront(d)} /><Cyl s={[0.0185, 0.0185, 0.05]} p={[0, 0.288, 0]} c={accent} rough={0.3} metal={0.3} /><Cyl s={[0.0188, 0.0188, 0.008]} p={[0, 0.268, 0]} c="#c79a4b" rough={0.3} metal={0.7} /></>
        : d.bottle === "tall" ? <><Loft rings={[[0, 0.036, 0.036], [0.006, 0.041, 0.041], [0.18, 0.041, 0.041], [0.215, 0.032, 0.032], [0.245, 0.016, 0.016], [0.3, 0.0145, 0.0145]]} c={liquid} rough={0.08} metal={0.15} /><Cyl s={[0.042, 0.042, 0.115]} p={[0, 0.1, 0]} r={[0, Math.PI, 0]} open {...label} /><Cyl s={[0.0175, 0.0175, 0.042]} p={[0, 0.305, 0]} c={accent} rough={0.3} /></>
        : <><Box s={[0.082, 0.2, 0.056]} b={0.016} p={[0, 0.1, 0]} c={liquid} rough={0.05} metal={0.25} /><Loft rings={[[0.195, 0.03, 0.022], [0.225, 0.015, 0.015], [0.29, 0.0145, 0.0145]]} c={liquid} rough={0.05} metal={0.25} /><Plane s={[0.076, 0.1]} p={[0, 0.095, 0.0288]} {...label} map={flatFront(d)} /><Cyl s={[0.0175, 0.0175, 0.045]} p={[0, 0.3, 0]} c={accent} rough={0.25} metal={0.7} /></>}
    </group>
  );
}
/** Flat bottles need the middle of the label only. */
const flatFront = (d: Drink) => { const full = drinkLabel(d); return paint(`front-${d.id}`, 336, 256, (c) => c.drawImage(full.image as HTMLCanvasElement, 88, 0, 336, 256, 0, 0, 336, 256)); };

const Glass = ({ p, tall }: { p: V3; tall?: boolean }) => <Cyl s={tall ? [0.026, 0.022, 0.12] : [0.032, 0.027, 0.075]} p={[p[0], p[1] + (tall ? 0.06 : 0.0375), p[2]]} c="#dfeeee" opacity={0.42} rough={0.04} />;
const Wine = ({ p }: { p: V3 }) => <group position={p}><Cyl s={[0.03, 0.03, 0.004]} c="#dfeeee" opacity={0.5} rough={0.04} /><Cyl s={[0.004, 0.004, 0.07]} p={[0, 0.036, 0]} c="#dfeeee" opacity={0.6} rough={0.04} seg={6} /><Loft rings={[[0.07, 0.006, 0.006], [0.09, 0.03, 0.03], [0.12, 0.034, 0.034], [0.155, 0.027, 0.027]]} c="#dfeeee" opacity={0.42} rough={0.04} /></group>;

/** Little home bar beside the dining table: counter, stools, back shelf. Serves +x. */
export function Bar() {
  useInteractable({ id: "bar", label: "Order a drink", at: [-6.6, 1.42, Z], radius: 1.35, action: () => { sfx("open"); useGame.getState().open({ type: "bar" }); } });
  const wood = teak(), dark = walnut();
  return (
    <>
      <Batch>
        {/* counter: slatted teak front, granite top, brass foot rail */}
        <group position={[X, 0, Z]}>
          <Box s={[0.4, 1.0, 1.9]} b={0.01} p={[-0.02, 0.5, 0]} {...dark} />
          {Array.from({ length: 24 }, (_, i) => <Box key={i} s={[0.028, 0.84, 0.052]} b={0.008} p={[0.192, 0.54, -0.908 + i * 0.079]} {...wood} />)}
          <Box s={[0.03, 0.1, 1.9]} b={0} p={[0.18, 0.05, 0]} {...granite} /><Box s={[0.54, 0.045, 2.02]} b={0.014} p={[0.03, 1.02, 0]} {...granite} /><Box s={[0.02, 0.018, 1.9]} b={0} p={[0.205, 0.982, 0]} c="#ffd08a" glow={1.1} />
          <Cyl s={[0.016, 0.016, 1.9]} p={[0.3, 0.2, 0]} r={[Math.PI / 2, 0, 0]} {...brass} seg={10} />{[-0.85, 0, 0.85].map((z) => <Cyl key={z} s={[0.01, 0.01, 0.1]} p={[0.25, 0.2, z]} r={[0, 0, Math.PI / 2]} {...brass} seg={8} />)}
          {/* the four house favourites up front, shaker, limes, coasters */}
          <Bottle d={drinks[0]} p={[0.04, 1.043, -0.78]} r={[0, Math.PI / 2 + 0.15, 0]} k={1.05} /><Bottle d={drinks[1]} p={[0.04, 1.043, -0.61]} r={[0, Math.PI / 2, 0]} k={1.05} /><Bottle d={drinks[2]} p={[0.04, 1.043, -0.43]} r={[0, Math.PI / 2 - 0.05, 0]} k={1.05} /><Bottle d={drinks[3]} p={[0.1, 1.043, -0.26]} r={[0, Math.PI / 2 - 0.1, 0]} k={1.05} />
          <Loft rings={[[1.043, 0.032, 0.032], [1.17, 0.044, 0.044], [1.2, 0.036, 0.036], [1.235, 0.02, 0.02], [1.26, 0.018, 0.018]]} p={[-0.06, 0, 0.72]} {...steel} />
          <Loft rings={[[1.043, 0.05, 0.05], [1.06, 0.08, 0.08], [1.095, 0.1, 0.1], [1.09, 0.09, 0.09], [1.06, 0.06, 0.06]]} p={[0.02, 0, 0.5]} c="#b5673f" rough={0.4} />{[0, 1, 2, 3].map((i) => <Ball key={i} s={0.03} p={[0.02 + Math.sin(i * 1.6) * 0.035, 1.095, 0.5 + Math.cos(i * 1.6) * 0.035]} c={i % 2 ? "#8fae3e" : "#a9c252"} rough={0.5} />)}
          {[0.05, 0.25].map((z) => <group key={z}><Cyl s={[0.05, 0.05, 0.006]} p={[0.14, 1.046, z]} {...honeyCoaster} /><Glass p={[0.14, 1.049, z]} /></group>)}
        </group>
        {/* stools */}
        {[-0.62, 0, 0.62].map((z, i) => (
          <group key={z} position={[-6.28, 0, Z - 0.05 + z]} rotation={[0, i * 0.5, 0]}>
            <Cyl s={[0.17, 0.16, 0.05]} p={[0, 0.72, 0]} {...wood} seg={28} /><Cyl s={[0.165, 0.17, 0.05]} p={[0, 0.765, 0]} c="#a34a2c" rough={0.85} seg={28} />
            {[0, 1, 2, 3].map((l) => { const a = l * 1.571 + 0.785; return <Strand key={l} pts={[[Math.sin(a) * 0.11, 0.7, Math.cos(a) * 0.11], [Math.sin(a) * 0.15, 0.35, Math.cos(a) * 0.15], [Math.sin(a) * 0.19, 0, Math.cos(a) * 0.19]]} w={0.017} c="#6d3f26" rough={0.4} />; })}
            <Ring s={[0.155, 0.009]} p={[0, 0.28, 0]} r={[Math.PI / 2, 0, 0]} {...brass} />
          </group>
        ))}
        {/* pendant lamps */}
        {[-0.62, 0, 0.62].map((z) => <group key={z} position={[X + 0.08, 0, Z + z]}><Cyl s={[0.005, 0.005, 0.72]} p={[0, 2.4, 0]} c="#3b241a" seg={6} /><Loft rings={[[1.9, 0.125, 0.125], [1.95, 0.115, 0.115], [2.02, 0.05, 0.05], [2.06, 0.02, 0.02], [2.05, 0.001, 0.001]]} {...brass} side={THREE.DoubleSide} /><Ball s={0.042} p={[0, 1.925, 0]} c="#ffe0a3" glow={1.3} /></group>)}
      </Batch>
      <OnWall id="west-living"><Batch>
        <group position={[-8.19, 0, Z]} rotation={[0, Math.PI / 2, 0]}>
          {/* back cabinet and two lit shelves */}
          <Box s={[1.9, 0.86, 0.34]} b={0.015} p={[0, 0.45, 0.175]} {...wood} />{[-0.7, -0.235, 0.235, 0.7].map((x) => <group key={x}><Box s={[0.44, 0.7, 0.02]} b={0.008} p={[x, 0.46, 0.35]} {...sheesham()} /><Ball s={0.014} p={[x + 0.16, 0.62, 0.368]} {...brass} /></group>)}<Box s={[1.96, 0.035, 0.38]} b={0.01} p={[0, 0.9, 0.18]} {...granite} />
          <Box s={[1.9, 1.2, 0.02]} b={0} p={[0, 1.56, 0.012]} {...dark} />{[-0.95, 0.95].map((x) => <Box key={x} s={[0.035, 1.24, 0.24]} b={0.008} p={[x, 1.54, 0.12]} {...wood} />)}
          {[1.32, 1.72, 2.16].map((y) => <group key={y}><Box s={[1.9, 0.03, 0.24]} b={0.006} p={[0, y, 0.12]} {...wood} /><Box s={[1.8, 0.008, 0.012]} b={0} p={[0, y - 0.02, 0.03]} c="#ffcf87" glow={1.2} /></group>)}
          {/* shelves: favourites repeated, unnamed friends in between */}
          {drinks.map((d, i) => <group key={d.id}><Bottle d={d} p={[-0.84 + i * 0.13, 1.335, 0.13]} k={0.98} /><Bottle d={d} p={[0.16 + i * 0.13, 1.735, 0.13]} k={0.98} /></group>)}
          {([[-0.3, 1.335, "#6b3a17", 0.24], [-0.18, 1.335, "#2f5a3c", 0.27], [-0.06, 1.335, "#8a5a1f", 0.2], [-0.82, 1.735, "#2f5a3c", 0.28], [-0.7, 1.735, "#7a1f1a", 0.25], [-0.58, 1.735, "#b9812f", 0.22], [-0.46, 1.735, "#26343c", 0.27], [-0.3, 1.735, "#c9a15a", 0.2]] as const).map(([x, y, c, h], i) => <group key={i} position={[x, y, 0.12]}><Loft rings={[[0, 0.034, 0.034], [h * 0.58, 0.036, 0.036], [h * 0.74, 0.015, 0.015], [h, 0.013, 0.013]]} c={c} rough={0.08} metal={0.1} seg={14} /><Cyl s={[0.0365, 0.0365, h * 0.26]} p={[0, h * 0.3, 0]} c={i % 2 ? "#efe0c2" : "#d9b56b"} open seg={14} /><Cyl s={[0.015, 0.015, 0.022]} p={[0, h, 0]} c="#3b241a" seg={10} /></group>)}
          {[0.12, 0.22, 0.32, 0.42].map((x) => <Wine key={x} p={[x, 1.338, 0.12]} />)}{[0.56, 0.65, 0.74, 0.83].map((x, i) => <Glass key={x} p={[x, 1.335, 0.1 + (i % 2) * 0.05]} tall={i > 1} />)}
          <PotPlant p={[0.76, 1.735, 0.12]} k={0.34} pot="#b5673f" />
          <Plane s={[0.72, 0.18]} p={[0, 2.34, 0.05]} map={barSign()} rough={0.6} /><Box s={[0.78, 0.23, 0.03]} b={0.01} p={[0, 2.34, 0.03]} {...dark} />
          {/* tray with an ice bucket on the back counter */}
          <Loft rings={[[0.918, 0.06, 0.06], [1.05, 0.08, 0.08], [1.05, 0.072, 0.072], [0.95, 0.055, 0.055]]} p={[-0.55, 0, 0.2]} {...steel} />{[0, 1, 2, 3, 4].map((i) => <Box key={i} s={[0.03, 0.03, 0.03]} b={0.006} p={[-0.55 + Math.sin(i * 1.3) * 0.035, 1.045, 0.2 + Math.cos(i * 1.3) * 0.035]} r={[i, i * 0.7, 0]} c="#eef6f6" rough={0.05} />)}
          <Box s={[0.34, 0.22, 0.16]} b={0.02} p={[0.45, 1.03, 0.16]} c="#8f5b39" rough={0.6} /><Cyl s={[0.05, 0.05, 0.01]} p={[0.37, 1.03, 0.244]} r={[Math.PI / 2, 0, 0]} c="#2b2624" /><Cyl s={[0.05, 0.05, 0.01]} p={[0.53, 1.03, 0.244]} r={[Math.PI / 2, 0, 0]} c="#2b2624" />
        </group>
      </Batch></OnWall>
      <LampPools />
      <DanceFloor />
    </>
  );
}
const honeyCoaster = { c: "#b98a55", rough: 0.9 };
const barSign = () => paint("bar-sign", 512, 128, (c, w, h) => { c.fillStyle = "#3b241a"; c.fillRect(0, 0, w, h); c.fillStyle = "#f0cf8d"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `62px ${font("display")}`; c.fillText("Happy Hour", w / 2, 56); c.font = `26px ${font("pixel")}`; c.fillText("while(true)", w / 2, 106); });

/** Soft warm light under the pendants. Painted on, so it costs nothing. */
function LampPools() {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ map: paint("lamp-pool", 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, "rgba(255,205,130,.95)"); g.addColorStop(0.45, "rgba(255,180,95,.35)"); g.addColorStop(1, "rgba(255,170,80,0)"); c.clearRect(0, 0, 128, 128); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }), []);
  useEffect(() => () => m.dispose(), [m]);
  return <>{[-0.62, 0, 0.62].map((z) => <mesh key={z} material={m} position={[X + 0.05, 1.046, Z + z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.5, 0.75]} /></mesh>)}</>;
}

/** Coloured spots circling the dance floor, only while someone is dancing. */
function DanceFloor() {
  const ref = useRef<THREE.Group>(null), glow = useRef(0), wide = useRef(1);
  const mats = useMemo(() => ["#ff5f8f", "#ffd24a", "#4ad0ff", "#8dff7a", "#b98aff"].map((color) => new THREE.MeshBasicMaterial({ color, map: spot(), transparent: true, toneMapped: false, depthWrite: false, opacity: 0 })), []);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  useFrame(({ clock }, dt) => {
    const party = useParty.getState().phase === "on", on = party || useGame.getState().activity?.id === "tipsy", t = clock.elapsedTime, g = ref.current!;
    glow.current += ((on ? 1 : 0) - glow.current) * Math.min(1, dt * 3);
    wide.current += ((party ? 1.5 : 1) - wide.current) * Math.min(1, dt * 2);
    g.visible = glow.current > 0.01;
    if (!g.visible) return;
    mats.forEach((m, i) => { m.opacity = glow.current * (0.5 + 0.3 * Math.sin(t * 12.36 + i * 1.3)); });
    g.children.forEach((c, i) => { const a = t * (i % 2 ? 0.9 : -0.7) + i * 0.785, r = (0.5 + (i % 4) * 0.42) * wide.current; c.position.set(Math.cos(a) * r * 1.1, 0.016 + i * 0.0006, Math.sin(a) * r); });
  });
  return <group ref={ref} position={[-5.4, 0, -7.6]} visible={false}>{Array.from({ length: 16 }, (_, i) => <mesh key={i} material={mats[i % 5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.42, 0.42]} /></mesh>)}</group>;
}
const spot = () => paint("disco-spot", 64, 64, (c) => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.6, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.clearRect(0, 0, 64, 64); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
