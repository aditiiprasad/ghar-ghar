"use client";
import { useState } from "react";
import { roomById, type RoomId } from "@/config/house";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";
import { LETTER_MAX, useLetter } from "../useLetter";
import { Window } from "../Window";

const kinds = [
  { name: "Furniture", hint: "a yellow sofa by the window, with a very fat cushion..." },
  { name: "Decoration", hint: "fairy lights, a wall of plants, a disco ball in the washroom..." },
  { name: "Design idea", hint: "turn the study into a tiny cinema..." },
];

/** Opened from the board on an empty floor. Ideas travel by the same post as letters. */
export function Contribute({ id }: { id: string }) {
  const floor = roomById[id as RoomId].name;
  const [kind, setKind] = useState(0), [text, setText] = useState(""), [name, setName] = useState(""), [trap, setTrap] = useState("");
  const { open, status, error, send, reset } = useLetter("mailbox");
  const head = `For the ${floor} (${kinds[kind].name}):\n`;
  if (status === "sent") return (
    <Window title="To let" className="w-rent">
      <div className="sent"><h2>Noted, future tenant!</h2><p>Your idea for the {floor.toLowerCase()} is on its way to Aditi.</p>
        <div className="row"><button className="btn" onClick={() => { setText(""); reset(); }}>One more idea</button><button className="btn btn-pink" onClick={() => useGame.getState().open(null)}>Back to the {floor.toLowerCase()}</button></div></div>
    </Window>
  );
  return (
    <Window title="To let" className="w-rent">
      <form onSubmit={(e) => { e.preventDefault(); void send(head + text, name, trap); }}>
        <div><h2>Want the {floor.toLowerCase()} for rent?</h2><p>Help design it! Contribute something and customise this space your way. The rent is one good idea.</p></div>
        <div className="rent-kinds" role="group" aria-label="What are you bringing?">{kinds.map((k, i) => <button type="button" key={k.name} aria-pressed={i === kind} onClick={() => { sfx("tap"); setKind(i); }}>{k.name}</button>)}</div>
        <label className="rent-field">What goes here?<textarea value={text} rows={4} maxLength={LETTER_MAX - head.length} onChange={(e) => setText(e.target.value)} placeholder={kinds[kind].hint} /></label>
        <label className="rent-field">Name for the doorbell<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="anonymous" autoComplete="off" /></label>
        <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
        {open === false && <p className="notice">The mailbox isn&apos;t connected yet, so ideas can&apos;t be sent right now.</p>}
        {error && <p className="notice is-bad" role="alert">{error}</p>}
        <button className="btn btn-pink" disabled={status === "sending" || open !== true || text.trim().length < 2}>{status === "sending" ? "Sending..." : "Contribute"}</button>
      </form>
    </Window>
  );
}
