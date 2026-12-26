"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useGame } from "@/store/game";
import { useParty } from "@/store/party";
import { sfx } from "@/systems/audio/engine";
import { useInteractable } from "@/systems/interactions";
import { Batch } from "../../lib/Batch";
import { Box, Cyl, Loft, Plane, Strand } from "../../lib/primitives";
import { font, paint } from "../../lib/textures";

/** The one she last picked up, so only that receiver is in the air. */
let inUse = "landline";
/** The household's red landline, on a crocheted doily because of course it is. The receiver lifts while somebody is on it. */
export function Telephone({ id = "landline", at = [1.8, 0.78, -8.42], diary = true }: { id?: string; at?: [number, number, number]; diary?: boolean }) {
  const ear = useRef<Group>(null);
  useInteractable({ id, label: "Use the telephone", at: [at[0] - 0.05, at[1] + 0.34, at[2]], radius: 1.15, action: () => { inUse = id; sfx("hangup"); useGame.getState().open({ type: "landline" }); } });
  useFrame(({ clock }, dt) => {
    const g = useGame.getState(), up = inUse === id && (g.panel?.type === "landline" || useParty.getState().phase === "arriving"), e = ear.current!, k = Math.min(1, dt * 9);
    e.position.y += ((up ? 0.3 : 0.118) - e.position.y) * k; e.rotation.z += ((up ? 0.5 + Math.sin(clock.elapsedTime * 3) * 0.05 : 0) - e.rotation.z) * k;
  });
  const red = { c: "#b3202a", rough: 0.18 };
  return (
    <group position={at} rotation={[0, -Math.PI / 2 + 0.12, 0]}>
      <Batch>
        <Cyl s={[0.17, 0.17, 0.004]} p={[0, 0.002, 0]} c="#fbf3e2" rough={1} seg={28} />{Array.from({ length: 18 }, (_, i) => <Cyl key={i} s={[0.022, 0.022, 0.004]} p={[Math.sin(i * 0.349) * 0.172, 0.002, Math.cos(i * 0.349) * 0.172]} c="#fbf3e2" rough={1} seg={10} />)}
        <Loft rings={[[0.006, 0.115, 0.115], [0.03, 0.113, 0.11], [0.07, 0.095, 0.075, 0, -0.025], [0.09, 0.085, 0.05, 0, -0.045]]} seg={4} r={[0, Math.PI / 4, 0]} {...red} /><Box s={[0.2, 0.055, 0.2]} b={0.022} p={[0, 0.035, 0.0]} {...red} /><Box s={[0.18, 0.05, 0.085]} b={0.02} p={[0, 0.075, -0.05]} {...red} />
        <Plane s={[0.12, 0.112]} p={[0, 0.072, 0.045]} r={[-1.15, 0, 0]} map={keypadArt()} rough={0.35} />
        {[-1, 1].map((k) => <Cyl key={k} s={[0.012, 0.012, 0.022]} p={[k * 0.05, 0.106, -0.05]} c="#e8e2d6" rough={0.3} seg={12} />)}
        <Strand pts={Array.from({ length: 46 }, (_, i) => { const u = i / 45; return [-0.1 - Math.sin(u * Math.PI) * 0.055 + Math.cos(i * 1.6) * 0.011, 0.02 + Math.sin(i * 1.6) * 0.009 + u * 0.03, 0.05 - u * 0.12] as [number, number, number]; })} w={0.0035} {...red} />
        {/* the phone diary */}
        {diary && <><Box s={[0.13, 0.018, 0.17]} b={0.004} p={[0.25, 0.01, 0.02]} r={[0, 0.25, 0]} c="#2f4f7a" rough={0.8} /><Box s={[0.05, 0.004, 0.02]} b={0} p={[0.25, 0.02, 0.02]} r={[0, 0.25, 0]} c="#e4c06f" /><Cyl s={[0.004, 0.004, 0.13]} p={[0.27, 0.024, 0.03]} r={[Math.PI / 2, 0, 0.5]} c="#d8a33a" seg={6} /></>}
      </Batch>
      <group ref={ear} position={[0, 0.118, -0.05]}><Batch><Loft rings={[[-0.085, 0.017, 0.02], [-0.04, 0.014, 0.017, 0.008, 0], [0.04, 0.014, 0.017, 0.008, 0], [0.085, 0.017, 0.02]]} r={[0, 0, Math.PI / 2]} {...red} />{[-1, 1].map((k) => <Cyl key={k} s={[0.03, 0.026, 0.034]} p={[k * 0.088, -0.01, 0]} {...red} />)}</Batch></group>
    </group>
  );
}
const keypadArt = () => paint("tele-keypad", 240, 224, (c, w, h) => { c.fillStyle = "#8f1720"; c.fillRect(0, 0, w, h); c.textAlign = "center"; c.textBaseline = "middle"; "123456789*0#".split("").forEach((k, i) => { const x = 14 + (i % 3) * 74, y = 10 + Math.floor(i / 3) * 53; c.fillStyle = "#f7f0e0"; c.beginPath(); c.roundRect(x, y, 64, 44, 10); c.fill(); c.fillStyle = "#2a1a14"; c.font = `32px ${font("body")}`; c.fillText(k, x + 32, y + 23); }); });
