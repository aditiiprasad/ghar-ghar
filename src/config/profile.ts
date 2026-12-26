/**
 * Everything personal lives in src/config. Edit these files to change the
 * world's content - no component changes needed.
 *
 * Your email address is deliberately NOT here: this file ships to the browser.
 * Letters are delivered through /api/letter, which reads it from the server env.
 */
export const profile = {
  name: "Aditi",
  tagline: "Code. Play. Chill.",
  role: "Full-stack developer",
  location: "Gurugram, Haryana",
  intro:
    "Final-year CSE student at BIT Mesra and a software engineering intern. Previously worked on applied AI and computer vision pipelines at DRDO (CAIR).",
  photo: "/photos/aditi.png",
} as const;

export const links = {
  linkedin: "https://www.linkedin.com/in/aditiiprasad/",
  github: "https://github.com/aditiiprasad",
  leetcode: "https://leetcode.com/u/aditiiprasad/",
  twitter: "https://twitter.com/aditiiprasad",
  medium: "https://medium.com/@aditiiprasad",
  instagram: "https://instagram.com/aditiiprasad",
  /** Digits only with country code, e.g. "https://wa.me/91XXXXXXXXXX". null = "not connected". */
  whatsapp: null as string | null,
  portfolio: "https://aditi-portfolio-six.vercel.app/",
};

export const experience = [
  {
    role: "Software Engineer Intern",
    org: "A product company",
    when: "Jul 2026 - Present",
    where: "India",
    text: "Backend services and APIs. The rest stays at work.",
  },
  {
    role: "Research Intern",
    org: "DRDO - Centre for AI & Robotics (CAIR)",
    when: "Jun 2026 - Jul 2026",
    where: "Bengaluru, India",
    text: "Computer vision pipelines for autonomous train perception: converted large datasets (OSDAR, GERALD) to YOLO format, built validation and data-quality tools, prevented leakage between sequential data, and trained YOLO object detectors in an air-gapped research environment.",
  },
];

export const education = [
  { title: "B.Tech CSE", org: "Birla Institute of Technology, Mesra", when: "2023 - 2027", note: "DSA, OOP, DBMS, OS. Focus: full-stack development & AI" },
  { title: "Senior Secondary (XII)", org: "Kendriya Vidyalaya No.2 AFS Jodhpur", when: "CBSE", note: "89.4%" },
  { title: "Secondary (X)", org: "Kendriya Vidyalaya No.2 AFS Jodhpur", when: "CBSE", note: "89.4%" },
];

export const skills: Record<string, string[]> = {
  Languages: ["Java", "Python", "JavaScript", "TypeScript", "C", "GoLang"],
  Frontend: ["React.js", "HTML/CSS", "Tailwind CSS"],
  Backend: ["Node.js", "Express.js", "FastAPI", "Flask", "REST APIs", "WebSockets", "JWT", "Microservices"],
  Databases: ["MongoDB", "PostgreSQL", "MySQL"],
  "AI / ML": ["Agentic AI", "Generative AI (LLMs)", "Prompt Engineering", "PyTorch", "Hugging Face", "scikit-fuzzy", "NLP"],
  Tools: ["Git", "Docker", "Postman", "Linux", "Vite", "GCP", "AWS"],
};

export const awards = [
  { id: "hackathon", title: "Tech Hackathon", result: "Winner", note: "Secured 1st place and landed an internship offer.", shape: "cup" },
  { id: "google", title: "Google Girl Hackathon 2025", result: "Finalist", note: "Top 1% of all applicants.", shape: "star" },
  { id: "dss", title: "Data Science Summit '24", result: "2nd Place", note: "Out of 150+ teams.", shape: "cup" },
  { id: "flipkart", title: "Flipkart GRiD 7.0 & 8.0", result: "Semi-Finalist", note: "Out of 1.5 lakh+ participants.", shape: "plaque" },
  { id: "monad", title: "Monad Blitz Bangalore v4", result: "Top 10", note: "Blockchain and AI hackathon.", shape: "star" },
  { id: "leetcode", title: "LeetCode", result: "Knight", note: "Rating 1929, 700+ problems solved.", shape: "knight" },
  { id: "meesho", title: "Meesho Scripted By Her", result: "Top 50 in India", note: "Recognised in a national-level hackathon.", shape: "plaque" },
] as const;

export const photos = [
  { id: "aditi", src: "/photos/aditi.png", title: "it's me, hi", note: "The girl behind the pixels." },
];
