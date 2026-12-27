/**
 * The floor plan, traced from the house sketch (1 m = 50 px).
 * World axes: +x = right of the sketch, +z = bottom of the sketch (towards the street).
 * The front wall of the house sits at z = 0.
 *
 * To add a room: add it to `rooms`, add its walls to `walls`, then create a
 * module in src/world/rooms and register it in src/world/rooms/index.ts.
 */
export type RoomId = "lawn" | "garden" | "living" | "kitchen" | "wash" | "hall" | "stairs" | "bedroom" | "study" | "pool" | "yard" | UpperId;
/** Each upper level counts as one place: the floors are open and empty. */
export type UpperId = "first" | "second" | "roof";
export type Rect = [x0: number, z0: number, x1: number, z1: number];

export interface RoomDef { id: RoomId; name: string; indoor: boolean; rects: Rect[]; map: string; wall: string; spawn: [number, number, number]; /** 0 = ground */ level?: number }

const L = -8.3, R = 8.3, M = -0.1, WX = 2.14, HX = 5.66, KX = -1.76;
const KZ = -5.2, GZ = -6.56, BZ = -13.14, NZ = -20.86, END = -27.42;
export const LAWN_END = 7.4;

export const rooms: RoomDef[] = [
  { id: "lawn", name: "Front Lawn", indoor: false, rects: [[L, 0, R, LAWN_END]], map: "#a9bd84", wall: "#a9bd84", spawn: [-2.9, 4.6, Math.PI] },
  { id: "garden", name: "Side Garden", indoor: false, rects: [[WX, GZ, HX, 0]], map: "#93ab74", wall: "#93ab74", spawn: [3.9, -1.2, Math.PI] },
  { id: "living", name: "Living Room", indoor: true, rects: [[L, BZ, WX, KZ], [L, KZ, KX, 0]], map: "#ead3a4", wall: "#ead3a4", spawn: [-3.4, -4.2, Math.PI] },
  { id: "kitchen", name: "Kitchen", indoor: true, rects: [[KX, KZ, WX, 0]], map: "#d99a6c", wall: "#d99a6c", spawn: [0.2, -3.6, 0] },
  { id: "wash", name: "Washroom", indoor: true, rects: [[WX, BZ, HX, GZ]], map: "#b9cfc6", wall: "#b9cfc6", spawn: [3.4, -10.6, 0.8] },
  { id: "hall", name: "Gallery", indoor: true, rects: [[HX, BZ, R, GZ]], map: "#d9b98a", wall: "#d9b98a", spawn: [7, -11.6, 0] },
  { id: "stairs", name: "Staircase", indoor: true, rects: [[HX, GZ, R, 0]], map: "#efe0ba", wall: "#efe0ba", spawn: [7, -7.4, 0] },
  { id: "bedroom", name: "Bedroom", indoor: true, rects: [[L, NZ, M, BZ]], map: "#d8a88c", wall: "#d8a88c", spawn: [-2.6, -15, -1.9] },
  { id: "study", name: "Study", indoor: true, rects: [[M, NZ, R, BZ]], map: "#8fb0a4", wall: "#8fb0a4", spawn: [2.6, -15.4, 2.5] },
  { id: "pool", name: "Swimming Pool", indoor: false, rects: [[L, END, M, NZ]], map: "#a9bd84", wall: "#a9bd84", spawn: [-1.4, -22, -2.2] },
  { id: "yard", name: "Mystery Yard", indoor: false, rects: [[M, END, R, NZ]], map: "#cbc3b2", wall: "#cbc3b2", spawn: [1.6, -22, 2.4] },
];

/** Height of one storey, floor to floor. */
export const STOREY = 3;
/** The empty floors and the roof. Their first rect is only used for bounds; the plan itself is `upperWalls`. */
export const upperRooms: RoomDef[] = [
  { id: "first", name: "First Floor", indoor: true, rects: [[L, NZ, R, 0]], map: "#ead3a4", wall: "#f3e5c6", spawn: [3.6, -5.9, -Math.PI / 2], level: 1 },
  { id: "second", name: "Second Floor", indoor: true, rects: [[L, NZ, R, 0]], map: "#ead3a4", wall: "#f3e5c6", spawn: [3.6, -5.9, -Math.PI / 2], level: 2 },
  { id: "roof", name: "Rooftop", indoor: false, rects: [[L, NZ, R, 0]], map: "#d8cdb8", wall: "#e9e0d0", spawn: [4.6, -5.8, -Math.PI / 2], level: 3 },
];
/**
 * A dog-leg staircase stacked on itself: up along the garden side, turn on the
 * half landing by the front wall, back up along the outer wall. Same on every floor.
 */
