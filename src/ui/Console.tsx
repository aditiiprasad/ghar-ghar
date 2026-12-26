"use client";
import { useEffect } from "react";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { endActivity } from "@/systems/activities";
import { sfx } from "@/systems/audio/engine";
import { channels, games, restartGame } from "@/systems/tv/screen";
import { Icon } from "./Icon";
import { Arrows } from "./TvRemote";

/** Buttons for the console by the radio. The picture itself is on its monitor in the room. */
export function Console() {
  const on = useGame((s) => s.activity?.id === "ps5"), { ps5, ps5Pick } = useLive();
  // Boot, one hard truth, then the shelf of games.
  useEffect(() => {
    if (!on) return;
    useLive.setState({ ps5: "boot" });
    sfx("ps");
    const t = [setTimeout(() => { sfx("error"); useLive.setState({ ps5: "gta" }); }, 1700), setTimeout(() => useLive.setState({ ps5: "only" }), 5400), setTimeout(() => { useLive.setState({ ps5: "menu" }); }, 7200)];
    return () => { t.forEach(clearTimeout); useLive.setState({ ps5: "off" }); };
  }, [on]);
  const move = (by: number) => { sfx("tap"); useLive.setState((s) => ({ ps5Pick: (s.ps5Pick + by + games.length) % games.length })); };
  const play = () => { sfx("select"); restartGame(games[useLive.getState().ps5Pick]); useLive.setState({ ps5: "play" }); useGame.getState().unlock("gamer"); };
  const menu = () => { sfx("close"); useLive.setState({ ps5: "menu" }); };
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      const now = useLive.getState().ps5, go = e.code === "Enter" || e.code === "Space";
      if ((e.target as HTMLElement).closest?.("button") && go) return;
      if (now === "menu") { if (e.code === "ArrowLeft" || e.code === "KeyA") move(-1); if (e.code === "ArrowRight" || e.code === "KeyD") move(1); if (go) play(); }
      else if (now === "play") { if (e.code === "Enter") play(); if (e.code === "Backspace") menu(); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [on]);
  if (!on) return null;
  const game = channels[games[ps5Pick]];
  return (
    <div className="padbar" role="group" aria-label="Console controls">
      {ps5 === "menu" && <><button onClick={() => move(-1)} aria-label="Previous game"><Icon name="back" size={18} /></button><button className="is-go" onClick={play}>Play {game.name}</button><button className="is-next" onClick={() => move(1)} aria-label="Next game"><Icon name="back" size={18} /></button></>}
      {ps5 === "play" && <>{game.pad && <Arrows pad={game.pad} />}<button onClick={play}>Restart</button><button onClick={menu}>Other games</button></>}
      {(ps5 === "gta" || ps5 === "only" || ps5 === "boot") && <span role="status">{ps5 === "boot" ? "waking up..." : ps5 === "gta" ? "Did you really think you could play GTA 6 here?" : "These are the only games."}</span>}
      <button onClick={() => endActivity(true)}>Get up</button>
    </div>
  );
}
