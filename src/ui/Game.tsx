"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { sfx, unlockAudio } from "@/systems/audio/engine";
import { fadeWelcome, startWelcome } from "@/systems/audio/welcome";
import { useKeyboard } from "@/systems/input";
import { Hud, SoundButton } from "./hud/Hud";
import { Panels } from "./panels";
import { Phone } from "./phone/Phone";
import { Console } from "./Console";
import { PartyHud } from "./PartyHud";
import { MirrorNote, PujaCredit, Ruko } from "./Ruko";
import { TvRemote } from "./TvRemote";
import { TvVideo } from "./TvVideo";

// three.js only exists in the browser, and loading it lazily keeps the first paint fast.
const World = dynamic(() => import("@/world/World"), { ssr: false });

const hasWebGL = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };

export function Game() {
  const phase = useGame((s) => s.phase);
  const [progress, setProgress] = useState(0), [gone, setGone] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  useKeyboard();
  useEffect(() => setSupported(hasWebGL()), []);
  const onProgress = useCallback((p: number) => {
    setProgress(p);
    if (p >= 1 && useGame.getState().phase === "loading") setTimeout(() => useGame.setState({ phase: "title" }), 350);
  }, []);

  if (supported === false) return <Unsupported />;
  return (
    <main className="game">
      <div className="world">{supported && <World onProgress={onProgress} />}</div>
      {phase === "playing" && <><TvVideo /><Hud /><MirrorNote /><PujaCredit /><Phone /><TvRemote /><Console /><PartyHud /><Panels /><Ruko /></>}
      {!gone && <FrontDoor progress={progress} ready={phase !== "loading"} onGone={() => setGone(true)} />}
    </main>
  );
}

const waits = ["finding the keys...", "watering the tulsi...", "hiding the laundry...", "waking the parrot...", "chai is almost ready..."];

/** Her front door. It is shut while the house loads, has a sign on it when it is ready, and swings open into the lawn. */
function FrontDoor({ progress, ready, onGone }: { progress: number; ready: boolean; onGone: () => void }) {
  const [open, setOpen] = useState(false), [touch, setTouch] = useState(false);
  useEffect(() => setTouch(matchMedia("(pointer: coarse)").matches), []);
  // The welcome tune needs one touch or key press before a browser will let it play.
  useEffect(() => {
    if (!ready || open) return;
    const wake = () => startWelcome();
    wake();
    addEventListener("pointerdown", wake); addEventListener("keydown", wake); 
    return () => { removeEventListener("pointerdown", wake); removeEventListener("keydown", wake); };
  }, [ready, open]);
  const start = useCallback(() => {
    if (useGame.getState().phase !== "title" || open) return;
    setOpen(true);
    unlockAudio();
    sfx("door");
    fadeWelcome(3.4);
    setTimeout(() => {
      runtime.teleport = [-2.9, 4.9, Math.PI];
      Object.assign(runtime.cam, { yaw: 0.35, pitch: 0.24, dist: 5.4 });
      useGame.setState({ phase: "playing" });
      useGame.getState().enterRoom("lawn");
      setTimeout(() => useGame.getState().say("was getting bored at home, so vibecoded this to get bored at home in a simulation"), 1800);
    }, 650);
    setTimeout(onGone, 1900);
  }, [open, onGone]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.code === "Enter" || e.code === "Space") && !(e.target as HTMLElement).closest?.(".is-sound")) { e.preventDefault(); start(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [start]);
  const lit = Math.round(progress * 5);
  return (
    <div className={`porch ${ready ? "is-ready" : ""} ${open ? "is-open" : ""}`}>
      <div className="porch-wall">
        <h1 className="porch-name">ghar ghar</h1>
        <Jaali /><div className="porch-notes">
          <p className="taped">Best experienced on desktop.</p>
          <p className="taped is-small">{touch ? "Left thumb walks, right thumb looks around." : "WASD to walk, drag to look, E to use things."}</p>
        </div>
      </div>
      <div className="porch-frame"><Toran />
        <div className="leaf is-left" aria-hidden="true"><i /><i /><b /></div><div className="leaf is-right" aria-hidden="true"><i /><i /><b /></div>
        <div className={`doorsign ${ready ? "is-ready" : ""}`}>
          {ready ? <button onClick={start} autoFocus>Come on in<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 12h13M12.500 5.500 19 12l-6.500 6.500" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" /></svg></button> : (
            <div role="progressbar" aria-label="Opening the house" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
              <span className="diyas" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <svg key={i} viewBox="0 0 24 28" className={i < lit ? "is-lit" : ""}><path className="flame" d="M12 3c3.400 4.300 4.400 6.600 4.400 9a4.400 4.400 0 0 1-8.800 0C7.600 9.600 8.600 7.300 12 3z" fill="#f59a23" /><path d="M2 17h20c-1 6-5 9-10 9S3 23 2 17z" fill="#8a3f26" /></svg>)}</span>
              <p>{waits[Math.min(waits.length - 1, Math.floor(progress * waits.length))]}</p>
            </div>
          )}
        </div>
      </div>
      <div className="porch-step" aria-hidden="true"><span /></div>
      <Shoes />
      <SoundButton />
    </div>
  );
}

