"use client";
import { useEffect } from "react";
import type { RoomId } from "@/config/house";
import { hairstyles, outfits } from "@/config/outfits";
import { allFound, useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { endActivity, startActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { Window } from "../Window";

/** Where she stands to try things on (x, z, facing), picked so nothing blocks the camera. */
const stages: Partial<Record<RoomId, [number, number, number]>> = { wash: [3.45, -9.3, Math.PI] };

/** Dress-up. Every choice is worn by the real character, live. */
export function Wardrobe() {
  const { outfit, hair } = useGame();
  useGame((s) => s.found.length);
  useEffect(() => {
    // Turn her round to face the room and frame her beside the panel.
    const stage = stages[runtime.room];
    const face = stage ? stage[2] : runtime.heading + Math.PI, wide = innerWidth > 760, k = wide ? 0.55 : 0;
    const x = stage?.[0] ?? runtime.pos.x, z = stage?.[1] ?? runtime.pos.z;
    startActivity({ id: "dressup", pose: "pose", face: "happy", at: [x, 0, z], exit: [x, z], rot: face, locked: true, cam: { yaw: face, pitch: 0.1, dist: 3, target: [x + Math.cos(face) * k, wide ? 0.95 : 0.35, z - Math.sin(face) * k] } });
    return () => { if (useGame.getState().activity?.id === "dressup") endActivity(true); };
  }, []);
  const wear = (patch: Partial<Pick<ReturnType<typeof useGame.getState>, "outfit" | "hair">>) => { sfx("collect"); useGame.setState(patch); useGame.getState().unlock("stylist"); useGame.getState().need({ fun: 2 }); };
  const secret = allFound();
  return (
    <Window title="The almirah" className="w-closet" clear>
      <h3>Outfit</h3>
      <div className="closet">{outfits.map((o) => { const locked = o.secret && !secret; return (
        <button key={o.id} disabled={locked} className={`swatch ${outfit === o.id ? "is-on" : ""}`} onClick={() => wear({ outfit: o.id })}>
          <i style={{ background: locked ? "#cfcbe0" : `linear-gradient(135deg, ${o.swatch[0]} 50%, ${o.swatch[1]} 50%)` }} /><span><b>{locked ? "???" : o.name}</b><small>{locked ? "Find all 8 butterflies" : o.blurb}</small></span>
        </button>); })}</div>
      <h3>Hair</h3>
      <div className="closet">{hairstyles.map((h) => <button key={h.id} className={`swatch ${hair === h.id ? "is-on" : ""}`} onClick={() => wear({ hair: h.id })}><HairIcon id={h.id} /><span><b>{h.name}</b><small>{h.blurb}</small></span></button>)}</div>
      <button className="btn btn-pink btn-wide" onClick={() => { useGame.getState().open(null); useGame.getState().say("yo yoy oy oy"); }}>Love it</button>
    </Window>
  );
}

function HairIcon({ id }: { id: string }) {
  const ink = "#1a1412";
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      {id === "waves" && <path d="M8 33c-4-3 0-6-2-10C4 12 11 4 20 4s16 8 14 19c-2 4 2 7-2 10-3 2-6 0-7-3H15c-1 3-4 5-7 3z" fill={ink} />}
      {id === "halfup" && <path d="M8 38c-3-6 0-9-2-15C4 12 11 4 20 4s16 8 14 19c-1 5 3 9-1 16h-9l2-9H14z" fill={ink} />}
      {id === "side" && <path d="M8 30C4 26 6 24 6 21 5 11 11 4 21 4s14 8 13 17c0 4 2 6-2 9l-6-2H13z" fill={ink} />}
      {id === "buns" && <g fill={ink}><circle cx="9" cy="8" r="6" /><circle cx="31" cy="8" r="6" /></g>}
      {id === "updo" && <path d="M12 9c-2-5 3-8 8-7s9 2 7 7z" fill={ink} />}
      <ellipse cx="20" cy="21.500" rx="10.500" ry="11.500" fill="#d39c76" />
      <path d={id === "side" ? "M9 20C8 10 13 6 20 6s13 4 12 14c-2-4-6-7-15-10-3 3-6 5-8 10z" : "M9 21C8 10 13 6 20 6s13 4 11 15c-1-5-3-8-6-9l-2 3-2-3-2 3-2-3c-4 1-7 4-8 9z"} fill={ink} />
      <circle cx="16" cy="22" r="1.800" fill="#3a2012" /><circle cx="24" cy="22" r="1.800" fill="#3a2012" /><path d="M17 27.500q3 2.500 6 0" stroke="#a4504a" strokeWidth="1.800" fill="none" strokeLinecap="round" />
    </svg>
  );
}
