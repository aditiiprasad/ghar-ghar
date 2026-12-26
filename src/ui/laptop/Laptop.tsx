"use client";
import { useEffect, useState, type ComponentType } from "react";
import { links } from "@/config/profile";
import { useGame } from "@/store/game";
import { endActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { ruko } from "@/systems/ruko";
import { Brand, type BrandId } from "../apps/Brand";
import { GitHubSite, LeetCodeSite, LinkedInSite, MediumSite, PortfolioSite } from "../apps/sites";
import { Clock } from "../Clock";
import { Icon } from "../Icon";
import { Slack } from "./Slack";
import { Terminal } from "./Terminal";

interface App { id: BrandId; name: string; view: ComponentType; url?: string; small?: boolean }
const Resume = () => { useEffect(ruko, []); return <div className="soon"><Brand id="file" size={72} /><h2>Coming Soon</h2><p>A fresh resume is on its way.</p></div>; };

/** To add an app: give it an icon in apps/Brand.tsx and list it here. A `url` opens it in the browser frame. */
const apps: App[] = [
  { id: "slack", name: "Slack", view: Slack },
  { id: "linkedin", name: "LinkedIn", view: LinkedInSite, url: links.linkedin },
  { id: "github", name: "GitHub", view: GitHubSite, url: links.github },
  { id: "medium", name: "Medium", view: MediumSite, url: links.medium },
  { id: "leetcode", name: "LeetCode", view: LeetCodeSite, url: links.leetcode },
  { id: "portfolio", name: "Portfolio", view: PortfolioSite, url: links.portfolio },
  { id: "terminal", name: "Terminal", view: Terminal },
  { id: "file", name: "Resume", view: Resume, small: true },
];

/** Her laptop: a small working desktop with a menu bar, a dock and one window at a time. */
export function Laptop() {
  const [id, setId] = useState<BrandId | null>(null), [full, setFull] = useState(false);
  const close = () => { sfx("close"); useGame.getState().open(null); endActivity(); };
  const run = (next: BrandId) => { sfx("tap"); setId(next); };
  const app = apps.find((a) => a.id === id);
  return (
    <div className="layer" onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="laptop" role="dialog" aria-modal="true" aria-label="Aditi's laptop">
        <div className="desktop">
          <header className="menubar"><b>{app?.name ?? "Desktop"}</b><span className="menubar-gap" /><Clock /><button onClick={close}><Icon name="power" size={14} />Close laptop</button></header>
          <div className="desk">
            <div className="icons">{apps.map((a) => <button key={a.id} className="dicon" onClick={() => run(a.id)}><Brand id={a.id} size={50} /><span>{a.name}</span></button>)}</div>
            {app && (
              <section className={`appwin ${full ? "is-full" : ""} ${app.small ? "is-small" : ""}`} key={app.id} aria-label={app.name}>
                <header className="winbar">
                  <span className="lights"><button className="is-r" onClick={() => { sfx("close"); setId(null); }} aria-label="Close window" /><button className="is-y" onClick={() => { sfx("tap"); setId(null); }} aria-label="Minimise window" /><button className="is-g" onClick={() => { sfx("tap"); setFull(!full); }} aria-label={full ? "Smaller window" : "Bigger window"} /></span>
                  {app.url ? <span className="address"><Icon name="lock" size={12} />{app.url.replace("https://", "").replace(/\/$/, "")}</span> : <b>{app.name}</b>}
                </header>
                <div className="appwin-body"><app.view /></div>
              </section>
            )}
          </div>
          <nav className="osdock" aria-label="Dock">{apps.filter((a) => !a.small).map((a) => <button key={a.id} className={a.id === id ? "is-on" : ""} onClick={() => run(a.id)} aria-label={a.name} title={a.name}><Brand id={a.id} size={42} /></button>)}</nav>
        </div>
      </div>
    </div>
  );
}
