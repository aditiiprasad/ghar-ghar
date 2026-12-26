import * as THREE from "three";
import { rooms, walls, type RoomId } from "@/config/house";
import { useHome } from "@/store/home";

/**
 * Per-room lighting without extra lights. Every shared material asks "which
 * room is this pixel in?" and scales its light by that room's level, so each
 * switch works on its own and nothing has to recompile when it is flipped.
 */
const cells = rooms.filter((r) => r.indoor).flatMap((r) => r.rects.map((q) => ({ room: r.id, q })));
const N = cells.length;
const uniforms = {
  roomRect: { value: cells.map(({ q }) => new THREE.Vector4(...q)) },
  /** x: how much of the normal light arrives, y: warm lamp light, z: how bright lamps and bulbs glow */
  roomLevel: { value: cells.map(() => new THREE.Vector3(1, 0, 1)) },
};

const windowsOf = (room: RoomId) => walls.flatMap((w) => (w.sides.includes(room) ? w.openings.filter((o) => o.kind === "window").map((o) => curtainId(room, w.id, o.at)) : []));
export const curtainId = (room: RoomId, wall: string, at: number) => `${room}:${wall}:${at}`;
const windows = new Map(rooms.map((r) => [r.id, windowsOf(r.id)]));

/** 0 = switched off, 1 = on, easing in between. */
export const lampLevel = {} as Record<RoomId, number>;

export function updateRoomLight(dt: number, night: number, here: RoomId) {
  const { dark, drawn } = useHome.getState(), k = Math.min(1, dt * 7);
  for (const r of rooms) if (r.indoor) lampLevel[r.id] = (lampLevel[r.id] ?? (dark[r.id] ? 0 : 1)) + ((dark[r.id] ? 0 : 1) - (lampLevel[r.id] ?? 1)) * k;
  cells.forEach(({ room }, i) => {
    const on = lampLevel[room], own = windows.get(room)!, shut = own.length ? own.filter((w) => drawn[w]).length / own.length : 0;
    // Switched off: daylight through whatever curtains are open, or a little moonlight.
    const natural = (0.52 - shut * 0.26) * (1 - night) + (0.34 - shut * 0.1) * night;
    const v = uniforms.roomLevel.value[i], x = natural + (1 - shut * 0.1 - natural) * on, y = on * (0.03 + shut * 0.05 + night * (room === here ? 0.1 : 0.34));
    v.x += (x - v.x) * k; v.y += (y - v.y) * k; v.z = 0.12 + 0.88 * on;
  });
}

const head = `uniform vec4 roomRect[${N}]; uniform vec3 roomLevel[${N}]; varying vec3 vRoomPos;\n`;
export function litByRoom<T extends THREE.Material>(m: T): T {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = `varying vec3 vRoomPos;\n${s.vertexShader}`.replace("#include <project_vertex>", "#include <project_vertex>\n vRoomPos = (modelMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader = (head + s.fragmentShader).replace("#include <opaque_fragment>", `
      if (vRoomPos.y < 2.79 && vRoomPos.y > -.05) for (int i = 0; i < ${N}; i++) {
        vec4 q = roomRect[i];
        if (vRoomPos.x > q.x && vRoomPos.x < q.z && vRoomPos.z > q.y && vRoomPos.z < q.w) {
          vec3 l = roomLevel[i]; vec2 c = vRoomPos.xz - (q.xy + q.zw) * .5;
          outgoingLight = (outgoingLight - totalEmissiveRadiance) * l.x + totalEmissiveRadiance * l.z + diffuseColor.rgb * vec3(1., .74, .46) * l.y / (1. + dot(c, c) * .05);
          break;
        }
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `${key}|room`;
  return m;
}
