"use client";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { mantra } from "@/systems/puja";

/** The card that comes with "ruko thoda, sabar karo". */
export function Ruko() {
  const n = useLive((s) => s.ruko);
  return n ? (
    <div className="ruko" key={n} role="status">
      <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#f2b134" /><path d="M22 38V20.500a3 3 0 0 1 6 0V31M28 30V16.500a3 3 0 0 1 6 0V30M34 30V18.500a3 3 0 0 1 6 0V32M40 32v-8.500a3 3 0 0 1 6 0V39c0 8-5 13-12 13-6 0-9-2.500-12-7l-6-9.500c-1.600-3 2-5.500 4.300-3.200L22 35" fill="#fff4dc" stroke="#4a2a18" strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round" /></svg>
      <p><b>Ruko thoda,</b><b>sabar karo.</b></p>
    </div>
  ) : null;
}

/** Written on the mirror, in lipstick. */
export function MirrorNote() {
  const m = useLive((s) => s.mirror);
  return m ? <p className="mirrornote" key={m.key} role="status">{m.text}</p> : null;
}

/** The recording is someone else's work, so they are named while it plays. */
export function PujaCredit() {
  const on = useGame((s) => s.activity?.id === "puja");
  return on ? <p className="pujacredit"><a href={mantra.page} target="_blank" rel="noreferrer">{mantra.credit}</a></p> : null;
}
