import type { FaceName } from "@/world/character/face";
import type { PoseName } from "@/world/character/poses";

/** The gang. A joke guest list for a pretend party: cartoon figures, invented lines. */
export interface FriendLook {
  skin: string; hair: "curly" | "long" | "short" | "bun"; hairColor: string;
  top: string; accent: string; bottom: string; shoe: string;
  fit: "tee" | "skirt" | "kurta" | "dress"; pattern?: "stripes" | "blockPrint" | "blossom";
  height: number; wide: number; glasses?: boolean; beard?: boolean; bindi?: boolean; lip: string; iris: [string, string, string];
}
export interface Stop { at: [number, number]; face: number; pose: PoseName; mood: FaceName; stay: number; glass?: boolean; says?: string }
export interface Friend { id: string; name: string; reply: string; look: FriendLook; stops: Stop[]; bye: string }

export const friends: Friend[] = [
  {
    id: "modi", name: "Modi G", reply: "mitron, main aa raha hoon", bye: "namaskar mitron",
    look: { skin: "#c08a62", hair: "short", hairColor: "#eeebe4", top: "#e08a3a", accent: "#f6e3b8", bottom: "#f4eee0", shoe: "#4a3226", fit: "kurta", height: 1.04, wide: 1.14, glasses: true, beard: true, lip: "#8f4a3f", iris: ["#6b4226", "#3d2414", "#1c100a"] },
    stops: [{ at: [-4.35, -6.35], face: -0.6, pose: "cheer", mood: "happy", stay: 9, says: "mitronnn" }, { at: [-4.9, -5.6], face: -0.2, pose: "dance", mood: "wow", stay: 20 }],
  },
  {
    id: "chutki", name: "Chutki", reply: "wait kya pehnu... ok leaving", bye: "photos bhej dena!!",
    look: { skin: "#e3b08a", hair: "long", hairColor: "#3a2117", top: "#1f7a72", accent: "#e9c46a", bottom: "#c8386b", shoe: "#c79a4b", fit: "skirt", pattern: "blockPrint", height: 0.97, wide: 0.95, bindi: true, lip: "#c23a55", iris: ["#8a5a30", "#5a3518", "#2a170b"] },
    stops: [{ at: [-5.95, -6.2], face: 0.7, pose: "dance", mood: "happy", stay: 7 }, { at: [-6.05, -5.55], face: 0.5, pose: "pose", mood: "wink", stay: 4, says: "ek reel toh banti hai" }, { at: [-5.7, -6.3], face: 1, pose: "dance", mood: "happy", stay: 20 }],
  },
  {
    id: "kabir", name: "Kabir Singh", reply: "bar open hai? toh main raste mein hoon", bye: "last round? no? ok bye",
    look: { skin: "#b98058", hair: "short", hairColor: "#120d0c", top: "#23262d", accent: "#6d7480", bottom: "#3a4c6b", shoe: "#6b4128", fit: "tee", height: 1.08, wide: 1.1, beard: true, lip: "#9a5548", iris: ["#5c3a20", "#38200f", "#180d06"] },
    stops: [{ at: [-5.85, -8.95], face: -1.4, pose: "drink", mood: "sleep", stay: 5, glass: true, says: "bhaiya ek aur" }, { at: [-5.8, -8.5], face: 0.5, pose: "idle", mood: "happy", stay: 4, glass: true }, { at: [-5.85, -7.6], face: 0.7, pose: "tipsy", mood: "tipsy", stay: 20 }],
  },
  {
    id: "kylie", name: "Kylie Jenner", reply: "already outside lol. your light was on", bye: "best party. 22 seconds. iconic.",
    look: { skin: "#d9a37c", hair: "long", hairColor: "#15100f", top: "#e0a92e", accent: "#7a2f2a", bottom: "#e0a92e", shoe: "#2b2321", fit: "dress", pattern: "blossom", height: 0.99, wide: 0.98, lip: "#8c2f3f", iris: ["#4a2c18", "#2d190c", "#140a05"] },
    stops: [{ at: [-4.5, -7.5], face: -1.1, pose: "cheer", mood: "wow", stay: 4, says: "GAANA BADLO MAT" }, { at: [-4.75, -7.35], face: -0.9, pose: "dance", mood: "happy", stay: 20 }],
  },
];
