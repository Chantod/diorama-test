// Timeline & camera grammar for "Drama Otak Part 1 — Versi Antigravity"
// ("Udah 5 Tahun, Sayang Kalau Putus", Sunk Cost Fallacy).
// Timings LOCKED to the real Antigravity VO (92.594 s = 2778 frames @ 30 fps):
// script-drama-otak-part1-antigravity.json + words-drama-otak-part1-antigravity.json
// + narasi-drama-otak-part1-antigravity.mp3 (final mix: VO + room tone + ducked piano).
// Edit is TOTALLY different from v1-v6: no 17 close-up alternation, no karaoke
// colour, no end card — one 3D cafe terrace, gliding long takes, whip-pan /
// fly-through-window / crossfade scene changes, dutch tilt only at drama,
// DOF on ~1/3 of shots, day -> golden (flashback) -> night (P4).
export const FPS = 30;
export const TOTAL = 2778;
export const FLASH_AT = 122; // 4-frame white flash right as "5 tahun." (2nd) finishes (f=121)

export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type Zone = "cafe" | "flashback";
export type ShotDef = { id: number; a: number; b: number; light: Light; zone: Zone };

export const ZONE_X: Record<Zone, number> = {
  cafe: 0,
  flashback: 60,
};

// Shot boundaries locked to the REAL VO line timings (frames):
// P1 0-304 | P2a 322-430 | P2b 446-486 | P2c 506-549 | P2d 561-772 | P2e 793-855
// P2f 867-940 | P2g 966-1106 | P2h 1130-1391 | P2i 1410-1531 | P3a 1546-1718
// P3b 1735-1835 | P3c 1853-1937 | P3d 1954-2038 | P4 2055-2452 | P5 2474-2770
// Key words: "5 tahun."(2nd) 91-121 | "selingkuh." 576 | "Putus" 1081 | "putus." 1288 | "modal." 2307-2324
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 238, light: "day", zone: "cafe" },        // P1 hook: wide 3/4 aerial town -> glide down to terrace, punch "Lima tahun"
  { id: 2, a: 238, b: 430, light: "day", zone: "cafe" },      // P1 tail + P2a: crane down + orbit 90 deg to 3/4 Rani-Maya
  { id: 3, a: 430, b: 561, light: "day", zone: "cafe" },      // P2b-P2c: ONE long take, slow push-in + arc 30 deg around table, no cut
  { id: 4, a: 561, b: 793, light: "day", zone: "cafe" },      // P2d "Ketahuan selingkuh": whip pan to Rani + dutch tilt 4 deg + kick
  { id: 5, a: 793, b: 1130, light: "day", zone: "cafe" },     // P2e-P2g: glide to Maya, DOF on (Rani blurred foreground), push 0.6%/f on "Putus"
  { id: 6, a: 1130, b: 1410, light: "day", zone: "cafe" },    // P2h klimaks: LONGEST hold + slow push-in + roll back 4 deg
  { id: 7, a: 1410, b: 1546, light: "day", zone: "cafe" },    // P2i: pull-back wide, both, warm light pool
  { id: 8, a: 1546, b: 1735, light: "golden", zone: "flashback" }, // P3a: fly-through window -> sepia street, follow Dimas walking
  { id: 9, a: 1735, b: 2055, light: "golden", zone: "flashback" }, // P3b-P3d: low 3/4, Dimas on sidewalk, Rani in doorway, DOF on
  { id: 10, a: 2055, b: 2324, light: "night", zone: "cafe" }, // P4 "Itu modal": crane up + reveal coin stack + hourglass on table
  { id: 11, a: 2324, b: 2474, light: "night", zone: "cafe" }, // P4 cont: orbit 180 deg around table + push-in to Rani's face
  { id: 12, a: 2474, b: TOTAL, light: "night", zone: "cafe" }, // P5: crane-out on a curved path to wide town, ends on last word
];

