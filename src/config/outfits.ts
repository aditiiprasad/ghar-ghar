export type TopStyle = "crop" | "tee" | "blouse" | "shirt" | "dress" | "shawl";
export type BottomStyle = "shorts" | "wide" | "slim" | "saree" | "dress";

export interface Outfit {
  id: string;
  name: string;
  blurb: string;
  top: TopStyle;
  bottom: BottomStyle;
  shoes: { kind: "sneaker" | "sandal"; color: string; sole: string; accent: string; socks?: string };
  extras?: ("bracelet" | "necklace" | "bangles" | "watch")[];
  swatch: [string, string];
  /** Hidden until every butterfly has been found. */
  secret?: boolean;
}

/** Real outfits, from real photos. */
export const outfits: Outfit[] = [
  { id: "denim", name: "Everyday Denim", blurb: "Black high-neck top, light denim shorts.", top: "crop", bottom: "shorts", shoes: { kind: "sneaker", color: "#efe2de", sole: "#f7f2ea", accent: "#d9b3ab" }, extras: ["bracelet"], swatch: ["#1c1a1d", "#a9c3d8"] },
  { id: "monsoon", name: "Monsoon Walk", blurb: "Oversized white tee, denim, running shoes.", top: "tee", bottom: "shorts", shoes: { kind: "sneaker", color: "#7f8a80", sole: "#e8e6df", accent: "#b9c4b4", socks: "#1c1a1d" }, extras: ["watch"], swatch: ["#f5f2ea", "#a9c3d8"] },
  { id: "saree", name: "Black Saree", blurb: "Gold zari border, tiny red dots.", top: "blouse", bottom: "saree", shoes: { kind: "sandal", color: "#b98f4c", sole: "#6d4a2c", accent: "#d9b56b" }, extras: ["bangles"], swatch: ["#17151a", "#c79a4b"] },
  { id: "stripes", name: "Stage Stripes", blurb: "Red striped shirt, sleeves rolled, navy trousers.", top: "shirt", bottom: "wide", shoes: { kind: "sneaker", color: "#8b8d90", sole: "#e8e6df", accent: "#c9cbcc" }, extras: ["necklace", "watch"], swatch: ["#b5302c", "#232a3b"] },
  { id: "floral", name: "Lakeside Dress", blurb: "The floral dress from the hills.", top: "dress", bottom: "dress", shoes: { kind: "sandal", color: "#a9774a", sole: "#6d4a2c", accent: "#c79a6b" }, extras: ["necklace"], swatch: ["#eef0e4", "#6f94b8"] },
  { id: "shawl", name: "Tea Garden", blurb: "Secret! The paisley shawl from Darjeeling.", top: "shawl", bottom: "slim", shoes: { kind: "sneaker", color: "#2b2624", sole: "#e8e6df", accent: "#5b5450" }, extras: ["necklace"], swatch: ["#8e2748", "#1c1a1d"], secret: true },
];

export interface Hairstyle { id: "waves" | "halfup" | "side" | "updo" | "buns"; name: string; blurb: string }
export const hairstyles: Hairstyle[] = [
  { id: "waves", name: "Wavy Bob", blurb: "Soft waves and a wispy fringe." },
  { id: "halfup", name: "Half Up", blurb: "Long waves over one shoulder." },
  { id: "side", name: "Side Part", blurb: "Swept over, saree approved." },
  { id: "updo", name: "Messy Bun", blurb: "Clipped up. Two strands escaped." },
  { id: "buns", name: "Space Buns", blurb: "For the 2003 in all of us." },
];
