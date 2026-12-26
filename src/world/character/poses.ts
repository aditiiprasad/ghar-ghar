/**
 * Procedural animation. A pose is a function of time that writes joint angles;
 * the rig eases towards whatever the current pose asks for, so every
 * transition blends for free. Add a new animation by adding a function.
 *
 * Axes: she faces +z, her left is +x. Negative x-rotation swings a limb forward.
 */
export const jointNames = ["spine", "neck", "armL", "armR", "elbowL", "elbowR", "legL", "legR", "kneeL", "kneeR", "footL", "footR"] as const;
export type Joint = (typeof jointNames)[number];
export type Angles = [number, number, number];
export interface Frame { joints: Record<Joint, Angles>; /** hip height offset */ lift: number; pitch: number; roll: number; twist: number; stiff: number }
export interface PoseInput { t: number; /** walk-cycle phase, radians */ phase: number; speed: number; still: number }

export const HIP = 0.82;

export const emptyFrame = (): Frame => ({ joints: Object.fromEntries(jointNames.map((n) => [n, [0, 0, 0]])) as unknown as Frame["joints"], lift: 0, pitch: 0, roll: 0, twist: 0, stiff: 10 });
const { sin, cos, abs, max } = Math;

const set = (f: Frame, j: Joint, x: number, y = 0, z = 0) => { const a = f.joints[j]; a[0] = x; a[1] = y; a[2] = z; };
const arms = (f: Frame, x: number, out: number, bend: number) => {
  set(f, "armL", x, 0, out); set(f, "armR", x, 0, -out);
  set(f, "elbowL", bend); set(f, "elbowR", bend);
};
const breathe = (f: Frame, t: number, k = 1) => {
  set(f, "spine", 0.02 * sin(t * 1.7) * k); set(f, "neck", -0.02 * sin(t * 1.7) * k, 0.1 * sin(t * 0.43) * k, 0.03 * sin(t * 0.6) * k);
};
const seated = (f: Frame) => {
  f.lift = 0.1 - HIP;
  set(f, "legL", -1.5, 0, 0.07); set(f, "legR", -1.5, 0, -0.07);
  set(f, "kneeL", 1.45); set(f, "kneeR", 1.45);
};
/** Right hand to the mouth. */
const handToFace = (f: Frame, wiggle = 0) => { set(f, "armR", -1.05, 0.25 + wiggle, 0.12); set(f, "elbowR", -2.15, 0, 0.35); };

