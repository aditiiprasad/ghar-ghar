/**
 * One big sound at a time. The radio, the television, the party and the mantra
 * all ask for the stage before they play; whoever had it steps aside. An act
 * with `resume` (the radio) gets to carry on when the interruption is over.
 */
interface Act { id: string; stop: () => void; resume?: () => void }
let now: Act | null = null, waiting: Act | null = null;

export function takeStage(act: Act) {
  if (now && now.id !== act.id) {
    const old = now;
    now = null;
    if (old.resume) waiting = old;
    old.stop();
  }
  if (waiting?.id === act.id) waiting = null;
  now = act;
}

export function leaveStage(id: string) {
  if (waiting?.id === id) waiting = null;
  if (now?.id !== id) return;
  now = null;
  const next = waiting;
  waiting = null;
  if (next) setTimeout(() => { if (!now) next.resume!(); }, 900);
}
