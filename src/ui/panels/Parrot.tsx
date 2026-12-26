"use client";
import { parrotName } from "@/config/fun";
import { feedParrot, playParrot, scratchParrot, talkToParrot } from "@/systems/parrot";
import { Window } from "../Window";

const things = [
  { label: "Feed a chilli", note: "his favourite", icon: "🌶️", go: feedParrot },
  { label: "Play fetch the bell", note: "he always wins", icon: "🔔", go: playParrot },
  { label: "Teach him a word", note: "he picks which one", icon: "💬", go: talkToParrot },
  { label: "Scratch his head", note: "gently", icon: "🪶", go: scratchParrot },
];

export function ParrotMenu() {
  return (
    <Window title={parrotName} className="w-parrot" clear>
      <div className="parrotmenu">{things.map((t) => <button key={t.label} onClick={t.go}><i aria-hidden="true">{t.icon}</i><b>{t.label}</b><small>{t.note}</small></button>)}</div>
    </Window>
  );
}
