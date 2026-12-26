"use client";
import { useState } from "react";
import { useGame } from "@/store/game";
import { LETTER_MAX, useLetter } from "../useLetter";
import { Window } from "../Window";

export function Letter() {
  const [text, setText] = useState(""), [name, setName] = useState(""), [trap, setTrap] = useState("");
  const { open, status, error, send, reset } = useLetter("mailbox");
  if (status === "sent") return (
    <Window title="Letter box" className="w-letter">
      <div className="sent">
        <div className="envelope" aria-hidden="true"><i /><b>♡</b></div>
        <h2>Off it goes!</h2>
        <p>Your letter is on its way to my inbox. Thank you, whoever you are.</p>
        <div className="row"><button className="btn" onClick={() => { setText(""); reset(); }}>Write another</button><button className="btn btn-pink" onClick={() => useGame.getState().open(null)}>Back to the lawn</button></div>
      </div>
    </Window>
  );
  return (
    <Window title="Letter box" className="w-letter">
      <form onSubmit={(e) => { e.preventDefault(); void send(text, name, trap); }}>
        <div className="paper">
          <label className="paper-to" htmlFor="letter-text">Dear Aditi,</label>
          <textarea id="letter-text" value={text} maxLength={LETTER_MAX} onChange={(e) => setText(e.target.value)} placeholder="a secret, a song, a bug report, a hello..." rows={7} />
          <div className="paper-from"><label htmlFor="letter-name">love,</label><input id="letter-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="anonymous" autoComplete="off" /></div>
          <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </div>
        {open === false && <p className="notice">The mailbox isn&apos;t connected yet, so letters can&apos;t be sent right now.</p>}
        {error && <p className="notice is-bad" role="alert">{error}</p>}
        <div className="row row-between"><small>{text.length ? `${text.length} / ${LETTER_MAX}` : "No name needed. It stays anonymous."}</small><button className="btn btn-pink" disabled={status === "sending" || open !== true || text.trim().length < 2}>{status === "sending" ? "Sending..." : "Send letter"}</button></div>
      </form>
    </Window>
  );
}
