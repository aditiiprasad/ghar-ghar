import * as THREE from "three";
import { funFacts } from "@/config/fun";
import { currentSong, songsOf, useRadio } from "@/store/radio";
import { useGame } from "@/store/game";
import { useLive } from "@/store/live";
import { font, starPath, type Ctx } from "@/world/lib/textures";
import { sfx } from "../audio/engine";
import { skyOf, skyWords, useForecast, type Sky } from "../forecast";
import { readMove } from "../input";

/** The television is a small canvas. Each channel is a function that draws one frame. */
const W = 320, H = 240;
interface Channel {
  name: string;
  draw: (c: Ctx, t: number, dt: number) => void;
  /** present on games: starts a fresh round. `pad` says which arrows the remote needs. */
  restart?: () => void; pad?: "sides" | "all";
  /** YouTube ids, played by the official player on the glass (see ui/TvVideo). If one is unavailable the next is tried. */
  videos?: string[];
}

const text = (c: Ctx, s: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = "center", family: "pixel" | "display" = "pixel") => {
  c.font = `${size * (family === "pixel" ? 1.18 : 1)}px ${font(family)}`; c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = color; c.fillText(s, x, y);
};
const wrapText = (c: Ctx, s: string, x: number, y: number, size: number, color: string, width: number) => {
  c.font = `${size * 1.18}px ${font("pixel")}`;
  const lines: string[] = [];
  let line = "";
  for (const w of s.split(" ")) { if (c.measureText(`${line} ${w}`).width > width && line) { lines.push(line); line = w; } else line = line ? `${line} ${w}` : w; }
  lines.push(line);
  lines.forEach((l, i) => text(c, l, x, y + (i - (lines.length - 1) / 2) * size * 1.15, size, color));
};
const fill = (c: Ctx, a: string, b: string) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); };

const ads = [
  { a: "FUZZY-O's", b: "the cereal with 30% more membership function", c1: "#ff7ab8", c2: "#ffd36e" },
  { a: "DIAL-UP DELUXE", b: "download one (1) song in just four hours!", c1: "#3f6ff0", c2: "#8fe3ff" },
  { a: "BUG-B-GONE", b: "works on 3 out of 7 bugs. creates 2 more.", c1: "#1f9d6b", c2: "#d9ff8f" },
  { a: "SEGFAULT SPA", b: "relax. nothing is where you left it.", c1: "#7b4fd6", c2: "#ffc4ec" },
];

const game = { x: W / 2, stars: [] as { x: number; y: number; v: number; bad: boolean }[], score: 0, best: 0, lives: 3, next: 0 };


/* ---------- snake ---------- */
const CELL = 16, COLS = 20, ROWS = 13, TOP = 32;
type Cell = [number, number];
const snake = { body: [[8, 6], [7, 6], [6, 6]] as Cell[], dir: [1, 0] as Cell, turns: [] as Cell[], food: [14, 6] as Cell, treat: 0, clock: 0, score: 0, best: 0, dead: false, held: "" };
const resetSnake = () => Object.assign(snake, { body: [[8, 6], [7, 6], [6, 6]], dir: [1, 0], turns: [], food: [14, 6], treat: 0, clock: 0, score: 0, dead: false });
const treats = ["#ff9a3c", "#ff5f6d", "#ffd84a", "#c98bff"];

/* ---------- racing ---------- */
const race = { x: 0, dist: 0, speed: 0, cars: [] as { lane: number; z: number; kind: number }[], next: 1, best: 0, crash: 0, over: false, lives: 3 };
const resetRace = () => Object.assign(race, { x: 0, dist: 0, speed: 0, cars: [], next: 1, crash: 0, over: false, lives: 3 });
const bendAt = (d: number) => Math.sin(d * 0.0042) * 0.9 + Math.sin(d * 0.0017) * 0.7;

const gameOver = (c: Ctx, line: string) => { c.fillStyle = "rgba(10,8,24,.82)"; c.fillRect(0, 70, W, 104); text(c, "GAME OVER", W / 2, 98, 34, "#ff8fa3"); text(c, line, W / 2, 127, 20, "#fff"); text(c, "press PLAY or Enter", W / 2, 153, 17, "#c9d6ff"); };

function skyIcon(c: Ctx, sky: Sky, x: number, y: number, k: number, t: number) {
  c.save(); c.translate(x, y); c.scale(k, k);
  if (sky === "sun") { c.fillStyle = "#ffd84a"; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.strokeStyle = "#ffd84a"; c.lineWidth = 2.4; for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 0.4; c.beginPath(); c.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); c.stroke(); } }
  else {
    c.fillStyle = sky === "storm" ? "#8b93a8" : "#eef3fa"; for (const [a, b, r] of [[-8, 1, 7], [0, -4, 9], [9, 1, 7]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.fillRect(-9, 0, 19, 8);
    if (sky === "rain" || sky === "storm") { c.strokeStyle = "#7fc8ff"; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const d = (t * 16 + i * 5) % 9; c.beginPath(); c.moveTo(-6 + i * 7, 10 + d); c.lineTo(-8 + i * 7, 14 + d); c.stroke(); } }
    if (sky === "storm" && t % 2 < 0.3) { c.fillStyle = "#ffe14a"; c.beginPath(); c.moveTo(2, 6); c.lineTo(-4, 16); c.lineTo(0, 16); c.lineTo(-2, 24); c.lineTo(7, 13); c.lineTo(3, 13); c.fill(); }
    if (sky === "fog") { c.fillStyle = "#cfd6e2"; for (let i = 0; i < 3; i++) c.fillRect(-12 + Math.sin(t + i) * 3, 11 + i * 5, 24, 2.4); }
    if (sky === "snow") { c.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-9 + i * 6, 12 + ((t * 7 + i * 4) % 11), 1.6, 0, 7); c.fill(); } }
  }
  c.restore();
}

