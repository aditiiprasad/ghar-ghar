import type { RoomId, Side } from "@/config/house";
import { mat } from "../lib/materials";
import { paint, tex } from "../lib/textures";

const outside = () => paint("outside", 128, 256, (c, w, h) => {
  c.fillStyle = "#e9e0d0"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) { c.fillStyle = "rgba(130,90,40,.16)"; c.fillRect(0, i * 128, w, 3); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(0, i * 128 + 3, w, 2); }
}, true);

/** Warm painted plaster, one tone per room, and stone tiles where it gets wet. */
export const wallMaterial = (room: Side) => {
  const p = (c: string) => mat("#ffffff", { map: tex.plaster(c), rough: 0.95 });
  switch (room) {
    case "living": return p("#f3e5c6");
    case "kitchen": return p("#f0e2cb");
    case "wash": return mat("#ffffff", { map: tex.tiles("#e2d3bd", "#f3eadb"), rough: 0.3 });
    case "hall": return p("#eedcb8");
    case "stairs": return p("#f3e5c6");
    case "bedroom": return p("#f1dcc3");
    case "study": return p("#8fb0a4");
    case "stone": return mat("#ffffff", { map: tex.stoneTile(), rough: 0.55 });
    default: return mat("#ffffff", { map: outside(), rough: 0.9 });
  }
};
/** Dark polished door and window frames, like the ones at home. */
export const frameWood = "#3b241a";
export const skirting = "#8b857b";

/** Curtain cloth for each room, and whether it stops at the sill. */
export const curtainFor: Partial<Record<RoomId, { cloth: () => ReturnType<typeof tex.blockPrint>; short?: boolean }>> = {
  living: { cloth: () => tex.blockPrint("#d8b98c", "#a4552f", "#6f7f5b") },
  kitchen: { cloth: () => tex.blockPrint("#efe5cf", "#7d9678", "#c67f5e"), short: true },
  hall: { cloth: () => tex.blockPrint("#cdbb95", "#8a5a3a") },
  stairs: { cloth: () => tex.blockPrint("#e9dcc0", "#b58b52"), short: true },
  bedroom: { cloth: () => tex.blockPrint("#e3c4ae", "#8d4a3a", "#7d9678") },
  study: { cloth: () => tex.blockPrint("#e8dcc2", "#3f6b63", "#b0713e"), short: true },
};
