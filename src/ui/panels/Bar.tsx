"use client";
import { useEffect, useRef } from "react";
import { drinks, type Drink } from "@/config/drinks";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";
import { haveDrink } from "@/systems/routines";
import { drinkLabel } from "@/world/rooms/living/Bar";
import { CallFriends } from "../CallFriends";
import { Icon } from "../Icon";
import { Window } from "../Window";

/** The same labels as the bottles on the shelf. */
function Bottle({ d }: { d: Drink }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { ref.current!.getContext("2d")!.drawImage(drinkLabel(d).image as HTMLCanvasElement, 76, 0, 360, 256, 0, 0, 360, 256); }, [d]);
  const glass = d.colors[0], cap = d.colors[2];
  return (
    <span className={`bottle is-${d.bottle}`} aria-hidden="true" style={{ "--glass": glass, "--cap": cap } as React.CSSProperties}><i /><canvas ref={ref} width={360} height={256} /></span>
  );
}

export function BarMenu() {
  return (
    <Window title="Happy Hour" className="w-bar">
      <p className="barline"><b>Paise nhi the mehengi daaru ke.</b><small>Money was tight, brother.</small></p>
      <div className="barmenu">{drinks.map((d) => <button key={d.id} className="drink" onClick={() => haveDrink(d)}><Bottle d={d} /><b>{d.name}</b></button>)}</div>
      <button className="barcall" onClick={() => { sfx("select"); useGame.getState().open({ type: "party" }); }}><Icon name="call" size={19} />Call friends. Party?</button>
    </Window>
  );
}

/** Reached from the bar and the landline. The phone has the same thing as an app. */
export function PartyPanel() {
  return <Window title="Calling the gang" className="w-party"><CallFriends onCancel={() => useGame.getState().open(null)} /></Window>;
}