/** What the tube shows behind the player: the channel's ident while it tunes, colour bars if the video will not come. */
const video = (name: string, line: string, a: string, b: string, videos: string[]): Channel => ({
  name, videos,
  draw: (c, t) => {
    if (useLive.getState().signal === "lost") {
      ["#c9c9c9", "#d6cf3a", "#3ac6c9", "#3fb950", "#c13fc4", "#cc3a34", "#3448c4"].forEach((q, i) => { c.fillStyle = q; c.fillRect((i * W) / 7, 0, W / 7 + 1, H); });
      c.fillStyle = "#121018"; c.fillRect(34, 72, W - 68, 98);
      text(c, "SIGNAL LOST", W / 2, 98, 32, "#fff"); text(c, "YouTube would not play this one here", W / 2, 126, 16, "#ffe27a"); text(c, "hit the TV twice, or change the channel", W / 2, 148, 15, "#c9d6ff");
      return;
    }
    fill(c, a, b);
    c.save(); c.translate(W / 2, 104); c.globalAlpha = 0.14; c.fillStyle = "#fff"; for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); c.beginPath(); c.moveTo(0, 0); c.lineTo(320, -26 + Math.sin(t) * 6); c.lineTo(320, 26); c.fill(); } c.restore();
    c.strokeStyle = "#2a1610"; c.lineWidth = 8; c.lineJoin = "round"; c.font = `34px ${font("display")}`; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeText(name, W / 2, 100, W - 30); c.fillStyle = "#fff"; c.fillText(name, W / 2, 100, W - 30);
    text(c, line, W / 2, 138, 18, "#fff");
    const n = Math.floor(t * 3) % 4; text(c, `tuning in${".".repeat(n)}`, W / 2, 212, 16, "#ffe9c9");
  },
});

