export interface Project {
  id: string;
  name: string;
  hook: string;
  year: number;
  /** Real screenshot from the project's own GitHub repo. Without one, the drawn artwork below is used. */
  image?: { src: string; w: number; h: number; alt: string };
  art: "crown" | "wave" | "graph" | "dress" | "chat" | "cursor";
  colors: [string, string];
  tech: string[];
  contribution: string[];
  link: { label: string; url: string };
}

/** Each project becomes a framed screenshot on the study-room walls. */
export const projects: Project[] = [
  {
    id: "traitors", name: "Traitors", year: 2025, art: "crown", colors: ["#3b1d6e", "#ff6fb5"],
    image: { src: "/photos/projects/traitors.jpg", w: 1100, h: 619, alt: "Title screen of Traitors: the pixel palace" },
    hook: "A multiplayer deduction game where the AI players lie to your face.",
    tech: ["Python", "FastAPI", "React", "Groq API", "Llama-3"],
    contribution: [
      "Built a full-stack multiplayer deduction game with autonomous AI agents using the Groq Llama-3 API.",
      "Engineered a custom FastAPI backend for state management and an asynchronous 'AI Heartbeat' system.",
      "Used role-based prompt engineering to force asymmetric information between agents.",
      "Designed a modular React frontend with an 8-bit 'Pixel Palace' look.",
    ],
    link: { label: "Play it live", url: "https://traitors-sepia.vercel.app/" },
  },
  {
    id: "lagfree", name: "LagFree", year: 2025, art: "wave", colors: ["#0f4c81", "#7fe3ff"],
    image: { src: "/photos/projects/lagfree.jpg", w: 1100, h: 504, alt: "LagFree dashboard with the player and network charts" },
    hook: "Fuzzy logic that saves your video from the buffering wheel.",
    tech: ["Python", "Flask", "scikit-fuzzy", "React", "HLS.js"],
    contribution: [
      "Engineered a Mamdani Fuzzy Inference System to process real-time network telemetry.",
      "Architected a 3-tier system (React, Node.js, Python) to visualise AI impact on quality of experience.",
      "Optimised bitrate decisions based on bandwidth, buffer and delay.",
    ],
    link: { label: "Open live demo", url: "https://lagfree.vercel.app/" },
  },
  {
    id: "misinfo", name: "Misinfo Drift Detector", year: 2025, art: "graph", colors: ["#5a1a4a", "#ffb36b"],
    image: { src: "/photos/projects/misinfo.jpg", w: 1100, h: 513, alt: "Misinfo Drift Detector dashboard" },
    hook: "Tracks how a message mutates as the internet plays telephone.",
    tech: ["NLP", "Transformers", "XGBoost", "Streamlit"],
    contribution: [
      "Engineered an XGBoost pipeline to quantify the semantic mutation of social media messages.",
      "Integrated Hugging Face Transformers for zero-shot exaggeration detection and semantic drift.",
      "Modelled conversation trees as DAGs with NetworkX to extract structural features.",
      "Built a Streamlit dashboard with live text-mutation highlighting and Plotly network rendering.",
    ],
    link: { label: "See the code", url: "https://github.com/aditiiprasad/misinformation-drift-detector" },
  },
  {
    id: "driptrack", name: "DripTrack", year: 2024, art: "dress", colors: ["#b8327a", "#ffd9ec"],
    image: { src: "/photos/projects/driptrack.jpg", w: 1100, h: 621, alt: "DripTrack virtual closet" },
    hook: "Cher's computer closet from Clueless, but it's MERN.",
    tech: ["MERN Stack", "JWT", "Cloudinary", "Chart.js", "Gemini AI"],
    contribution: [
      "Built a scalable full-stack wardrobe manager.",
      "Implemented secure JWT authentication and authorisation.",
      "Integrated Google Gemini for real-time fashion advice.",
      "Used Cloudinary for distributed media storage.",
    ],
    link: { label: "Open the closet", url: "https://drip-track.vercel.app/" },
  },
  {
    id: "whatsstat", name: "WhatsStat", year: 2025, art: "chat", colors: ["#0f5a43", "#b6ffcf"],
    image: { src: "/photos/projects/whatsstat.jpg", w: 1100, h: 493, alt: "WhatsStat chat analysis" },
    hook: "Finds out who really double-texts in the group chat.",
    tech: ["Python", "Streamlit", "Pandas", "NLP", "Seaborn"],
    contribution: [
      "Built a data pipeline parsing 10,000+ messages from chat logs.",
      "Implemented NLP models reaching 90% accuracy in sentiment analysis.",
      "Generated heatmaps and word clouds of chat behaviour.",
    ],
    link: { label: "Try it live", url: "https://whatsstat.streamlit.app/" },
  },
  {
    id: "electron", name: "Electron Activity Tracker", year: 2025, art: "cursor", colors: ["#26316b", "#c9b8ff"],
    image: { src: "/photos/projects/electron.jpg", w: 1100, h: 576, alt: "Electron Activity Tracker dashboard" },
    hook: "Knows exactly how long you were 'just checking' that one tab.",
    tech: ["Electron", "JavaScript", "HTML", "CSS", "active-win"],
    contribution: [
      "Developed a desktop app tracking keyboard, mouse, scroll and window-focus events in real time.",
      "Integrated active-win to analyse foreground app usage across the system.",
      "Built a responsive dashboard that surfaces most-used applications.",
      "Used an event-driven architecture to stream activity from main to renderer process.",
    ],
    link: { label: "See the code", url: "https://github.com/aditiiprasad/electron-activity-tracker" },
  },
];
