import * as THREE from "three";
import type { Ctx } from "../lib/textures";

export type FaceName = "neutral" | "happy" | "sleep" | "eat" | "wow" | "sad" | "sleepy" | "wink" | "foam" | "tipsy";

/** What makes a face somebody's face. The defaults are hers; visitors bring their own. */
export interface FaceLook { eye: [number, number]; lash: boolean; brow: number; lip: string; lipDark: string; iris: [string, string, string]; extras?: (c: Ctx) => void }
const HERS: FaceLook = { eye: [1.24, 1.3], lash: true, brow: 1, lip: "#a4504a", lipDark: "#7c3431", iris: ["#7a4a2a", "#4a2a18", "#24130b"] };
let mine = HERS;

/** A face is a small canvas wrapped on the head, so expressions are just drawings. */
export function createFace(look: FaceLook = HERS, sharp = 2) {
  const el = document.createElement("canvas");
  el.width = 512 * sharp; el.height = 420 * sharp;
  const texture = new THREE.CanvasTexture(el);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  let last = "";
  const draw = (face: FaceName, blink: boolean, chew: boolean) => {
    const key = `${face}${blink}${chew}`;
    if (key === last) return;
    last = key;
    const c = el.getContext("2d")!;
    c.setTransform(sharp, 0, 0, sharp, 0, 0);
    c.clearRect(0, 0, 512, 420);
    c.lineCap = "round"; c.lineJoin = "round";
    mine = look;
    c.save(); paintFace(c, face, blink, chew); c.restore();
    look.extras?.(c);
    mine = HERS;
    texture.needsUpdate = true;
  };
  draw("neutral", false, false);
  return { texture, draw };
}

const INK = "#1a1210", HX = 40;
/** Almond outline. `o` is how open the eye is; `s` points to the outer corner. */
const almond = (c: Ctx, x: number, y: number, s: number, o: number) => {
  c.beginPath(); c.moveTo(x - s * HX, y + 9);
  c.bezierCurveTo(x - s * 26, y - 30 * o, x + s * 16, y - 42 * o, x + s * (HX + 2), y - 3);
  c.bezierCurveTo(x + s * 26, y + 25 * o, x - s * 16, y + 28 * o, x - s * HX, y + 9);
};

function eye(c: Ctx, x: number, y: number, s: number, o: number, look = 0) {
  c.save(); c.translate(x, y); c.scale(...mine.eye); c.translate(-x, -y);
  c.save();
  almond(c, x, y, s, o); c.fillStyle = "#fbf6f0"; c.fill(); c.clip();
  // warm dark-brown iris
  const ix = x + look, iy = y - 3;
  const g = c.createRadialGradient(ix, iy + 8, 3, ix, iy, 26);
  g.addColorStop(0, mine.iris[0]); g.addColorStop(0.55, mine.iris[1]); g.addColorStop(1, mine.iris[2]);
  c.fillStyle = g; c.beginPath(); c.arc(ix, iy, 25, 0, 7); c.fill();
  c.fillStyle = "#0d0705"; c.beginPath(); c.arc(ix, iy, 11.5, 0, 7); c.fill();
  c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(ix + 9, iy - 10, 6, 7, 0.3, 0, 7); c.fill();
  c.globalAlpha = 0.6; c.beginPath(); c.arc(ix - 9, iy + 11, 3.2, 0, 7); c.fill(); c.globalAlpha = 1;
  // shadow under the upper lid
  c.strokeStyle = "rgba(40,20,12,.28)"; c.lineWidth = 13; c.beginPath(); c.moveTo(x - s * HX, y + 4); c.bezierCurveTo(x - s * 26, y - 33 * o, x + s * 16, y - 45 * o, x + s * (HX + 2), y - 6); c.stroke();
  c.restore();
  // lash line, thicker outwards
  c.strokeStyle = INK; c.lineWidth = 6.5;
  c.beginPath(); c.moveTo(x - s * HX, y + 9); c.bezierCurveTo(x - s * 26, y - 30 * o, x + s * 16, y - 42 * o, x + s * (HX + 2), y - 3); c.stroke();
  if (mine.lash) { c.lineWidth = 8.5; c.beginPath(); c.moveTo(x + s * 8, y - 31 * o); c.quadraticCurveTo(x + s * 30, y - 25 * o, x + s * (HX + 2), y - 3); c.lineTo(x + s * (HX + 9), y - 11); c.stroke(); }
  // crease and lower lashes
  c.strokeStyle = "rgba(86,42,26,.5)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - s * 28, y - 20 * o - 7); c.quadraticCurveTo(x + s * 6, y - 41 * o - 8, x + s * 38, y - 17 * o - 7); c.stroke();
  c.strokeStyle = "rgba(60,28,18,.45)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + s * (HX + 1), y - 1); c.bezierCurveTo(x + s * 26, y + 25 * o, x - s * 6, y + 28 * o, x - s * 26, y + 18 * o); c.stroke();
  c.restore();
}
const lid = (c: Ctx, x: number, y: number, s: number, up: boolean) => {
  c.strokeStyle = INK; c.lineWidth = 9;
  c.beginPath(); c.moveTo(x - HX, y + (up ? 10 : 2)); c.quadraticCurveTo(x, y + (up ? -28 : 28), x + HX, y + (up ? 10 : 2)); c.stroke();
  if (!up) { c.lineWidth = 4; for (const k of [14, 26, 37]) { c.beginPath(); c.moveTo(x + s * k, y + 13 - k * 0.22); c.lineTo(x + s * (k + 6), y + 22 - k * 0.22); c.stroke(); } }
};