export const channels: Channel[] = [
  {
    name: "Static",
    draw: (c, t) => {
      const d = c.createImageData(W, H);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 200 + 20; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v + 20; d.data[i + 3] = 255; }
      c.putImageData(d, 0, 0);
      c.fillStyle = "#1b1640"; c.fillRect(56, 88, 208, 62);
      text(c, "NO SIGNAL", W / 2, 110, 28, Math.sin(t * 6) > 0 ? "#ff8fc7" : "#ffffff");
      text(c, "please stand by", W / 2, 134, 15, "#c9d6ff");
    },
  },
  video("Darjeeling Diaries", "chai, hills, fog, repeat", "#2f5a48", "#a9c08a", ["0lM93Fnub00"]),
  video("Anupamaa x Gen Z", "zero aura. zero rizz. full TRP.", "#7a1f3d", "#d9622b", ["QuFWJABig9s"]),
  video("Dhinchak TV", "selfie maine le li aaj", "#c2257a", "#f2a33c", ["frw6uu3nonQ", "XVg6XjbcwoA"]),
  video("Oswald TV", "oh my gosh, what a day", "#1f5f8b", "#7cc0d8", ["vDcB1DDVQHs"]),
  video("Blink TV", "blackpink in your area", "#1c1418", "#e2739a", ["9pdj4iJD08s"]),
  video("Namaskar Mitron", "aaj raat 8 baje", "#b5531c", "#3d7a3a", ["QsW2eo4rvxA", "zhT64dsfYmo"]),
  {
    name: "Mausam Tak",
    draw: (c, t) => {
      useForecast.getState().load();
      const w = useForecast.getState().now, sky = w ? skyOf(w.code) : "cloud";
      // studio wall, desk, and an anchor who has never been wrong on purpose
      fill(c, "#10204f", "#24468f");
      c.fillStyle = "rgba(255,255,255,.07)"; for (let i = 0; i < 9; i++) c.fillRect(((i * 47 + t * 9) % (W + 40)) - 40, 28, 18, 150);
      c.save(); c.translate(66, 178);
      const bob = Math.sin(t * 2.2) * 1.5, talk = w && Math.sin(t * 13) > 0;
      c.translate(0, bob); c.fillStyle = "#2b1a14"; c.beginPath(); c.ellipse(0, -92, 27, 31, 0, 0, 7); c.fill(); c.fillRect(-27, -92, 54, 38);
      c.fillStyle = "#c98f68"; c.fillRect(-8, -68, 16, 16); c.beginPath(); c.ellipse(0, -84, 19, 23, 0, 0, 7); c.fill();
      c.fillStyle = "#2b1a14"; c.beginPath(); c.arc(0, -96, 21, Math.PI, 0); c.quadraticCurveTo(6, -106, -21, -92); c.fill();
      c.fillStyle = "#1d1310"; for (const e of [-7, 7]) { c.beginPath(); c.arc(e, -84, t % 3.4 < 0.12 ? 0.8 : 2.3, 0, 7); c.fill(); } c.fillStyle = "#c22f3a"; c.beginPath(); c.arc(0, -96, 1.8, 0, 7); c.fill();
      c.fillStyle = "#8f2f35"; c.beginPath(); c.ellipse(0, -72, 5.5, talk ? 3.6 : 1.4, 0, 0, 7); c.fill();
      c.fillStyle = "#b3243b"; c.beginPath(); c.moveTo(-44, 6); c.quadraticCurveTo(-42, -52, -12, -56); c.lineTo(0, -38); c.lineTo(12, -56); c.quadraticCurveTo(42, -52, 44, 6); c.fill(); c.fillStyle = "#f4efe6"; c.beginPath(); c.moveTo(-11, -56); c.lineTo(0, -34); c.lineTo(11, -56); c.fill();
      c.restore(); c.fillStyle = "#0b1533"; c.fillRect(0, 170, 134, 12); c.fillStyle = "#e9edf7"; c.fillRect(20, 160, 34, 10);
      // masthead
      c.fillStyle = "#c8171e"; c.fillRect(0, 0, W, 27); c.fillStyle = "#fff"; c.fillRect(0, 0, 92, 27); text(c, "MAUSAM TAK", 46, 14, 16, "#c8171e"); text(c, "sabse dheere", 102, 14, 15, "#ffe0dc", "left");
      if (w && (!w.live || t % 1.2 < 0.75)) { c.fillStyle = "#fff"; c.beginPath(); c.arc(W - 62, 14, 4, 0, 7); c.fill(); } text(c, w ? (w.live ? "LIVE" : "REPEAT") : "...", W - 12, 14, 17, "#fff", "right");
      // the board
      c.fillStyle = "rgba(255,255,255,.94)"; c.fillRect(136, 36, 176, 78); c.fillStyle = "#c8171e"; c.fillRect(136, 36, 176, 15); text(c, "GURUGRAM", 144, 44, 13, "#fff", "left");
      if (w) { skyIcon(c, sky, 168, 82, 1.45, t); text(c, `${w.temp}°`, 206, 78, 44, "#10204f", "left"); text(c, skyWords[sky].split(".")[0], 206, 104, 14, "#c8171e", "left"); text(c, `feels ${w.feels}°`, 306, 66, 12, "#41507a", "right"); text(c, `${w.humidity}% hum`, 306, 79, 12, "#41507a", "right"); text(c, `${w.wind} km/h`, 306, 92, 12, "#41507a", "right");
        w.days.slice(0, 4).forEach((d, i) => { const x = 136 + i * 44.6; c.fillStyle = "rgba(10,20,60,.75)"; c.fillRect(x, 118, 42, 46); text(c, i ? d.name : "TODAY", x + 21, 125, 11, "#ffe27a"); skyIcon(c, skyOf(d.code), x + 21, 140, 0.5, t); text(c, `${d.max}/${d.min}`, x + 21, 157, 12, "#fff"); });
      } else text(c, "reporter chhat pe gaya hai", 224, 82, 14, "#41507a");
      // breaking strap and ticker
      const heads = w ? [w.temp > 33 ? "GARMI NE TODE SAARE RECORD" : w.temp < 14 ? "THAND BADHI, RAZAI NAHI CHHOOTI" : "MAUSAM MAST HAI, KAAM NAHI", sky === "rain" || sky === "storm" ? "PAKODE KI DEMAND 400% UP" : "PADOSI KE KAPDE SOOKH GAYE", "MUMMY BOLI: SWEATER LE JA"] : ["MAUSAM VIBHAG CHAI PE GAYA"];
      const on = Math.floor(t / 4) % heads.length; c.fillStyle = "#c8171e"; c.fillRect(0, 182, 84, 30); text(c, t % 1 < 0.55 ? "BREAKING" : "NEWS", 42, 198, 17, "#fff"); c.fillStyle = "#fff"; c.fillRect(84, 182, W - 84, 30); c.save(); c.beginPath(); c.rect(84, 182, W - 84, 30); c.clip(); text(c, heads[on], 92, 198, 16, "#10204f", "left"); c.restore();
      c.fillStyle = "#0b1533"; c.fillRect(0, 212, W, 28); const line = `${w?.live ? "FORECAST: OPEN-METEO" : "FORECAST: KHIDKI SE DEKH KE"}   ///   CHHATRI LE JAANA, BHOOLNA MAT   ///   TANKI BHAR GAYI HAI, MOTOR BAND KAREIN   ///   `; c.font = `18.9px ${font("pixel")}`; const len = c.measureText(line).width, x = -((t * 42) % len); for (const k of [0, 1, 2]) text(c, line, x + k * len, 227, 16, "#ffe27a", "left");
    },
  },
  {
    name: "Snake", pad: "all", restart: resetSnake,
    draw: (c, t, dt) => {
      const s = snake, m = readMove(), want = Math.abs(m.x) > Math.abs(m.y) ? (m.x > 0.3 ? "1,0" : m.x < -0.3 ? "-1,0" : "") : m.y > 0.3 ? "0,-1" : m.y < -0.3 ? "0,1" : "";
      if (want && want !== s.held && s.turns.length < 2) s.turns.push(want.split(",").map(Number) as Cell);
      s.held = want;
      if (!s.dead && (s.clock += dt) > Math.max(0.085, 0.17 - s.score * 0.004)) {
        s.clock = 0;
        const turn = s.turns.shift(); if (turn && turn[0] !== -s.dir[0] && turn[1] !== -s.dir[1]) s.dir = turn;
        const h: Cell = [(s.body[0][0] + s.dir[0] + COLS) % COLS, (s.body[0][1] + s.dir[1] + ROWS) % ROWS], eat = h[0] === s.food[0] && h[1] === s.food[1];
        if (!eat) s.body.pop();
        if (s.body.some((b) => b[0] === h[0] && b[1] === h[1])) { s.dead = true; sfx("error"); }
        s.body.unshift(h);
        if (eat) { s.score++; s.best = Math.max(s.best, s.score); s.treat++; sfx("tap"); useGame.getState().need({ fun: 1 }); if (s.score >= 15) useGame.getState().unlock("arcade"); do s.food = [Math.floor(Math.random() * COLS), Math.floor(Math.random() * ROWS)]; while (s.body.some((b) => b[0] === s.food[0] && b[1] === s.food[1])); }
      }
      c.fillStyle = "#10261b"; c.fillRect(0, 0, W, H);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { c.fillStyle = (x + y) % 2 ? "#1b3b2a" : "#1f4430"; c.fillRect(x * CELL, TOP + y * CELL, CELL, CELL); }
      const fx = s.food[0] * CELL + 8, fy = TOP + s.food[1] * CELL + 8; c.fillStyle = treats[s.treat % 4]; c.beginPath(); c.arc(fx, fy, 6 + Math.sin(t * 6) * 0.8, 0, 7); c.fill(); c.fillStyle = "#7ed957"; c.fillRect(fx - 1, fy - 10, 5, 4);
      s.body.forEach((b, i) => { c.fillStyle = s.dead ? "#8f9a92" : i % 2 ? "#9be15d" : "#7ccf3f"; c.beginPath(); c.roundRect(b[0] * CELL + 1, TOP + b[1] * CELL + 1, CELL - 2, CELL - 2, i ? 4 : 6); c.fill(); });
      const [hx, hy] = s.body[0]; for (const k of [-1, 1]) { const ex = hx * CELL + 8 + s.dir[0] * 3 + s.dir[1] * k * 3.5, ey = TOP + hy * CELL + 8 + s.dir[1] * 3 + s.dir[0] * k * 3.5; c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, ey, 2.6, 0, 7); c.fill(); c.fillStyle = "#111"; c.beginPath(); c.arc(ex + s.dir[0], ey + s.dir[1], 1.3, 0, 7); c.fill(); }
      text(c, `SNAKE  ${s.score}`, 12, 16, 23, "#d9ff9a", "left"); text(c, `best ${s.best}`, W - 12, 16, 18, "#8fbf8f", "right");
      if (s.dead) gameOver(c, `${s.score} snacks eaten   best ${s.best}`);
    },
  },
  {
    name: "Star Catcher", pad: "sides",
    restart: () => { Object.assign(game, { stars: [], score: 0, lives: 3, next: 0.4, x: W / 2 }); },
    draw: (c, t, dt) => {
      fill(c, "#120c33", "#5b2f86");
      for (let i = 0; i < 26; i++) { c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect((i * 67) % W, (i * 37 + t * 8) % H, 2, 2); }
      const s = game;
      if (s.lives > 0) {
        s.x = Math.max(24, Math.min(W - 24, s.x + readMove().x * dt * 235));
        if ((s.next -= dt) < 0) { s.next = Math.max(0.32, 0.95 - s.score * 0.02); s.stars.push({ x: 20 + Math.random() * (W - 40), y: 24, v: 62 + s.score * 2.6 + Math.random() * 30, bad: Math.random() < 0.22 }); }
        for (const o of s.stars) {
          o.y += o.v * dt;
          if (o.y > 196 && o.y < 220 && Math.abs(o.x - s.x) < 32) {
            o.y = 999;
            if (o.bad) { s.lives--; sfx("error"); }
            else { s.score++; sfx("tap"); useGame.getState().need({ fun: 1 }); if (s.score >= 15) useGame.getState().unlock("arcade"); }
          } else if (o.y > H + 10 && o.y < 900 && !o.bad) { o.y = 999; s.lives--; }
        }
        s.stars = s.stars.filter((o) => o.y < 900);
        s.best = Math.max(s.best, s.score);
      }
      for (const o of s.stars) {
        if (o.bad) { c.fillStyle = "#7cff9b"; c.fillRect(o.x - 8, o.y - 5, 16, 11); c.fillRect(o.x - 12, o.y - 2, 24, 3); c.fillRect(o.x - 5, o.y - 10, 3, 5); c.fillRect(o.x + 2, o.y - 10, 3, 5); }
        else { c.fillStyle = "#ffe27a"; starPath(c, o.x, o.y, 11); c.fill(); }
      }
      c.fillStyle = "#ff8fc7"; c.beginPath(); c.roundRect(s.x - 26, 204, 52, 15, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(s.x - 18, 207, 22, 3);
      text(c, `${s.score}`, 14, 18, 24, "#fff", "left"); text(c, "♥".repeat(Math.max(0, s.lives)), W - 14, 18, 20, "#ff6fa8", "right");
      if (s.lives <= 0) { c.fillStyle = "rgba(18,12,51,.8)"; c.fillRect(0, 60, W, 116); text(c, "GAME OVER", W / 2, 92, 34, "#ff8fc7"); text(c, `score ${s.score}   best ${s.best}`, W / 2, 124, 20, "#fff"); text(c, "press PLAY or Enter", W / 2, 152, 17, "#c9d6ff"); }
      else if (s.score === 0 && s.stars.length < 2) wrapText(c, "catch stars, dodge bugs", W / 2, 110, 22, "#ffffff", 280);
    },
  },
  {
    name: "Gurgaon Rush", pad: "sides", restart: resetRace,
    draw: (c, t, dt) => {
      const r = race, HZ = 92, go = !r.over;
      if (go) {
        const top = 150 + Math.min(150, r.dist / 90), bend = bendAt(r.dist + 60);
        r.crash = Math.max(0, r.crash - dt);
        r.speed += ((r.crash > 0 ? 30 : Math.abs(r.x) > 1 ? 70 : top) - r.speed) * Math.min(1, dt * 1.6);
        r.dist += r.speed * dt; r.x = Math.max(-1.35, Math.min(1.35, r.x + (readMove().x * 1.75 - bend * (r.speed / 300) * 0.8) * dt));
        if ((r.next -= dt) < 0) { r.next = Math.max(0.55, 1.5 - r.dist / 9000) * (0.7 + Math.random() * 0.6); r.cars.push({ lane: [-0.62, 0, 0.62][Math.floor(Math.random() * 3)], z: 1, kind: Math.floor(Math.random() * 4) }); }
        for (const o of r.cars) { const before = o.z; o.z -= (r.speed / 300) * dt * 0.95; if (before > 0.07 && o.z <= 0.07 && Math.abs(o.lane - r.x) < 0.42 && r.crash <= 0) { r.crash = 1.1; r.lives--; sfx("error"); if (r.lives <= 0) { r.over = true; r.best = Math.max(r.best, r.dist); if (r.dist > 6000) useGame.getState().unlock("arcade"); } } }
        r.cars = r.cars.filter((o) => o.z > -0.05);
      }
      // Evening sky, glass towers, metro line.
      const g = c.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, "#3a2a6b"); g.addColorStop(0.6, "#e0607a"); g.addColorStop(1, "#ffc46b"); c.fillStyle = g; c.fillRect(0, 0, W, HZ); c.fillStyle = "#ffe9a3"; c.beginPath(); c.arc(214, 66, 18, 0, 7); c.fill();
      const pan = bendAt(r.dist) * 26;
      for (let i = -1; i < 13; i++) { const h = 22 + ((i * 37 + 60) % 41), x = i * 30 - pan; c.fillStyle = i % 2 ? "#3d2f5e" : "#4b3870"; c.fillRect(x, HZ - h, 25, h); c.fillStyle = "#ffd98a"; for (let k = 0; k < 6; k++) if ((i * 7 + k * 5) % 3) c.fillRect(x + 4 + (k % 3) * 7, HZ - h + 5 + Math.floor(k / 3) * 9, 3, 4); }
      for (let y = HZ; y < H; y += 2) {
        const z = (y - HZ) / (H - HZ), depth = 1 / (z + 0.045), w = 14 + z * 190, mid = W / 2 + bendAt(r.dist + depth * 26) * (1 - z) ** 2 * 95 - r.x * z * 120, band = Math.floor((depth * 24 + r.dist) / 26) % 2 === 0;
        c.fillStyle = band ? "#7f8f4a" : "#738343"; c.fillRect(0, y, W, 2); c.fillStyle = band ? "#f4f4f4" : "#d3352f"; c.fillRect(mid - w - w * 0.09, y, (w + w * 0.09) * 2, 2); c.fillStyle = band ? "#55555f" : "#4f4f59"; c.fillRect(mid - w, y, w * 2, 2);
        if (band) { c.fillStyle = "#f2e6a8"; for (const l of [-0.33, 0.33]) c.fillRect(mid + w * l - w * 0.014, y, Math.max(1, w * 0.028), 2); }
      }
      for (const o of [...r.cars].sort((a, b) => b.z - a.z)) {
        const z = Math.max(0.01, 1 / (o.z * 14 + 1)) , y = HZ + z * (H - HZ) * 0.93, w = 14 + z * 190, mid = W / 2 + bendAt(r.dist + 26 / (z + 0.045)) * (1 - z) ** 2 * 95 - r.x * z * 120, k = z * 1.15; car(c, mid + o.lane * w, y, k, o.kind, 0);
      }
      const blink = r.crash > 0 && t % 0.16 < 0.08; if (!blink) car(c, W / 2, 226, 1.02, 9, readMove().x);
      c.fillStyle = "rgba(12,10,30,.72)"; c.fillRect(0, 0, W, 27); text(c, `${(r.dist / 1000).toFixed(1)} km`, 10, 14, 21, "#fff", "left"); text(c, `${Math.round(r.speed / 1.8)} km/h`, W / 2, 14, 21, "#ffe27a"); text(c, "♥".repeat(Math.max(0, r.lives)), W - 10, 14, 19, "#ff6f7f", "right");
      if (r.over) gameOver(c, `${(r.dist / 1000).toFixed(1)} km   best ${(r.best / 1000).toFixed(1)} km`); else if (r.dist < 380) text(c, "dodge the traffic!", W / 2, 46, 22, "#fff");
    },
  },
  {
    name: "Aditi FM TV",
    draw: (c, t) => {
      const r = useRadio.getState(), { on, playing, index } = r, song = currentSong(r), live = on && playing, hue = (t * 14 + index * 47) % 360;
      c.fillStyle = `hsl(${hue} 55% 12%)`; c.fillRect(0, 0, W, H);
      // Bars and rings dance at a steady tempo; asleep when the radio is off.
      const e = live ? 1 : 0.12; for (let i = 0; i < 28; i++) { const h = (10 + 58 * Math.abs(Math.sin(t * (2.1 + (i % 5) * 0.55) + i * 1.7)) * Math.abs(Math.cos(t * 3.1 + i * 0.4))) * e + 3; c.fillStyle = `hsl(${(hue + i * 9) % 360} 85% 62%)`; c.fillRect(12 + i * 10.7, 188 - h, 7.4, h); c.globalAlpha = 0.2; c.fillRect(12 + i * 10.7, 191, 7.4, h * 0.35); c.globalAlpha = 1; }
      c.save(); c.translate(70, 78); c.rotate(live ? t * 2.4 : 0); c.fillStyle = "#111"; c.beginPath(); c.arc(0, 0, 46, 0, 7); c.fill(); c.strokeStyle = "#333"; for (let i = 20; i < 45; i += 5) { c.beginPath(); c.arc(0, 0, i, 0, 7); c.stroke(); } c.fillStyle = `hsl(${hue} 85% 62%)`; c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(6, -2, 7, 4); c.beginPath(); c.arc(0, 0, 2.6, 0, 7); c.fill(); c.restore();
      text(c, live ? "NOW PLAYING" : "RADIO IS RESTING", 130, 46, 17, "#ffe27a", "left"); wrapLeft(c, song.title, 130, 72, 24, "#fff", 178); wrapLeft(c, song.artist, 130, 108, 15, "#cfd6ff", 180);
      text(c, live ? `track ${index + 1} of ${songsOf(r.list).length}` : "press PLAY on the remote", W / 2, 224, 17, "#fff");
    },
  },
  {
    name: "Ad Break",
    draw: (c, t) => {
      // Every other slot is a public service announcement of doubtful value.
      const slot = Math.floor(t / 5.5), ad = ads[(slot >> 1) % ads.length];
      if (slot % 2) {
        fill(c, "#182a63", "#3f6ff0"); c.strokeStyle = "rgba(143,227,255,.35)"; c.lineWidth = 1;
        for (let i = 0; i < 12; i++) { const y = 150 + ((i * 14 + t * 20) % 100); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.moveTo(W / 2, 140); c.lineTo(W / 2 + (i - 5.5) * 90, H); c.stroke(); }
        text(c, "DID YOU KNOW?", W / 2, 32, 24, "#ffe27a"); wrapText(c, funFacts[(slot >> 1) % funFacts.length], W / 2, 108, 24, "#ffffff", W - 44);
        return;
      }
      c.fillStyle = ad.c1; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W / 2, H / 2); c.rotate(t * 0.4); c.fillStyle = ad.c2;
      for (let i = 0; i < 10; i++) { c.rotate(0.6283); c.beginPath(); c.moveTo(0, 0); c.lineTo(300, -45); c.lineTo(300, 45); c.fill(); }
      c.restore();
      c.save(); c.translate(W / 2, 88); c.rotate(-0.07); const k = 1 + Math.sin(t * 5) * 0.04; c.scale(k, k);
      c.lineWidth = 9; c.strokeStyle = "#2a1650"; c.lineJoin = "round"; c.font = `38px ${font("display")}`; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeText(ad.a, 0, 0); c.fillStyle = "#fff"; c.fillText(ad.a, 0, 0); c.restore();
      c.fillStyle = "#2a1650"; c.fillRect(20, 142, W - 40, 58);
      wrapText(c, ad.b, W / 2, 171, 20, "#ffffff", W - 70);
      text(c, "*side effects may include CSS", W / 2, 222, 13, "#2a1650");
    },
  },
  {
    name: "Mithu Cam",
    draw: (c, t) => {
      // Security footage of the perch. He knows.
      fill(c, "#24403a", "#14241f"); c.fillStyle = "#6b4a2e"; c.fillRect(60, 168, 200, 9); c.fillRect(154, 176, 12, 64);
      const phase = t % 14, big = phase > 9 && phase < 12 ? 1 + Math.min(1, (phase - 9) * 3) * 1.5 : 1, hop = big > 1 ? 0 : Math.abs(Math.sin(t * 3)) * 5, x = big > 1 ? 160 : 160 + Math.sin(t * 0.7) * 62, tilt = Math.sin(t * 1.9) * 0.22;
      c.save(); c.translate(x, 168 - hop + (big - 1) * 78); c.scale(big, big);
      c.fillStyle = "#2a86a8"; c.beginPath(); c.moveTo(-6, -12); c.lineTo(-14, 46); c.lineTo(2, -6); c.fill(); c.fillStyle = "#58b947"; c.beginPath(); c.ellipse(0, -28, 19, 29, 0.1, 0, 7); c.fill(); c.fillStyle = "#2f8f3f"; c.beginPath(); c.ellipse(-8, -26, 9, 22, 0.15 + Math.max(0, Math.sin(t * 5)) * 0.2, 0, 7); c.fill();
      c.translate(3, -56); c.rotate(tilt); c.fillStyle = "#58b947"; c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fill(); c.strokeStyle = "#e88a9a"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 15, 0.7, 2.6); c.stroke(); c.fillStyle = "#d8342b"; c.beginPath(); c.moveTo(11, -7); c.quadraticCurveTo(28, -4, 19, 12); c.quadraticCurveTo(15, 5, 10, 5); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(5, -4, 5, 0, 7); c.fill(); c.fillStyle = "#111"; if (t % 3.1 < 0.12) c.fillRect(0, -5, 10, 2); else { c.beginPath(); c.arc(6, -4, 2.8, 0, 7); c.fill(); } c.restore();
      text(c, "CAM 02  PERCH", 12, 18, 17, "#d7ffe0", "left"); if (t % 1 < 0.5) { c.fillStyle = "#ff4545"; c.beginPath(); c.arc(W - 48, 18, 5, 0, 7); c.fill(); } text(c, "REC", W - 12, 18, 17, "#fff", "right");
      text(c, big > 1 ? "HE HAS FOUND THE CAMERA" : ["subject is calm", "subject demands chilli", "subject is judging you"][Math.floor(t / 14) % 3], W / 2, 224, 18, "#fff");
    },
  },
];

