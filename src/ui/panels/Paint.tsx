"use client";
import { useEffect, useRef, useState } from "react";
import { useArt } from "@/store/art";
import { useGame } from "@/store/game";
import { endActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { Window } from "../Window";

const W = 960, H = 720, PAPER = "#fdfaf2";
const colours = ["#1f1b1a", "#7a3f26", "#b3202a", "#e8701c", "#f2b72a", "#6f9a4e", "#2f6b52", "#3f8fb5", "#2b3f7a", "#7b4a9a", "#e27a9c", "#f0c9a4", "#8f8a82", "#ffffff"];
const brushes = { round: "Round brush", wash: "Watercolour", flat: "Flat brush", splat: "Splatter", rub: "Eraser" } as const;
type Brush = keyof typeof brushes;

/** A small easel: a few brushes, a palette, undo, save and download. */
export function Paint() {
  const canvas = useRef<HTMLCanvasElement>(null), undo = useRef<ImageData[]>([]), last = useRef<{ x: number; y: number; mx: number; my: number } | null>(null);
  const [brush, setBrush] = useState<Brush>("round"), [colour, setColour] = useState(colours[2]), [size, setSize] = useState(14), [note, setNote] = useState(""), [steps, setSteps] = useState(0);
  const ctx = () => canvas.current!.getContext("2d", { willReadFrequently: true })!;

  useEffect(() => {
    const c = ctx();
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    const before = useArt.getState().picture;
    if (before) { const i = new Image(); i.onload = () => c.drawImage(i, 0, 0, W, H); i.src = before; }
    // However this window closes, she puts the brush down.
    return () => { setTimeout(() => { const g = useGame.getState(); if (g.panel?.type !== "paint" && g.activity?.id === "paint") endActivity(true); }, 60); };
  }, []);

  const at = (e: { clientX: number; clientY: number }) => { const b = canvas.current!.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * H }; };
  const stroke = (x: number, y: number) => {
    const c = ctx(), p = last.current!, mx = (p.x + x) / 2, my = (p.y + y) / 2, far = Math.hypot(x - p.x, y - p.y);
    c.save();
    c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = c.fillStyle = brush === "rub" ? PAPER : colour;
    const curve = (dx = 0, dy = 0) => { c.beginPath(); c.moveTo(p.mx + dx, p.my + dy); c.quadraticCurveTo(p.x + dx, p.y + dy, mx + dx, my + dy); c.stroke(); };
    if (brush === "round" || brush === "rub") { c.lineWidth = brush === "rub" ? size * 2.2 : size * (1 - Math.min(0.35, far / 260)); curve(); }
    else if (brush === "wash") { for (const [k, a] of [[3.2, 0.05], [2.2, 0.06], [1.2, 0.05]]) { c.globalAlpha = a; c.lineWidth = size * k; curve((Math.random() - 0.5) * size * 0.5, (Math.random() - 0.5) * size * 0.5); } }
    else if (brush === "flat") { c.lineWidth = Math.max(1.5, size / 7); c.globalAlpha = 0.85; for (let i = -5; i <= 5; i++) curve((i * size) / 7, (-i * size) / 9); }
    else { for (let i = 0; i < 9; i++) { const a = Math.random() * 6.3, r = Math.pow(Math.random(), 1.6) * size * 2.6; c.globalAlpha = 0.9; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.random() * size * 0.22 + 0.8, 0, 7); c.fill(); } }
    c.restore();
    last.current = { x, y, mx, my };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    undo.current.push(ctx().getImageData(0, 0, W, H)); if (undo.current.length > 12) undo.current.shift();
    setSteps(undo.current.length); setNote("");
    const { x, y } = at(e); last.current = { x, y, mx: x, my: y }; stroke(x + 0.1, y);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => { if (!last.current) return; const list = e.nativeEvent.getCoalescedEvents?.() ?? []; for (const q of list.length ? list : [e.nativeEvent]) { const { x, y } = at(q); stroke(x, y); } };
  const up = () => { last.current = null; };
  const back = () => { const d = undo.current.pop(); if (d) { ctx().putImageData(d, 0, 0); sfx("tap"); } setSteps(undo.current.length); };
  const clear = () => { undo.current.push(ctx().getImageData(0, 0, W, H)); setSteps(undo.current.length); const c = ctx(); c.fillStyle = PAPER; c.fillRect(0, 0, W, H); sfx("tap"); };
  const save = () => { const kept = useArt.getState().save(canvas.current!.toDataURL("image/jpeg", 0.88)); useGame.getState().need({ fun: 18 }); useGame.getState().unlock("artist"); sfx("collect"); setNote(kept ? "Saved in this browser. It is on the easel now." : "It is on the easel, but this browser would not store it."); };
  const download = () => { const a = document.createElement("a"); a.download = "painted-at-ghar-ghar.png"; a.href = canvas.current!.toDataURL("image/png"); a.click(); setNote("Downloaded."); };

  return (
    <Window title="Art corner" className="w-paint">
      <div className="paint">
        <div className="paint-tools">
          <div className="paint-brushes" role="radiogroup" aria-label="Brush">{(Object.keys(brushes) as Brush[]).map((b) => <button key={b} role="radio" aria-checked={brush === b} className={brush === b ? "is-on" : ""} onClick={() => { setBrush(b); sfx("tap"); }}>{brushes[b]}</button>)}</div>
          <label className="paint-size"><span>Size</span><input type="range" min={3} max={44} value={size} onChange={(e) => setSize(+e.target.value)} /></label>
          <div className="palette" role="radiogroup" aria-label="Colour">{colours.map((c) => <button key={c} role="radio" aria-checked={colour === c} aria-label={c} className={colour === c ? "is-on" : ""} style={{ background: c }} onClick={() => { setColour(c); if (brush === "rub") setBrush("round"); }} />)}</div>
        </div>
        <canvas ref={canvas} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Your canvas" />
        <div className="paint-foot">
          <button className="btn" onClick={back} disabled={!steps}>Undo</button><button className="btn" onClick={clear}>New sheet</button><span role="status">{note}</span>
          <button className="btn" onClick={download}>Download</button><button className="btn btn-pink" onClick={save}>Put it on the easel</button>
        </div>
      </div>
    </Window>
  );
}
