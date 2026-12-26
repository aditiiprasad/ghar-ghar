"use client";
import { useMemo, useState } from "react";
import { books, type Book, type Shelf } from "@/config/books";
import { sfx } from "@/systems/audio/engine";
import { Icon } from "../Icon";
import { Window } from "../Window";

const shelves: Record<Shelf, string> = { read: "Read", "currently-reading": "Reading now", "to-read": "To read", "did-not-finish": "Did not finish" };
const sorts = { shelf: "As shelved", title: "Title", mine: "Her rating", avg: "Goodreads rating" } as const;
type Tab = "all" | Shelf;
const count = (t: Tab) => (t === "all" ? books.length : books.filter((b) => b.shelf === t).length);

/** Cover drawn from the book's own title and author, in its spine colours. */
function Cover({ b, big }: { b: Book; big?: boolean }) {
  const n = [...b.title].reduce((a, c) => a + c.charCodeAt(0), 0);
  return (
    <span className={`cover is-${n % 5} ${big ? "is-big" : ""} ${b.title.length > 34 ? "is-long" : ""}`} style={{ "--bg": b.look[0], "--fg": b.look[1] } as React.CSSProperties} aria-hidden="true">
      <i />{b.series && <small>{b.series}</small>}<b>{b.title}</b><em>{b.by}</em>
    </span>
  );
}
const Stars = ({ n }: { n: number }) => <span className="rating" role="img" aria-label={`${n} out of 5`}>{[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" size={15} fill={i <= n} />)}</span>;

export function Books() {
  const [tab, setTab] = useState<Tab>("all"), [find, setFind] = useState(""), [sort, setSort] = useState<keyof typeof sorts>("shelf"), [open, setOpen] = useState<Book | null>(null);
  const list = useMemo(() => {
    const q = find.trim().toLowerCase(), out = books.filter((b) => (tab === "all" || b.shelf === tab) && (!q || `${b.title} ${b.by} ${b.series ?? ""}`.toLowerCase().includes(q)));
    if (sort === "title") out.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "mine") out.sort((a, b) => (b.mine ?? 0) - (a.mine ?? 0));
    if (sort === "avg") out.sort((a, b) => b.avg - a.avg);
    return out;
  }, [tab, find, sort]);
  const step = (by: number) => { sfx("tap"); setOpen((o) => list[(list.indexOf(o!) + by + list.length) % list.length]); };

  return (
    <Window title="The library" className="w-library">
      {open ? (
        <article className="bookpage" key={open.title}>
          <Cover b={open} big />
          <div className="bookpage-right">
            <h2>{open.title}</h2>{open.series && <p className="series">{open.series}</p>}<p className="lead">by {open.by}</p>
            <dl>
              <dt>Shelf</dt><dd>{shelves[open.shelf]}</dd>
              <dt>Her rating</dt><dd>{open.mine ? <Stars n={open.mine} /> : "not rated yet"}</dd>
              <dt>Goodreads</dt><dd>{open.avg.toFixed(2)} average</dd>
              {open.read && <><dt>Read</dt><dd>{open.read}</dd></>}
              <dt>Added</dt><dd>{open.added}</dd>
            </dl>
            <div className="row"><button className="btn" onClick={() => { sfx("tap"); setOpen(null); }}>Back to the shelf</button><button className="btn" onClick={() => step(-1)} aria-label="Previous book"><Icon name="back" size={18} /></button><button className="btn is-next" onClick={() => step(1)} aria-label="Next book"><Icon name="back" size={18} /></button>
              <a className="btn btn-pink" href={`https://www.goodreads.com/search?q=${encodeURIComponent(`${open.title} ${open.by}`)}`} target="_blank" rel="noreferrer">Look it up</a></div>
          </div>
        </article>
      ) : (
        <>
          <div className="libbar">
            <input type="search" placeholder="Search titles and authors" value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search the library" />
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)} aria-label="Sort by">{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </div>
          <div className="libtabs" role="tablist">{(["all", ...Object.keys(shelves)] as Tab[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => { sfx("tap"); setTab(t); }}>{t === "all" ? "Everything" : shelves[t]} <small>{count(t)}</small></button>)}</div>
          {list.length ? <ul className="covers">{list.map((b) => <li key={b.title + b.by}><button onClick={() => { sfx("grass"); setOpen(b); }}><Cover b={b} /><b>{b.title}</b><small>{b.by}</small></button></li>)}</ul> : <p className="lead libnone">Nothing on this shelf matches “{find}”.</p>}
        </>
      )}
    </Window>
  );
}
