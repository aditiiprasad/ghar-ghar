"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { STOREY } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";
import { useSettings } from "@/store/settings";
import { orbit } from "@/systems/input";
import { findNearest, getInteractable, labelOf } from "@/systems/interactions";

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const calm = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const project = new THREE.Vector3();

/** Third-person camera: drag to orbit, wheel or pinch to zoom, glides to a set angle during activities. */
export function CameraRig() {
  const { camera, gl, size } = useThree();
  const s = useRef({ look: new THREE.Vector3(-1, 2.4, -3), yaw: 0.35, pitch: 0.3, dist: 17, blend: 0, tick: 0 });

  useEffect(() => {
    const el = gl.domElement;
    const active = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const down = (e: PointerEvent) => { active.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId); pinch = 0; };
    const move = (e: PointerEvent) => {
      const p = active.get(e.pointerId);
      if (!p || useGame.getState().phase !== "playing") return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (active.size === 2) {
        const [a, b] = [...active.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) zoom((pinch - d) * 0.012);
        pinch = d;
        return;
      }
      const cfg = useSettings.getState();
      orbit(dx, dy, cfg.sensitivity * (e.pointerType === "touch" ? 1.35 : 1), cfg.invertY);
      if (Math.abs(dx) + Math.abs(dy) > 3) useGame.getState().hint("look");
    };
    const up = (e: PointerEvent) => { active.delete(e.pointerId); pinch = 0; };
    const zoom = (d: number) => { runtime.cam.dist = Math.max(2.2, Math.min(9, runtime.cam.dist + d)); };
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoom(e.deltaY * 0.004); };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("wheel", wheel);
    };
  }, [gl]);

  // Aim once when an activity starts; after that the visitor may still look around.
  useEffect(() => useGame.subscribe((g, p) => {
    if (g.activity !== p.activity && g.activity?.cam) {
      const { yaw, pitch, dist } = g.activity.cam;
      Object.assign(runtime.cam, { yaw, pitch, dist, lastInput: performance.now() / 1000 });
    }
  }), []);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05), c = s.current, r = runtime, g = useGame.getState();
    const cam = camera as THREE.PerspectiveCamera;
    const portrait = size.width < size.height;
    const fov = portrait ? 62 : 48;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }

    if (g.phase !== "playing") {
      const t = clock.elapsedTime * 0.09;
      const a = 0.28 + Math.sin(t) * 0.42, d = portrait ? 25 : 18;
      c.look.set(-0.4, portrait ? 3.2 : 4.1, 0);
      cam.position.set(c.look.x + Math.sin(a) * d, 5 + Math.sin(t * 1.4) * 0.5, c.look.z + Math.cos(a) * d);
      cam.lookAt(c.look);
      c.yaw = a; c.pitch = 0.2; c.dist = d; c.blend = 0;
    } else {
      c.blend = Math.min(1, c.blend + dt * 0.55);
      const rate = (k: number) => 1 - Math.exp(-k * (0.15 + 0.85 * c.blend) * dt);
      const act = g.activity?.cam;
      const tx = act?.target?.[0] ?? r.pos.x, tz = act?.target?.[2] ?? r.pos.z;
      const ty = act?.target?.[1] ?? Math.max(-0.2, r.pos.y) + (r.swimming ? 0.75 : 1.2);
      const k = rate(act ? 4.5 : 11);
      c.look.x += (tx - c.look.x) * k; c.look.y += (ty - c.look.y) * rate(6); c.look.z += (tz - c.look.z) * k;
      const lift = act ? 0 : r.inside ? 0.26 : 0;
      const dist = act ? act.dist * (portrait ? 1.25 : 1) + (r.cam.dist - act.dist) : Math.min(r.cam.dist, r.inside ? 5 : 9);
      c.yaw += wrap(r.cam.yaw - c.yaw) * rate(act ? 5 : 16);
      c.pitch += (Math.min(1.35, r.cam.pitch + lift) - c.pitch) * rate(act ? 5 : 12);
      c.dist += (dist - c.dist) * rate(5);
      const h = Math.cos(c.pitch) * c.dist;
      cam.position.set(c.look.x + Math.sin(c.yaw) * h, Math.max((r.pos.y < r.level * STOREY ? 0 : r.level * STOREY) + 0.3, c.look.y + Math.sin(c.pitch) * c.dist), c.look.z + Math.cos(c.yaw) * h);
      cam.lookAt(c.look);
      // After a drink the room sways a little. Skipped for visitors who asked for less motion.
      if (r.tipsy > 0.01 && !calm) { const w = Math.min(1, r.tipsy * 1.3), t = clock.elapsedTime; cam.rotateZ(0.045 * w * Math.sin(t * 1.15)); cam.rotateX(0.012 * w * Math.sin(t * 1.7)); }
    }
    cam.updateMatrixWorld();
    r.cam.x = cam.position.x; r.cam.y = cam.position.y; r.cam.z = cam.position.z;

    // Anchor speech bubble and prompt to the 3D world.
    const lying = g.activity?.pose === "sleep";
    project.set(r.pos.x, r.pos.y + (lying ? 0.9 : g.activity?.pose === "sit" ? 1.25 : g.activity?.pose === "drive" ? 1.12 : r.swimming ? 1.6 : 1.85), r.pos.z).project(cam);
    r.head.x = (project.x * 0.5 + 0.5) * size.width; r.head.y = (-project.y * 0.5 + 0.5) * size.height; r.head.visible = project.z < 1;

    const spot = g.nearby && getInteractable(g.nearby.id);
    if (spot) {
      project.set(...spot.at).project(cam);
      r.marker.x = (project.x * 0.5 + 0.5) * size.width; r.marker.y = (-project.y * 0.5 + 0.5) * size.height;
    }
    r.marker.visible = !!spot && project.z < 1;

    if ((c.tick += dt) > 0.1) {
      c.tick = 0;
      const near = g.phase === "playing" && !g.activity && !g.panel ? findNearest() : null;
      const label = near ? labelOf(near) : "";
      if (near?.id !== g.nearby?.id || label !== (g.nearby?.label ?? "")) useGame.setState({ nearby: near ? { id: near.id, label } : null });
    }
  }, -1);

  return null;
}
