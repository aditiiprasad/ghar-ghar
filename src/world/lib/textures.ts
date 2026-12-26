import * as THREE from "three";

export type Ctx = CanvasRenderingContext2D;
const cache = new Map<string, THREE.CanvasTexture>();

/** Draws a texture once and reuses it. All artwork in the world is drawn in code. */
export function paint(key: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void, repeat = false) {
  let t = cache.get(key);
  if (!t) {
    const el = document.createElement("canvas");
    el.width = w; el.height = h;
    draw(el.getContext("2d")!, w, h);
    t = new THREE.CanvasTexture(el);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
}

/** next/font hashes family names, so read the real one from the CSS variable. */
export const font = (name: "display" | "pixel" | "body") =>
  getComputedStyle(document.documentElement).getPropertyValue(`--font-${name}`).trim() || "sans-serif";

export function starPath(c: Ctx, x: number, y: number, r: number, inner = 0.45, points = 5) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2, k = i % 2 ? r * inner : r;
    c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  c.closePath();
}
export function heartPath(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  c.moveTo(x, y + r);
  c.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.8, y - r * 1.2, x, y - r * 0.4);
  c.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.6, y - r * 0.1, x, y + r);
}
/** Gold brocade band. */
const zari = (c: Ctx, x: number, y: number, w: number, h: number) => {
  c.fillStyle = "#a8842c"; c.fillRect(x, y, w, h);
  c.fillStyle = "#4a3812"; [0.04, 0.16, 0.8, 0.92].forEach((k) => c.fillRect(x, y + h * k, w, h * 0.045));
  for (let i = 0; i * h * 0.72 < w; i++) { const cx = x + (i + 0.5) * h * 0.72, cy = y + h * 0.5; c.fillStyle = "#e6c869"; starPath(c, cx, cy, h * 0.27, 0.5, 8); c.fill(); c.fillStyle = "#4a3812"; starPath(c, cx, cy, h * 0.11, 0.5, 4); c.fill(); }
};
const speckle = (c: Ctx, w: number, h: number, n: number, colors: string[], size: number) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = colors[i % colors.length];
    c.fillRect(Math.random() * w, Math.random() * h, size * (0.5 + Math.random()), size * (0.5 + Math.random()));
  }
};

/** Fine wavering lines: wood grain, hair, woven thread. */
const grain = (c: Ctx, w: number, h: number, color: string, n: number, alpha: number, wave: number, vertical = false) => {
  c.save();
  if (vertical) { c.translate(w, 0); c.rotate(Math.PI / 2); [w, h] = [h, w]; }
  c.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    const y = Math.random() * h, a = (Math.random() - 0.5) * wave;
    c.globalAlpha = alpha * (0.3 + Math.random() * 0.7); c.lineWidth = 0.5 + Math.random() * 1.8;
    c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + a, w * 0.7, y - a, w, y); c.stroke();
  }
  c.restore();
};

