"use client";
import { useEffect, useRef } from "react";
import { playlists } from "@/config/songs";
import { currentSong, songsOf, useRadio } from "@/store/radio";
import { useSettings } from "@/store/settings";
import { sfx } from "@/systems/audio/engine";
import { Icon } from "../Icon";
import { Window } from "../Window";

export function RadioPanel() {
  return <Window title="Radio" className="w-radio" clear><RadioControls /></Window>;
}

/** Also used by the phone's Music app. Sound only: there is no video anywhere in here. */
export function RadioControls({ compact }: { compact?: boolean }) {
  const r = useRadio(), { on, playing, index, list, gone } = r;
  const { music, muted, set } = useSettings();
  const song = currentSong(r), page = r.pages[song.id], tape = playlists.find((p) => p.id === list)!;
  const status = r.offline ? "no signal. check the internet?" : r.tuning ? "tuning..." : song.artist;
  return (
    <div className={`radio is-${list} ${compact ? "is-compact" : ""}`}>
      <div className={`dial ${on ? "is-on" : ""}`}>
        <div className="dial-text"><b>{on ? song.title : "Aditi FM"}</b><span>{on ? status : "press the red one"}</span></div>
        <Equalizer live={on && playing && !r.tuning && !muted} />
        <i className="dial-bar"><em style={{ width: `${on ? Math.min(100, (r.at / r.length) * 100) : 0}%` }} /></i>
      </div>
      <div className="radio-keys">
        <button className={`key is-power ${on ? "is-lit" : ""}`} onClick={r.power} aria-label={on ? "Turn off" : "Turn on"}><Icon name="power" /></button>
        <button className="key" onClick={() => { sfx("tap"); r.skip(-1); }} aria-label="Previous song"><Icon name="prev" fill /></button>
        <button className="key is-big" onClick={() => { sfx("tap"); r.toggle(); }} aria-label={playing ? "Pause" : "Play"}><Icon name={playing ? "pause" : "play"} fill={!playing} size={26} /></button>
        <button className="key" onClick={() => { sfx("tap"); r.skip(1); }} aria-label="Next song"><Icon name="next" fill /></button>
        <label className="knobvol"><Icon name={muted ? "mute" : "sound"} size={17} /><input type="range" min={0} max={1} step={0.05} value={muted ? 0 : music} onChange={(e) => set({ music: +e.target.value, muted: false })} aria-label="Volume" /></label>
      </div>
      <div className="tapes" role="tablist" aria-label="Playlists">{playlists.map((p) => <button key={p.id} role="tab" aria-selected={p.id === list} className={`tape is-${p.id}`} onClick={() => { sfx("select"); if (p.id !== list) { if (on) r.pick(0, p.id); else useRadio.setState({ list: p.id, index: 0 }); } }}><span>{p.name}</span><i aria-hidden="true"><em /><em /></i></button>)}</div>
      <p className="tape-note">{tape.note}</p>
      <ol className="tracks">{songsOf(list).map((s, i) => { const lost = gone.includes(s.id), now = on && i === index; return <li key={s.id}><button disabled={lost} className={now ? "is-current" : ""} onClick={() => { sfx("tap"); r.pick(i); }}><i>{i + 1}</i><b>{s.title}</b><small>{lost ? "unavailable right now" : s.artist}</small></button></li>; })}</ol>
      <p className="radio-credit">30-second previews, streamed from Apple Music.{page && <> <a href={page} target="_blank" rel="noreferrer">Hear all of {song.title}</a></>}</p>
    </div>
  );
}

/** Two rows of little lamps. The store's previews cannot be analysed, so they dance from memory. */
function Equalizer({ live }: { live: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!, v = new Array(20).fill(0);
    let id = 0;
    const loop = (ms: number) => {
      const t = ms / 1000, beat = Math.pow(0.5 + 0.5 * Math.cos(t * 10.5), 4);
      c.clearRect(0, 0, 200, 46);
      for (let i = 0; i < 20; i++) {
        const bass = i < 6 ? beat * 0.5 : 0, want = live ? 0.28 + bass + 0.24 * Math.sin(t * (4 + i * 0.63) + i * 1.9) + 0.2 * Math.sin(t * 8.7 + i * 0.8) : 0;
        v[i] += (Math.max(0, want) - v[i]) * 0.3;
        for (let k = 0; k < 7; k++) { c.fillStyle = k < Math.round(v[i] * 8) ? (k > 5 ? "#ff6a3d" : k > 3 ? "#ffc24a" : "#ffe9b0") : "rgba(255,220,150,.09)"; c.fillRect(i * 10 + 1, 39 - k * 6, 8, 4); }
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [live]);
  return <canvas ref={ref} width={200} height={46} aria-hidden="true" />;
}
