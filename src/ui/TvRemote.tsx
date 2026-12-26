"use client";
import { useEffect, useState } from "react";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { useRadio } from "@/store/radio";
import { useSettings } from "@/store/settings";
import { endActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { input } from "@/systems/input";
import { channels, FIRST, isGame, restartGame } from "@/systems/tv/screen";
import { Icon } from "./Icon";

/** Hold-to-press arrows for games, used by the remote and by the console's pad. */
export function Arrows({ pad }: { pad: "sides" | "all" }) {
  const stop = () => { input.joy.x = 0; input.joy.y = 0; };
  useEffect(() => stop, []);
  const hold = (x: number, y = 0) => ({ onPointerDown: () => { input.joy.x = x; input.joy.y = y; }, onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop });
  return (
    <div className={`arrows is-${pad}`}>
      {pad === "all" && <button className="is-up" {...hold(0, 1)} aria-label="Up"><Icon name="up" size={18} /></button>}
      <button className="is-left" {...hold(-1)} aria-label="Left"><Icon name="back" size={18} /></button>
      <button className="is-right" {...hold(1)} aria-label="Right"><Icon name="back" size={18} /></button>
      {pad === "all" && <button className="is-down" {...hold(0, -1)} aria-label="Down"><Icon name="up" size={18} /></button>}
    </div>
  );
}

/** The actual remote: a slab of black plastic with the volume rubbed off. Appears while she is on the sofa. */
export function TvRemote() {
  const watching = useGame((s) => s.activity?.id === "tv");
  const { tvOn, tvChannel } = useGame();
  const { music, muted, set } = useSettings(), signal = useLive((s) => s.signal);
  const [typed, setTyped] = useState("");
  const flip = (to: number) => { sfx("tv"); const n = channels.length - FIRST, next = FIRST + ((to - FIRST + n * 9) % n); useGame.setState({ tvOn: true, tvChannel: next }); restartGame(next); };
  const digit = (d: number) => { sfx("tap"); setTyped((s) => (s + d).slice(-2)); };
  // Like the real one: it waits a moment in case there is a second digit.
  useEffect(() => { if (!typed) return; const t = setTimeout(() => { const n = Number(typed); setTyped(""); if (n >= FIRST && n < channels.length) flip(n); else sfx("error"); }, typed.length > 1 ? 150 : 750); return () => clearTimeout(t); }, [typed]);
  useEffect(() => {
    if (!watching) return;
    const key = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) digit(Number(e.key));
      const now = useGame.getState().tvChannel;
      if (e.code === "Enter" && isGame(now)) restartGame(now);
      if (e.code === "PageUp" || e.key === "]") flip(now + 1);
      if (e.code === "PageDown" || e.key === "[") flip(now - 1);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [watching]);
  if (!watching) return null;
  const show = channels[tvChannel], fm = show.name === "Aditi FM TV", play = tvOn && (show.restart ? () => restartGame(tvChannel) : fm ? () => useRadio.getState().toggle() : null);
  const volume = (by: number) => { sfx("tap"); set({ muted: false, music: Math.max(0, Math.min(1, Math.round((music + by) * 10) / 10)) }); };
  return (
    <div className="remote" role="group" aria-label="TV remote">
      <div className="remote-top">
        <button className="rk is-power" onClick={() => { sfx("tv"); useGame.setState({ tvOn: !tvOn }); }} aria-label={tvOn ? "Turn TV off" : "Turn TV on"}><Icon name="power" size={17} /></button>
        <div className="remote-lcd" aria-live="polite"><b>{typed ? `${typed}_` : tvOn ? `CH ${tvChannel}` : "OFF"}</b><span>{tvOn ? (show.videos && signal === "lost" ? "signal lost" : show.name) : "zzz"}</span></div>
      </div>
      <div className="remote-pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => <button key={d} className="rk is-digit" onClick={() => digit(d)}>{d}</button>)}</div>
      <div className="remote-rock">
        <div><button className="rk" onClick={() => volume(0.1)} aria-label="Volume up">+</button><small>VOL</small><button className="rk" onClick={() => volume(-0.1)} aria-label="Volume down">−</button></div>
        <button className={`rk is-mute ${muted ? "is-on" : ""}`} onClick={() => { sfx("tap"); set({ muted: !muted }); }} aria-label={muted ? "Unmute" : "Mute"}><Icon name={muted ? "mute" : "sound"} size={17} /></button>
        <div><button className="rk" onClick={() => flip(tvChannel + 1)} aria-label="Next channel">+</button><small>CH</small><button className="rk" onClick={() => flip(tvChannel - 1)} aria-label="Previous channel">−</button></div>
      </div>
      {tvOn && show.pad && <Arrows pad={show.pad} />}
      {play && <button className="rk is-wide is-play" onClick={() => { sfx("select"); play(); }}>PLAY</button>}
      <button className="rk is-wide" onClick={() => endActivity()}>Get up</button>
      <em aria-hidden="true">GharVision</em>
    </div>
  );
}
