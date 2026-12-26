"use client";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/config/profile";
import { projects } from "@/config/projects";
import { funFacts } from "@/config/fun";

const commands: Record<string, () => string[]> = {
  help: () => ["whoami, projects, fact, parrot, date, sudo, clear"],
  whoami: () => [`${profile.name} | ${profile.role}`, "status: probably making chai"],
  projects: () => projects.map((p, i) => `${i + 1}. ${p.name}: ${p.hook}`),
  fact: () => [funFacts[Math.floor(Math.random() * funFacts.length)]],
  parrot: () => ["Mithu is on his perch in the living room. He accepts chillies."],
  date: () => [new Date().toDateString(), "(but in here it's always 2003)"],
  sudo: () => ["nice try. this incident will be reported."],
};

export function Terminal() {
  const [log, setLog] = useState<string[]>(["ghar-os 2.0 (tty1)", 'type "help" to begin.']);
  const [line, setLine] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [log]);
  const run = () => {
    const cmd = line.trim().toLowerCase().split(" ")[0];
    setLine("");
    if (cmd === "clear") return setLog([]);
    const out = !cmd ? [] : Object.hasOwn(commands, cmd) ? commands[cmd]() : [`bash: ${cmd}: command not found`];
    setLog((l) => [...l, `guest@aditi:~$ ${line}`, ...out].slice(-60));
  };
  return <form className="terminal" onSubmit={(e) => { e.preventDefault(); run(); }}>{log.map((l, i) => <p key={i}>{l}</p>)}<label><span>guest@aditi:~$</span><input value={line} onChange={(e) => setLine(e.target.value)} aria-label="Terminal command" autoComplete="off" autoCapitalize="none" spellCheck={false} /></label><div ref={end} /></form>;
}