export const XFADE: Record<number, number> = { 8: 8, 10: 8 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const smoother = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------------- story state helpers ----------------

/** Dimas walking along the flashback sidewalk during Shot 8 (f=1546..1696) */
export const dimasWalkAt = (f: number): number => smoother((f - 1546) / 150);

/** Coin stack + hourglass scale-in on the table during Shot 10 (f=2099..2139) */
export const propsRevealAt = (f: number): number => smoother((f - 2099) / 40);

// ---------------- camera grammar ----------------
export type CamState = { pos: V3; look: V3; fov: number; roll: number };
type Key = { f: number; dur?: number; s: (f: number) => CamState };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const camLerp = (a: CamState, b: CamState, t: number): CamState => ({
  pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll, b.roll, t),
});

const dolly = (pos: V3, look: V3, k: number, opt: { fov?: number; roll?: number } = {}): CamState => ({
  pos: lerp3(pos, look, k), look, fov: opt.fov ?? 42, roll: opt.roll ?? 0,
});
const pushK = (f: number, f0: number, rate = 0.0020) => rate * Math.max(0, f - f0);

// Cafe geography (world.ts): round table centre (0, 0.68, 0.9) r=0.75;
// Rani seated (-0.72, 0.38, 1.5) face y~1.25; Maya seated (0.72, 0.38, 0.3) face y~1.28.
// Flashback (x=60): Dimas on sidewalk ~(60.2, 0, 0.6), Rani in doorway (61.5, 0, -1.4).
const CAM_KEYS: Record<number, Key[]> = {
  // 1: Hook — wide 3/4 aerial town -> glide down to the terrace (punch "Lima tahun" f=91)
  1: [
    { f: 0, s: (f) => dolly([1.8, 4.2, 10.5], [0, 1.15, 0.9], pushK(f, 0, 0.0020), { fov: 47 }) },
    { f: 122, dur: 92, s: (f) => dolly([1.2, 2.7, 8.4], [0, 1.2, 0.9], pushK(f, 122, 0.0020), { fov: 45 }) },
  ],
  // 2: Crane down + orbit 90 deg to 3/4 Rani-Maya
  2: [
    { f: 238, s: (f) => dolly([1.2, 2.7, 8.4], [0, 1.2, 0.9], pushK(f, 238, 0.0020), { fov: 45 }) },
    { f: 303, dur: 88, s: (f) => dolly([-4.8, 1.9, 4.8], [0, 1.3, 0.9], pushK(f, 303, 0.0020), { fov: 44, roll: -0.02 }) },
  ],
  // 3: ONE long take — slow push-in + arc ~30 deg around the table, no cut
  3: [
    { f: 430, s: (f) => dolly([-4.8, 1.9, 4.8], [0, 1.3, 0.9], pushK(f, 430, 0.0018), { fov: 44, roll: -0.02 }) },
    { f: 464, dur: 85, s: (f) => dolly([-2.3, 1.8, 6.3], [0, 1.3, 0.9], pushK(f, 464, 0.0020), { fov: 43, roll: 0.01 }) },
  ],
  // 4: Whip pan to Rani + dutch tilt 4 deg (roll 0.07), kick at "selingkuh" f=604
  4: [
    { f: 561, s: (f) => dolly([-2.3, 1.8, 6.3], [0, 1.3, 0.9], pushK(f, 561, 0.0020), { fov: 43, roll: 0.01 }) },
    { f: 566, dur: 12, s: (f) => dolly([-2.7, 1.7, 4.3], [-0.72, 1.25, 1.5], pushK(f, 566, 0.0022), { fov: 42, roll: 0.07 }) },
    { f: 646, dur: 46, s: (f) => dolly([-2.5, 1.68, 4.1], [-0.72, 1.25, 1.5], pushK(f, 646, 0.0020), { fov: 42, roll: 0.07 }) },
  ],
  // 5: Glide to Maya, DOF on; push 0.6%/f punch at "Putus" f=1006 (piecewise pushK, continuous)
  5: [
    { f: 793, s: (f) => dolly([-2.5, 1.68, 4.1], [-0.72, 1.25, 1.5], pushK(f, 793, 0.0020), { fov: 42, roll: 0.06 }) },
    {
      f: 840, dur: 42,
      s: (f) => {
        const pk = 0.002 * Math.min(Math.max(0, f - 840), 241) + 0.006 * Math.max(0, f - 1081);
        return dolly([2.3, 1.75, 4.5], [0.72, 1.28, 0.3], pk, { fov: 42, roll: 0.04 });
      },
    },
  ],
  // 6: LONGEST hold on Rani — settle glide 24f, then slow push-in + roll back 4 deg over 40f
  6: [
    { f: 1130, s: (f) => dolly([2.3, 1.75, 4.5], [0.72, 1.28, 0.3], pushK(f, 1130, 0.0020), { fov: 42, roll: 0.07 }) },
    {
      f: 1140, dur: 24,
      s: (f) => {
        const pk = 0.0018 * Math.min(Math.max(0, f - 1164), 35) + 0.001 * Math.max(0, f - 1200);
        const roll = f < 1165 ? 0.07 : 0.07 * (1 - smoother((f - 1165) / 40));
        return dolly([-2.2, 1.7, 4.6], [-0.72, 1.25, 1.5], pk, { fov: 42, roll });
      },
    },
  ],
  // 7: Pull-back wide, both at the table, warm light pool
  7: [
    { f: 1410, s: (f) => dolly([-2.2, 1.7, 4.6], [-0.72, 1.25, 1.5], pushK(f, 1410, 0.0020), { fov: 42 }) },
    { f: 1439, dur: 46, s: (f) => dolly([0.6, 2.3, 8.0], [0, 1.3, 0.9], pushK(f, 1439, -0.0015), { fov: 44 }) },
  ],
  // 8: Fly-through window -> sepia street, follow Dimas walking (window frame at x~60.9, z=-0.6)
  8: [
    { f: 1546, s: (f) => dolly([58.0, 1.95, -1.6], [60.3, 1.5, 0.6], pushK(f, 1546, 0.0020), { fov: 44 }) },
    { f: 1572, dur: 60, s: (f) => dolly([61.4, 1.85, 3.6], [60.4, 1.45, 0.6], pushK(f, 1572, 0.0020), { fov: 43, roll: 0.01 }) },
    { f: 1661, dur: 40, s: (f) => dolly([61.0, 1.8, 4.6], [60.5, 1.45, 0.6], pushK(f, 1661, 0.0020), { fov: 43 }) },
  ],
  // 9: Low 3/4 — Dimas on the sidewalk, Rani in the doorway, DOF on
  9: [
    { f: 1735, s: (f) => dolly([59.2, 1.55, 4.6], [60.6, 1.45, -0.4], pushK(f, 1735, 0.0018), { fov: 43, roll: -0.01 }) },
    { f: 1845, dur: 46, s: (f) => dolly([59.6, 1.5, 4.0], [60.6, 1.45, -0.4], pushK(f, 1845, 0.0020), { fov: 42 }) },
  ],
  // 10: Crane up + reveal coin stack / hourglass on the table, night blue-violet
  10: [
    { f: 2055, s: (f) => dolly([0.6, 2.3, 8.0], [0, 1.3, 0.9], pushK(f, 2055, 0.0020), { fov: 44 }) },
    { f: 2099, dur: 56, s: (f) => dolly([0.9, 3.6, 7.2], [0, 1.0, 0.9], pushK(f, 2099, 0.0015), { fov: 43 }) },
  ],
  // 11: Orbit ~180 deg around the table (over the back wall) + push-in to Rani's face
  11: [
    { f: 2324, s: (f) => dolly([0.9, 3.6, 7.2], [0, 1.0, 0.9], pushK(f, 2324, 0.0015), { fov: 43 }) },
    { f: 2365, dur: 45, s: (f) => dolly([4.8, 3.0, 6.0], [0, 1.1, 0.9], pushK(f, 2365, 0.0018), { fov: 43, roll: -0.02 }) },
    { f: 2415, dur: 59, s: (f) => dolly([-1.2, 4.8, -3.8], [-0.5, 1.2, 1.3], pushK(f, 2415, 0.0020), { fov: 45, roll: 0 }) },
  ],
  // 12: Crane-out on a curved path away from the cafe to a wide town shot, ends on the last word
  12: [
    { f: 2474, s: (f) => dolly([-1.2, 4.8, -3.8], [-0.5, 1.2, 1.3], pushK(f, 2474, 0.0015), { fov: 45 }) },
    { f: 2545, dur: 35, s: (f) => dolly([3.0, 7.5, 7.5], [0, 1.0, 0.5], pushK(f, 2545, -0.0012), { fov: 46, roll: 0.01 }) },
    { f: 2580, dur: 60, s: (f) => dolly([9.5, 12.5, 20.5], [0, 0.6, 0.5], pushK(f, 2580, -0.0010), { fov: 48 }) },
  ],
};

