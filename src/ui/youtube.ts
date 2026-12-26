export interface YTPlayer { loadVideoById(id: string): void; playVideo(): void; pauseVideo(): void; mute(): void; unMute(): void; setVolume(v: number): void; destroy(): void }
interface YTNamespace { Player: new (el: HTMLElement, o: object) => YTPlayer }
declare global { interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void } }

let api: Promise<YTNamespace> | null = null;
/** Loads YouTube's own player script the first time someone tunes to a video channel, never before. */
export const loadYouTube = () => (api ??= new Promise((resolve, reject) => {
  if (window.YT?.Player) return resolve(window.YT);
  window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  s.onerror = () => { api = null; s.remove(); reject(new Error("blocked")); };
  document.head.appendChild(s);
}));
