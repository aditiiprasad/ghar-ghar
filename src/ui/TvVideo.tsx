"use client";
import { useEffect, useRef, useState } from "react";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { runtime } from "@/store/runtime";
import { level, useSettings } from "@/store/settings";
import { leaveStage, takeStage } from "@/systems/audio/stage";
import { channels } from "@/systems/tv/screen";
import { loadYouTube, type YTPlayer } from "./youtube";

/**
 * YouTube's official player, laid exactly over the glass of the television.
 * There is only ever one, it exists only while she is on the sofa watching a
 * video channel, and it is thrown away on every channel change.
 */
export function TvVideo() {
  const watching = useGame((s) => s.activity?.id === "tv" && s.tvOn), channel = useGame((s) => s.tvChannel);
  const videos = watching ? channels[channel]?.videos : undefined;
  return videos ? <Player key={channel} videos={videos} title={channels[channel].name} /> : null;
}

const W = 640, H = 480;
/** CSS matrix that maps a W x H box onto four screen points (top left, top right, bottom right, bottom left). */
function quad(p: number[]) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = p, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1 || 1e-6, g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return `matrix3d(${a / W},${d / W},0,${g / W},${b / H},${e / H},0,${h / H},0,0,1,0,${x0},${y0},0,1)`;
}

function Player({ videos, title }: { videos: string[]; title: string }) {
  const box = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    let on = true, made: YTPlayer | null = null, at = 0, misses = 0, began = false, id = 0, late: ReturnType<typeof setTimeout>, quiet: ReturnType<typeof setTimeout>;
    useLive.setState({ signal: "tuning" });
    const lost = () => { if (on) { useLive.setState({ signal: "lost" }); setLive(false); leaveStage("tv"); } };
    const wait = () => { clearTimeout(late); late = setTimeout(() => { if (!began) lost(); }, 12000); };
    const next = () => { at = (at + 1) % videos.length; made?.loadVideoById(videos[at]); };
    const volume = () => { const v = level("music"); if (v > 0) { made?.unMute?.(); made?.setVolume?.(v * 100); } else made?.mute?.(); };
    // The set shows static and the channel name first, then the picture arrives.
    const start = setTimeout(() => {
      const el = document.createElement("div");
      host.current!.appendChild(el);
      wait();
      loadYouTube().then((YT) => {
        if (!on) return;
        made = new YT.Player(el, {
          width: "100%", height: "100%", videoId: videos[0], playerVars: { autoplay: 1, playsinline: 1, rel: 0, controls: 0, disablekb: 1, fs: 0, origin: location.origin },
          events: {
            onReady: () => {
              if (!on) return;
              host.current?.querySelector("iframe")?.setAttribute("tabindex", "-1");
              volume(); made?.playVideo(); setLive(true);
              // Some phones only start a video silently. Nobody can press play on it, so start it muted; the next touch brings the sound.
              quiet = setTimeout(() => { if (on && !began) { made?.mute(); made?.playVideo(); addEventListener("pointerup", volume, { once: true }); } }, 2600);
            },
            onStateChange: (e: { data: number }) => {
              if (!on) return;
              if (e.data === 1) { began = true; misses = 0; useLive.setState({ signal: "on" }); takeStage({ id: "tv", stop: () => made?.pauseVideo() }); }
              if (e.data === 2) leaveStage("tv");
              if (e.data === 0) next();
            },
            onError: () => { if (!on) return; if (++misses >= videos.length) lost(); else { wait(); next(); } },
          },
        });
      }).catch(lost);
    }, 1300);
    const off = useSettings.subscribe(volume);
    const follow = () => {
      const s = runtime.tv, b = box.current;
      if (b) { b.style.visibility = s.visible ? "visible" : "hidden"; if (s.visible) b.style.transform = quad(s.corners); }
      id = requestAnimationFrame(follow);
    };
    follow();
    const inner = host.current;
    return () => { on = false; clearTimeout(start); clearTimeout(late); clearTimeout(quiet); removeEventListener("pointerup", volume); cancelAnimationFrame(id); off(); made?.destroy(); inner?.replaceChildren(); leaveStage("tv"); };
  }, [videos]);
  // Clicks pass straight through (see .tvvideo in globals.css), so nobody gets sent off to YouTube. The remote does the controlling.
  return <div className={`tvvideo ${live ? "is-live" : ""}`} ref={box} aria-label={`Television: ${title}`}><div ref={host} /></div>;
}
