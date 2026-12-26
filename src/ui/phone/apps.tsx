"use client";
import { useEffect, useState } from "react";
import { butterflies } from "@/config/collectibles";
import { memories } from "@/config/memories";
import { links, photos, profile } from "@/config/profile";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";
import { skyOf, skyWords, useForecast } from "@/systems/forecast";
import { emote } from "@/systems/routines";
import { takePhoto } from "@/world/shutter";
import { Icon } from "../Icon";
import { useLetter } from "../useLetter";

/** Photos taken with the in-game camera. Kept only until the page closes. */
const roll: string[] = [];

/** Same post office as the red box outside: it only says "sent" once the server confirms. */
export function AnonymousApp() {
  const [text, setText] = useState(""), [trap, setTrap] = useState("");
  const { open, status, error, send, reset } = useLetter("phone");
  if (status === "sent") return (
    <div className="anon"><div className="anon-done"><span aria-hidden="true"><Icon name="check" size={34} /></span><h3>Delivered</h3><p>Your message reached my inbox. I have no idea who you are, and that is the fun part.</p><button className="cta is-anon" onClick={() => { setText(""); reset(); }}>Send another</button></div></div>
  );
  return (
    <form className="anon" onSubmit={(e) => { e.preventDefault(); void send(text, "", trap); }}>
      <h3>Tell me anything</h3><p>No name, no login. It goes straight to my inbox.</p>
      <textarea value={text} maxLength={2000} rows={6} onChange={(e) => setText(e.target.value)} placeholder="a secret, a compliment, a bug report..." aria-label="Your anonymous message" />
      <input className="trap" tabIndex={-1} aria-hidden="true" autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      {open === false && <p className="notice">Messages aren&apos;t connected yet, so nothing can be sent right now.</p>}
      {error && <p className="notice is-bad" role="alert">{error}</p>}
      <button className="cta is-anon" disabled={open !== true || status === "sending" || text.trim().length < 2}>{status === "sending" ? "Sending..." : "Send anonymously"}</button>
    </form>
  );
}

const grid = ["mirik", "on-stage", "howrah", "tea-garden", "christmas", "darjeeling", "street-play", "ganga", "humayun"] as const;
export function InstagramApp() {
  return (
    <div className="ig">
      <header><b>aditiiprasad</b></header>
      <div className="ig-me"><span><img src={profile.photo} alt="Aditi" /></span><div><b>{profile.name}</b><p>{profile.tagline}</p></div></div>
      <a className="cta is-ig" href={links.instagram} target="_blank" rel="noreferrer">Open on Instagram<Icon name="out" size={15} /></a>
      <div className="ig-grid">{grid.map((id) => <img key={id} src={memories[id].src} alt={memories[id].title} loading="lazy" />)}</div>
    </div>
  );
}
export function WhatsAppApp() {
  return (
    <div className="wa">
      <header><img src={profile.photo} alt="" /><div><b>{profile.name}</b><small>{links.whatsapp ? "tap below to chat" : "number not shared yet"}</small></div></header>
      <div className="wa-chat"><p>hey why do u wanna look at my whatsapp.</p>{!links.whatsapp && <p>my number isn&apos;t linked here yet. try Instagram or LinkedIn, or leave an anonymous message!</p>}</div>
      {links.whatsapp && <a className="cta is-wa" href={links.whatsapp} target="_blank" rel="noreferrer">Open on WhatsApp<Icon name="out" size={15} /></a>}
    </div>
  );
}

export function CameraApp() {
  const [shot, setShot] = useState<string | null>(null);
  const snap = async () => { sfx("shutter"); const s = await takePhoto(); roll.unshift(s); roll.length = Math.min(roll.length, 12); setShot(s); };
  return (
    <div className="pad center">
      {shot ? <><img className="shot" src={shot} alt="Your photo of the house" /><div className="row"><a className="btn" href={shot} download="ghar-ghar.jpg">Save</a><button className="btn btn-pink" onClick={() => setShot(null)}>Again</button></div></> : <><p>Frame the shot by moving around, then press the button.</p><button className="snap" onClick={() => void snap()} aria-label="Take photo" /><button className="btn" onClick={() => emote("pose", "wink", 8)}>Strike a pose</button></>}
    </div>
  );
}

export function GalleryApp() {
  const found = useGame((s) => s.found);
  const [big, setBig] = useState<{ src: string; title: string } | null>(null);
  if (big) return <div className="pad center"><button className="polaroid" onClick={() => setBig(null)}><img src={big.src} alt={big.title} /><span>{big.title}</span></button></div>;
  return (
    <div className="pad">
      <h3>Memories</h3><div className="tiles">{[...photos, ...Object.values(memories)].map((p) => <button key={p.src} onClick={() => setBig(p)}><img src={p.src} alt={p.title} loading="lazy" /></button>)}{roll.map((s, i) => <button key={i} onClick={() => setBig({ src: s, title: "at ghar ghar" })}><img src={s} alt="Taken in the house" /></button>)}</div>
      <h3>Butterflies <small>{found.length} / {butterflies.length}</small></h3>
      <div className="bugs">{butterflies.map((b) => <svg key={b.id} viewBox="0 0 40 32" aria-label={found.includes(b.id) ? "Found" : "Not found yet"} style={{ color: found.includes(b.id) ? b.color : "#ddd6ec" }}><path d="M20 16C12 0 1 4 4 13c1 4 6 5 10 5-6 1-8 6-4 10 4 3 9-3 10-9 1 6 6 12 10 9 4-4 2-9-4-10 4 0 9-1 10-5 3-9-8-13-16 3z" fill="currentColor" /></svg>)}</div>
    </div>
  );
}

export function WeatherApp() {
  const weather = useGame((s) => s.weather), w = useForecast((s) => s.now);
  useEffect(() => useForecast.getState().load(), []);
  const opts = [["clear", "Clear skies"], ["rain", "Rain"], ["petals", "Petal storm"]] as const;
  return (
    <div className="wx">
      <h3>Gurugram</h3>{w ? <><b className="wx-now">{w.temp}°</b><p>{skyWords[skyOf(w.code)]} · feels like {w.feels}°</p><ul>{w.days.map((d, i) => <li key={d.name}><span>{i ? d.name : "TODAY"}</span><span>{skyWords[skyOf(d.code)].split(".")[0]}</span><b>{d.max}° <i>{d.min}°</i></b></li>)}</ul><small>{w.live ? "Live from Open-Meteo" : "Simulated: the live forecast could not be reached"}</small></> : <p>Looking out of the window...</p>}
      <h4>Sky over the house</h4><div className="seg" role="group" aria-label="Sky over the house">{opts.map(([id, name]) => <button key={id} aria-pressed={weather === id} onClick={() => { sfx("select"); useGame.setState({ weather: id }); }}>{name}</button>)}</div>
    </div>
  );
}
