"use client";
import { useEffect, useState, type ComponentType } from "react";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";
import { skyOf, skyWords, useForecast } from "@/systems/forecast";
import { Brand, type BrandId } from "../apps/Brand";
import { GitHubSite, LeetCodeSite, LinkedInSite, MediumSite, PortfolioSite } from "../apps/sites";
import { CallFriends } from "../CallFriends";
import { Clock } from "../Clock";
import { Icon } from "../Icon";
import { RadioControls } from "../panels/RadioPanel";
import { SettingsForm } from "../panels/System";
import { AnonymousApp, CameraApp, GalleryApp, InstagramApp, WeatherApp, WhatsAppApp } from "./apps";

interface App { id: BrandId; name: string; view: ComponentType; dock?: boolean; bar?: string }

/** To add an app: draw its icon in apps/Brand.tsx and list it here. `bar` is the colour behind the app's title. */
const apps: App[] = [
  { id: "call", name: "Friends", view: CallFriends, bar: "#1f7a4d" },
  { id: "instagram", name: "Instagram", view: InstagramApp, bar: "#fff" },
  { id: "whatsapp", name: "WhatsApp", view: WhatsAppApp, bar: "#008069" },
  { id: "linkedin", name: "LinkedIn", view: LinkedInSite, bar: "#fff" },
  { id: "github", name: "GitHub", view: GitHubSite, bar: "#010409" },
  { id: "leetcode", name: "LeetCode", view: LeetCodeSite, bar: "#282828" },
  { id: "medium", name: "Medium", view: MediumSite, bar: "#fff" },
  { id: "portfolio", name: "Portfolio", view: PortfolioSite, bar: "#fff" },
  { id: "anonymous", name: "Anonymous Messages", view: AnonymousApp, bar: "#b3121d" },
  { id: "camera", name: "Camera", view: CameraApp, dock: true },
  { id: "gallery", name: "Photos", view: GalleryApp, dock: true },
  { id: "music", name: "Music", view: () => <RadioControls compact />, dock: true },
  { id: "settings", name: "Settings", view: SettingsForm, dock: true },
];
const dark = (bar?: string) => !!bar && bar !== "#fff";

/** She can keep walking while the phone is out. */
export function Phone() {
  const open = useGame((s) => s.phoneOpen), written = useGame((s) => s.unlocked.includes("letter"));
  const [mounted, setMounted] = useState(false);
  const [id, setId] = useState<BrandId | "weather" | null>(null);
  useEffect(() => {
    if (open) { setMounted(true); useGame.getState().hint("phone"); useForecast.getState().load(); return; }
    const t = setTimeout(() => { setMounted(false); setId(null); }, 320);
    return () => clearTimeout(t);
  }, [open]);
  if (!mounted) return null;
  const app = id === "weather" ? { name: "Weather", view: WeatherApp, bar: "#3b7fc4" } : apps.find((a) => a.id === id);
  const go = (to: typeof id) => { sfx("tap"); setId(to); };
  const launch = (a: App) => <button key={a.id} className={`app ${a.id === "anonymous" && !written ? "is-calling" : ""}`} onClick={() => go(a.id)} aria-label={a.name}><Brand id={a.id} size={52} />{a.id === "anonymous" && !written && <em aria-label="1 notification">1</em>}{!a.dock && <span>{a.id === "anonymous" ? "Anonymous" : a.name}</span>}</button>;
  return (
    <div className={`phone ${open ? "" : "is-closing"}`} role="dialog" aria-label="Phone">
      <div className="charm" aria-hidden="true"><i /><b>★</b></div>
      <div className="phone-face">
        <div className={`phone-screen ${app ? "is-app" : ""}`}>
          <div className={`phone-status ${app && !dark(app.bar) ? "is-ink" : ""}`} style={app ? { background: app.bar ?? "#fff" } : undefined}><Clock /><em aria-hidden="true" /></div>
          {app ? <div className="phone-app" key={id}><header className={dark(app.bar) ? "is-dark" : ""} style={{ background: app.bar ?? "#fff" }}><button onClick={() => go(null)} aria-label="Back to home screen"><Icon name="back" size={20} /></button><h2>{app.name}</h2></header><div className="phone-body"><app.view /></div></div>
            : <div className="phone-home"><Widget open={() => go("weather")} /><div className="grid">{apps.filter((a) => !a.dock).map(launch)}</div><div className="appdock">{apps.filter((a) => a.dock).map(launch)}</div></div>}
          <button className="phone-bar" onClick={() => { sfx(app ? "tap" : "close"); if (app) setId(null); else useGame.getState().setPhone(false); }} aria-label={app ? "Home screen" : "Put the phone away"}><i /></button>
        </div>
      </div>
    </div>
  );
}

function Widget({ open }: { open: () => void }) {
  const w = useForecast((s) => s.now);
  return <button className="widget" onClick={open} aria-label="Weather"><Clock /><span>{w ? <><b>{w.temp}°</b> {skyWords[skyOf(w.code)].split(".")[0]}<small>Gurugram{w.live ? "" : ", simulated"}</small></> : "Weather"}</span></button>;
}
