// Timeline of "Balas Dendam Mantan Tunangan" Ep1 v3 — "Dibuang di Hari Bahagia" (real 3D).
// 17 turns, 2662 frames (88.72 s), 16 shots, 2 sets (hall / corridor).
// Colour script: cold blue-grey (shots 1-14) -> warm gold (shots 15-16, the return + the line).
// Cameras: hard cuts on speaker change, smootherstep glides inside a shot, slow push-ins, DOF on eye close-ups.
// No subtitle karaoke; dialogue lives in the VO + the acting (rig talk, expr morphs, tears).
import type { LightName } from "./lights";
import { HALL, CORR, eye, type V3 } from "./layout";

export const FPS = 30;
export const D0 = 0;
export const TOTAL = 2662;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const LEADF = 2;

// ---------------- shots ----------------
export type Light = LightName;
export type SetName = "hall" | "corr";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const PLAN: [string, number, Light, SetName][] = [
  ["wide", 0, "cold", "hall"],        // A1 narration: the hall, the couple, the sign — slow push-in
  ["otsDimas", 227, "cold", "hall"],  // A2 Dimas breaks it, over Rani's shoulder
  ["eyeRani", 401, "cold", "hall"],   // A3 Rani: "Apa?" — eye close-up, shock
  ["laras", 515, "cold", "hall"],     // A4 Laras, smug, stage right
  ["dimas", 648, "cold", "hall"],     // A5 Dimas: the reason — slow push-in
  ["wideSad", 840, "cold", "hall"],   // A6 narration: Rani small under every eye
  ["mayaCorr", 1016, "cold", "corr"], // B1 Maya pulls her out — corridor, window light
  ["eyeRaniCorr", 1117, "cold", "corr"], // B2 Rani cries — eye close-up, tears
  ["mayaCorr2", 1319, "cold", "corr"],   // B3 Maya: "Dia yang rugi"
  ["raniFirm", 1400, "cold", "corr"],    // B4 the reveal — Rani firms up, window behind her
  ["otsMaya", 1643, "cold", "corr"],     // B5 Maya: "Padahal otaknya... kamu"
  ["raniCold", 1840, "cold", "corr"],    // B6 Rani: "bantuin gue satu hal" — cold
  ["mayaApa", 1942, "cold", "corr"],     // B7 Maya: "Apa?" — close-up
  ["eyeRaniB8", 1966, "cold", "corr"],   // B8 Rani: "semua file itu gue tarik" — eye close-up
  ["return", 2189, "golden", "hall"],    // C1 narration: Rani walks back in — the hall turns gold
  ["climax", 2339, "golden", "hall"],    // C2 the line + C3 narration — eye CU, slow pull-back, end card
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([ , a, light, set], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** every change of place is a 12 f cross dissolve; cuts inside one set stay hard */
const XFADE: Record<number, number> = Object.fromEntries(SHOTS.filter((s) => s.id > 1 && s.set !== SHOTS[s.id - 2].set).map((s) => [s.id, 12]));
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
// no flash, no blackout in this drama; the end card lives over the golden climax still
export const FLASH_AT = TOTAL + 100, BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
export const FLASHBACK: number[] = [], GOLD_FROM = SH.return;
export const blackoutAt = (_f: number) => 0;
/** the end card fades in over the golden climax (C3 narration runs under it) */
export const ENDCARD_F0 = 2484;

// ---------------- cameras ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const R = (deg: number) => (deg * Math.PI) / 180;
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
type RK = { f: number; pos: V3; look: V3; fov?: number; roll?: number; ease?: boolean };
/** a camera rail: framings pinned to frames, passed through with continuous velocity (non-uniform
 *  Catmull-Rom in time), so the lens never stops between phrases; `ease` = the lens settles on that key */
const rail = (ks: RK[]) => (f: number): Shot => {
  const n = ks.length, val = (k: RK) => [...k.pos, ...k.look, k.fov ?? 40, k.roll ?? 0];
  const out = (v: number[]): Shot => ({ pos: v.slice(0, 3) as V3, look: v.slice(3, 6) as V3, fov: v[6], roll: v[7] });
  if (f <= ks[0].f || n === 1) return out(val(ks[0]));
  if (f >= ks[n - 1].f) return out(val(ks[n - 1]));
  let i = 0; while (f >= ks[i + 1].f) i++;
  const a = ks[i], b = ks[i + 1], h = b.f - a.f, u = (f - a.f) / h, va = val(a), vb = val(b);
  const tan = (j: number) => { if (ks[j].ease) return val(ks[j]).map(() => 0); const p = ks[Math.max(0, j - 1)], q = ks[Math.min(n - 1, j + 1)], vp = val(p), vq = val(q); return vp.map((x, m) => (vq[m] - x) / (q.f - p.f)); };
  const ma = tan(i), mb = tan(i + 1), u2 = u * u, u3 = u2 * u;
  return out(va.map((x, m) => (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * ma[m] + (-2 * u3 + 3 * u2) * vb[m] + (u3 - u2) * h * mb[m]));
};
const S0 = (n: string) => SHOTS[SH[n] - 1].a;

const CAMS: Record<number, Key[]> = {
  [SH.wide]: [{ f: S0("wide"), s: rail([
    { f: 0, pos: [0, 1.9, 7.2], look: [0, 1.25, -2.0], fov: 50, roll: R(-1) },
    { f: 227, pos: [0, 1.85, 6.0], look: [0, 1.3, -1.8], fov: 48, roll: R(1) },
  ]) }],
  [SH.otsDimas]: [{ f: S0("otsDimas"), s: rail([
    { f: 227, pos: [-2.1, 1.75, 0.9], look: [0.75, 1.5, -1.5], fov: 44, roll: R(-2) },
    { f: 387, ease: true, pos: [-1.95, 1.7, 0.55], look: [0.75, 1.53, -1.5], fov: 42, roll: R(0) },
  ]) }],
  [SH.eyeRani]: [{ f: S0("eyeRani"), s: rail([
    { f: 401, pos: [-1.75, 1.62, 0.9], look: [-0.75, 1.56, -1.5], fov: 36, roll: R(2) },
    { f: 496, ease: true, pos: [-1.6, 1.6, 0.65], look: [-0.75, 1.56, -1.5], fov: 34, roll: R(1) },
  ]) }],
  [SH.laras]: [{ f: S0("laras"), s: rail([
    { f: 515, pos: [-2.6, 1.7, -0.2], look: [-1.9, 1.45, -2.7], fov: 44, roll: R(-2) },
    { f: 619, ease: true, pos: [-2.5, 1.68, -0.5], look: [-1.9, 1.48, -2.7], fov: 42, roll: R(0) },
  ]) }],
  [SH.dimas]: [{ f: S0("dimas"), s: rail([
    { f: 648, pos: [2.2, 1.7, 0.8], look: [0.75, 1.5, -1.5], fov: 42, roll: R(-2) },
    { f: 826, ease: true, pos: [1.9, 1.65, 0.3], look: [0.75, 1.53, -1.5], fov: 40, roll: R(1) },
  ]) }],
  [SH.wideSad]: [{ f: S0("wideSad"), s: rail([
    { f: 840, pos: [0.3, 1.75, 5.4], look: [-0.2, 1.25, -1.6], fov: 48, roll: R(1) },
    { f: 1006, ease: true, pos: [0.2, 1.7, 4.7], look: [-0.3, 1.3, -1.6], fov: 46, roll: R(-1) },
  ]) }],
  [SH.mayaCorr]: [{ f: S0("mayaCorr"), s: rail([
    { f: 1016, pos: [16.3, 1.65, 4.0], look: [16.45, 1.5, 0.5], fov: 46, roll: R(-2) },
    { f: 1100, ease: true, pos: [16.15, 1.62, 3.4], look: [16.45, 1.52, 0.5], fov: 44, roll: R(0) },
  ]) }],
  [SH.eyeRaniCorr]: [{ f: S0("eyeRaniCorr"), s: rail([
    { f: 1117, pos: [14.5, 1.62, 1.7], look: [15.55, 1.56, -0.4], fov: 36, roll: R(2) },
    { f: 1301, ease: true, pos: [14.65, 1.6, 1.45], look: [15.55, 1.56, -0.4], fov: 34, roll: R(0) },
  ]) }],
  [SH.mayaCorr2]: [{ f: S0("mayaCorr2"), s: rail([
    { f: 1319, pos: [17, 1.65, 3.2], look: [16.45, 1.5, 0.5], fov: 44, roll: R(2) },
    { f: 1400, ease: true, pos: [16.9, 1.62, 2.8], look: [16.45, 1.52, 0.5], fov: 42, roll: R(0) },
  ]) }],
  [SH.raniFirm]: [{ f: S0("raniFirm"), s: rail([
    { f: 1400, pos: [14.5, 1.62, 2.1], look: [15.55, 1.5, -0.4], fov: 42, roll: R(-2) },
    { f: 1627, ease: true, pos: [14.65, 1.6, 1.8], look: [15.55, 1.53, -0.4], fov: 40, roll: R(1) },
  ]) }],
  [SH.otsMaya]: [{ f: S0("otsMaya"), s: rail([
    { f: 1643, pos: [14.7, 1.7, 1.7], look: [16.45, 1.52, 0.5], fov: 44, roll: R(2) },
    { f: 1825, ease: true, pos: [14.85, 1.68, 1.4], look: [16.45, 1.53, 0.5], fov: 42, roll: R(0) },
  ]) }],
  [SH.raniCold]: [{ f: S0("raniCold"), s: rail([
    { f: 1840, pos: [14.55, 1.62, 2.0], look: [15.55, 1.52, -0.4], fov: 42, roll: R(-2) },
    { f: 1927, ease: true, pos: [14.7, 1.6, 1.75], look: [15.55, 1.53, -0.4], fov: 40, roll: R(0) },
  ]) }],
  [SH.mayaApa]: [{ f: S0("mayaApa"), s: rail([
    { f: 1942, pos: [17.35, 1.62, 2.5], look: [16.45, 1.56, 0.5], fov: 36, roll: R(2) },
    { f: 1966, ease: true, pos: [17.25, 1.6, 2.3], look: [16.45, 1.56, 0.5], fov: 34, roll: R(0) },
  ]) }],
  [SH.eyeRaniB8]: [{ f: S0("eyeRaniB8"), s: rail([
    { f: 1966, pos: [14.45, 1.62, 1.6], look: [15.55, 1.56, -0.4], fov: 36, roll: R(-2) },
    { f: 2174, ease: true, pos: [14.6, 1.6, 1.35], look: [15.55, 1.56, -0.4], fov: 34, roll: R(1) },
  ]) }],
  [SH.return]: [{ f: S0("return"), s: rail([
    { f: 2189, pos: [0, 1.9, 7.0], look: [0, 1.3, -1.5], fov: 50, roll: R(-1) },
    { f: 2339, ease: true, pos: [0, 1.85, 6.0], look: [-0.2, 1.35, -1.6], fov: 48, roll: R(1) },
  ]) }],
  [SH.climax]: [{ f: S0("climax"), s: rail([
    { f: 2339, pos: [-1.65, 1.62, 1.0], look: [-0.75, 1.56, -1.5], fov: 36, roll: R(2) },
    { f: 2466, ease: true, pos: [-1.8, 1.64, 1.5], look: [-0.75, 1.53, -1.5], fov: 38, roll: R(0) },
    { f: 2662, ease: true, pos: [-2.1, 1.72, 2.6], look: [-0.5, 1.38, -1.5], fov: 44, roll: R(-1) },
  ]) }],
};
/** no impact kicks in this drama: the lens never shakes (the user hates camera shake) */
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
export const zoomBlurAt = (_f: number) => 0;

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const eyesH = (p: V3) => () => eye(p);
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 401, dur: 10, cInf: 11, focus: eyesH(HALL.RANI) },
  { f: 515, dur: 10, cInf: 0 },
  { f: 648, dur: 10, cInf: 6, focus: eyesH(HALL.DIMAS) },
  { f: 840, dur: 10, cInf: 0 },
  { f: 1117, dur: 10, cInf: 12, focus: eyesH(CORR.RANI) },
  { f: 1319, dur: 10, cInf: 0 },
  { f: 1400, dur: 10, cInf: 6, focus: eyesH(CORR.RANI) },
  { f: 1643, dur: 10, cInf: 0 },
  { f: 1942, dur: 8, cInf: 11, focus: eyesH(CORR.MAYA) },
  { f: 1966, dur: 10, cInf: 12, focus: eyesH(CORR.RANI) },
  { f: 2189, dur: 10, cInf: 0 },
  { f: 2339, dur: 10, cInf: 12, focus: eyesH(HALL.RANI) },
  { f: 2484, dur: 12, cInf: 4 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** light pool per shot (world centre + radius): the subject sits in it, the frame edges fall to ~0.55 */
export const POOL: Record<number, [number, number, number, number]> = {
  [SH.wide]: [0, 1.2, -1.5, 3.4], [SH.otsDimas]: [0.75, 1.2, -1.5, 2.2], [SH.eyeRani]: [-0.75, 1.4, -1.5, 1.8],
  [SH.laras]: [-1.9, 1.2, -2.7, 2.0], [SH.dimas]: [0.75, 1.2, -1.5, 2.2], [SH.wideSad]: [0, 1.2, -1.6, 3.2],
  [SH.mayaCorr]: [16.45, 1.2, 0.5, 2.2], [SH.eyeRaniCorr]: [15.55, 1.4, -0.4, 1.8], [SH.mayaCorr2]: [16.45, 1.2, 0.5, 2.2],
  [SH.raniFirm]: [15.55, 1.2, -0.4, 2.0], [SH.otsMaya]: [16.45, 1.2, 0.5, 2.2], [SH.raniCold]: [15.55, 1.2, -0.4, 2.0],
  [SH.mayaApa]: [16.45, 1.4, 0.5, 1.8], [SH.eyeRaniB8]: [15.55, 1.4, -0.4, 1.8],
  [SH.return]: [0, 1.2, -1.5, 3.4], [SH.climax]: [-0.75, 1.3, -1.5, 2.0],
};