export const stair = { x0: 5.76, mid: 7, x1: 8.2, z0: -5, z1: -1.4, steps: 9 };
/** The covered terrace over the side garden, and the balconies in front and behind. */
export const terrace: Rect = [WX, GZ, HX, 0];
export const balconies: Rect[] = [[-5.45, 0, R, 1.75], [-3, NZ - 1.5, 2.4, NZ]];

export const roomById = Object.fromEntries([...rooms, ...upperRooms].map((r) => [r.id, r])) as Record<RoomId, RoomDef>;

const inRect = (x: number, z: number, [x0, z0, x1, z1]: Rect) => x >= x0 && x < x1 && z >= z0 && z < z1;
export const roomAt = (x: number, z: number) => rooms.find((r) => r.rects.some((q) => inRect(x, z, q)))?.id;

/** Which storey a height belongs to. She changes storey a little above each half landing. */
export const levelOf = (y: number) => (y < 1.8 ? 0 : y < 4.8 ? 1 : y < 7.8 ? 2 : 3);
export const placeAt = (x: number, y: number, z: number) => { const l = levelOf(y); return l ? upperRooms[l - 1].id : roomAt(x, z); };
export const onTerrace = (x: number, z: number) => inRect(x, z, terrace);

/** Rooms worth drawing while standing in a given room (seen through doors and lowered walls). */
export const visibleFrom: Record<RoomId, RoomId[]> = {
  lawn: ["lawn", "garden", "living", "kitchen", "stairs"],
  garden: ["garden", "lawn", "living", "kitchen", "wash", "stairs", "hall"],
  living: ["living", "kitchen", "wash", "bedroom", "study", "garden", "lawn"],
  kitchen: ["kitchen", "living", "garden", "lawn"],
  wash: ["wash", "living", "hall", "garden", "study"],
  hall: ["hall", "stairs", "wash", "study", "garden"],
  stairs: ["stairs", "hall", "garden", "lawn", "wash"],
  bedroom: ["bedroom", "study", "living", "pool"],
  study: ["study", "bedroom", "living", "hall", "wash", "yard"],
  pool: ["pool", "yard", "bedroom", "study"],
  yard: ["yard", "pool", "study", "bedroom"],
  first: ["lawn", "garden", "pool", "yard"], second: ["lawn", "garden", "pool", "yard"], roof: ["lawn", "garden", "pool", "yard"],
};

export const pool = { x0: -7.5, x1: -0.9, z0: -26.3, z1: -23.0, depth: 1.5, water: -0.16 };

export interface Opening { kind: "door" | "window" | "arch"; at: number; width: number; /** "main" = carved teak, "glass" = a pair of balcony doors, anything else = the darker inner doors */ color?: string }
export interface WallDef { id: string; axis: "x" | "z"; c: number; from: number; to: number; /** rooms on the negative / positive side */ sides: [Side, Side]; openings: Opening[]; /** an empty floor: no curtains, no lights on behind the glass */ bare?: boolean }
/** What a wall face looks onto. "stone" is the tiled wall behind a balcony. */
export type Side = RoomId | "out" | "stone";

export const WALL_H = 2.75;
export const WALL_T = 0.2;

const door = (at: number, width = 1.3, color = "inner"): Opening => ({ kind: "door", at, width, color });
const win = (at: number, width = 1.5): Opening => ({ kind: "window", at, width });

