import { useLive } from "@/store/live";
import { speak } from "./audio/voice";

let last = -1e9, hide: ReturnType<typeof setTimeout>;
/** Anything that is not built yet answers with this. Says it once, never on top of itself. */
export function ruko() {
  const now = performance.now();
  if (now - last < 4500) return;
  last = now;
  useLive.setState((s) => ({ ruko: s.ruko + 1 }));
  speak("ruko", { vol: 1.5 });
  clearTimeout(hide);
  hide = setTimeout(() => useLive.setState({ ruko: 0 }), 3400);
}