/** Mango leaves and marigolds over the door. */
const Toran = () => (
  <svg className="toran" viewBox="0 0 300 62" aria-hidden="true">
    {Array.from({ length: 11 }, (_, i) => { const x = 10 + i * 28, y = 7 + Math.sin((i / 10) * Math.PI) * 9; return <g key={i} transform={`translate(${x} ${y})`}><path d="M0 0c8 10 7 24 0 34-7-10-8-24 0-34z" fill={i % 2 ? "#4d7a3a" : "#64904a"} /><path d="M0 2v29" stroke="#38602a" strokeWidth="1" />{i < 10 && <><circle cx="14" cy="7" r="6.500" fill="#ee8f1c" /><circle cx="14" cy="7" r="3.500" fill="#f8b63a" /><circle cx="14" cy="18" r="5" fill="#d9572a" /></>}</g>; })}
    <path d="M4 6Q150 28 296 6" fill="none" stroke="#7a2a1c" strokeWidth="2.500" />
  </svg>
);
/** The window with its old iron grille, a lamp on inside, and a money plant that has seen things. */
const Jaali = () => (
  <svg className="jaali" viewBox="0 0 200 236" aria-hidden="true">
    <rect x="6" y="6" width="188" height="196" rx="3" fill="#6b3a22" /><rect x="18" y="18" width="164" height="172" fill="#f7d58c" /><path d="M18 18h56c10 60-6 110-20 172H18zM182 18h-56c-10 60 6 110 20 172h36z" fill="#b5533a" /><path d="M36 18c4 70-2 120-10 172M56 18c6 60-4 120-14 172M164 18c-4 70 2 120 10 172M144 18c-6 60 4 120 14 172" stroke="#8f3d29" strokeWidth="2.500" fill="none" />
    <path d="M100 66c-10 0-16 6-16 14h32c0-8-6-14-16-14zM100 18v48" stroke="#5a2f1c" strokeWidth="2.500" fill="#fff3cf" />
    <g stroke="#2d221d" strokeWidth="3.500" fill="none">{[59, 100, 141].map((x) => <path key={x} d={`M${x} 18v172`} />)}<path d="M18 104h164" />{[59, 100, 141].flatMap((x) => [61, 147].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="11" />))}</g>
    <rect x="0" y="202" width="200" height="12" rx="2" fill="#8a4c2b" /><path d="M130 202l-4-28h38l-4 28z" fill="#b8593a" /><path d="M145 176c-20-6-28-22-26-34 14 2 24 14 26 34zM145 176c-4-22 4-36 18-42 6 16 0 32-18 42zM145 176c14-14 30-14 40-6-8 12-24 14-40 6zM140 180c-24 0-38 14-36 34 14-4 26-16 36-34zM106 206c-10 4-14 14-10 26 10-6 14-16 10-26z" fill="#5d8a45" stroke="#3f6a30" strokeWidth="1.200" />
  </svg>
);
const Shoes = () => <svg className="shoes" viewBox="0 0 120 50" aria-hidden="true">{[[24, 0], [58, 8]].map(([x, r]) => <g key={x} transform={`rotate(${r} ${x} 30)`}><ellipse cx={x} cy="30" rx="12" ry="19" fill="#6b3a22" /><ellipse cx={x} cy="30" rx="9.500" ry="16" fill="#d99a5e" /><path d={`M${x - 12} 27q12-14 24 0`} fill="none" stroke="#b5432e" strokeWidth="6" /></g>)}<g transform="rotate(-14 98 30)"><ellipse cx="98" cy="30" rx="10" ry="16" fill="#2f6b66" /><path d="M89 26l9-7 9 7" fill="none" stroke="#f2e3c4" strokeWidth="3" /></g></svg>;

/** Even without 3D, visitors can still reach the important things. */
function Unsupported() {
  return (
    <main className="fallback">
      <h1 className="porch-name">ghar ghar</h1>
      <p>This little house needs WebGL 2, which this browser has turned off. Try another browser, or say hi here:</p>
      <p><a href="https://www.linkedin.com/in/aditiiprasad/">LinkedIn</a> <a href="https://github.com/aditiiprasad">GitHub</a> <a href="https://aditi-portfolio-six.vercel.app/">Portfolio</a></p>
    </main>
  );
}
