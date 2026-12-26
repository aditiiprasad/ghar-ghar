import { create } from "zustand";

/** Things that are happening right now and are forgotten when the page closes. */
interface Live {
  /** what the television's video is doing */
  signal: "tuning" | "on" | "lost";
  /** the console beside the radio: what is on its monitor, or which game is running */
  ps5: "off" | "boot" | "gta" | "only" | "menu" | "play";
  ps5Pick: number;
  motor: boolean;
  /** the tank is full and the speaker is telling everyone */
  tankFull: boolean;
  /** she is carrying the watering can */
  can: boolean;
  /** plant id -> when it was last watered (ms) */
  watered: Record<string, number>;
  /** the diya at the tulsi is lit */
  diya: boolean;
  /** skills cupboard */
  cupboard: boolean;
  /** driver's door of the car */
  carDoor: boolean;
  /** one-line "coming soon" card */
  ruko: number;
  /** what the mirror just said */
  mirror: { text: string; key: number } | null;
}
export const useLive = create<Live>(() => ({
  signal: "tuning", ps5: "off", ps5Pick: 0, motor: false, tankFull: false, can: false, watered: {}, diya: false,
  cupboard: false, carDoor: false, ruko: 0, mirror: null,
}));
