import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RoomId } from "@/config/house";

/** Things in the house that stay the way you left them: light switches, curtains and the parrot's tummy. */
interface Home {
  /** rooms whose switch is off; everything else is lit */
  dark: Partial<Record<RoomId, boolean>>;
  /** curtains that are drawn shut, by window id */
  drawn: Record<string, boolean>;
  toggleLight: (room: RoomId) => void;
  toggleCurtain: (id: string) => void;
}

export const useHome = create<Home>()(
  persist(
    (set) => ({
      dark: {}, drawn: {},
      toggleLight: (room) => set((s) => ({ dark: { ...s.dark, [room]: !s.dark[room] } })),
      toggleCurtain: (id) => set((s) => ({ drawn: { ...s.drawn, [id]: !s.drawn[id] } })),
    }),
    { name: "ghar-ghar-home", partialize: (s) => ({ dark: s.dark, drawn: s.drawn }) },
  ),
);
