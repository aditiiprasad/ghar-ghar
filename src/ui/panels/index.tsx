"use client";
import { lazy, Suspense, type ComponentType } from "react";
import { useGame, type Panel } from "@/store/game";
import { BarMenu, PartyPanel } from "./Bar";
import { Contribute } from "./Contribute";
import { Landline } from "./Landline";
import { ParrotMenu } from "./Parrot";
import { Letter } from "./Letter";
import { Cook, Fridge } from "./Kitchen";
import { MapPanel, Pause } from "./System";
import { Awards, Photo, ProjectPanel } from "./Study";
import { Books } from "./Library";
import { Paint } from "./Paint";
import { RadioPanel } from "./RadioPanel";
import { Wardrobe } from "./Wardrobe";

const Laptop = lazy(() => import("../laptop/Laptop").then((m) => ({ default: m.Laptop })));

/** Panel type -> component. Add an entry to `Panel` in store/game.ts and one here. */
const registry: { [K in Panel["type"]]: ComponentType<{ id: string }> } = {
  letter: Letter, laptop: Laptop, project: ProjectPanel, wardrobe: Wardrobe, fridge: Fridge, cook: Cook,
  pause: Pause, map: MapPanel, radio: RadioPanel, bar: BarMenu, party: PartyPanel, landline: Landline, contribute: Contribute, parrot: ParrotMenu, awards: Awards, books: Books, paint: Paint, photo: Photo,
};

export function Panels() {
  const panel = useGame((s) => s.panel);
  if (!panel) return null;
  const P = registry[panel.type];
  const id = "id" in panel ? panel.id : "";
  return <Suspense fallback={null}><P key={panel.type + id} id={id} /></Suspense>;
}