export const walls: WallDef[] = [
  { id: "front-living", axis: "x", c: 0, from: L, to: KX, sides: ["living", "out"], openings: [win(-6.4, 1.9), door(-3.47, 1.4, "main")] },
  { id: "front-kitchen", axis: "x", c: 0, from: KX, to: WX, sides: ["kitchen", "out"], openings: [win(0.2, 1.9)] },
  { id: "front-stairs", axis: "x", c: 0, from: HX, to: R, sides: ["stairs", "out"], openings: [win(6.98, 1.1)] },
  { id: "west-living", axis: "z", c: L, from: BZ, to: 0, sides: ["out", "living"], openings: [win(-11.6, 1.4), win(-3, 1.8)] },
  { id: "west-bed", axis: "z", c: L, from: NZ, to: BZ, sides: ["out", "bedroom"], openings: [win(-19.2, 1.2)] },
  { id: "kitchen-west", axis: "z", c: KX, from: KZ, to: 0, sides: ["living", "kitchen"], openings: [] },
  { id: "kitchen-north", axis: "x", c: KZ, from: KX, to: WX, sides: ["living", "kitchen"], openings: [door(0.35, 1.4)] },
  { id: "kitchen-east", axis: "z", c: WX, from: KZ, to: 0, sides: ["kitchen", "garden"], openings: [win(-2.4, 1.3)] },
  { id: "living-east", axis: "z", c: WX, from: BZ, to: KZ, sides: ["living", "wash"], openings: [door(-11.46, 1.2), door(-5.95, 1.15)] },
  { id: "wash-south", axis: "x", c: GZ, from: WX, to: HX, sides: ["wash", "garden"], openings: [] },
  { id: "hall-west", axis: "z", c: HX, from: BZ, to: GZ, sides: ["wash", "hall"], openings: [] },
  { id: "east-hall", axis: "z", c: R, from: BZ, to: 0, sides: ["hall", "out"], openings: [win(-9.8, 1.3), win(-3.4, 1.2)] },
  { id: "mid-bed", axis: "x", c: BZ, from: L, to: M, sides: ["bedroom", "living"], openings: [door(-1.69, 1.3)] },
  { id: "mid-study", axis: "x", c: BZ, from: M, to: WX, sides: ["study", "living"], openings: [door(1.02, 1.3)] },
  { id: "mid-wash", axis: "x", c: BZ, from: WX, to: HX, sides: ["study", "wash"], openings: [] },
  { id: "mid-hall", axis: "x", c: BZ, from: HX, to: R, sides: ["study", "hall"], openings: [door(7.03, 1.3)] },
  { id: "bed-study", axis: "z", c: M, from: NZ, to: BZ, sides: ["bedroom", "study"], openings: [] },
  { id: "east-study", axis: "z", c: R, from: NZ, to: BZ, sides: ["study", "out"], openings: [] },
  { id: "north-bed", axis: "x", c: NZ, from: L, to: M, sides: ["out", "bedroom"], openings: [win(-5.7, 1.9), door(-1.95, 1.3)] },
  { id: "north-study", axis: "x", c: NZ, from: M, to: R, sides: ["out", "study"], openings: [door(1.33, 1.3), win(2.85, 1.15)] },
];

/** The same plan again for the first and second floor, with balcony doors where the ground floor meets the street. */
const changed: Record<string, Partial<WallDef>> = {
  "front-living": { sides: ["living", "stone"], openings: [win(-6.98, 1.05), door(-3.47, 2.4, "glass")] },
  "front-kitchen": { sides: ["kitchen", "stone"] },
  "kitchen-east": { sides: ["kitchen", "stone"] },
  "wash-south": { sides: ["wash", "stone"] },
};
export const upperWalls: WallDef[] = [
  ...walls.map((w): WallDef => ({ ...w, ...changed[w.id], id: `up-${w.id}`, bare: true })),
  { id: "up-stairs-west", axis: "z", c: HX, from: stair.z0, to: 0, sides: ["stone", "stairs"], openings: [win(-2.6, 1.2)], bare: true },
];
/** The little room on the roof that the stairs come up into. */
export const roofWalls: WallDef[] = [
  { id: "top-front", axis: "x", c: 0, from: HX, to: R, sides: ["stairs", "out"], openings: [win(6.98, 1.1)], bare: true },
  { id: "top-back", axis: "x", c: GZ, from: HX, to: R, sides: ["out", "stairs"], openings: [], bare: true },
  { id: "top-east", axis: "z", c: R, from: GZ, to: 0, sides: ["stairs", "out"], openings: [], bare: true },
  { id: "top-west", axis: "z", c: HX, from: GZ, to: 0, sides: ["out", "stairs"], openings: [door(-5.8, 1.2)], bare: true },
];

/** Everything outside this box is scenery. */
export const bounds: Rect = [L + 0.15, END + 0.15, R - 0.15, LAWN_END - 0.1];
export const footprint: Rect = [L, NZ, R, 0];
export const gate = { at: 4.86, width: 3.6 };
