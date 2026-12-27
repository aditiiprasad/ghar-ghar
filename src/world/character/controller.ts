import { levelOf, onTerrace, placeAt, pool, roomById } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime as r } from "@/store/runtime";
import { endActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { groundAt, resolve } from "@/systems/collision";
import { input, readMove } from "@/systems/input";

const WALK = 2.5, RUN = 5, SWIM = 1.7, SWIM_FAST = 2.6;
const inPool = (x: number, z: number) => x > pool.x0 && x < pool.x1 && z > pool.z0 && z < pool.z1;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
let stride = 0;

/** Moves Aditi. Knows nothing about rendering: it only updates `runtime`. */
export function stepPlayer(dt: number) {
  const g = useGame.getState();
  if (r.teleport) {
    [r.pos.x, r.pos.z, r.heading] = r.teleport;
    r.pos.y = r.teleport[3] ?? 0; r.vy = 0; r.teleport = null; r.swimming = false;
  }
  const move = g.phase === "playing" && !g.panel ? readMove() : { x: 0, y: 0, len: 0, run: false };

  if (g.activity) {
    const a = g.activity;
    r.activityTime += dt;
    input.jump = false;
    if (a.at) {
      const k = ease(9, dt);
      r.pos.x += (a.at[0] - r.pos.x) * k; r.pos.y += (a.at[1] - r.pos.y) * k; r.pos.z += (a.at[2] - r.pos.z) * k;
    }
    if (a.rot !== undefined) r.heading += wrap(a.rot - r.heading) * ease(10, dt);
    if (a.duration && r.activityTime >= a.duration) endActivity(true);
    else if (move.len > 0.3 && r.activityTime > 0.5 && !a.locked && !a.hold?.()) endActivity(false);
    trackRoom();
    return;
  }

  const moving = move.len > 0.12;
  const top = r.swimming ? (move.run ? SWIM_FAST : SWIM) : move.run ? RUN : WALK;
  const want = moving ? top * (move.run ? 1 : 0.35 + move.len * 0.65) : 0;
  r.speed += (want - r.speed) * ease(moving ? 9 : r.grounded ? 13 : 0.6, dt);
  if (r.speed < 0.02) r.speed = 0;

  if (moving) {
    const s = Math.sin(r.cam.yaw), c = Math.cos(r.cam.yaw);
    const vx = -s * move.y + c * move.x, vz = -c * move.y - s * move.x;
    r.heading += wrap(Math.atan2(vx, vz) - r.heading) * ease(r.swimming ? 5 : 12, dt);
    // Walking sideways slowly swings the camera round, unless the visitor is steering it.
    if (performance.now() / 1000 - r.cam.lastInput > 1.2) r.cam.yaw -= move.x * 0.85 * dt;
    g.hint("move");
  }
  if (r.speed > 0) {
    const nx = r.pos.x + Math.sin(r.heading) * r.speed * dt, nz = r.pos.z + Math.cos(r.heading) * r.speed * dt;
    const [x, z] = resolve(nx, nz, r.pos.y);
    r.pos.x = x; r.pos.z = z;
  }

  const wet = r.pos.y < 1 && inPool(r.pos.x, r.pos.z), floor = groundAt(r.pos.x, r.pos.y, r.pos.z);
  if (wet && !r.swimming && r.pos.y < 0.15 && r.vy <= 0) { r.swimming = true; r.splash = 1; r.vy = 0; sfx("splash"); g.unlock("swim"); }
  else if (!wet && r.swimming) { r.swimming = false; r.splash = 0.6; r.vy = 0; sfx("splash"); }

  if (r.swimming) {
    const target = r.speed > 0.3 ? -0.98 : -1.3;
    r.pos.y += (target + Math.sin(performance.now() / 500) * 0.025 - r.pos.y) * ease(4, dt);
    r.grounded = true;
    input.jump = false;
    if (r.speed > 0.3 && (stride += dt) > 0.7) { stride = 0; sfx("stroke"); }
  } else {
    if (input.jump && r.grounded) { r.vy = 4.1; r.grounded = false; sfx("jump"); }
    input.jump = false;
    if (!r.grounded) {
      r.vy -= 12.5 * dt;
      r.pos.y += r.vy * dt;
      if (r.pos.y <= floor && !wet) { r.pos.y = floor; r.vy = 0; r.grounded = true; sfx("land"); }
      else if (r.pos.y <= 0) r.grounded = true;
    } else r.pos.y += (floor - r.pos.y) * ease(floor ? 20 : 9, dt);
    if (r.grounded && r.speed > 0.5) {
      stride += r.speed * dt;
      if (stride > (r.speed > 3.4 ? 1.3 : 0.74)) { stride = 0; sfx(r.inside || r.pos.y > 0.1 ? "step" : "grass"); }
    }
  }
  r.splash = Math.max(0, r.splash - dt * 1.3);
  trackRoom();
}

function trackRoom() {
  const now = placeAt(r.pos.x, r.pos.y, r.pos.z);
  r.level = levelOf(r.pos.y);
  // Upstairs the terrace and the balconies are open air.
  if (r.level === 1 || r.level === 2) r.inside = r.pos.z < 0 && r.pos.z > -20.86 && !onTerrace(r.pos.x, r.pos.z);
  if (now && now !== r.room) {
    r.room = now;
    if (r.level === 0 || r.level === 3) r.inside = roomById[now].indoor;
    if (useGame.getState().phase === "playing") useGame.getState().enterRoom(now);
  }
}
