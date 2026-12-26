"use client";
import { useEffect, useState } from "react";
import { friends, type FriendLook } from "@/config/friends";
import { useParty } from "@/store/party";
import { sfx } from "@/systems/audio/engine";
import { startParty } from "@/systems/party";
import { Icon } from "./Icon";

/** A small portrait in the friend's own colours. */
function Face({ l }: { l: FriendLook }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" style={{ background: l.accent }}>
      {l.hair === "long" && <path d="M9 48V22a15 15 0 0 1 30 0v26z" fill={l.hairColor} />}
      {l.hair === "curly" && [[10, 20], [13, 12], [21, 8], [29, 9], [36, 14], [38, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill={l.hairColor} />)}
      {l.hair === "bun" && <circle cx="24" cy="6" r="7" fill={l.hairColor} />}
      <path d="M6 48c1-9 9-12 18-12s17 3 18 12z" fill={l.top} /><rect x="20" y="31" width="8" height="9" fill={l.skin} />
      <ellipse cx="24" cy="23" rx="11.500" ry="13" fill={l.skin} />
      <path d={l.hair === "short" ? "M12 22c-1-11 6-14 13-14s13 4 11 14c-2-5-5-8-9-8s-11 1-15 8z" : "M12 23c-1-11 5-15 12-15s13 4 12 15c-2-6-6-9-12-10-6 1-10 4-12 10z"} fill={l.hairColor} />
      {l.beard && <path d="M12.500 25c1 8 5 12 11.500 12s10.500-4 11.500-12c-3 4-7 4.500-11.500 4.500S15.500 29 12.500 25z" fill={l.hairColor} />}
      <circle cx="19.500" cy="23" r="1.500" fill="#1d1310" /><circle cx="28.500" cy="23" r="1.500" fill="#1d1310" />
      {l.glasses && <g fill="none" stroke="#241a17" strokeWidth="1.400"><circle cx="19.500" cy="23" r="4" /><circle cx="28.500" cy="23" r="4" /><path d="M23.500 23h1" /></g>}
      {l.bindi && <circle cx="24" cy="17" r="1" fill="#b0182c" />}
      <path d="M20.500 30.500q3.500 2.600 7 0" fill="none" stroke={l.beard ? "#f0c9b0" : l.lip} strokeWidth="1.600" strokeLinecap="round" />
    </svg>
  );
}

/** Rings everyone at once. Used by the phone, the bar and the landline; nothing here touches a real network. */
export function CallFriends({ onCancel }: { onCancel?: () => void }) {
  const phase = useParty((s) => s.phase);
  const [calling, setCalling] = useState(false), [heard, setHeard] = useState(0);
  useEffect(() => {
    if (!calling) return;
    sfx("ringback");
    const timers = [setTimeout(() => sfx("ringback"), 1100), ...friends.map((_, i) => setTimeout(() => { sfx("collect"); setHeard(i + 1); }, 1500 + i * 620)), setTimeout(() => startParty(), 1500 + friends.length * 620 + 500)];
    return () => timers.forEach(clearTimeout);
  }, [calling]);
  if (phase !== "off" && !calling) return <div className="gang"><h3>Party&apos;s on</h3><p>{phase === "leaving" ? "They only just left. Let them find their chappals." : "Everyone is already in the living room."}</p></div>;
  return (
    <div className={`gang ${calling ? "is-calling" : ""}`}>
      <h3>{!calling ? "The gang" : heard < friends.length ? "Calling everyone..." : "They're coming!"}</h3>
      <ul>{friends.map((f, i) => <li key={f.id} className={heard > i ? "is-in" : ""}><span><Face l={f.look} /></span><div><b>{f.name}</b><small>{heard > i ? f.reply : calling ? "ringing..." : "free, as always"}</small></div></li>)}</ul>
      {!calling ? <button className="gang-go" onClick={() => { sfx("select"); setCalling(true); }}><Icon name="call" size={20} />Party?</button> : <button className="gang-go is-off" onClick={() => { sfx("hangup"); setCalling(false); setHeard(0); onCancel?.(); }}><Icon name="call" size={20} />Hang up</button>}
    </div>
  );
}
