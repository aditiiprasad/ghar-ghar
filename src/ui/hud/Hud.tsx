"use client";
import { useEffect, useRef, useState } from "react";
import { roomById } from "@/config/house";
import { mood, useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { useSettings } from "@/store/settings";
import { endActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { interactNearest } from "@/systems/interactions";
import { Icon } from "../Icon";
import { FloorPlan } from "./FloorPlan";
import { TouchControls } from "./TouchControls";

export function useTouch() {
  const [touch, set] = useState(false);
  useEffect(() => set(matchMedia("(pointer: coarse)").matches), []);
  return touch;
}

export function Hud() {
  const touch = useTouch();
  const g = useGame.getState();
  const panel = useGame((s) => s.panel);
  const dim = panel && panel.type !== "wardrobe";
  return (
    <>
    <Woozy />
    <div className={`hud ${dim ? "is-dim" : ""}`}>
      <Vitals />
      <div className="hud-right">
        <Clock />
        <button className="roundbtn" onClick={() => { sfx("open"); g.open({ type: "map" }); }} aria-label="Map" title="Map (M)"><Icon name="map" /></button>
        <button className="roundbtn" onClick={() => { sfx("open"); g.open({ type: "pause" }); }} aria-label="Pause" title="Pause (Esc)"><Icon name="pause" /></button>
        <SoundButton />
        {!touch && <button className="minimap" onClick={() => { sfx("open"); g.open({ type: "map" }); }} aria-label="Open map"><FloorPlan /></button>}
      </div>
      <RoomName />
      <Bubble />
      {!panel && <Prompt touch={touch} />}
      {!panel && <Hints touch={touch} />}
      <PhoneButton touch={touch} />
      {touch && !panel && <TouchControls />}
      <Toasts />
    </div>
    </>
  );
}

/** One switch for everything that makes a noise. */
export function SoundButton() {
  const muted = useSettings((s) => s.muted), set = useSettings((s) => s.set);
  return <button className={`roundbtn is-sound ${muted ? "is-off" : ""}`} aria-pressed={!muted} onClick={() => { set({ muted: !muted }); if (muted) sfx("select"); }} aria-label={muted ? "Turn all sound on" : "Turn all sound off"} title={muted ? "Sound is off" : "Sound is on"}><Icon name={muted ? "mute" : "sound"} /></button>;
}

/** A soft, colourful blur at the edges of the screen while tipsy. */
function Woozy() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const id = setInterval(() => { if (ref.current) ref.current.style.opacity = String(Math.min(0.85, runtime.tipsy)); }, 200); return () => clearInterval(id); }, []);
  return <div className="woozy" ref={ref} aria-hidden="true" />;
}

const moodFace = { sparkly: "★▽★", chill: "◕‿◕", meh: "•_•", hungry: "•﹏•", sleepy: "–ω–", tipsy: "@‿@" };

function Vitals() {
  const needs = useGame((s) => s.needs);
  const [tipsy, setTipsy] = useState(false);
  useEffect(() => { const id = setInterval(() => setTipsy(runtime.tipsy > 0.15), 300); return () => clearInterval(id); }, []);
  const m = tipsy ? "tipsy" : mood(needs);
  const rows = [["Food", needs.hunger, "#ff8a5c"], ["Energy", needs.energy, "#ffcf3f"], ["Fresh", needs.hygiene, "#4cc3f0"], ["Fun", needs.fun, "#c67f5e"]] as const;
  return (
    <div className="vitals" aria-label={`Mood: ${m}`}>
      <div className="mood"><b>{moodFace[m]}</b><span>{m}</span></div>
      <div className="bars">{rows.map(([n, v, c]) => <div key={n} className={`bar ${v < 25 ? "is-low" : ""}`}><span>{n}</span><i><em style={{ width: `${v}%`, background: c }} /></i></div>)}</div>
    </div>
  );
}