// Impact flip-shakes decaying over 7 frames (0-3 frames ahead of trigger word)
const KICKS: { f: number; deg: number }[] = [
  { f: 91, deg: 2.0 },    // Punch "5 tahun" (2nd, f=91)
  { f: 576, deg: 1.8 },   // "selingkuh." (P2d, f=576)
  { f: 1081, deg: 2.2 },  // "Putus" (P2g, f=1081)
  { f: 1288, deg: 1.6 },  // "putus." (P2h, f=1288)
  { f: 2307, deg: 2.0 },  // "modal." (P4, f=2307)
];

export const camAt = (id: number, f: number): CamState => {
  const keys = CAM_KEYS[id] ?? CAM_KEYS[1];
  let cur = keys[0].s(f);
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], d = k.dur ?? 0;
    if (f >= k.f) {
      const next = k.s(f);
      cur = d > 0 && f < k.f + d ? camLerp(cur, next, smoother((f - k.f) / d)) : next;
    }
  }
  for (const k of KICKS) {
    if (f >= k.f && f < k.f + 7) {
      const u = f - k.f;
      const amp = ((k.deg * Math.PI) / 180) * Math.pow(0.65, u) * (u % 2 === 0 ? 1 : -1);
      cur = { ...cur, roll: cur.roll + amp };
    }
  }
  return cur;
};

