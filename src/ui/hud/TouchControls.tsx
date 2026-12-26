"use client";
import { useRef } from "react";
import { useGame } from "@/store/game";
import { input } from "@/systems/input";
import { interactNearest } from "@/systems/interactions";
import { Icon } from "../Icon";

const R = 46;

/**
 * The hand button acts when the finger lands, so what it opens appears under a finger that is still down.
 * Lifting it would then count as a tap on whatever is there ("Call friends" in the bar menu), so that one tap is dropped.
 */
function swallowTap(pointer: number) {
  let timer = 0;
  const click = (e: MouseEvent) => { if (e.detail === 0) return; e.preventDefault(); e.stopPropagation(); stop(); }; // detail 0 is a keyboard press
  const lift = (e: PointerEvent) => { if (e.pointerId === pointer) timer = window.setTimeout(stop, 350); };
  const next = (e: PointerEvent) => { if (e.pointerId !== pointer || timer) stop(); };
  const stop = () => { clearTimeout(timer); removeEventListener("click", click, true); removeEventListener("pointerup", lift, true); removeEventListener("pointercancel", lift, true); removeEventListener("pointerdown", next, true); };
  addEventListener("click", click, true); addEventListener("pointerup", lift, true); addEventListener("pointercancel", lift, true);
  // Not until this press is over, or it would hear itself.
  setTimeout(() => { if (!timer) addEventListener("pointerdown", next, true); });
}

export function TouchControls() {
  const knob = useRef<HTMLDivElement>(null);
  const origin = useRef<{ id: number; x: number; y: number } | null>(null);
  const near = useGame((s) => !!s.nearby || !!s.activity);
  const remote = useGame((s) => s.activity?.id === "tv" || s.activity?.id === "ps5"); // the remote and the console pad have their own arrows
  const place = (x: number, y: number) => {
    const d = Math.hypot(x, y), k = d > R ? R / d : 1;
    knob.current!.style.transform = `translate(${x * k}px, ${y * k}px)`;
    input.joy.x = (x * k) / R; input.joy.y = -(y * k) / R;
  };
  const end = () => { origin.current = null; place(0, 0); };
  if (remote) return null;
  return (
    <>
      <div className="stick" aria-hidden="true"
        onPointerDown={(e) => { const b = e.currentTarget.getBoundingClientRect(); origin.current = { id: e.pointerId, x: b.left + b.width / 2, y: b.top + b.height / 2 }; e.currentTarget.setPointerCapture(e.pointerId); place(e.clientX - origin.current.x, e.clientY - origin.current.y); }}
        onPointerMove={(e) => { const o = origin.current; if (o?.id === e.pointerId) place(e.clientX - o.x, e.clientY - o.y); }}
        onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
        <div className="knob" ref={knob} />
      </div>
      <div className="touchbtns">
        <button className="touchbtn" onPointerDown={() => { input.jump = true; }} aria-label="Jump"><Icon name="up" size={24} /></button>
        <button className={`touchbtn is-main ${near ? "is-hot" : ""}`} onPointerDown={(e) => { e.preventDefault(); swallowTap(e.pointerId); interactNearest(); }} aria-label="Use"><Icon name="tap" size={30} /></button>
      </div>
    </>
  );
}
