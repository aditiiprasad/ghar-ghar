import type { Look } from "./materials";
import { tex } from "./textures";

/** The house's material palette. Functions, because textures need a browser canvas. */
type Finish = Look & { c: string };
const timber = (base: string, dark: string, rough = 0.38) => (): Finish => ({ c: "#ffffff", map: tex.timber(base, dark), rough });
export const teak = timber("#9a5b34", "#5f3218");
export const sheesham = timber("#74422a", "#3f2013", 0.32);
export const walnut = timber("#5e3d2a", "#33201a", 0.45);
export const laminate = timber("#b06b3c", "#7c4422", 0.42);
export const honey = timber("#c08a55", "#8a5a30", 0.4);
export const stone = (): Finish => ({ c: "#ffffff", map: tex.brownStone(), rough: 0.18 });
export const cloth = (map: Finish["map"]): Finish => ({ c: "#ffffff", map, rough: 0.95 });
export const brass: Finish = { c: "#c79a4b", rough: 0.28, metal: 0.9 };
export const steel: Finish = { c: "#dfe1e2", rough: 0.18, metal: 1 };
export const glass: Finish = { c: "#cfe3dc", rough: 0.04, metal: 0.1, opacity: 0.38 };
export const ceramic: Finish = { c: "#fbf8f1", rough: 0.12 };
export const granite: Finish = { c: "#2c2827", rough: 0.14 };
export const DARK_WOOD = "#3b241a";