/** Small wall clock on the world's time. The exact time is in its label. */
function Clock() {
  const h = useRef<SVGLineElement>(null), m = useRef<SVGLineElement>(null), svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const tick = () => {
      const t = runtime.hour, hh = Math.floor(t), mm = Math.floor((t % 1) * 60);
      h.current?.setAttribute("transform", `rotate(${(t % 12) * 30} 32 32)`); m.current?.setAttribute("transform", `rotate(${(t % 1) * 360} 32 32)`);
      svg.current?.setAttribute("aria-label", `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, []);
  return (
    <svg className="clock" ref={svg} viewBox="0 0 64 64" role="img">
      <circle cx="32" cy="32" r="30" fill="#7a4526" /><circle cx="32" cy="32" r="25.500" fill="#fbf1dc" stroke="#c79a4b" strokeWidth="1.500" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1="32" y1="9.500" x2="32" y2={i % 3 ? 12.5 : 15} stroke="#3b241a" strokeWidth={i % 3 ? 1.5 : 2.6} transform={`rotate(${i * 30} 32 32)`} />)}
      <line ref={h} x1="32" y1="34" x2="32" y2="20" stroke="#2b1a12" strokeWidth="3.500" strokeLinecap="round" /><line ref={m} x1="32" y1="35" x2="32" y2="13" stroke="#2b1a12" strokeWidth="2" strokeLinecap="round" /><circle cx="32" cy="32" r="2.500" fill="#b5482f" />
    </svg>
  );
}

function RoomName() {
  const room = useGame((s) => s.room);
  return <div className="roomname" key={room} aria-live="polite">{roomById[room].name}</div>;
}

/** Thought bubble that follows her head. */
function Bubble() {
  const bubble = useGame((s) => s.bubble);
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!bubble) return;
    setShow(true);
    const id = setTimeout(() => setShow(false), 2600 + bubble.text.length * 45);
    return () => clearTimeout(id);
  }, [bubble]);
  useEffect(() => {
    if (!show) return;
    let id = 0;
    const loop = () => {
      const el = ref.current, h = runtime.head;
      if (el) {
        const w = el.offsetWidth / 2 + 10;
        const x = Math.max(w, Math.min(innerWidth - w, h.x)), y = Math.max(90 + el.offsetHeight, h.y);
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        el.style.visibility = h.visible ? "visible" : "hidden";
      }
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(id);
  }, [show]);
  return show && bubble ? <div className="bubble" ref={ref} role="status"><p key={bubble.key}>{bubble.text}</p></div> : null;
}

function Prompt({ touch }: { touch: boolean }) {
  const nearby = useGame((s) => s.nearby);
  const activity = useGame((s) => s.activity);
  if (activity) return activity.endLabel && activity.id !== "tv" && activity.id !== "ps5" ? <button className="prompt" onClick={() => { sfx("close"); endActivity(); }}>{!touch && <kbd>E</kbd>}{activity.endLabel}</button> : null;
  return nearby ? <Spot key={nearby.id} label={nearby.label} touch={touch} /> : null;
}

/** A small dot on the thing itself, with what pressing E would do beside it. */
function Spot({ label, touch }: { label: string; touch: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let id = 0;
    const loop = () => {
      const el = ref.current, m = runtime.marker;
      if (el) {
        const w = el.offsetWidth / 2 + 12, low = innerHeight - (touch ? 176 : 70);
        const x = Math.max(w, Math.min(innerWidth - w, m.x)), y = Math.max(150, Math.min(low, m.y));
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, calc(-100% - 14px))`;
        el.style.setProperty("--tail", `${m.x - x}px`);
        el.classList.toggle("is-off", Math.abs(m.x - x) > w || Math.abs(m.y - y) > 2);
        el.style.visibility = m.visible ? "visible" : "hidden";
      }
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(id);
  }, [touch]);
  return <button ref={ref} className="spot" onClick={interactNearest}>{touch ? <Icon name="tap" size={19} /> : <kbd>E</kbd>}<span>{label}</span></button>;
}

/** One hint at a time; each disappears for good once it has been learned. */
function Hints({ touch }: { touch: boolean }) {
  const done = useGame((s) => s.hintsDone);
  const nearby = useGame((s) => s.nearby);
  const busy = useGame((s) => !!s.activity);
  if (nearby || busy) return null;
  const hint = !done.includes("move") ? (touch ? "Use the stick to walk" : "Walk with W A S D. Hold Shift to run")
    : !done.includes("look") ? (touch ? "Drag the screen to look around" : "Drag with the mouse to look around")
    : !done.includes("interact") ? (touch ? "Walk up to things and tap them. Start with the red letter box" : "Walk up to things and press E. Start with the red letter box")
    : !done.includes("phone") ? (touch ? "Your phone is in the corner" : "Press P to check your phone") : null;
  return hint ? <div className="hint" key={hint}>{hint}</div> : null;
}

function PhoneButton({ touch }: { touch: boolean }) {
  const open = useGame((s) => s.phoneOpen);
  if (open) return null;
  return <button className={`phonebtn ${touch ? "is-touch" : ""}`} onClick={() => { sfx("open"); useGame.getState().setPhone(true); useGame.getState().hint("phone"); }} aria-label="Open phone" title="Phone (P)"><Icon name="phone" size={26} />{!touch && <kbd>P</kbd>}</button>;
}

function Toasts() {
  const toasts = useGame((s) => s.toasts);
  return <div className="toasts" aria-live="polite">{toasts.map((t) => <Toast key={t.id} {...t} />)}</div>;
}
function Toast({ id, title, note, kind }: { id: number; title: string; note?: string; kind: string }) {
  useEffect(() => { if (kind === "award") sfx("award"); const t = setTimeout(() => useGame.getState().dropToast(id), 4600); return () => clearTimeout(t); }, [id, kind]);
  return <div className={`toast toast-${kind}`}><Icon name={kind === "award" ? "trophy" : "bell"} /><div><b>{title}</b>{note && <span>{note}</span>}</div></div>;
}
