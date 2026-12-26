/**
 * What the pretend apps on the laptop and phone show. Copied from Aditi's own
 * profiles and screenshots (December 2026), nothing here is made up.
 * GitHub refreshes itself from the public API when it can; this is the fallback.
 */
export const linkedin = {
  name: "Aditi .", pronouns: "She/Her", photo: "/photos/profile/linkedin.jpg", banner: "/photos/profile/banner.jpg",
  headline: "SDE Intern | Ex-Intern @DRDO | B.Tech CSE @ BIT Mesra '27 | LeetCode Knight (1929) | Hackathon Finalist @ Google & Flipkart | Building Scalable Backend & AI Systems",
  place: "Gurugram, Haryana, India", connections: "500+ connections", orgs: ["Birla Institute of Technology, Mesra"],
};

export interface Repo { name: string; about?: string; lang?: string; stars: number }
export const github = {
  login: "aditiiprasad", name: "Aditi", bio: "One step at a time. ت", followers: 174, following: 17, org: "BIT Mesra '27", place: "Bengaluru", repos: 34, starred: 16, contributions: 773, streak: 14,
  top: [
    { name: "my-portfolio", lang: "TypeScript", stars: 7 },
    { name: "DripTrack", about: "Wardrobe Manager", lang: "JavaScript", stars: 6 },
    { name: "WhatsStat", lang: "Python", stars: 4 },
    { name: "traitors", about: "AI Multi-Agent Deception Game", lang: "JavaScript", stars: 3 },
    { name: "misinformation-drift-detector", lang: "Python", stars: 3 },
    { name: "GameHub", lang: "JavaScript", stars: 3 },
    { name: "LagFree", lang: "Python", stars: 2 },
    { name: "store-intelligence", lang: "Python", stars: 2 },
    { name: "SQL50", stars: 2 },
    { name: "Tandoori-Bot", lang: "JavaScript", stars: 2 },
    { name: "Code-Canvas", lang: "JavaScript", stars: 2 },
    { name: "electron-activity-tracker", lang: "JavaScript", stars: 1 },
  ] as Repo[],
};

export const leetcode = { login: "aditiiprasad", solved: 716, rank: "97,759", rating: 1929, badge: "Knight", top: "3.74%", split: [{ name: "Easy", done: 323, of: 982, color: "#1cbaba" }, { name: "Medium", done: 316, of: 2166, color: "#ffb700" }, { name: "Hard", done: 77, of: 1004, color: "#f63737" }] };

const cdn = "https://cdn-images-1.medium.com/max/720/";
/** Newest first; articles about her current employer are left out on purpose. Titles, dates, openings and pictures are the articles' own. */
export const articles = [
  { title: "Amazon SDE I Intern (6 months) 2026 Interview Experience (Off Campus)", date: "Apr 15, 2026", text: "The July–December internship cycle, start to finish. The process lasted about two months.", image: `${cdn}1*shfNw3R7xbH2HN3nIHeOTQ.png`, url: "https://aditiiprasad.medium.com/amazon-sde-i-intern-6-months-2026-interview-experience-off-campus-7ada753752cf" },
  { title: "Google SWE Intern 2026 Interview Experience (Off Campus)", date: "Sep 30, 2025", text: "A year and a half ago, I knew nothing about tech.", image: `${cdn}0*_99eaKGPQeEpkI82`, url: "https://aditiiprasad.medium.com/google-swe-intern-2026-interview-experience-off-campus-30809a111142" },
  { title: "My Journey to the Semi-Finals of Flipkart GRiD 7.0", date: "Jul 29, 2025", image: `${cdn}1*4rsbgNQpp8fldUZiDO0B_A.jpeg`, url: "https://aditiiprasad.medium.com/my-journey-to-the-semi-finals-of-flipkart-grid-7-0-1a9a78f5a85d" },
];
