"use client";
import { useEffect, useRef, useState } from "react";
import { useGame } from "@/store/game";
import { friends } from "@/config/friends";
import { keypad, sfx } from "@/systems/audio/engine";
import { CallFriends } from "../CallFriends";
import { Icon } from "../Icon";
import { Window } from "../Window";

/** The one number that gets through. Everyone else in the diary just lets it ring. All pretend: nothing here can reach a telephone network. */
const PARTY = "2229";
const diary = [
  { name: "Party", number: PARTY },
  { name: "Mother (Taylor Swift)", number: "1989" },
  { name: "Mother (real one)", number: "1001" },
  { name: "Gas wale bhaiya", number: "4040" },
  { name: "Mark Zuckerberg", number: "2004" },
];
const letters = ["", "ABC", "DEF", "GHI", "JKL", "MNO", "PQRS", "TUV", "WXYZ", "", "", ""];
const keys = "123456789*0#".split("");

/** The red telephone on the sideboard: receiver, keypad with letters, and a diary. */
export function Landline() {
  const [n, setN] = useState(""), [state, setState] = useState<"idle" | "ringing" | "talking" | "missed">("idle");
  const dialled = useRef(n); dialled.current = n;
  const press = (k: string) => { if (state !== "idle") return; keypad(k); setN((s) => (s + k).slice(0, 10)); };
  const drop = () => { sfx("hangup"); setState("idle"); setN(""); };
  const call = (number = n) => { if (!number) return sfx("error"); setN(number); setState("ringing"); useGame.getState().unlock("operator"); };
  useEffect(() => {
    if (state !== "ringing") return;
    sfx("ring");
    const rings = [900, 2100].map((ms) => setTimeout(() => sfx("ringback"), ms));
    const pick = setTimeout(() => { const through = dialled.current === PARTY; sfx(through ? "collect" : "hangup"); setState(through ? "talking" : "missed"); }, 3300);
    return () => { rings.forEach(clearTimeout); clearTimeout(pick); };
  }, [state]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (keys.includes(e.key)) press(e.key); if (e.key === "Backspace") setN((s) => s.slice(0, -1)); if (e.key === "Enter" && !(e.target as HTMLElement).closest("button")) call(); };
    addEventListener("keydown", down);
    return () => removeEventListener("keydown", down);
  });
  const who = diary.find((d) => d.number === n)?.name ?? n;
  return (
    <Window title="Landline" className="w-landline">
      <div className={`landline is-${state}`}>
        <div className="tele">
          <div className="tele-rest" aria-hidden="true"><i /><i /></div>
          <div className="tele-ear" aria-hidden="true"><i /><i /></div>
          <div className="tele-body">
            <p className="tele-slip" aria-live="polite">{n || "dial a number"}</p>
            <div className="tele-keys">{keys.map((k, i) => <button key={k} onClick={() => press(k)} disabled={state !== "idle"} aria-label={k === "*" ? "star" : k === "#" ? "hash" : k}><b>{k}</b><small>{letters[i]}</small></button>)}</div>
            <div className="tele-row">{state === "idle" ? <button className="tele-call" onClick={() => call()}><Icon name="call" size={18} />Call</button> : <button className="tele-call is-off" onClick={drop}><Icon name="call" size={18} />Hang up</button>}</div>
          </div>
        </div>
        <div className="diary">
          {state === "idle" && <><h3>Phone diary</h3><ul>{diary.map((d) => <li key={d.number}><button onClick={() => { sfx("tap"); call(d.number); }}><b>{d.name}{d.number === PARTY && <em>{friends.map((f) => f.name).join(", ")}</em>}</b><span>{d.number}</span></button></li>)}</ul></>}
          {state === "ringing" && <div className="diary-ring"><h3>Tring tring...</h3><p>{who}</p></div>}
          {state === "talking" && <CallFriends onCancel={drop} />}
          {state === "missed" && <div className="diary-ring" role="status"><h3>{who}</h3><p>didn&apos;t pick up</p></div>}
        </div>
      </div>
    </Window>
  );
}
