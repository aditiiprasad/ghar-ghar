"use client";
import { useEffect, useState } from "react";
import { runtime } from "@/store/runtime";

/** Time inside the house, for the laptop and the phone. */
export function Clock() {
  const [t, set] = useState("");
  useEffect(() => { const f = () => set(`${Math.floor(runtime.hour)}:${String(Math.floor((runtime.hour % 1) * 60)).padStart(2, "0")}`); f(); const id = setInterval(f, 1000); return () => clearInterval(id); }, []);
  return <b className="oclock">{t}</b>;
}
