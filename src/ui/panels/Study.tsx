"use client";
import { useEffect, useRef } from "react";
import { awards, photos } from "@/config/profile";
import { projects } from "@/config/projects";
import { projectArt } from "@/world/lib/art";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";
import { links } from "@/config/profile";
import { Icon } from "../Icon";
import { Window } from "../Window";

function Art({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const src = projectArt(projects[index]).image as HTMLCanvasElement; ref.current!.getContext("2d")!.drawImage(src, 0, 0); }, [index]);
  return <canvas ref={ref} width={512} height={400} aria-hidden="true" />;
}

export function ProjectPanel({ id }: { id: string }) {
  const i = Math.max(0, projects.findIndex((p) => p.id === id)), p = projects[i];
  const go = (by: number) => { sfx("tap"); useGame.setState((s) => { const n = projects[(i + by + projects.length) % projects.length].id; return { panel: { type: "project", id: n }, seenProjects: s.seenProjects.includes(n) ? s.seenProjects : [...s.seenProjects, n] }; }); if (useGame.getState().seenProjects.length >= projects.length) useGame.getState().unlock("curator"); };
  return (
    <Window title={p.name} className="w-project">
      <div className="exhibit" key={p.id}>
        <figure className="exhibit-frame"><i aria-hidden="true" />{p.image ? <a href={p.image.src} target="_blank" rel="noreferrer" title="See it full size"><img src={p.image.src} width={p.image.w} height={p.image.h} alt={p.image.alt} /></a> : <Art index={i} />}</figure>
        <div className="placard">
          <header><h2>{p.name}</h2><p>{p.hook}</p></header>
          <dl><dt>Artist</dt><dd>Aditi</dd><dt>Year</dt><dd>{p.year}</dd><dt>Medium</dt><dd>{p.tech.join(", ")}</dd></dl>
          <ul>{p.contribution.map((c) => <li key={c}>{c}</li>)}</ul>
          <footer><a href={p.link.url} target="_blank" rel="noreferrer">{p.link.label}<Icon name="out" size={16} /></a><span><button onClick={() => go(-1)} aria-label="Previous project"><Icon name="back" size={18} /></button>{i + 1} of {projects.length}<button className="is-next" onClick={() => go(1)} aria-label="Next project"><Icon name="back" size={18} /></button></span></footer>
        </div>
      </div>
    </Window>
  );
}

export function Awards() {
  return (
    <Window title="Awards & Achievements" className="w-awards">
      <div className="awards">{awards.map((a) => <article key={a.id} className="award"><h3>{a.title}</h3><b>{a.result}</b><p>{a.note}</p></article>)}</div>
    </Window>
  );
}

export function Photo({ id }: { id: string }) {
  if (id === "instagram") return <Window title="From the album" className="w-photo"><p className="lead">There are more of these on my Instagram.</p><a className="albumlink" href={links.instagram} target="_blank" rel="noreferrer">Open Instagram</a></Window>;
  const p = photos.find((q) => q.id === id) ?? photos[0];
  return <Window title="From the album" className="w-photo"><figure className="polaroid"><img src={p.src} alt={p.title} /><figcaption>{p.title}</figcaption></figure><p className="lead">{p.note}</p><a className="albumlink" href={links.instagram} target="_blank" rel="noreferrer">More on Instagram</a></Window>;
}