/** Thick, soft-arched brow built from short hairs. */
function brow(c: Ctx, x: number, s: number, lift: number, tilt: number) {
  const at = (u: number): [number, number] => [x + s * (-46 + u * 108), 122 + lift - tilt * (1 - u * 1.4) - Math.sin(u * 2.9) * 13 + u * u * 7];
  c.strokeStyle = "rgba(28,18,15,.62)";
  for (let k = 0; k < 2; k++) { c.beginPath(); for (let i = 0; i <= 20; i++) { const [px, py] = at(i / 20); c.lineTo(px, py + k * 3); } c.lineWidth = (k ? 12 : 15) * mine.brow; c.stroke(); }
  c.strokeStyle = "#1c1210"; c.lineWidth = 2.6;
  for (let i = 0; i < 24; i++) { const u = i / 24, [px, py] = at(u), t = 9 * (1 - u * 0.65); c.beginPath(); c.moveTo(px, py + t); c.quadraticCurveTo(px + s * 5, py, px + s * (7 + u * 12), py - t * (1 - u)); c.stroke(); }
}

function paintFace(c: Ctx, face: FaceName, blink: boolean, chew: boolean) {
  const L = 152, R = 360, Y = 200, drunk = face === "tipsy";
  const soft = (x: number, y: number, r: number, col: string, a: number) => { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  for (const x of [100, 412]) soft(x, 276, 58, "196,84,66", drunk ? 0.65 : face === "happy" ? 0.42 : 0.26);
  // nose: a shadow each side, a light tip
  soft(256, 268, 34, drunk ? "205,80,60" : "120,62,38", drunk ? 0.5 : 0.2); soft(256, 246, 14, "255,226,196", 0.45);
  c.strokeStyle = "rgba(92,44,28,.62)"; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.arc(256 + s * 13, 274, 6.5, s > 0 ? -0.6 : Math.PI - 1.4, s > 0 ? 1.4 + 0.6 : Math.PI + 0.6); c.stroke(); }

  const closed = face === "sleep" || face === "foam" || (blink && face !== "happy");
  if (face === "happy" && blink) { lid(c, L, Y, -1, true); lid(c, R, Y, 1, true); }
  else if (closed) { lid(c, L, Y, -1, false); lid(c, R, Y, 1, false); }
  else if (face === "wink") { eye(c, L, Y, -1, 1); lid(c, R, Y, 1, true); }
  else if (drunk) { eye(c, L, Y, -1, 0.55, 9); eye(c, R, Y, 1, 0.78, -9); }
  else { const o = face === "sleepy" ? 0.5 : face === "wow" ? 1.15 : face === "happy" ? 0.94 : 1; eye(c, L, Y, -1, o); eye(c, R, Y, 1, o); }

  const lift = face === "wow" ? -16 : face === "happy" ? -5 : face === "sleepy" ? 6 : 0, tilt = face === "sad" ? -12 : face === "sleepy" ? -3 : 3;
  brow(c, L, -1, lift + (drunk ? -14 : 0), tilt); brow(c, R, 1, lift + (drunk ? 5 : 0), tilt);

  const mx = 256, my = 334;
  c.translate(mx, my); c.scale(1.55, 1.4); c.translate(-mx, -my);
  if (face === "foam") { c.fillStyle = "#ffffff"; [[-30, 0, 16], [-8, 6, 20], [18, 2, 18], [36, 6, 12]].forEach(([x, y, r]) => { c.beginPath(); c.arc(mx + x, my + y, r, 0, 7); c.fill(); }); return; }
  if (face === "eat" || face === "wow") { const w = face === "wow" ? 15 : chew ? 16 : 23, h = face === "wow" ? 20 : chew ? 9 : 19; c.fillStyle = mine.lip; c.beginPath(); c.ellipse(mx, my, w + 7, h + 7, 0, 0, 7); c.fill(); c.fillStyle = "#4a1716"; c.beginPath(); c.ellipse(mx, my, w, h, 0, 0, 7); c.fill(); return; }
  if (face === "happy" || face === "wink" || drunk) {
    // a full smile, lopsided after a drink
    const k = drunk ? 9 : 0;
    c.fillStyle = mine.lip; c.beginPath(); c.moveTo(mx - 50, my - 15 + k); c.quadraticCurveTo(mx - 22, my - 17, mx - 9, my - 15); c.quadraticCurveTo(mx, my - 11, mx + 9, my - 15); c.quadraticCurveTo(mx + 22, my - 17, mx + 50, my - 15 - k); c.quadraticCurveTo(mx + 30, my + 30, mx, my + 31); c.quadraticCurveTo(mx - 30, my + 30, mx - 50, my - 15 + k); c.fill();
    c.fillStyle = "#5a1d1c"; c.beginPath(); c.moveTo(mx - 41, my - 9 + k); c.quadraticCurveTo(mx, my - 2, mx + 41, my - 9 - k); c.quadraticCurveTo(mx + 24, my + 19, mx, my + 20); c.quadraticCurveTo(mx - 24, my + 19, mx - 41, my - 9 + k); c.fill();
    c.fillStyle = "#fffaf2"; c.beginPath(); c.moveTo(mx - 38, my - 8 + k); c.quadraticCurveTo(mx, my - 1, mx + 38, my - 8 - k); c.quadraticCurveTo(mx + 22, my + 10, mx, my + 11); c.quadraticCurveTo(mx - 22, my + 10, mx - 38, my - 8 + k); c.fill();
    if (drunk) { c.fillStyle = "#c8615c"; c.beginPath(); c.ellipse(mx + 14, my + 22, 13, 12, 0.2, 0, 7); c.fill(); }
    return;
  }
  // closed lips with natural fullness
  const up = face === "sad" ? -7 : face === "sleep" ? 1 : 8;
  c.fillStyle = "#99473f"; c.beginPath(); c.moveTo(mx - 38, my - up); c.quadraticCurveTo(mx - 15, my - 16, mx - 7, my - 14); c.quadraticCurveTo(mx, my - 10, mx + 7, my - 14); c.quadraticCurveTo(mx + 15, my - 16, mx + 38, my - up); c.quadraticCurveTo(mx, my + 7, mx - 38, my - up); c.fill();
  c.fillStyle = "#b8625a"; c.beginPath(); c.moveTo(mx - 38, my - up); c.quadraticCurveTo(mx, my + 8, mx + 38, my - up); c.quadraticCurveTo(mx + 19, my + 21, mx, my + 21); c.quadraticCurveTo(mx - 19, my + 21, mx - 38, my - up); c.fill();
  c.strokeStyle = mine.lipDark; c.lineWidth = 3.2; c.beginPath(); c.moveTo(mx - 42, my - up - 1); c.quadraticCurveTo(mx, my + 8, mx + 42, my - up - 1); c.stroke();
  soft(mx - 4, my + 12, 12, "255,214,200", 0.4);
}
