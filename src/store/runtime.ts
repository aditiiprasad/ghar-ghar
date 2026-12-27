import type { RoomId } from "@/config/house";

/**
 * Per-frame mutable state. Deliberately outside React: reading or writing it
 * never causes a re-render. UI that needs it samples it in rAF.
 */
export const runtime = {
  pos: { x: -3.5, y: 0, z: 5.2 },
  heading: Math.PI,
  speed: 0,
  vy: 0,
  grounded: true,
  swimming: false,
  splash: 0,
  room: "lawn" as RoomId,
  inside: false,
  /** storey she is on: 0 = ground, 3 = roof */
  level: 0,
  cam: { yaw: 0.35, pitch: 0.3, dist: 5.6, x: 0, y: 3, z: 12, lastInput: -10 },
  /** 0..24 */
  hour: 9.5,
  /** 0 = day, 1 = night */
  night: 0,
  activityTime: 0,
  /** 0 = sober, 1 = the floor is moving. Fades by itself. */
  tipsy: 0,
  /** x, z, heading and, for the upper floors, height */
  teleport: null as null | [number, number, number, number?],
  /** wall id -> 1 standing .. 0 lowered */
  wallUp: {} as Record<string, number>,
  /** screen position of Aditi's head, for speech bubbles */
  head: { x: 0, y: 0, visible: false },
  marker: { x: 0, y: 0, visible: false },
  /** the television's glass on screen: x, y of its four corners, clockwise from the top left */
  tv: { corners: [0, 0, 0, 0, 0, 0, 0, 0], visible: false },
};
