"use client";
import { useEffect, useRef, useState } from "react";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";

export const LETTER_MAX = 2000;
const errors: Record<string, string> = {
  not_configured: "The mailbox isn't connected yet, so this letter was not sent.",
  slow_down: "That's a lot of letters! Give it ten minutes and try again.",
  too_many_links: "Too many links. Three at most, please.",
  too_fast: "That was suspiciously fast! It wasn't sent. Press send once more.",
  too_short: "Write a little more first.",
  too_long: "That's a novel! Please keep it under 2000 characters.",
};

/** Shared by the mailbox and the phone. Only reports success when the server confirms it. */
export function useLetter(via: "mailbox" | "phone") {
  const [open, setOpen] = useState<boolean | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
    let live = true;
    fetch("/api/letter").then((r) => r.json()).then((d) => { if (live) setOpen(!!d.open); }).catch(() => { if (live) setOpen(false); });
    return () => { live = false; };
  }, []);
  const send = async (message: string, name: string, website: string) => {
    if (message.trim().length < 2) { setError(errors.too_short); return false; }
    setStatus("sending"); setError(null);
    try {
      const r = await fetch("/api/letter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, name, website, via, elapsed: Date.now() - started.current }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) { setStatus("sent"); sfx("sent"); useGame.getState().unlock("letter"); return true; }
      setError(errors[d.error] ?? "The post office had a hiccup. Your letter was not sent, please try again.");
    } catch { setError("No connection. Your letter was not sent."); }
    setStatus("idle"); sfx("error");
    return false;
  };
  return { open, status, error, send, reset: () => { setStatus("idle"); started.current = Date.now(); } };
}