// ---------------- thin-lens DOF table ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const DOFS: Dof[] = [
  { f: 0, cInf: 8, focus: () => [0, 1.2, 0.9] },            // S1: table in focus
  { f: 238, cInf: 0 },
  { f: 430, cInf: 0 },
  { f: 561, cInf: 0 },
  { f: 793, cInf: 12, focus: () => [0.72, 1.28, 0.3] },    // S5: Maya's eyes (Rani blurred foreground)
  { f: 1130, cInf: 10, focus: () => [-0.72, 1.25, 1.5] },  // S6: Rani's eyes
  { f: 1410, cInf: 0 },
  { f: 1546, cInf: 0 },
  { f: 1735, cInf: 11, focus: () => [60.2, 1.5, 0.6] },    // S9: Dimas
  { f: 2055, cInf: 10, focus: () => [0, 1.0, 0.9] },        // S10: coin stack / hourglass on table
  { f: 2324, cInf: 12, focus: () => [-0.72, 1.25, 1.5] },  // S11: Rani's eyes
  { f: 2474, cInf: 0 },
];

export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  let cur = DOFS[0];
  for (let i = 1; i < DOFS.length; i++) {
    const d = DOFS[i];
    if (f >= d.f) {
      if (d.dur && f < d.f + d.dur) {
        return { cInf: lerp(cur.cInf, d.cInf, smooth((f - d.f) / d.dur)), focus: d.focus ?? cur.focus };
      }
      cur = d;
    }
  }
  return { cInf: cur.cInf, focus: cur.focus };
};
