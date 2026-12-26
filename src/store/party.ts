import { create } from "zustand";

/** off -> arriving (curtain, doorbell) -> on -> leaving (everyone finds their chappals) -> off. There is never more than one. */
interface Party { phase: "off" | "arriving" | "on" | "leaving"; /** seconds left before everyone goes home by themselves */ left: number; veil: boolean }
export const useParty = create<Party>(() => ({ phase: "off", left: 0, veil: false }));
export const partying = () => useParty.getState().phase === "arriving" || useParty.getState().phase === "on";
