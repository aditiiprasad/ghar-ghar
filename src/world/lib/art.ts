import type { Project } from "@/config/projects";
import { font, heartPath, paint, starPath, type Ctx } from "./textures";

const glow = (c: Ctx, w: number, h: number, a: string, b: string) => { const g = c.createLinearGradient(0, 0, w * 0.4, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); };

/** One painting per project. Drawn, not photographed. */
export const projectArt = (p: Project) => paint(`project-${p.id}`, 512, 400, (c, w, h) => {
  const [a, b] = p.colors;
  glow(c, w, h, a, b);
  c.lineCap = "round"; c.lineJoin = "round";
  if (p.art === "crown") {
    const s = 16, px = ["..#...#...#..", "..#...#...#..", ".###.###.###.", ".###########.", ".###########.", "..#########..", "..#########.."];
    px.forEach((row, y) => [...row].forEach((v, x) => { if (v === "#") { c.fillStyle = y < 2 ? "#ffffff" : y > 4 ? "#f0a92e" : "#ffd65c"; c.fillRect(152 + x * s, 70 + y * s, s, s); } }));
    ["#7cf0ff", "#c67f5e", "#a4ff8a"].forEach((k, i) => { c.fillStyle = k; c.fillRect(208 + i * 40, 134, 16, 16); });
    for (let i = 0; i < 5; i++) { c.fillStyle = i === 2 ? "#c67f5e" : "#4a3a30"; c.beginPath(); c.arc(96 + i * 80, 268, 24, 0, 7); c.fill(); c.beginPath(); c.roundRect(66 + i * 80, 290, 60, 60, [28, 28, 0, 0]); c.fill(); if (i === 2) { c.fillStyle = "#fff"; c.fillRect(246, 262, 8, 8); c.fillRect(260, 262, 8, 8); } }
  } else if (p.art === "wave") {
    for (let k = 0; k < 6; k++) { c.strokeStyle = `rgba(255,255,255,${0.22 + k * 0.13})`; c.lineWidth = 4 + k * 1.8; c.beginPath(); for (let x = 0; x <= w; x += 6) { const calm = Math.min(1, x / 380); c.lineTo(x, 165 + k * 12 + Math.sin(x / 26 + k) * 66 * (1 - calm) + Math.sin(x / 60 + k) * 13); } c.stroke(); }
    c.fillStyle = "#fff"; c.beginPath(); c.arc(408, 150, 52, 0, 7); c.fill(); c.fillStyle = a; c.beginPath(); c.moveTo(392, 122); c.lineTo(392, 178); c.lineTo(438, 150); c.fill();
  } else if (p.art === "graph") {
    const n = [[256, 66], [140, 146], [350, 140], [78, 246], [196, 250], [300, 240], [420, 236], [150, 326], [348, 322]];
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 5;
    [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [4, 7], [5, 8]].forEach(([i, j]) => { c.beginPath(); c.moveTo(n[i][0], n[i][1]); c.lineTo(n[j][0], n[j][1]); c.stroke(); });
    n.forEach(([x, y], i) => { c.fillStyle = ["#fff", "#ffe27a", "#e2b795", "#c67f5e"][Math.min(3, Math.floor(i / 2))]; c.beginPath(); c.arc(x, y, 30 - i * 1.2, 0, 7); c.fill(); c.fillStyle = a; c.font = `26px ${font("pixel")}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?!~"[i % 3], x, y); });
  } else if (p.art === "dress") {
    c.strokeStyle = "#fff"; c.lineWidth = 7; c.beginPath(); c.moveTo(60, 84); c.lineTo(452, 84); c.stroke();
    ["#ffe27a", "#c67f5e", "#8fd9ff"].forEach((k, i) => { const x = 128 + i * 128; c.strokeStyle = "#fff"; c.lineWidth = 5; c.beginPath(); c.arc(x, 88, 12, Math.PI, 0.5); c.lineTo(x, 118); c.stroke(); c.fillStyle = k; c.beginPath(); c.moveTo(x - 30, 122); c.lineTo(x + 30, 122); c.lineTo(x + 20, 190); c.lineTo(x + 56, 312); c.quadraticCurveTo(x, 334, x - 56, 312); c.lineTo(x - 20, 190); c.fill(); c.fillStyle = "#fff"; if (i === 1) heartPath(c, x, 240, 15); else starPath(c, x, 244, 17); c.fill(); });
  } else if (p.art === "chat") {
    [[50, 54, 220, "#ffffff"], [214, 128, 246, "#d6ffd9"], [50, 202, 170, "#ffffff"], [254, 272, 206, "#d6ffd9"]].forEach(([x, y, ww, k], i) => { c.fillStyle = k as string; c.beginPath(); c.roundRect(x as number, y as number, ww as number, 56, 22); c.fill(); for (let j = 0; j < 6; j++) { c.fillStyle = a; c.globalAlpha = 0.35 + ((i * 3 + j * 2) % 5) * 0.15; const hh = 8 + ((i * 7 + j * 11) % 26); c.fillRect((x as number) + 24 + j * 22, (y as number) + 42 - hh, 13, hh); c.globalAlpha = 1; } });
  } else {
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const v = (i * 13 + j * 29) % 10; c.fillStyle = `rgba(255,255,255,${0.08 + v * 0.05})`; c.beginPath(); c.roundRect(48 + i * 60, 40 + j * 60, 52, 52, 8); c.fill(); }
    c.fillStyle = "#fff"; c.strokeStyle = "#4a3a30"; c.lineWidth = 12; c.beginPath(); c.moveTo(208, 104); c.lineTo(208, 292); c.lineTo(252, 252); c.lineTo(282, 318); c.lineTo(314, 302); c.lineTo(284, 238); c.lineTo(342, 234); c.closePath(); c.stroke(); c.fill();
  }
});

export const label = (key: string, text: string) => paint(`label-${key}`, 512, 80, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#fdfdff"); g.addColorStop(0.5, "#b7c3a3"); g.addColorStop(1, "#eef0fa"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "#4a3a30"; c.font = `42px ${font("pixel")}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 2);
});

/** Bedroom posters. */
export const poster = (kind: "code" | "music" | "disc" | "changa") => paint(`poster-${kind}`, 384, 512, (c, w, h) => {
  if (kind === "code") {
    glow(c, w, h, "#c67f5e", "#ffd37a"); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `78px ${font("display")}`; ["Code.", "Play.", "Chill."].forEach((s, i) => { c.fillStyle = "rgba(120,30,90,.35)"; c.fillText(s, w / 2 + 5, 165 + i * 105); c.fillStyle = "#fff"; c.fillText(s, w / 2, 160 + i * 105); });
  } else if (kind === "music") {
    glow(c, w, h, "#7d9678", "#e2b795"); c.fillStyle = "#4a3a30"; c.beginPath(); c.arc(w / 2, 215, 140, 0, 7); c.fill(); c.strokeStyle = "rgba(255,255,255,.16)"; for (let r = 60; r < 136; r += 12) { c.beginPath(); c.arc(w / 2, 215, r, 0, 7); c.stroke(); } c.fillStyle = "#ffe27a"; c.beginPath(); c.arc(w / 2, 215, 48, 0, 7); c.fill(); c.fillStyle = "#c67f5e"; heartPath(c, w / 2, 212, 20); c.fill(); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `44px ${font("pixel")}`; c.fillText("SIDE A: FEELINGS", w / 2, 420); c.font = `30px ${font("pixel")}`; c.fillText("side b: more feelings", w / 2, 462);
  } else if (kind === "disc") {
    glow(c, w, h, "#bfe8ff", "#f4e7d2"); const g = c.createConicGradient(0, w / 2, 220); ["#e2b795", "#ffe9a8", "#b8ffd9", "#a8d8ff", "#b7c3a3", "#e2b795"].forEach((k, i) => g.addColorStop(i / 5, k)); c.fillStyle = g; c.beginPath(); c.arc(w / 2, 220, 142, 0, 7); c.fill(); c.fillStyle = "#eaf6ff"; c.beginPath(); c.arc(w / 2, 220, 42, 0, 7); c.fill(); c.fillStyle = "#7d9678"; c.beginPath(); c.arc(w / 2, 220, 18, 0, 7); c.fill(); c.fillStyle = "#7d9678"; c.textAlign = "center"; c.font = `52px ${font("display")}`; c.fillText("burn it", w / 2, 440);
  } else {
    // Truck-art lettering on mustard.
    c.fillStyle = "#e6a52e"; c.fillRect(0, 0, w, h); c.strokeStyle = "#a8342a"; c.lineWidth = 14; c.strokeRect(20, 20, w - 40, h - 40); c.strokeStyle = "#2f6b66"; c.lineWidth = 5; c.strokeRect(36, 36, w - 72, h - 72);
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#a8342a" : "#fff2cf"; c.beginPath(); c.moveTo(w / 2, 128); c.arc(w / 2, 128, 62, (i * Math.PI) / 8, ((i + 1) * Math.PI) / 8); c.fill(); } c.fillStyle = "#2f6b66"; c.beginPath(); c.arc(w / 2, 128, 28, 0, 7); c.fill();
    c.textAlign = "center"; ["sab", "changa", "c"].forEach((t, i) => { c.font = `${i === 1 ? 88 : 80}px ${font("display")}`; c.fillStyle = "#7a2118"; c.fillText(t, w / 2 + 5, 275 + i * 86); c.fillStyle = "#fff6df"; c.fillText(t, w / 2, 270 + i * 86); });
  }
});

export const certificate = (i: number) => paint(`cert-${i}`, 320, 230, (c, w, h) => {
  c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); c.strokeStyle = ["#e0b04a", "#e2b795", "#b7c3a3"][i % 3]; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24);
  c.fillStyle = "#4a3a30"; c.textAlign = "center"; c.font = `30px ${font("display")}`; c.fillText("Certificate", w / 2, 76); c.fillStyle = "#b7c3a3"; [104, 124, 144].forEach((y, j) => c.fillRect(70 + j * 14, y, w - 140 - j * 28, 6)); c.fillStyle = "#c67f5e"; starPath(c, w / 2, 186, 20, 0.7, 10); c.fill();
});