const wrapLeft = (c: Ctx, s: string, x: number, y: number, size: number, color: string, width: number) => {
  c.font = `${size * 1.18}px ${font("pixel")}`; let line = "", row = 0;
  for (const w of s.split(" ")) { if (line && c.measureText(`${line} ${w}`).width > width) { text(c, line, x, y + row++ * size * 1.05, size, color, "left"); line = w; } else line = line ? `${line} ${w}` : w; }
  text(c, line, x, y + row * size * 1.05, size, color, "left");
};
/** Traffic seen from behind: hatchback, auto-rickshaw, bus, scooter; 9 is her own little red car. */
function car(c: Ctx, x: number, y: number, k: number, kind: number, steer: number) {
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(steer * 0.05);
  c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(0, 0, 34, 6, 0, 0, 7); c.fill();
  const body = (col: string, w: number, h: number, roof: number) => { c.fillStyle = "#17171c"; c.fillRect(-w / 2 + 3, -8, 10, 9); c.fillRect(w / 2 - 13, -8, 10, 9); c.fillStyle = col; c.beginPath(); c.roundRect(-w / 2, -h, w, h - 4, 6); c.fill(); c.beginPath(); c.roundRect(-w / 2 + 6, -h - roof, w - 12, roof + 6, 7); c.fill(); c.fillStyle = "#26323f"; c.beginPath(); c.roundRect(-w / 2 + 11, -h - roof + 4, w - 22, roof - 3, 4); c.fill(); c.fillStyle = "#ff3b3b"; c.fillRect(-w / 2 + 3, -h + 5, 9, 5); c.fillRect(w / 2 - 12, -h + 5, 9, 5); c.fillStyle = "#f4f4f4"; c.fillRect(-10, -14, 20, 6); };
  if (kind === 9) { body("#e23b3b", 60, 24, 17); c.fillStyle = "#fff"; c.fillRect(-4, -23, 8, 3); }
  else if (kind === 0) body("#5fb3e6", 58, 24, 17);
  else if (kind === 1) { c.fillStyle = "#17171c"; c.fillRect(-24, -8, 9, 9); c.fillRect(15, -8, 9, 9); c.fillStyle = "#2f9a4a"; c.beginPath(); c.roundRect(-26, -30, 52, 26, 5); c.fill(); c.fillStyle = "#f5c62b"; c.beginPath(); c.roundRect(-24, -58, 48, 30, 9); c.fill(); c.fillStyle = "#26323f"; c.fillRect(-15, -50, 30, 15); c.fillStyle = "#fff"; c.fillRect(-11, -20, 22, 7); }
  else if (kind === 2) { c.fillStyle = "#17171c"; c.fillRect(-30, -8, 12, 9); c.fillRect(18, -8, 12, 9); c.fillStyle = "#c2412f"; c.beginPath(); c.roundRect(-34, -82, 68, 78, 5); c.fill(); c.fillStyle = "#26323f"; c.fillRect(-27, -73, 54, 28); c.fillStyle = "#ffe27a"; c.fillRect(-20, -38, 40, 9); c.fillStyle = "#ffb3a8"; c.fillRect(-31, -20, 9, 6); c.fillRect(22, -20, 9, 6); }
  else body("#f0f0ee", 56, 26, 19);
  c.restore();
}

