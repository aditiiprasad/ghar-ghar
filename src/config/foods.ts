export interface Food { id: string; name: string; emoji: string; fill: number; energy: number; color: string; shape: "round" | "box" | "cup" | "bowl" | "bottle" | "ball"; line: string }

export const fridge: Food[] = [
  { id: "strawberry", name: "Strawberries", emoji: "🍓", fill: 10, energy: 4, color: "#ef4060", shape: "round", line: "tiny. perfect. gone." },
  { id: "pizza", name: "Leftover pizza", emoji: "🍕", fill: 26, energy: 6, color: "#f3b24a", shape: "box", line: "cold pizza is a personality trait." },
  { id: "cake", name: "Birthday cake", emoji: "🍰", fill: 22, energy: 10, color: "#ffb7d5", shape: "box", line: "whose birthday? doesn't matter." },
  { id: "icecream", name: "Ice cream", emoji: "🍨", fill: 16, energy: 6, color: "#ffe6c7", shape: "bowl", line: "brain freeze: segmentation fault" },
  { id: "juice", name: "Mango juice", emoji: "🥭", fill: 8, energy: 8, color: "#ffb02e", shape: "cup", line: "summer in a cup!" },
];

export const recipes: (Food & { steps: string[] })[] = [
  { id: "maggi", name: "2-minute noodles", emoji: "🍜", fill: 30, energy: 10, color: "#f5cf5a", shape: "bowl", line: "it has never once taken 2 minutes.", steps: ["Boil the water", "Drop the masala", "Take it off the heat"] },
  { id: "chai", name: "Adrak chai", emoji: "☕", fill: 6, energy: 26, color: "#b97b4a", shape: "cup", line: "compiling... with chai.", steps: ["Crush the ginger", "Pour the milk", "Catch it before it boils over"] },
  { id: "toast", name: "Cheese toast", emoji: "🍞", fill: 20, energy: 8, color: "#e8b56a", shape: "box", line: "crunchy on the outside, bug-free inside.", steps: ["Butter the bread", "Add cheese", "Flip!"] },
];
