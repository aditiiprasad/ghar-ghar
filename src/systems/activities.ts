import { STOREY } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import type { PoseName } from "@/world/character/poses";
import type { FaceName } from "@/world/character/face";

export type PropName = "toothbrush" | "food" | "phone" | "pan" | "soap" | "remote" | "paintbrush" | "can" | "pour" | "thali" | "pad" | "receiver";

/** Something Aditi does in place: sitting, sleeping, showering... Walking away ends it. */
export interface Activity {
  id: string;
  pose: PoseName;
  /** x, floor/seat height, z */
  at?: [number, number, number];
  rot?: number;
  /** where to stand afterwards; defaults to where she started */
  exit?: [number, number];
  /** seconds; omitted = until the visitor moves */
  duration?: number;
  cam?: { yaw: number; pitch: number; dist: number; target?: [number, number, number] };
  prop?: PropName;
  face?: FaceName;
  /** cannot be walked out of */
  locked?: boolean;
  /** while true, movement keys belong to the activity (e.g. the TV game) */
  hold?: () => boolean;
  /** prompt text for finishing, e.g. "Wake up" */
  endLabel?: string;
  onEnd?: (finished: boolean) => void;
}

let origin: [number, number] | null = null;
let savedCam: { pitch: number; dist: number } | null = null;

export function startActivity(a: Activity) {
  const g = useGame.getState();
  if (g.activity) endActivity(false);
  origin = [runtime.pos.x, runtime.pos.z];
  savedCam = { pitch: runtime.cam.pitch, dist: runtime.cam.dist };
  runtime.activityTime = 0;
  runtime.speed = 0;
  useGame.setState({ activity: a, nearby: null });
}

export function endActivity(finished = false) {
  const a = useGame.getState().activity;
  if (!a) return;
  if (a.locked && !finished) return;
  const back = a.exit ?? origin;
  if (a.at && back) runtime.teleport = [back[0], back[1], runtime.heading, runtime.level * STOREY];
  if (a.cam && savedCam) { runtime.cam.pitch = savedCam.pitch; runtime.cam.dist = savedCam.dist; }
  origin = null;
  useGame.setState({ activity: null, held: null });
  a.onEnd?.(finished);
}
