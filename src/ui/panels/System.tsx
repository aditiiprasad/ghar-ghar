"use client";
import { achievements, type AchievementId } from "@/config/achievements";
import { roomById, STOREY, upperRooms, type RoomId } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { useSettings } from "@/store/settings";
import { endActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { FloorPlan } from "../hud/FloorPlan";
import { Window } from "../Window";

export function SettingsForm() {
  const s = useSettings();
  return (
    <div className="settings">
      <div className="switch"><span>All sound</span><div className="seg" role="group" aria-label="All sound">{[false, true].map((v) => <button key={String(v)} aria-pressed={s.muted === v} onClick={() => { s.set({ muted: v }); if (!v) sfx("select"); }}>{v ? "Off" : "On"}</button>)}</div></div>
      <label className="slider"><span>Sounds</span><input type="range" min={0} max={1} step={0.05} value={s.sound} onChange={(e) => s.set({ sound: +e.target.value })} onPointerUp={() => sfx("select")} /></label>
      <label className="slider"><span>Music</span><input type="range" min={0} max={1} step={0.05} value={s.music} onChange={(e) => s.set({ music: +e.target.value })} /></label>
      <label className="slider"><span>Look speed</span><input type="range" min={0.4} max={2} step={0.1} value={s.sensitivity} onChange={(e) => s.set({ sensitivity: +e.target.value })} /></label>
      <div className="switch"><span>Graphics</span><div className="seg" role="group" aria-label="Graphics">{(["low", "high"] as const).map((q) => <button key={q} aria-pressed={s.quality === q} onClick={() => { sfx("tap"); s.set({ quality: q, qualityChosen: true }); }}>{q === "low" ? "Fast" : "Pretty"}</button>)}</div></div>
      <div className="switch"><span>Flip up and down</span><div className="seg" role="group" aria-label="Flip vertical look">{[false, true].map((v) => <button key={String(v)} aria-pressed={s.invertY === v} onClick={() => { sfx("tap"); s.set({ invertY: v }); }}>{v ? "On" : "Off"}</button>)}</div></div>
    </div>
  );
}

export function Pause() {
  const unlocked = useGame((s) => s.unlocked);
  const all = Object.keys(achievements).length;
  return (
    <Window title="Taking a break" className="w-pause">
      <SettingsForm />
      <h3>Controls</h3>
      <dl className="keys"><dt>W A S D</dt><dd>Walk</dd><dt>Shift</dt><dd>Run</dd><dt>Space</dt><dd>Jump</dd><dt>E</dt><dd>Use things</dd><dt>Drag / wheel</dt><dd>Look, zoom</dd><dt>P / M</dt><dd>Phone, map</dd></dl>
      <details className="trophies"><summary>{unlocked.length} of {all} achievements</summary><AchievementList /></details>
      <div className="row row-between"><small /> <button className="btn btn-pink" onClick={() => { sfx("close"); useGame.getState().open(null); }}>Keep playing</button></div>
    </Window>
  );
}

export function MapPanel() {
  const go = (id: RoomId) => {
    const g = useGame.getState();
    if (g.activity) endActivity(true);
    const { spawn: [x, z, h], level = 0 } = roomById[id];
    runtime.teleport = [x, z, h, level * STOREY];
    runtime.cam.yaw = h + Math.PI;
    sfx("collect");
    g.open(null);
  };
  return <Window title="The house" className="w-map"><p className="lead">Pick a room to hop there.</p><div className="map-floors">{[...upperRooms].reverse().map((r) => <button key={r.id} className="btn" onClick={() => go(r.id)}>{r.name}</button>)}</div><FloorPlan labels onPick={go} /></Window>;
}

export function AchievementList() {
  const unlocked = useGame((s) => s.unlocked);
  return <ul className="achievements">{(Object.keys(achievements) as AchievementId[]).map((id) => { const on = unlocked.includes(id); return <li key={id} className={on ? "is-on" : ""}><span aria-hidden="true">{on ? "★" : "☆"}</span><div><b>{achievements[id].title}</b><small>{on ? achievements[id].note : "still a secret"}</small></div></li>; })}</ul>;
}
