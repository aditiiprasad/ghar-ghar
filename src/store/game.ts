import { create } from "zustand";
import { persist } from "zustand/middleware";
import { roomById, type RoomId } from "@/config/house";
import { achievements, type AchievementId } from "@/config/achievements";
import { butterflies } from "@/config/collectibles";
import { adoptOldSave } from "./legacy";
import type { Food } from "@/config/foods";
import type { Activity } from "@/systems/activities";

export type TvRoom = "living" | "bedroom";
export type Panel =
  | { type: "letter" } | { type: "laptop" } | { type: "project"; id: string } | { type: "wardrobe" }
  | { type: "fridge" } | { type: "cook" } | { type: "pause" } | { type: "map" } | { type: "radio" }
  | { type: "bar" } | { type: "parrot" } | { type: "awards" } | { type: "books" } | { type: "paint" } | { type: "photo"; id: string } | { type: "party" } | { type: "landline" } | { type: "contribute"; id: string };

export interface Needs { hunger: number; energy: number; hygiene: number; fun: number }
export interface Toast { id: number; kind: "award" | "info"; title: string; note?: string }

interface Game {
  phase: "loading" | "title" | "playing";
  panel: Panel | null;
  phoneOpen: boolean;
  room: RoomId;
  nearby: { id: string; label: string } | null;
  activity: Activity | null;
  held: Food | null;
  bubble: { text: string; key: number } | null;
  toasts: Toast[];
  needs: Needs;
  /** 0 = as designed, 1 = very well fed */
  softness: number;
  outfit: string;
  hair: string;
  /** drinks had this visit */
  rounds: number;
  weather: "clear" | "rain" | "petals";
  tvOn: boolean;
  /** which of the two televisions is on */
  tvRoom: TvRoom;
  tvChannel: number;
  visited: RoomId[];
  found: string[];
  unlocked: AchievementId[];
  seenProjects: string[];
  washed: string[];
  hintsDone: string[];

  open: (panel: Panel | null) => void;
  setPhone: (open: boolean) => void;
  say: (text: string) => void;
  toast: (t: Omit<Toast, "id">) => void;
  dropToast: (id: number) => void;
  unlock: (id: AchievementId) => void;
  need: (patch: Partial<Needs>) => void;
  enterRoom: (room: RoomId) => void;
  find: (id: string) => void;
  hint: (id: string) => void;
}

adoptOldSave("save");
const clamp = (n: number) => Math.max(0, Math.min(100, n));
let uid = 1;

export const useGame = create<Game>()(
  persist(
    (set, get) => ({
      phase: "loading", panel: null, phoneOpen: false, room: "lawn", nearby: null, activity: null, held: null,
      bubble: null, toasts: [], needs: { hunger: 72, energy: 84, hygiene: 66, fun: 70 }, softness: 0,
      outfit: "denim", hair: "waves", rounds: 0, weather: "clear", tvOn: false, tvRoom: "living", tvChannel: 0,
      visited: [], found: [], unlocked: [], seenProjects: [], washed: [], hintsDone: [],

      open: (panel) => set(panel ? { panel, phoneOpen: false } : { panel }),
      setPhone: (phoneOpen) => set({ phoneOpen }),
      say: (text) => set({ bubble: { text, key: uid++ } }),
      toast: (t) => set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id: uid++ }] })),
      dropToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      unlock: (id) => {
        if (get().unlocked.includes(id)) return;
        set((s) => ({ unlocked: [...s.unlocked, id] }));
        get().toast({ kind: "award", title: achievements[id].title, note: achievements[id].note });
      },
      need: (patch) => set((s) => {
        const needs = { ...s.needs };
        for (const k in patch) needs[k as keyof Needs] = clamp(needs[k as keyof Needs] + patch[k as keyof Needs]!);
        return { needs };
      }),
      enterRoom: (room) => {
        const visited = get().visited.includes(room) ? get().visited : [...get().visited, room];
        set({ room, visited });
        if (visited.length >= Object.keys(roomById).length) get().unlock("explorer");
        if (room === "roof") get().unlock("upstairs");
      },
      find: (id) => {
        if (get().found.includes(id)) return;
        const found = [...get().found, id];
        set({ found });
        get().toast({ kind: "info", title: `Butterfly ${found.length} of ${butterflies.length}`, note: found.length === butterflies.length ? "Check the wardrobe..." : "It lives in your phone's Gallery now." });
        get().need({ fun: 12 });
        if (found.length === butterflies.length) get().unlock("butterflies");
      },
      hint: (id) => { if (!get().hintsDone.includes(id)) set((s) => ({ hintsDone: [...s.hintsDone, id] })); },
    }),
    {
      name: "ghar-ghar-save",
      version: 3,
      // The wardrobe changed: everyone starts in the new everyday look.
      migrate: (old, from) => {
        const s = { ...(old as Partial<Game>) };
        if (from < 2) Object.assign(s, { outfit: "denim", hair: "waves" });
        // The cat moved out and a parrot moved in.
        if (from < 3) s.unlocked = s.unlocked?.map((id) => ((id as string) === "cat" ? "parrot" : id));
        return s as Game;
      },
      partialize: (s) => ({
        needs: s.needs, softness: s.softness, outfit: s.outfit, hair: s.hair, visited: s.visited, found: s.found,
        unlocked: s.unlocked, seenProjects: s.seenProjects, washed: s.washed, hintsDone: s.hintsDone,
      }),
    },
  ),
);

export const allFound = () => useGame.getState().found.length >= butterflies.length;
export const mood = (n: Needs) => {
  const low = Math.min(n.hunger, n.energy, n.hygiene);
  if (n.energy < 22) return "sleepy";
  if (n.hunger < 22) return "hungry";
  if (low < 30) return "meh";
  return (n.hunger + n.energy + n.hygiene + n.fun) / 4 > 74 ? "sparkly" : "chill";
};