const poses = {
  idle: (f: Frame, { t, still }: PoseInput) => {
    breathe(f, t);
    arms(f, 0.04 * sin(t * 1.7), 0.13 + 0.015 * sin(t * 1.7), -0.18);
    const sway = 0.035 * sin(t * 0.8);
    f.roll = sway * 0.5;
    set(f, "legL", 0, 0.1, 0.045 - sway * 0.5); set(f, "legR", 0, -0.1, -0.045 - sway * 0.5);
    // After a while she gets bored: stretch, then look around, then dance a little.
    const loop = still > 6 ? (still - 6) % 24 : -1;
    if (loop >= 0 && loop < 3.2) { const k = sin((loop / 3.2) * Math.PI); arms(f, -2.9 * k, 0.13 + 0.25 * k, -0.3 * k); set(f, "spine", -0.14 * k); set(f, "neck", -0.2 * k); }
    else if (loop > 8 && loop < 12) set(f, "neck", 0.05, 0.75 * sin(((loop - 8) / 4) * Math.PI * 2));
    else if (loop > 15 && loop < 20) poses.dance(f, { t, phase: 0, speed: 0, still });
  },
  walk: (f: Frame, { phase: p, speed }: PoseInput) => {
    const run = Math.min(1, max(0, (speed - 2.6) / 2.4));
    const s = sin(p), c = cos(p), swing = 0.5 + run * 0.45;
    f.stiff = 22;
    set(f, "legL", -s * swing - run * 0.12, 0, 0.02); set(f, "legR", s * swing - run * 0.12, 0, -0.02);
    set(f, "kneeL", max(0, -c) * (0.75 + run * 0.95) + 0.06 + run * 0.2); set(f, "kneeR", max(0, c) * (0.75 + run * 0.95) + 0.06 + run * 0.2);
    set(f, "footL", s * 0.22); set(f, "footR", -s * 0.22);
    set(f, "armL", s * (0.42 + run * 0.4), 0, 0.12 + run * 0.08); set(f, "armR", -s * (0.42 + run * 0.4), 0, -0.12 - run * 0.08);
    set(f, "elbowL", -0.28 - run * 1.2); set(f, "elbowR", -0.28 - run * 1.2);
    set(f, "spine", 0.05 + run * 0.17, s * 0.09); set(f, "neck", -0.03 - run * 0.12, -s * 0.06);
    f.lift = abs(c) * (0.026 + run * 0.03) - 0.02 - run * 0.02;
    f.roll = s * 0.018;
  },
  jump: (f: Frame) => {
    f.stiff = 16; arms(f, -0.5, 0.85, -0.5);
    set(f, "legL", -0.55); set(f, "legR", 0.1); set(f, "kneeL", 0.95); set(f, "kneeR", 0.6); set(f, "spine", 0.08);
  },
  swim: (f: Frame, { t, speed }: PoseInput) => {
    const k = speed > 0.3 ? 1 : 0;
    f.stiff = 9;
    if (k) { // front crawl
      const a = t * 4.6;
      f.pitch = 1.32; f.lift = -0.1; f.roll = 0; f.twist = 0.22 * sin(a);
      set(f, "armL", -Math.PI / 2 - 1.45 * cos(a), 0, 0.2); set(f, "armR", -Math.PI / 2 + 1.45 * cos(a), 0, -0.2);
      set(f, "elbowL", -0.5 * max(0, sin(a))); set(f, "elbowR", -0.5 * max(0, -sin(a)));
      set(f, "legL", 0.3 * sin(t * 11)); set(f, "legR", -0.3 * sin(t * 11)); set(f, "kneeL", 0.2); set(f, "kneeR", 0.2);
      set(f, "footL", 0.7); set(f, "footR", 0.7); set(f, "neck", -0.85, 0.3 * sin(a));
    } else { // treading water
      f.pitch = 0.1; f.lift = -0.05 + 0.03 * sin(t * 2);
      set(f, "armL", -0.5, 0.5 * sin(t * 2.6), 0.95); set(f, "armR", -0.5, -0.5 * sin(t * 2.6), -0.95);
      set(f, "elbowL", -0.6); set(f, "elbowR", -0.6);
      set(f, "legL", -0.5 + 0.35 * sin(t * 3), 0, 0.2); set(f, "legR", -0.5 - 0.35 * sin(t * 3), 0, -0.2); set(f, "kneeL", 0.9); set(f, "kneeR", 0.9);
      set(f, "neck", -0.12);
    }
  },
  sit: (f: Frame, { t }: PoseInput) => {
    breathe(f, t); seated(f); arms(f, -0.55, 0.08, -0.75);
    set(f, "footL", 0.06 * sin(t * 2.2)); set(f, "spine", -0.06 + 0.02 * sin(t * 1.7));
  },
  watch: (f: Frame, i: PoseInput) => { poses.sit(f, i); set(f, "armR", -0.75, 0.1, -0.06); set(f, "elbowR", -0.95); set(f, "neck", 0.04, 0.05 * sin(i.t * 0.7)); },
  swing: (f: Frame, i: PoseInput) => { poses.sit(f, i); const s = sin(i.t * 1.7); f.pitch = -0.1 * s; set(f, "kneeL", 1.2 + 0.35 * s); set(f, "kneeR", 1.2 + 0.35 * s); arms(f, -0.3, 0.3, -1.1); },
  play: (f: Frame, i: PoseInput) => { seated(f); set(f, "armL", -0.7, -0.25, 0.05); set(f, "armR", -0.7, 0.25, -0.05); set(f, "elbowL", -1.1, 0, 0.05 * sin(i.t * 16)); set(f, "elbowR", -1.1, 0, 0.05 * sin(i.t * 19)); set(f, "spine", 0.18, 0, 0.05 * sin(i.t * 2)); set(f, "neck", 0.05); },
  type: (f: Frame, i: PoseInput) => { seated(f); set(f, "armL", -0.85, -0.12, 0.02); set(f, "armR", -0.85, 0.12, -0.02); set(f, "elbowL", -0.75 + 0.06 * sin(i.t * 13)); set(f, "elbowR", -0.75 + 0.06 * sin(i.t * 15 + 1)); set(f, "spine", 0.1); set(f, "neck", 0.12, 0.08 * sin(i.t * 0.8)); },
  sleep: (f: Frame, { t }: PoseInput) => {
    f.stiff = 5; f.pitch = -Math.PI / 2; f.lift = 0.13 - HIP;
    set(f, "spine", 0.04 * sin(t * 1.1)); set(f, "neck", 0.12, 0.35);
    set(f, "armL", -0.35, 0, 0.2); set(f, "elbowL", -1.5, 0, -0.4); set(f, "armR", 0, 0, -0.35); set(f, "elbowR", -0.3);
    set(f, "legL", -0.12, 0, 0.1); set(f, "legR", -0.35, 0, -0.12); set(f, "kneeR", 0.6);
  },
  eat: (f: Frame, i: PoseInput) => { poses.idle(f, { ...i, still: 0 }); handToFace(f, 0.05 * sin(i.t * 6)); set(f, "neck", 0.05 + 0.05 * sin(i.t * 12)); },
  drink: (f: Frame, i: PoseInput) => { poses.idle(f, { ...i, still: 0 }); handToFace(f); set(f, "neck", -0.22 - 0.06 * sin(i.t * 4)); set(f, "spine", -0.05); },
  /** Lift, long sip with the head back, then a satisfied exhale. */
  /** Raises the bottle, neck to her lips, base up and away. Angles were solved against the bottle in her hand: see HandProp. */
  /** Tips the watering can and leans in to check on the plant. */
  pour: (f: Frame, i: PoseInput) => {
    poses.idle(f, { ...i, still: 0 }); const k = Math.min(1, i.t * 2.2);
    set(f, "armR", -0.95 * k, -0.15, 0.02 + 0.05 * sin(i.t * 2)); set(f, "elbowR", -0.5 * k); set(f, "armL", 0.15, 0, 0.3); set(f, "elbowL", -0.7);
    set(f, "spine", 0.2 * k, 0.12 * sin(i.t * 1.6)); set(f, "neck", 0.2 * k, 0.1 * sin(i.t * 1.6));
  },
  /** Slow clockwise circles with the thali, then a moment with joined palms. */
  aarti: (f: Frame, i: PoseInput) => {
    poses.idle(f, { ...i, still: 0 }); const w = i.t % 16, a = i.t * 1.5; f.stiff = 6; f.roll = 0;
    if (w < 11) {
      set(f, "armR", -0.95 - 0.16 * sin(a), 0.1 + 0.2 * cos(a), 0.02); set(f, "elbowR", -0.75 - 0.12 * cos(a)); set(f, "armL", -0.62, 0.35, 0); set(f, "elbowL", -1.45, 0, -0.5);
      set(f, "neck", 0.1); set(f, "spine", 0.04);
    } else { set(f, "armL", -0.62, 0, 0.12); set(f, "armR", -0.62, 0, -0.12); set(f, "elbowL", -1.75, 0, -0.62); set(f, "elbowR", -1.75, 0, 0.62); set(f, "neck", 0.34); set(f, "spine", 0.13); }
  },
  /** Hands on a wheel that is going nowhere. */
  drive: (f: Frame, i: PoseInput) => {
    seated(f); const s = 0.12 * sin(i.t * 2.6); set(f, "legL", -1.35, 0, 0.09); set(f, "legR", -1.35, 0, -0.09); set(f, "kneeL", 0.95); set(f, "kneeR", 0.95);
    set(f, "armL", -0.98 + s, -0.16, 0.02); set(f, "armR", -0.98 - s, 0.16, -0.02); set(f, "elbowL", -0.55); set(f, "elbowR", -0.55); set(f, "spine", -0.08, 0, s * 0.2); set(f, "neck", 0.06, 0.25 * sin(i.t * 0.9));
  },
  gulp: (f: Frame, i: PoseInput) => {
    poses.idle(f, { ...i, still: 0 });
    const ease = (q: number) => q * q * (3 - 2 * q), up = ease(Math.min(1, max(0, (i.t - 0.6) / 0.55))), down = ease(Math.min(1, max(0, (i.t - 2.7) / 0.45))), k = up * (1 - down), mix = (a: number, b: number) => a + (b - a) * k;
    set(f, "armR", mix(-0.99, -1.7), mix(-0.06, 0.56), mix(0.1, -0.1)); set(f, "elbowR", mix(-0.1, -0.85), 0, mix(0.02, 0.19));
    set(f, "neck", -0.2 * k + 0.02 * sin(i.t * 7) * k + 0.08 * down); set(f, "spine", -0.1 * k);
    set(f, "armL", 0.25 * k, 0, 0.75 * k + 0.1); set(f, "elbowL", -1.6 * k, 0, -0.65 * k);
  },
  /** Six terrible moves, on the beat (118 bpm) and performed with total confidence. */
  tipsy: (f: Frame, i: PoseInput) => {
    const t = i.t, b = t * 1.9667 * Math.PI, s = sin(b), h = sin(b / 2), u = t / 2.542, move = Math.floor(u) % 6, w = u % 1;
    f.stiff = 13; f.lift = -0.07 + 0.055 * abs(s); f.roll = 0.09 * sin(t * 2.3);
    set(f, "legL", -0.32 - 0.16 * h, 0, 0.15); set(f, "legR", -0.32 + 0.16 * h, 0, -0.15); set(f, "kneeL", 0.6 + 0.28 * h); set(f, "kneeR", 0.6 - 0.28 * h);
    set(f, "neck", 0.12 * s, 0.2 * h, 0.16 * h); set(f, "spine", 0.04, 0.2 * h, 0.1 * h);
    if (move === 0) { // Saturday night finger: up, down, up, down
      const up = h > 0; set(f, "armR", up ? -2.65 : -0.7, 0, up ? -0.5 : 0.6); set(f, "elbowR", -0.08); set(f, "armL", 0.25, 0, 0.85); set(f, "elbowL", -1.7, 0, -0.7); f.twist = 0.3 * h; set(f, "neck", up ? -0.2 : 0.2, up ? -0.4 : 0.4, 0);
    } else if (move === 1) { // lightbulb and pat the dog, wedding-certified
      set(f, "armL", -2.55, 0, 0.5); set(f, "elbowL", -0.25, 1.4 * s, 0.25 * s); set(f, "armR", -0.35 + 0.28 * abs(s), 0, -0.55); set(f, "elbowR", -0.35 - 0.3 * abs(s)); f.roll = 0.16 * h; f.lift = -0.12 + 0.05 * abs(s);
    } else if (move === 2) { // rolling arms, whole-body wave
      const a = b * 1.5; set(f, "armL", -1.05 + 0.32 * sin(a), -0.35, 0.05); set(f, "armR", -1.05 - 0.32 * sin(a), 0.35, -0.05); set(f, "elbowL", -1.45 + 0.35 * cos(a), 0, -0.55); set(f, "elbowR", -1.45 - 0.35 * cos(a), 0, 0.55); f.pitch = 0.16 * h; f.twist = 0.55 * sin(t * 1.24);
    } else if (move === 3) { // chicken, with feeling
      const flap = 0.3 + 0.5 * abs(s); set(f, "armL", 0.1, 0, flap + 0.5); set(f, "armR", 0.1, 0, -flap - 0.5); set(f, "elbowL", 0, 0, -2.3); set(f, "elbowR", 0, 0, 2.3); set(f, "neck", 0.38 * s, 0, 0); f.lift = -0.16 + 0.08 * abs(s);
    } else if (move === 4) { // the full spin that seemed like a good idea
      f.twist = w * w * (3 - 2 * w) * Math.PI * 2; set(f, "armL", -0.15, 0, 1.45 + 0.12 * s); set(f, "armR", -0.15, 0, -1.45 + 0.12 * s); set(f, "legR", -0.7, 0, -0.18); set(f, "kneeR", 1.25); f.roll = 0.2 * sin(t * 4.1); f.lift = -0.03;
    } else { // point at everyone, forget why
      set(f, "armR", -1.5, 0.75 * sin(t * 1.24), -0.1); set(f, "elbowR", -0.05); set(f, "armL", -1.9, 0, 0.75 + 0.2 * s); set(f, "elbowL", -1.5, 0, 0.3); f.twist = 0.7 * sin(t * 1.24); f.roll = -0.14 + 0.1 * h; set(f, "neck", -0.1, 0.2, -0.25);
    }
  },
  /** Deep in it: fast hands, nodding along, leaning in to glare at a bug, then back. */
  work: (f: Frame, i: PoseInput) => { poses.type(f, i); const t = i.t, lean = max(0, sin(t * 0.9)), k = sin(t * 23) * 0.09, j = sin(t * 19 + 1) * 0.09; set(f, "elbowL", -0.72 + k); set(f, "elbowR", -0.72 + j); set(f, "armL", -0.86 + k * 0.4, -0.12 + 0.08 * sin(t * 3.1), 0.02); set(f, "armR", -0.86 + j * 0.4, 0.12 + 0.1 * sin(t * 2.3), -0.02); set(f, "spine", 0.04 + 0.13 * lean); set(f, "neck", 0.1 + 0.06 * sin(t * 6) * (1 - lean), 0.12 * sin(t * 0.8), 0); },
  /** Dabbing at a canvas, stepping back now and then to judge it. */
  paint: (f: Frame, i: PoseInput) => { poses.idle(f, { ...i, still: 0 }); const w = sin(i.t * 0.55) > 0.75 ? 1 : 0; set(f, "armR", w ? -0.7 : -1.35 + 0.12 * sin(i.t * 2.6), 0.1 + 0.18 * sin(i.t * 1.7), 0.02); set(f, "elbowR", w ? -1.6 : -0.45 + 0.15 * sin(i.t * 5.2)); set(f, "armL", -0.35, 0, 0.12); set(f, "elbowL", -1.35, 0, -0.25); set(f, "neck", w ? -0.05 : 0.08, 0, w ? 0.22 : 0.05 * sin(i.t)); f.pitch = w ? -0.04 : 0.03; },
  /** Offers something at beak height. */
  reach: (f: Frame, i: PoseInput) => { poses.idle(f, { ...i, still: 0 }); set(f, "armR", -1.55 + 0.05 * sin(i.t * 6), 0.12, 0.02); set(f, "elbowR", -0.35 + 0.08 * sin(i.t * 6)); set(f, "armL", 0.1, 0, 0.12); set(f, "elbowL", -0.5); set(f, "spine", 0.08); set(f, "neck", 0.02, 0, 0.12 + 0.03 * sin(i.t * 2)); },
  brush: (f: Frame, i: PoseInput) => { poses.idle(f, { ...i, still: 0 }); handToFace(f, 0.13 * sin(i.t * 15)); set(f, "neck", 0.02, 0.07 * sin(i.t * 15), 0.06 * sin(i.t * 1.4)); set(f, "armL", 0.15, 0, 0.5); set(f, "elbowL", -1.4, 0, -0.6); },
  wash: (f: Frame, i: PoseInput) => {
    const k = 0.12 * sin(i.t * 10);
    set(f, "armL", -1.15 + k, -0.25, 0.04); set(f, "armR", -1.15 - k, 0.25, -0.04); set(f, "elbowL", -2.0, 0, -0.35); set(f, "elbowR", -2.0, 0, 0.35);
    set(f, "spine", 0.42); set(f, "neck", 0.2, k * 0.5); set(f, "legL", 0, 0, 0.05); set(f, "legR", 0, 0, -0.05);
  },
  shower: (f: Frame, i: PoseInput) => {
    const s = sin(i.t * 5);
    set(f, "armL", -2.6 + 0.12 * s, -0.2, 0.25); set(f, "armR", -2.6 - 0.12 * s, 0.2, -0.25); set(f, "elbowL", -1.5, 0, 0.3 * s); set(f, "elbowR", -1.5, 0, 0.3 * s);
    set(f, "neck", -0.18, 0.16 * sin(i.t * 2.5)); f.roll = 0.05 * sin(i.t * 2.5); set(f, "spine", 0, 0.16 * sin(i.t * 2.5));
  },
  cook: (f: Frame, i: PoseInput) => { poses.idle(f, { ...i, still: 0 }); set(f, "armR", -0.95 + 0.1 * sin(i.t * 5), 0.15 * cos(i.t * 5), -0.05); set(f, "elbowR", -0.75); set(f, "armL", -0.6, 0, 0.12); set(f, "elbowL", -1.1); set(f, "neck", 0.25); },
  pose: (f: Frame, i: PoseInput) => { // mirror check: hand on hip, peace sign
    breathe(f, i.t); set(f, "armL", 0.25, 0, 0.85); set(f, "elbowL", -1.7, 0, -0.7); set(f, "armR", -1.5, 0.3, -0.35); set(f, "elbowR", -2.0, 0, -0.5);
    f.roll = -0.05; set(f, "neck", 0, 0, 0.17 + 0.04 * sin(i.t * 2)); set(f, "legL", -0.12, 0.2, 0.1); set(f, "kneeL", 0.25);
  },
  wave: (f: Frame, i: PoseInput) => { poses.idle(f, { ...i, still: 0 }); set(f, "armR", -0.2, 0, -2.5); set(f, "elbowR", 0, 0, -0.45 + 0.4 * sin(i.t * 9)); set(f, "neck", 0, 0, -0.1); },
  cheer: (f: Frame, i: PoseInput) => { const b = abs(sin(i.t * 7)); arms(f, -0.3, 2.6, -0.15); f.lift = b * 0.12 - 0.02; set(f, "kneeL", 0.35 * (1 - b)); set(f, "kneeR", 0.35 * (1 - b)); set(f, "legL", -0.17 * (1 - b)); set(f, "legR", -0.17 * (1 - b)); set(f, "neck", -0.15); f.stiff = 16; },
  sad: (f: Frame, i: PoseInput) => { breathe(f, i.t); arms(f, -0.12, 0.05, -0.12); set(f, "spine", 0.2); set(f, "neck", 0.35, 0.16 * sin(i.t * 1.8)); },
  dance: (f: Frame, i: PoseInput) => {
    const b = i.t * 7.2, s = sin(b / 2);
    f.lift = -0.05 + 0.045 * abs(sin(b / 2)); f.twist = 0.22 * s; f.roll = 0.07 * s;
    set(f, "armL", -1.2 - 0.5 * s, 0, 0.55); set(f, "armR", -1.2 + 0.5 * s, 0, -0.55); set(f, "elbowL", -1.5); set(f, "elbowR", -1.5);
    set(f, "legL", -0.22, 0, 0.12 - 0.08 * s); set(f, "legR", -0.22, 0, -0.12 - 0.08 * s); set(f, "kneeL", 0.42 + 0.22 * s); set(f, "kneeR", 0.42 - 0.22 * s);
    set(f, "neck", 0.08 * sin(b), 0, -0.12 * s); set(f, "spine", 0, -0.2 * s);
  },
  pet: (f: Frame, i: PoseInput) => { // crouch
    f.lift = -0.42; set(f, "legL", -1.75, 0, 0.12); set(f, "legR", -0.75, 0, -0.1); set(f, "kneeL", 1.95); set(f, "kneeR", 2.05); set(f, "footR", 0.55); set(f, "spine", 0.42);
    set(f, "armR", -1.15 + 0.15 * sin(i.t * 4), 0, -0.05); set(f, "elbowR", -0.3); set(f, "armL", -0.6, 0, 0.1); set(f, "elbowL", -0.9); set(f, "neck", 0.05);
  },
  phone: (f: Frame, i: PoseInput) => { poses.idle(f, { ...i, still: 0 }); set(f, "armR", -0.72, 0.2, -0.02); set(f, "elbowR", -1.45, 0, 0.15); set(f, "neck", 0.32, -0.06); },
} satisfies Record<string, (f: Frame, i: PoseInput) => void>;

export type PoseName = keyof typeof poses;

export function samplePose(name: PoseName, f: Frame, i: PoseInput) {
  for (const j of jointNames) { const a = f.joints[j]; a[0] = a[1] = a[2] = 0; }
  f.lift = f.pitch = f.roll = f.twist = 0;
  f.stiff = 10;
  poses[name](f, i);
}
