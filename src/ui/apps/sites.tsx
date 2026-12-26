"use client";
import { useEffect, useState, type ReactNode } from "react";
import { education, experience, links, skills } from "@/config/profile";
import { articles, github, leetcode, linkedin, type Repo } from "@/config/social";
import { Icon } from "../Icon";
import { Brand } from "./Brand";

/** Pages shared by the laptop's browser and the phone's apps. They adapt to the width they are given. */
const Out = ({ href, className, children }: { href: string; className?: string; children: ReactNode }) => <a className={`cta ${className ?? ""}`} href={href} target="_blank" rel="noreferrer">{children}<Icon name="out" size={16} /></a>;

export function LinkedInSite() {
  return (
    <div className="site li">
      <nav aria-hidden="true"><Brand id="linkedin" size={32} /><span className="li-search"><Icon name="search" size={15} />Search</span><i>Home</i><i>My Network</i><i>Jobs</i><i>Messaging</i></nav>
      <section className="li-card li-top">
        <img className="li-banner" src={linkedin.banner} alt="" /><img className="li-photo" src={linkedin.photo} alt="Aditi by a lake" />
        <div className="li-in">
          <h2>{linkedin.name} <svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="Verified"><path d="M12 2.500 20 5v6.500c0 5-3.400 8.500-8 10-4.600-1.500-8-5-8-10V5z" fill="none" stroke="#5c6670" strokeWidth="1.800" /><path d="m8.500 12 2.500 2.500 4.500-5" fill="none" stroke="#5c6670" strokeWidth="1.800" /></svg> <small>{linkedin.pronouns}</small></h2>
          <p>{linkedin.headline}</p>
          <p className="dim">{linkedin.orgs.join(" · ")}</p><p className="dim">{linkedin.place} · <b>{linkedin.connections}</b></p>
          <Out href={links.linkedin} className="is-li">Open on LinkedIn</Out>
        </div>
      </section>
      <section className="li-card li-in"><h3>Experience</h3>{experience.map((e) => <article key={e.org}><span className="li-logo" aria-hidden="true">{e.org[0]}</span><div><b>{e.role}</b><p>{e.org}</p><p className="dim">{e.when} · {e.where}</p><p>{e.text}</p></div></article>)}</section>
      <section className="li-card li-in"><h3>Education</h3><article><span className="li-logo" aria-hidden="true">B</span><div><b>{education[0].org}</b><p>{education[0].title}</p><p className="dim">{education[0].when}</p></div></article></section>
      <section className="li-card li-in"><h3>Skills</h3><ul className="li-skills">{Object.values(skills).flat().map((s) => <li key={s}>{s}</li>)}</ul></section>
    </div>
  );
}

