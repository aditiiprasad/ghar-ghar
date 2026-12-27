"use client";
import { useEffect, useRef } from "react";
import { balconies, pool, roomById, rooms, roofWalls, stair, upperWalls, walls as groundWalls, type RoomId } from "@/config/house";
import { useGame } from "@/store/game";
import { runtime } from "@/store/runtime";

/** The original sketch, drawn from the same data that builds the 3D house. */
export function FloorPlan({ labels, onPick }: { labels?: boolean; onPick?: (id: RoomId) => void }) {
  const me = useRef<SVGGElement>(null);
  const here = useGame((s) => s.room);
  // The little map follows her upstairs. The big one always shows the ground floor, with buttons for the rest.
  const level = roomById[here].level ?? 0, shown = labels ? 0 : level, walls = shown === 3 ? roofWalls : shown ? upperWalls : groundWalls;
  useEffect(() => {
    let id = 0;
    const loop = () => { me.current?.setAttribute("transform", `translate(${runtime.pos.x} ${runtime.pos.z}) rotate(${180 - (runtime.heading * 180) / Math.PI})`); id = requestAnimationFrame(loop); };
    loop();
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <svg className="plan" viewBox="-8.8 -27.9 17.6 35.8" role={onPick ? "group" : "img"} aria-label="Floor plan">
      {rooms.map((r) => (
        <g key={r.id} opacity={shown && !r.indoor && r.id !== "garden" ? 0.45 : 1} className={`plan-room ${here === r.id ? "is-here" : ""}`} {...(onPick ? { role: "button", tabIndex: 0, "aria-label": `Go to ${r.name}`, onClick: () => onPick(r.id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter") onPick(r.id); } } : {})}>
          {r.rects.map(([a, b, c, d], i) => <rect key={i} x={a} y={b} width={c - a} height={d - b} fill={shown === 3 && (r.indoor || r.id === "garden") ? "#d8b089" : r.map} />)}
        </g>
      ))}
      <rect x={pool.x0} y={pool.z0} width={pool.x1 - pool.x0} height={pool.z1 - pool.z0} rx={0.3} fill="#5fb4ff" pointerEvents="none" />
      {(shown === 1 || shown === 2) && balconies.map(([a, b, c, d]) => <rect key={b} x={a} y={b} width={c - a} height={d - b} fill="#d8b089" stroke="#1d1b1b" strokeWidth={0.12} />)}
      {shown > 0 && <rect x={stair.x0} y={stair.z0} width={stair.x1 - stair.x0} height={-stair.z0} fill="#8c3a2b" opacity={0.55} />}
      {walls.map((w) => <line key={w.id} pointerEvents="none" stroke="#fff" strokeWidth={0.22} {...(w.axis === "x" ? { x1: w.from, x2: w.to, y1: w.c, y2: w.c } : { y1: w.from, y2: w.to, x1: w.c, x2: w.c })} />)}
      {walls.flatMap((w) => w.openings.filter((o) => o.kind === "door").map((o) => <line key={w.id + o.at} pointerEvents="none" stroke="#7a4526" strokeWidth={0.36} {...(w.axis === "x" ? { x1: o.at - o.width / 2, x2: o.at + o.width / 2, y1: w.c, y2: w.c } : { y1: o.at - o.width / 2, y2: o.at + o.width / 2, x1: w.c, x2: w.c })} />))}
      {labels && rooms.map((r) => { const [a, b, c, d] = r.rects[0]; const words = r.name.split(" "); return <text key={r.id} x={(a + c) / 2} y={(b + d) / 2 - (words.length - 1) * 0.42 + (r.id === "pool" ? 2.25 : 0)} className="plan-label" style={c - a < 4 ? { fontSize: 0.6 } : undefined}>{words.map((w, i) => <tspan key={i} x={(a + c) / 2} dy={i ? 0.95 : 0}>{w}</tspan>)}</text>; })}
      <g ref={me} pointerEvents="none" visibility={shown === level ? "visible" : "hidden"}><circle r={labels ? 0.55 : 0.85} fill="#c0492c" stroke="#fff" strokeWidth={0.2} /><path d={labels ? "M0 -1.2L.45 -.45H-.45Z" : "M0 -1.900L.7 -.7H-.7Z"} fill="#c0492c" /></g>
    </svg>
  );
}
