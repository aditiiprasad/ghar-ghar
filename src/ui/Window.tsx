"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useGame } from "@/store/game";
import { sfx } from "@/systems/audio/engine";
import { Icon } from "./Icon";

interface Props { title: string; children: ReactNode; className?: string; /** keep the world visible and draggable behind it */ clear?: boolean; onClose?: () => void }

/** Shared behaviour for every panel. What it looks like comes from its class: each thing in the house has its own (see "things you open" in globals.css). */
export function Window({ title, children, className = "", clear, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const close = () => { sfx("close"); onClose?.(); useGame.getState().open(null); };
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, []);
  return (
    <div className={`layer ${clear ? "layer-clear" : ""}`} onPointerDown={(e) => { if (!clear && e.target === e.currentTarget) close(); }}>
      <div ref={ref} className={`window ${className}`} role="dialog" aria-modal={!clear} aria-label={title} tabIndex={-1}>
        <header className="titlebar">
          <span>{title}</span>
          <button className="winbtn" onClick={close} aria-label="Close"><Icon name="close" size={15} /></button>
        </header>
        <div className="window-body">{children}</div>
      </div>
    </div>
  );
}