/** The arcade: channel numbers of everything that can be played. The console beside the radio runs the same three. */
export const games = channels.flatMap((c, i) => (c.restart ? [i] : []));
export const isGame = (ch: number) => !!channels[ch]?.restart;
export const restartGame = (ch: number) => channels[ch]?.restart?.();
/** Channel 0 is the static between stations. */
export const FIRST = 1;

export function createScreen() {
  const el = document.createElement("canvas");
  el.width = W; el.height = H;
  const c = el.getContext("2d")!;
  const texture = new THREE.CanvasTexture(el);
  texture.colorSpace = THREE.SRGBColorSpace;
  c.fillStyle = "#1a1826"; c.fillRect(0, 0, W, H);
  let vignette: CanvasGradient | null = null;
  let acc = 0, was = false, flip = 0, osd = 0, off = 0, ch = -1;
  return {
    texture,
    /** `on`: whether this particular set is switched on. There are two in the house and only one plays at a time. */
    tick(t: number, dt: number, on: boolean) {
      const { tvChannel } = useGame.getState();
      acc += dt;
      if (!on) {
        // The picture folds into a line, then a dot, like the old sets did.
        if (was) { was = false; off = 0.42; }
        if (off > 0) { off -= dt; const u = Math.max(0, off / 0.42); c.fillStyle = "#1a1826"; c.fillRect(0, 0, W, H); c.fillStyle = "#e9f6ff"; if (u > 0.4) c.fillRect(0, H / 2 - (u - 0.4) * 90 - 1.5, W, (u - 0.4) * 180 + 3); else c.fillRect(W / 2 - W * u, H / 2 - 1.5, W * u * 2 + 2, 3); if (off <= 0) { c.fillStyle = "#1a1826"; c.fillRect(0, 0, W, H); } texture.needsUpdate = true; }
        return;
      }
      if (acc < 1 / 24) return;
      const step = Math.min(acc, 0.1);
      acc = 0;
      if (ch !== tvChannel || !was) { flip = 0.42; osd = 2.2; ch = tvChannel; }
      was = true;
      flip -= step; osd -= step;
      c.save();
      channels[flip > 0.18 ? 0 : tvChannel].draw(c, t, step);
      c.restore();
      // The new picture rolls into place, then the channel number lingers in green.
      if (flip > 0 && flip <= 0.18) { const y = (flip / 0.18) ** 2 * H * 0.6; c.drawImage(el, 0, y); c.fillStyle = "rgba(0,0,0,.7)"; c.fillRect(0, y - 9, W, 9); }
      if (osd > 0) { c.shadowColor = "#000"; c.shadowBlur = 4; text(c, `CH ${tvChannel}`, W - 14, 52, 34, "#6dff7c", "right"); text(c, channels[tvChannel].name, W - 14, 77, 18, "#6dff7c", "right"); c.shadowBlur = 0; }
      const v = (vignette ??= (() => { const q = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.66); q.addColorStop(0, "rgba(6,4,20,0)"); q.addColorStop(1, "rgba(6,4,20,.5)"); return q; })()); c.fillStyle = v; c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(10,6,30,.13)";
      for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2);
      texture.needsUpdate = true;
    },
  };
}

