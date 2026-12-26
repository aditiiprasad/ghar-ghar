import type { Food } from "./foods";

export interface Drink extends Food { tag: string; colors: [liquid: string, label: string, accent: string]; bottle: "tall" | "square" | "broad" | "ball" }

/** The bar menu. Pixels only: no livers were harmed. */
export const drinks: Drink[] = [
  { id: "jamun", name: "Minty Jamun", emoji: "🫐", tag: "purple tongue guaranteed", fill: 1, energy: 4, color: "#5b2260", shape: "bottle", bottle: "tall", colors: ["#5b2260", "#f1e6ee", "#2f8a5b"], line: "is my tongue purple? it feels purple." },
  { id: "magic", name: "Magic Moments", emoji: "✨", tag: "clear bottle, unclear plans", fill: 1, energy: 4, color: "#dcebf2", shape: "bottle", bottle: "square", colors: ["#dcebf2", "#1d3f8f", "#e9c55a"], line: "abracadabra... where did my balance go?" },
  { id: "stag", name: "Royal Stag", emoji: "🥃", tag: "RS, for short. whisky, for long stories", fill: 1, energy: 4, color: "#a5601c", shape: "bottle", bottle: "broad", colors: ["#a5601c", "#f3e4c0", "#7a1622"], line: "it's your life. make it... wobbly." },
  { id: "buzzball", name: "BuzzBallz", emoji: "🟠", tag: "small, round, dangerous", fill: 1, energy: 4, color: "#e8742c", shape: "ball", bottle: "ball", colors: ["#e8742c", "#fff3d8", "#7a1f1a"], line: "it's a ball. of course I'm going to roll." },
];

/** What she says once the dance is over. */
export const tipsyLines = [
  "who is spinning the house? please stop. thank you.",
  "I can walk in a straight line. the line is moving.",
  "ok but have you SEEN my moves?",
  "deploying on friday sounds like a GREAT idea.",
];
