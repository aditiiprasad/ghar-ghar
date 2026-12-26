import type { RoomId } from "./house";

/**
 * Every plant that can be watered. Add one here and it gets a prompt, a wet
 * patch and its own memory; the can only has to be picked up once.
 * `at` is the soil (x, height, z), `spread` the size of the wet patch.
 */
export interface PlantSpot { id: string; name: string; room: RoomId; at: [number, number, number]; spread: number; reach?: number }
export const plants: PlantSpot[] = [
  { id: "marigold-bed", name: "the flower bed", room: "lawn", at: [-6.6, 0.215, 0.5], spread: 0.3, reach: 1.5 },
  { id: "kitchen-bed", name: "the kitchen flowers", room: "lawn", at: [-0.9, 0.215, 0.5], spread: 0.3, reach: 1.3 },
  { id: "door-left", name: "the pot by the door", room: "lawn", at: [-4.5, 0.32, 0.62], spread: 0.13 },
  { id: "door-right", name: "the other pot", room: "lawn", at: [-2.45, 0.32, 0.62], spread: 0.13 },
  { id: "tulsi", name: "the tulsi", room: "lawn", at: [2.5, 0.812, 1.05], spread: 0.16, reach: 1.25 },
  { id: "bush-rose", name: "the rose bush", room: "lawn", at: [1.2, 0.012, 2.2], spread: 0.5 },
  { id: "bush-white", name: "the mogra", room: "lawn", at: [6.6, 0.012, 3.2], spread: 0.5 },
  { id: "bush-gate", name: "the hibiscus", room: "lawn", at: [2.2, 0.012, 6.6], spread: 0.5 },
  { id: "garden-bed", name: "the garden bed", room: "garden", at: [2.6, 0.442, -1.95], spread: 0.2, reach: 1.3 },
  { id: "garden-hedge-1", name: "the bougainvillea", room: "garden", at: [5.28, 0.012, -1], spread: 0.55 },
  { id: "garden-hedge-2", name: "the champa bush", room: "garden", at: [5.28, 0.012, -3.2], spread: 0.55 },
  { id: "garden-pot", name: "the blue pot", room: "garden", at: [2.65, 0.32, -6], spread: 0.15 },
  { id: "living-palm", name: "the big money plant", room: "living", at: [-7.8, 0.47, -12.65], spread: 0.2 },
  { id: "living-door", name: "the plant by the door", room: "living", at: [-7.85, 0.38, -0.55], spread: 0.17 },
  { id: "study-pot", name: "the study plant", room: "study", at: [5.75, 0.32, -13.5], spread: 0.15 },
  { id: "hall-pot", name: "the gallery plant", room: "hall", at: [7.95, 0.35, -11.9], spread: 0.16 },
];
/** Where the can lives when nobody is carrying it. */
export const canSpots: { room: RoomId; at: [number, number, number] }[] = [{ room: "lawn", at: [-5.15, 0, 1.15] }, { room: "garden", at: [3.15, 0, -1.2] }];
/** Seconds until a plant would like some more. */
export const THIRST = 240;
