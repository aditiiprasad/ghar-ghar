import { create } from "zustand";

/** The visitor's painting. Lives in this browser only; the easel in the study shows it. */
const KEY = "ghar-ghar-painting";
const load = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const useArt = create<{ picture: string | null; load: () => void; save: (picture: string) => boolean }>((set) => ({
  picture: null,
  load: () => set({ picture: load() }),
  save: (picture) => {
    set({ picture });
    try { localStorage.setItem(KEY, picture); return true; } catch { return false; }
  },
}));
