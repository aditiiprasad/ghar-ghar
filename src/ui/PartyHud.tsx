"use client";
import { useGame } from "@/store/game";
import { useParty } from "@/store/party";
import { sfx } from "@/systems/audio/engine";
import { dance, endParty } from "@/systems/party";
import { Icon } from "./Icon";

/** The curtain while people arrive, then the one button every host needs. */
export function PartyHud() {
  const { phase, left, veil } = useParty(), dancing = useGame((s) => s.activity?.id === "partydance");
  if (phase === "off" || phase === "leaving") return null;
  return (
    <>
      <div className={`veil ${veil ? "" : "is-up"}`} aria-hidden={!veil}><p>ding dong</p><span>someone&apos;s at the door. several someones.</span></div>
      {phase === "on" && (
        <div className="partybar" role="group" aria-label="Party">
          <span><b>{left}</b> sec till the neighbours complain</span>
          {!dancing && <button onClick={() => { sfx("tap"); dance(); }}><Icon name="dance" size={19} />Dance</button>}
          <button className="is-end" onClick={() => { sfx("close"); endParty(); }}><Icon name="close" size={16} />End party</button>
        </div>
      )}
    </>
  );
}