export const tex = {
  /** Polished furniture timber; one image per face. */
  timber: (base: string, dark: string) => paint(`timber${base}`, 256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); grain(c, w, h, dark, 90, 0.4, 16); grain(c, w, h, "#ffffff", 14, 0.08, 10); }, true),
  /** Hand-laid marble slabs, 1 tile = 2.5 m. */
  marble: () => paint("marble", 1024, 1024, (c, w, h) => {
    const tint = ["#f1ece1", "#e9e4d9", "#dedad0", "#f5f0e6", "#e5dfd2", "#d5d1c8"], rh = h / 4, sw = w / 2;
    for (let r = 0; r < 4; r++) for (let i = -1; i < 2; i++) {
      const x = i * sw + (r % 2) * (sw / 2), y = r * rh;
      // The slab that wraps round the edge must match itself, or the seam shows.
      const id = (r * 2 + ((i + 2) % 2)) % 8;
      let s = id * 97 + 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      c.save(); c.beginPath(); c.rect(x, y, sw, rh); c.clip();
      c.fillStyle = tint[(id * 5 + r) % 6]; c.fillRect(x, y, sw, rh);
      const lean = (rnd() - 0.5) * 260;
      for (let v = 0; v < 15; v++) { const vx = x + rnd() * sw * 1.4 - sw * 0.2, k = rnd(); c.strokeStyle = k > 0.75 ? "#a8906c" : "#8f918f"; c.globalAlpha = 0.05 + rnd() * 0.13; c.lineWidth = 1 + rnd() * 12; c.beginPath(); c.moveTo(vx, y - 10); c.bezierCurveTo(vx + lean * 0.3 + rnd() * 60, y + rh * 0.3, vx + lean * 0.5 - rnd() * 60, y + rh * 0.7, vx + lean, y + rh + 10); c.stroke(); }
      c.globalAlpha = 0.45; c.strokeStyle = "#a39c8d"; c.lineWidth = 2.5; c.strokeRect(x, y, sw, rh);
      c.restore();
    }
  }, true),
  /** The brown stone behind the wash basin. */
  brownStone: () => paint("brownstone", 512, 512, (c, w, h) => {
    c.fillStyle = "#8d5843"; c.fillRect(0, 0, w, h); speckle(c, w, h, 2200, ["#7d4a38", "#9b6550", "#a87762"], 9);
    c.strokeStyle = "#dcc0aa"; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.12 + Math.random() * 0.35; c.lineWidth = 0.6 + Math.random() * 2; const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 60, y + 30 - Math.random() * 90, x + 100, y + Math.random() * 90, x + 190, y + Math.random() * 120 - 60); c.stroke(); }
    c.globalAlpha = 0.6; c.strokeStyle = "#5f3627"; c.lineWidth = 3; [0, 256].forEach((x) => c.strokeRect(x, 0, 256, 512));
  }, true),
  plaster: (a: string) => paint(`plaster${a}`, 256, 256, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); speckle(c, w, h, 1500, ["rgba(255,255,255,.10)", "rgba(110,80,40,.035)"], 7); }, true),
  /** Block-printed cotton: curtains, bedspread, cushions. */
  blockPrint: (a: string, b: string, d = b) => paint(`block${a}${b}`, 256, 256, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h);
    const motif = (x: number, y: number) => {
      c.fillStyle = b; for (let p = 0; p < 8; p++) { const t = (p / 8) * 6.283; c.beginPath(); c.ellipse(x + Math.cos(t) * 13, y + Math.sin(t) * 13, 8, 3.4, t, 0, 7); c.fill(); }
      c.fillStyle = d; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); for (let p = 0; p < 4; p++) { const t = (p / 4) * 6.283 + 0.785; c.beginPath(); c.arc(x + Math.cos(t) * 29, y + Math.sin(t) * 29, 2.6, 0, 7); c.fill(); }
    };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { motif(i * 128, j * 128); motif(i * 128 + 64, j * 128 + 64); }
    grain(c, w, h, "#ffffff", 120, 0.08, 0);
  }, true),
  /** Cream sofa cloth with dark sprigs, after the one at home. */
  sprig: () => paint("sprig", 512, 512, (c, w, h) => {
    c.fillStyle = "#e6d6b4"; c.fillRect(0, 0, w, h); grain(c, w, h, "#b89a68", 260, 0.16, 0);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = 64 + i * 128, y = 100 + j * 128 - (i % 2) * 40; c.strokeStyle = "#4c2c1c"; c.fillStyle = "#4c2c1c"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, y + 16); c.lineTo(x, y - 34); c.stroke();
      for (let l = 0; l < 7; l++) { const t = -2.75 + l * 0.395; c.save(); c.translate(x + Math.cos(t) * 24, y - 12 + Math.sin(t) * 26); c.rotate(t); c.beginPath(); c.ellipse(0, 0, 15, 4.6, 0, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = "#a5532f"; c.beginPath(); c.arc(x, y - 44, 5, 0, 7); c.fill();
    }
  }, true),
  persian: () => paint("persian", 512, 768, (c, w, h) => {
    const box = (i: number, col: string) => { c.fillStyle = col; c.fillRect(i, i, w - i * 2, h - i * 2); };
    box(0, "#6b2a20"); box(14, "#d9bd8a"); box(22, "#243a40"); box(74, "#d9bd8a"); box(82, "#8c3527");
    for (let i = 0; i < 40; i++) { const u = (i / 40) * 2 * (w + h - 96), W = w - 96, H = h - 96; const [x, y] = u < W ? [48 + u, 48] : u < W + H ? [w - 48, 48 + u - W] : u < 2 * W + H ? [w - 48 - (u - W - H), h - 48] : [48, h - 48 - (u - 2 * W - H)]; c.fillStyle = i % 2 ? "#c67b3f" : "#d9bd8a"; starPath(c, x, y, 13, 0.55, 8); c.fill(); }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? "#a9552f" : "#6f7f5b"; starPath(c, 118 + i * 69, 122 + j * 75, 9, 0.5, 6); c.fill(); }
    [[1, "#243a40"], [0.84, "#d9bd8a"], [0.74, "#8c3527"], [0.46, "#c67b3f"], [0.26, "#243a40"]].forEach(([k, col]) => { c.fillStyle = col as string; c.beginPath(); c.moveTo(w / 2, h / 2 - 210 * (k as number)); c.quadraticCurveTo(w / 2 + 45, h / 2 - 60, w / 2 + 140 * (k as number), h / 2); c.quadraticCurveTo(w / 2 + 45, h / 2 + 60, w / 2, h / 2 + 210 * (k as number)); c.quadraticCurveTo(w / 2 - 45, h / 2 + 60, w / 2 - 140 * (k as number), h / 2); c.quadraticCurveTo(w / 2 - 45, h / 2 - 60, w / 2, h / 2 - 210 * (k as number)); c.fill(); });
    grain(c, w, h, "#1a0d08", 420, 0.12, 0);
  }),
  denim: (a: string, b: string) => paint(`denim${a}`, 256, 256, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); grain(c, w, h, b, 260, 0.25, 2, true); grain(c, w, h, "#ffffff", 170, 0.2, 2, true); }, true),
  stripes: (a: string, b: string, n = 14, across = false) => paint(`stripes${a}${b}${n}${across}`, 512, 512, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; for (let i = 0; i < n; i++) { const u = (i * w) / n, t = w / n; if (across) c.fillRect(0, u, w, t / 2); else { c.fillRect(u, 0, t * 0.2, h); c.fillRect(u + t * 0.32, 0, t * 0.1, h); } } }, true),
  /** v = 1 is the hem, where the zari border sits. */
  saree: () => paint("saree", 512, 512, (c, w, h) => {
    c.fillStyle = "#17151a"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#c22a22"; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(64 + i * 128, 240 + j * 150 + (i % 2) * 60, 8, 0, 7); c.fill(); }
    zari(c, 0, 0, w, 84); grain(c, w, h, "#3b363f", 90, 0.35, 0, true);
  }, true),
  /** u runs across the drape: gold on both edges. */
  pallu: () => paint("pallu", 256, 512, (c, w, h) => {
    c.fillStyle = "#17151a"; c.fillRect(0, 0, w, h);
    c.save(); c.translate(0, h); c.rotate(-Math.PI / 2); zari(c, 0, 0, h, 50); zari(c, 0, w - 50, h, 50); c.restore();
    c.fillStyle = "#c22a22"; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(w / 2 + (j % 2 ? 18 : -18), 70 + j * 125, 7, 0, 7); c.fill(); }
  }, true),
  paisley: () => paint("paisley", 512, 512, (c, w, h) => {
    c.fillStyle = "#8e2748"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 25; i++) { const x = (i % 5) * 104 + 40 + (Math.floor(i / 5) % 2) * 50, y = Math.floor(i / 5) * 104 + 44; [["#e8c9b4", 30], ["#5c1530", 22], ["#d97b86", 13], ["#f0d9a8", 5]].forEach(([col, r]) => { c.fillStyle = col as string; const q = r as number; c.beginPath(); c.moveTo(x + q * 0.9, y - q * 1.4); c.bezierCurveTo(x - q * 0.4, y - q * 1.2, x - q * 1.3, y + q * 0.2, x - q * 0.4, y + q); c.bezierCurveTo(x + q * 0.6, y + q * 1.4, x + q * 1.2, y + q * 0.1, x + q * 0.3, y - q * 0.4); c.bezierCurveTo(x + q * 0.1, y - q * 0.8, x + q * 0.5, y - q * 1.2, x + q * 0.9, y - q * 1.4); c.fill(); }); }
  }, true),
  blossom: () => paint("blossom", 512, 512, (c, w, h) => {
    c.fillStyle = "#eef0e4"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = (i * 97) % 512, y = (i * 151) % 512, r = 9 + (i % 3) * 4; c.fillStyle = "#8fa878"; c.beginPath(); c.ellipse(x + r * 1.5, y + r, r * 1.1, r * 0.4, 0.7, 0, 7); c.fill(); c.fillStyle = ["#6f94b8", "#a9c1d4", "#d8b25a"][i % 3]; for (let p = 0; p < 5; p++) { const a = (p / 5) * 6.283 + i; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.55, 0, 7); c.fill(); } c.fillStyle = "#fff6dc"; c.beginPath(); c.arc(x, y, r * 0.35, 0, 7); c.fill(); }
  }, true),
  /** Strands along u ("across" = along v), so hair reads as hair. */
  hair: (across = false) => paint(`hair${across}`, 512, 512, (c, w, h) => { c.fillStyle = "#1a1412"; c.fillRect(0, 0, w, h); grain(c, w, h, "#5a4438", 260, 0.42, 26, !across); grain(c, w, h, "#050304", 260, 0.6, 26, !across); }, true),
  /** 1 tile = 1.6 m */
  wood: (base = "#e0b48c", dark = "#c99a70") => paint(`wood${base}`, 512, 512, (c, w, h) => {
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * 128 + (r % 3) * 40;
      for (let i = -1; i < 3; i++) {
        c.fillStyle = base; c.fillRect(i * 256 + off, r * rh, 256, rh);
        c.globalAlpha = 0.1 + ((r * 7 + i * 5) % 5) * 0.06;
        c.fillStyle = dark; c.fillRect(i * 256 + off, r * rh, 256, rh);
        c.globalAlpha = 0.25;
        c.strokeStyle = dark; c.lineWidth = 1.2;
        for (let g = 0; g < 4; g++) { c.beginPath(); const y = r * rh + 10 + g * 13; c.moveTo(i * 256 + off, y); c.bezierCurveTo(i * 256 + off + 80, y - 5, i * 256 + off + 170, y + 6, i * 256 + off + 256, y); c.stroke(); }
        c.globalAlpha = 0.55; c.fillStyle = dark; c.fillRect(i * 256 + off, r * rh, 2, rh);
      }
      c.globalAlpha = 0.55; c.fillStyle = dark; c.fillRect(0, r * rh, w, 2); c.globalAlpha = 1;
    }
  }, true),
  checker: (a: string, b: string) => paint(`check${a}${b}`, 256, 256, (c) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 128, j * 128, 128, 128);
      const g = c.createLinearGradient(i * 128, j * 128, i * 128 + 128, j * 128 + 128);
      g.addColorStop(0, "rgba(255,255,255,.28)"); g.addColorStop(0.5, "rgba(255,255,255,0)");
      c.fillStyle = g; c.fillRect(i * 128, j * 128, 128, 128);
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 3; c.strokeRect(i * 128, j * 128, 128, 128);
    }
  }, true),
  tiles: (a: string, line: string) => paint(`tiles${a}`, 256, 256, (c) => {
    c.fillStyle = a; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = line; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.moveTo(0, i * 64); c.lineTo(256, i * 64); c.stroke(); }
  }, true),
  carpet: (a: string, b: string) => paint(`carpet${a}`, 256, 256, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h); speckle(c, w, h, 5200, [b, "#ffffff22", a], 2.6);
  }, true),
  grass: () => paint("grass", 512, 512, (c, w, h) => {
    c.fillStyle = "#86ad5c"; c.fillRect(0, 0, w, h);
    speckle(c, w, h, 5200, ["#93ba66", "#78a052", "#a0c274", "#7fa656"], 5);
  }, true),
  paving: (a = "#d8dbe8", b = "#c3c7da") => paint(`pave${a}`, 256, 256, (c, w, h) => {
    c.fillStyle = b; c.fillRect(0, 0, w, h);
    [[0, 0, 126, 82], [130, 0, 126, 82], [-64, 86, 126, 82], [66, 86, 126, 82], [196, 86, 126, 82], [0, 172, 126, 82], [130, 172, 126, 82]].forEach(([x, y, ww, hh], i) => {
      c.fillStyle = a; c.globalAlpha = 0.8 + (i % 3) * 0.1; c.beginPath(); c.roundRect(x + 2, y + 2, ww - 2, hh - 2, 10); c.fill();
    });
    c.globalAlpha = 1;
  }, true),
  /** 1 tile = 1 m */
  wallpaper: (kind: "stripe" | "stars" | "plain" | "hearts" | "dots" | "grid", a: string, b: string) => paint(`wall${kind}${a}${b}`, 256, 256, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h);
    c.fillStyle = b; c.strokeStyle = b;
    if (kind === "stripe") for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 30, h);
    if (kind === "stars") [[64, 64, 15], [192, 192, 15], [192, 60, 7], [64, 190, 7]].forEach(([x, y, r]) => { starPath(c, x, y, r); c.fill(); });
    if (kind === "hearts") [[64, 64, 11], [192, 192, 11]].forEach(([x, y, r]) => { heartPath(c, x, y, r); c.fill(); });
    if (kind === "dots") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 6, 0, 7); c.fill(); }
    if (kind === "grid") { c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }
  }, true),
  /** Horizontal timber cladding, 1 tile = 1 m. */
  cladding: (a: string, b: string, n = 9) => paint(`clad${a}${n}`, 512, 512, (c, w, h) => {
    const t = h / n;
    for (let i = 0; i < n; i++) {
      c.fillStyle = a; c.fillRect(0, i * t, w, t); c.globalAlpha = 0.08 + ((i * 5) % 4) * 0.07; c.fillStyle = b; c.fillRect(0, i * t, w, t); c.globalAlpha = 1;
      c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(0, i * t, w, 3); c.fillStyle = "rgba(20,8,4,.75)"; c.fillRect(0, (i + 1) * t - 7, w, 7);
      c.strokeStyle = b; for (let g = 0; g < 7; g++) { c.globalAlpha = 0.35; c.lineWidth = 0.8 + (g % 3) * 0.6; const y = i * t + 6 + g * ((t - 14) / 7); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 4, w * 0.6, y - 4, w, y); c.stroke(); } c.globalAlpha = 1;
    }
  }, true),
  /** Large-format beige stone on the balconies. */
  stoneTile: (a = "#d6cab2") => paint(`stonetile${a}`, 512, 512, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h); speckle(c, w, h, 2600, ["rgba(255,255,255,.16)", "rgba(120,96,60,.09)", "rgba(90,70,40,.05)"], 10);
    c.strokeStyle = "rgba(255,250,235,.35)"; for (let i = 0; i < 14; i++) { const x = (i * 97) % w, y = (i * 211) % h; c.lineWidth = 1 + (i % 3); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 60, y - 40, x + 110, y + 50, x + 190, y - 10); c.stroke(); }
    c.strokeStyle = "rgba(110,90,60,.45)"; c.lineWidth = 3; c.strokeRect(0, 0, w / 2, h); c.strokeRect(w / 2, 0, w / 2, h / 2); c.strokeRect(w / 2, h / 2, w / 2, h / 2);
  }, true),
  /** Hexagon paving along the plinth and pavement. */
  hex: (a = "#cfcabd", b = "#8f8a7f") => paint(`hex${a}`, 384, 444, (c, w, h) => {
    c.fillStyle = b; c.fillRect(0, 0, w, h); const r = 74, dx = 128, dy = 111;
    for (let j = -1; j < 5; j++) for (let i = -1; i < 4; i++) { const x = i * dx + (((j % 2) + 2) % 2) * 64 + 64, y = j * dy + 55; c.fillStyle = a; c.globalAlpha = 0.78 + ((i * 3 + ((j + 4) % 4) * 5 + 9) % 4) * 0.07; c.beginPath(); for (let k = 0; k < 6; k++) { const t = (k / 6) * 6.283 + Math.PI / 6; c.lineTo(x + Math.cos(t) * (r - 4), y + Math.sin(t) * (r - 4)); } c.fill(); } c.globalAlpha = 1;
  }, true),
  /** Red and grey interlocking pavers, the kind on every colony footpath. */
  pavers: (a: string, b: string, grout: string) => paint(`pavers${a}`, 256, 256, (c, w, h) => {
    c.fillStyle = grout; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { c.fillStyle = (i + j + 8) % 3 ? a : b; c.globalAlpha = 0.82 + ((i * 5 + j * 3 + 9) % 4) * 0.06; c.beginPath(); c.roundRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28, 5); c.fill(); } c.globalAlpha = 1;
  }, true),
  concrete: (a = "#a7a29a") => paint(`concrete${a}`, 512, 512, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h); speckle(c, w, h, 5200, ["rgba(255,255,255,.12)", "rgba(40,35,30,.08)", "rgba(120,100,70,.08)"], 6);
    c.strokeStyle = "rgba(50,45,40,.35)"; for (let i = 0; i < 7; i++) { c.lineWidth = 1 + (i % 2); let x = (i * 137) % w, y = (i * 211) % h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += 26 - ((i * k * 13) % 40); y += 18; c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = "rgba(45,40,35,.5)"; c.fillRect(0, 0, 5, h);
  }, true),
  dust: () => paint("dust", 512, 512, (c, w, h) => { c.fillStyle = "#b5a888"; c.fillRect(0, 0, w, h); speckle(c, w, h, 4200, ["#c2b594", "#a89b78", "#98a06c", "#8c9a62"], 7); }, true),
  /** Lit and unlit office windows for the skyline. */
  tower: (a: string) => paint(`tower${a}`, 128, 256, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 6; i++) { c.fillStyle = (i * 7 + j * 5) % 6 ? "rgba(70,100,125,.55)" : "rgba(255,226,160,.7)"; c.fillRect(6 + i * 21, 5 + j * 16, 15, 9); } }, true),
  roof: (a: string, b: string) => paint(`roof${a}`, 256, 256, (c, w, h) => {
    c.fillStyle = b; c.fillRect(0, 0, w, h);
    for (let r = 4; r >= -1; r--) for (let i = -1; i < 5; i++) {
      const x = i * 64 + (r % 2 ? 32 : 0), y = r * 64;
      c.fillStyle = a; c.globalAlpha = 0.82 + ((i * 3 + r * 5 + 20) % 4) * 0.06;
      c.beginPath(); c.moveTo(x + 1, y); c.lineTo(x + 63, y); c.lineTo(x + 63, y + 44); c.arc(x + 32, y + 40, 31, 0.1, Math.PI - 0.1); c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
  }, true),
  floral: () => paint("floral", 512, 512, (c, w, h) => {
    c.fillStyle = "#17131f"; c.fillRect(0, 0, w, h);
    const cols = ["#f6a8d8", "#b99bff", "#ffffff", "#ff8fb5"];
    for (let i = 0; i < 46; i++) {
      const x = (i * 97) % 512, y = (i * 151) % 512, r = 7 + (i % 4) * 2.5;
      c.strokeStyle = "#4e9a6a"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y + 14, x + 6, y + 26); c.stroke();
      c.fillStyle = cols[i % 4];
      for (let p = 0; p < 5; p++) { const a = (p / 5) * 6.283 + i; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.68, 0, 7); c.fill(); }
      c.fillStyle = "#ffe27a"; c.beginPath(); c.arc(x, y, r * 0.5, 0, 7); c.fill();
    }
  }, true),
  rug: (a: string, b: string, d: string) => paint(`rug${a}${b}`, 512, 512, (c) => {
    c.fillStyle = a; c.fillRect(0, 0, 512, 512);
    [[250, a], [214, b], [180, a], [120, d], [66, b]].forEach(([r, col]) => { c.fillStyle = col as string; c.beginPath(); c.arc(256, 256, r as number, 0, 7); c.fill(); });
    c.fillStyle = "#ffffff";
    for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.283; starPath(c, 256 + Math.cos(t) * 150, 256 + Math.sin(t) * 150, 13); c.fill(); }
    starPath(c, 256, 256, 50); c.fill();
  }),
};

/** Sign or label with centred text. */
export function sign(key: string, w: number, h: number, opts: { bg: string; fg: string; lines: string[]; size: number; font?: "display" | "pixel" | "body"; border?: string }) {
  return paint(`sign-${key}`, w, h, (c) => {
    c.fillStyle = opts.bg; c.fillRect(0, 0, w, h);
    if (opts.border) { c.strokeStyle = opts.border; c.lineWidth = h * 0.05; c.beginPath(); c.roundRect(h * 0.06, h * 0.06, w - h * 0.12, h * 0.88, h * 0.1); c.stroke(); }
    c.fillStyle = opts.fg; c.textAlign = "center"; c.textBaseline = "middle";
    const pixel = (opts.font ?? "pixel") === "pixel"; // the pixel face draws small for its size
    c.font = `${opts.size * (pixel ? 1.2 : 1)}px ${font(opts.font ?? "pixel")}`;
    opts.lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (opts.lines.length - 1) / 2) * opts.size * 1.12));
  });
}
