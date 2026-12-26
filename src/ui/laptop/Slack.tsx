"use client";
import { useEffect, useState } from "react";
import { startWork } from "@/systems/routines";
import { sfx } from "@/systems/audio/engine";
import { Brand } from "../apps/Brand";

/** A stage prop, not Slack: no account, no network, no messages. "Start Working" shuts the lid and sends her to work. */
export function Slack() {
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!busy) return; const t = setTimeout(startWork, 1500); return () => clearTimeout(t); }, [busy]);
  return (
    <div className="site sl">
      <header><Brand id="slack" size={34} /><b>slack</b></header>
      {busy ? <div className="sl-box" role="status"><div className="sl-spin"><Brand id="slack" size={64} /></div><h2>Opening work...</h2><p>Finding your headphones and a good excuse to skip stand-up.</p></div> : (
        <div className="sl-box">
          <div className="sl-team" aria-hidden="true">W</div>
          <h2>Work</h2><p className="dim">Somewhere on the internet</p>
          <button className="sl-go" onClick={() => { sfx("select"); setBusy(true); }}>Start Working</button>
          <small>Pretend Slack for a pretend workday. It is not connected to anything, and nothing here is real work data.</small>
        </div>)}
    </div>
  );
}
