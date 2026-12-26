import { create } from "zustand";
import { persist } from "zustand/middleware";
import { adoptOldSave } from "./legacy";

export type Quality = "low" | "high";
interface Settings {
  sound: number;
  music: number;
  /** the one switch that silences everything */
  muted: boolean;
  quality: Quality;
  qualityChosen: boolean;
  sensitivity: number;
  invertY: boolean;
  set: (patch: Partial<Omit<Settings, "set">>) => void;
}

adoptOldSave("settings");
export const useSettings = create<Settings>()(
  persist(
    (set) => ({ sound: 0.7, music: 0.6, muted: false, quality: "high", qualityChosen: false, sensitivity: 1, invertY: false, set }),
    { name: "ghar-ghar-settings", partialize: ({ set: _set, ...rest }) => rest },
  ),
);

/** 0..1, already taking the master switch into account. */
export const level = (kind: "sound" | "music") => { const s = useSettings.getState(); return s.muted ? 0 : s[kind]; };

/** Picks a starting quality for this device, unless the visitor already chose one. */
export function detectQuality() {
  const s = useSettings.getState();
  if (s.qualityChosen) return;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const weak = (navigator.hardwareConcurrency ?? 8) <= 4;
  s.set({ quality: coarse || weak ? "low" : "high" });
}