/**
 * The monitor on the console beside the radio. Wide picture: a boot screen, one
 * crushing disappointment, a menu, then the same games the television has.
 */
export function createMonitor() {
  const el = document.createElement("canvas"), pane = document.createElement("canvas"), MW = 427;
  el.width = MW; el.height = H; pane.width = W; pane.height = H;
  const c = el.getContext("2d")!, g = pane.getContext("2d")!;
  const texture = new THREE.CanvasTexture(el);
  texture.colorSpace = THREE.SRGBColorSpace;
  c.fillStyle = "#0a0b10"; c.fillRect(0, 0, MW, H);
  let acc = 0, since = 0, was = "";
  const tint = ["#3f8f4a", "#7b4fd6", "#e0607a"], blurb = ["eat. grow. regret.", "catch stars, dodge bugs", "dodge the traffic"];
  return {
    texture,
    tick(t: number, dt: number) {
      const { ps5, ps5Pick } = useLive.getState();
      if (ps5 === "off" && was === "off") return;
      if ((acc += dt) < 1 / 30) return;
      const step = Math.min(acc, 0.1);
      acc = 0;
      if (ps5 !== was) { was = ps5; since = t; }
      const age = t - since, mid = MW / 2;
      c.fillStyle = "#05060b"; c.fillRect(0, 0, MW, H);
      if (ps5 === "off") { texture.needsUpdate = true; return; }
      if (ps5 === "play") {
        g.save(); channels[games[ps5Pick]].draw(g, t, step); g.restore();
        c.fillStyle = tint[ps5Pick]; c.globalAlpha = 0.22; c.fillRect(0, 0, MW, H); c.globalAlpha = 1;
        c.drawImage(pane, (MW - W) / 2, 0);
      } else {
        const q = c.createLinearGradient(0, 0, MW, H); q.addColorStop(0, "#0a1540"); q.addColorStop(1, "#1f56b8"); c.fillStyle = q; c.fillRect(0, 0, MW, H);
        c.strokeStyle = "rgba(170,205,255,.16)"; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); for (let x = 0; x <= MW; x += 14) c.lineTo(x, 130 + i * 16 + Math.sin(x * 0.012 + t * 0.7 + i * 0.7) * 26); c.stroke(); }
        if (ps5 === "boot") { c.globalAlpha = Math.min(1, age * 1.6); [["△", "#5fd0a8"], ["○", "#ff7a86"], ["✕", "#8fb4ff"], ["□", "#f0a6d8"]].forEach(([s, k], i) => { c.font = "30px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = k; c.fillText(s, mid - 66 + i * 44, 108 + Math.sin(t * 4 + i) * 3); }); text(c, "waking up...", mid, 156, 17, "#cfe0ff"); c.globalAlpha = 1; }
        if (ps5 === "gta") { c.globalAlpha = Math.min(1, age * 2.4); text(c, "Did you really think", mid, 84, 30, "#fff"); text(c, "you could play GTA 6 here?", mid, 118, 30, "#fff"); if (age > 1.4) text(c, "even the makers are still loading it", mid, 158, 16, "#a9c6ff"); c.globalAlpha = 1; }
        if (ps5 === "only" || ps5 === "menu") {
          text(c, "These are the only games.", mid, 34, 25, "#fff");
          games.forEach((n, i) => {
            const up = Math.max(0, Math.min(1, (ps5 === "menu" ? 9 : age - 0.5 - i * 0.25) * 3)), on = i === ps5Pick && ps5 === "menu", x = 22 + i * 130, y = 62 + (1 - up) * 40 - (on ? 5 : 0);
            c.globalAlpha = up; c.fillStyle = on ? "#fff" : "rgba(255,255,255,.25)"; c.beginPath(); c.roundRect(x - 3, y - 3, 128, 122, 11); c.fill(); c.fillStyle = tint[i]; c.beginPath(); c.roundRect(x, y, 122, 116, 9); c.fill();
            c.save(); c.translate(x + 61, y + 46);
            if (i === 0) { c.strokeStyle = "#b9ec7a"; c.lineWidth = 11; c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(-34, 18); c.lineTo(-10, 18); c.lineTo(-10, -12); c.lineTo(18, -12); c.lineTo(18, 8); c.stroke(); c.fillStyle = "#ffb23c"; c.beginPath(); c.arc(38, 16, 6, 0, 7); c.fill(); }
            if (i === 1) { c.fillStyle = "#ffe27a"; starPath(c, 0, -4 + Math.sin(t * 3) * 4, 23); c.fill(); c.fillStyle = "#ff8fc7"; c.beginPath(); c.roundRect(-22, 24, 44, 10, 5); c.fill(); }
            if (i === 2) car(c, 0, 30, 0.95, 9, Math.sin(t * 2) * 0.6);
            c.restore(); text(c, channels[n].name, x + 61, y + 90, 17, "#fff"); text(c, blurb[i], x + 61, y + 105, 11, "rgba(255,255,255,.85)"); c.globalAlpha = 1;
          });
          if (ps5 === "menu") text(c, "left / right to choose, Enter to play", mid, 212, 16, "#cfe0ff");
        }
      }
      c.fillStyle = "rgba(255,255,255,.03)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(150, 0); c.lineTo(60, H); c.lineTo(0, H); c.fill();
      texture.needsUpdate = true;
    },
  };
}
