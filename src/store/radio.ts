import { create } from "zustand";
import { playlists, type PlaylistId, type Song } from "@/config/songs";
import { sfx } from "@/systems/audio/engine";
import { leaveStage, takeStage } from "@/systems/audio/stage";
import { useGame } from "./game";
import { level, useSettings } from "./settings";

/**
 * One radio, controlled from the living room and the phone. Sound only, and it
 * never starts by itself. Plays the official previews from the iTunes Store.
 */
interface Radio {
  on: boolean;
  playing: boolean;
  list: PlaylistId;
  index: number;
  /** seconds into the preview */
  at: number;
  length: number;
  tuning: boolean;
  /** songs the store would not play, greyed out in the list */
  gone: number[];
  offline: boolean;
  /** Apple Music page per song */
  pages: Record<number, string>;
  power: () => void;
  toggle: () => void;
  skip: (by: number) => void;
  pick: (index: number, list?: PlaylistId) => void;
}

export const songsOf = (list: PlaylistId) => playlists.find((p) => p.id === list)!.songs;
export const currentSong = (r: Pick<Radio, "list" | "index">): Song => songsOf(r.list)[r.index];

/** A sliver of silence: playing it inside the click lets phones play the real thing a moment later. */
const HUSH = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
let el: HTMLAudioElement | null = null, primed = false, turn = 0;
let previews: Map<number, string> | null = null, asking: Promise<Map<number, string>> | null = null;

const lookup = () => (asking ??= (async () => {
  const ids = playlists.flatMap((p) => p.songs.map((s) => s.id));
  const r = await fetch(`https://itunes.apple.com/lookup?id=${ids.join(",")}&country=in`);
  if (!r.ok) throw new Error(String(r.status));
  const { results } = await r.json() as { results: { trackId?: number; previewUrl?: string; trackViewUrl?: string }[] };
  const found = new Map<number, string>(), pages: Record<number, string> = {};
  for (const t of results) if (t.trackId) { if (t.previewUrl) found.set(t.trackId, t.previewUrl); if (t.trackViewUrl) pages[t.trackId] = t.trackViewUrl; }
  if (!found.size) throw new Error("empty");
  useRadio.setState({ pages, gone: ids.filter((i) => !found.has(i)), offline: false });
  return (previews = found);
})().catch((e) => { asking = null; throw e; }));

const player = () => {
  if (el) return el;
  el = new Audio();
  el.preload = "auto";
  const volume = () => { el!.volume = Math.min(1, level("music")); el!.muted = useSettings.getState().muted; };
  volume();
  useSettings.subscribe(volume);
  el.addEventListener("timeupdate", () => { if (el!.src !== HUSH) useRadio.setState({ at: el!.currentTime, length: el!.duration || 30 }); });
  el.addEventListener("ended", () => { if (useRadio.getState().playing && el!.src !== HUSH) useRadio.getState().skip(1); });
  el.addEventListener("error", () => { if (el!.src !== HUSH && useRadio.getState().playing) lose(currentSong(useRadio.getState()).id); });
  return el;
};

/** This one will not play: mark it, and move along if anything is left on the list. */
function lose(id: number) {
  useRadio.setState((s) => ({ gone: s.gone.includes(id) ? s.gone : [...s.gone, id] }));
  const r = useRadio.getState();
  if (songsOf(r.list).every((s) => r.gone.includes(s.id))) { silence(); useRadio.setState({ playing: false, tuning: false }); leaveStage("radio"); }
  else r.skip(1);
}

const silence = () => { turn++; el?.pause(); };

async function play(fresh: boolean) {
  const mine = ++turn, a = player(), song = currentSong(useRadio.getState());
  takeStage({ id: "radio", stop: () => { silence(); useRadio.setState({ playing: false }); }, resume: () => { const r = useRadio.getState(); if (r.on && !r.playing) r.toggle(); } });
  if (!fresh && a.dataset.song === String(song.id)) { a.play().catch(() => useRadio.setState({ playing: false })); return; }
  if (!primed) { primed = true; a.src = HUSH; void a.play().catch(() => {}); }
  useRadio.setState({ tuning: true, at: 0 });
  try {
    const all = previews ?? await lookup();
    if (mine !== turn) return;
    const src = all.get(song.id);
    if (!src) { useRadio.setState({ tuning: false }); lose(song.id); return; }
    a.dataset.song = String(song.id);
    a.src = src;
    await a.play();
    if (mine === turn) useRadio.setState({ tuning: false });
  } catch (e) {
    if (mine !== turn || (e as Error).name === "AbortError") return;
    useRadio.setState({ tuning: false, playing: false, offline: !previews });
    leaveStage("radio");
  }
}

export const useRadio = create<Radio>((set, get) => {
  const start = (patch: Partial<Radio>, fresh = true) => { set({ on: true, playing: true, ...patch }); useGame.getState().unlock("dj"); void play(fresh); };
  return {
    on: false, playing: false, list: "changa", index: 0, at: 0, length: 30, tuning: false, gone: [], offline: false, pages: {},
    power: () => {
      sfx("tv");
      if (get().on) { silence(); set({ on: false, playing: false, tuning: false }); leaveStage("radio"); }
      else start({}, false);
    },
    toggle: () => {
      if (!get().playing) return start({}, false);
      silence(); set({ playing: false, tuning: false }); leaveStage("radio");
    },
    skip: (by) => {
      const { list, index, gone } = get(), songs = songsOf(list);
      let n = index;
      for (let i = 0; i < songs.length; i++) { n = (n + by + songs.length) % songs.length; if (!gone.includes(songs[n].id)) break; }
      start({ index: n });
    },
    pick: (index, list = get().list) => start({ index, list }),
  };
});