const langs: Record<string, string> = { TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572a5", Java: "#b07219", HTML: "#e34c26", CSS: "#663399", "C++": "#f34b7d", C: "#555555", Go: "#00add8", "Jupyter Notebook": "#da5b0b" };
/** Repositories listed by name only; their GitHub description is left out. */
const nameOnly = ["store-intelligence"];
let fresh: { repos: Repo[]; count: number; followers: number; following: number } | null = null;
/** Public profile data, straight from GitHub to the visitor's browser. No key, no account. */
async function refresh() {
  if (fresh) return fresh;
  const get = async (path: string) => { const r = await fetch(`https://api.github.com/users/${github.login}${path}`, { headers: { Accept: "application/vnd.github+json" } }); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
  const [me, list] = await Promise.all([get(""), get("/repos?per_page=100&sort=pushed")]);
  const repos = (list as { name: string; description: string | null; language: string | null; stargazers_count: number; fork: boolean }[]).filter((r) => !r.fork && r.name !== github.login).map((r) => ({ name: r.name, about: r.description && !nameOnly.includes(r.name) ? r.description : undefined, lang: r.language ?? undefined, stars: r.stargazers_count })).sort((a, b) => b.stars - a.stars);
  return (fresh = { repos, count: me.public_repos, followers: me.followers, following: me.following });
}

export function GitHubSite() {
  const [live, setLive] = useState(fresh), [light, setLight] = useState(false), [all, setAll] = useState(false);
  useEffect(() => { let on = true; refresh().then((d) => { if (on) setLive(d); }).catch(() => {}); return () => { on = false; }; }, []);
  const repos = live?.repos ?? github.top, shown = all ? repos : repos.slice(0, 6);
  return (
    <div className={`site gh ${light ? "is-light" : ""}`}>
      <nav><Brand id="github" size={30} /><b>{github.login}</b><button onClick={() => setLight(!light)}>{light ? "Dark" : "Light"} mode</button></nav>
      <div className="gh-tabs" aria-hidden="true"><span className="is-on">Overview</span><span>Repositories <i>{live?.count ?? github.repos}</i></span><span>Stars <i>{github.starred}</i></span></div>
      <div className="gh-body">
        <aside><img src="/photos/aditi.png" alt="Aditi" /><div><h2>{github.name}</h2><p className="dim">{github.login}</p><p>{github.bio}</p><p className="dim"><b>{live?.followers ?? github.followers}</b> followers · <b>{live?.following ?? github.following}</b> following</p><p className="dim">{github.org} · {github.place}</p><Out href={links.github} className="is-gh">Open on GitHub</Out></div></aside>
        <div>
          <pre className="gh-readme"><small>{github.login} / README.md</small>{"SYSTEM BOOT...\nLOADING PROFILE...\nSTATUS: ONLINE 100%"}</pre>
          <h3>Popular repositories</h3>
          <ul className="gh-repos">{shown.map((r) => <li key={r.name}><a href={`${links.github}/${r.name}`} target="_blank" rel="noreferrer">{r.name}</a><em>Public</em>{r.about && <p>{r.about}</p>}<div>{r.lang && <span><i style={{ background: langs[r.lang] ?? "#8b949e" }} />{r.lang}</span>}{r.stars > 0 && <span>★ {r.stars}</span>}</div></li>)}</ul>
          {repos.length > 6 && <button className="gh-more" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${repos.length}`}</button>}
          <p className="gh-total"><b>{github.contributions}</b> contributions, longest streak {github.streak} days <span className="dim">(December 2026)</span></p>
        </div>
      </div>
    </div>
  );
}

export function LeetCodeSite() {
  const C = 2 * Math.PI * 44; let from = 0;
  return (
    <div className="site lc">
      <nav aria-hidden="true"><Brand id="leetcode" size={28} /><i>Explore</i><i>Problems</i><i>Contest</i><i>Discuss</i></nav>
      <div className="lc-body">
        <section><div className="lc-me"><img src="/photos/aditi.png" alt="Aditi" /><div><h2>{leetcode.login}</h2><p className="dim">Rank {leetcode.rank}</p></div></div><p className="lc-badge">{leetcode.badge} · contest rating {leetcode.rating}</p><p className="dim">Top {leetcode.top}</p><Out href={links.leetcode} className="is-lc">Open on LeetCode</Out></section>
        <section className="lc-solved">
          <svg viewBox="0 0 110 110" role="img" aria-label={`${leetcode.solved} problems solved`}><circle cx="55" cy="55" r="44" fill="none" stroke="#3a3a3a" strokeWidth="6" />{leetcode.split.map((s) => { const len = (s.done / leetcode.solved) * C, at = from; from += len; return <circle key={s.name} cx="55" cy="55" r="44" fill="none" stroke={s.color} strokeWidth="6" strokeDasharray={`${len - 3} ${C}`} strokeDashoffset={-at} transform="rotate(-90 55 55)" />; })}<text x="55" y="57" textAnchor="middle" fontSize="23" fontWeight="700" fill="#fff">{leetcode.solved}</text><text x="55" y="72" textAnchor="middle" fontSize="9" fill="#a3a3a3">solved</text></svg>
          <dl>{leetcode.split.map((s) => <div key={s.name}><dt style={{ color: s.color }}>{s.name}</dt><dd>{s.done}<small>/{s.of}</small></dd></div>)}</dl>
        </section>
      </div>
    </div>
  );
}

function Thumb({ src }: { src: string }) {
  const [ok, setOk] = useState(true);
  return ok ? <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setOk(false)} /> : <Brand id="medium" size={56} />;
}
export function MediumSite() {
  return (
    <div className="site md">
      <nav><b>Medium</b><Out href={links.medium} className="is-md">Open on Medium</Out></nav>
      <header><h2>Aditi</h2><p>Interview stories, mostly.</p></header>
      {articles.map((a) => <a key={a.url} className="md-card" href={a.url} target="_blank" rel="noreferrer"><div><h3>{a.title}</h3>{a.text && <p>{a.text}</p>}<small>{a.date} · Read on Medium</small></div><Thumb src={a.image} /></a>)}
    </div>
  );
}

export function PortfolioSite() {
  const [ready, setReady] = useState(false);
  return (
    <div className="site pf">
      <div className="pf-bar"><span>The other website: the sensible one.</span><Out href={links.portfolio} className="is-pf">Open portfolio</Out></div>
      <div className="pf-frame">{!ready && <p>Loading aditi-portfolio-six.vercel.app...</p>}<iframe src={links.portfolio} title="Aditi's portfolio" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" onLoad={() => setReady(true)} /></div>
    </div>
  );
}
