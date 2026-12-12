// Timeline of Drama Otak Part 1 — CARTOON 3D toon/ink ("Udah 5 Tahun, Sayang Kalau Putus").
// Shots are anchored to WORDS of the narration (stories/drama-otak-part1/voice/words.json):
// B(beat, word) finds a word inside one script line, so re-making words.json from the real recording
// re-times the film. Camera grammar follows references/motion-camera.md: every phrase's picture lands
// ON its word, one framing per speaker (close-up bergantian + two-shot seperti v2-v5), glides 18-40 f,
// hard cut only for big reframes; the flashback (P3) dissolves in/out with a sepia grade (warm=1).
// Beats 1..16 = 16 giliran (N1 M1 R1 M2 R2 M3 R3 M4 R4 M5 N2 D1 R5 N3 N4 N5).
import type { LightName } from "./lights";
import WORDS from "../../../stories/drama-otak-part1/voice/words.json";
import { V3, SetName } from "./layout";
export type { V3 } from "./layout";

export const FPS = 30;
export const D0 = 0;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- words ----------------
type Word = { w: string; s: number; e: number; beat: number };
const words = WORDS as Word[];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
const find = (beat: number, text: string, k: number) => {
  const n = norm(text);
  let c = 0;
  for (const w of words) if (w.beat === beat && norm(w.w) === n && ++c === k) return w;
  throw new Error(`story.ts: word "${text}" #${k} not in line ${beat} of words.json`);
};
/** frame where the k-th occurrence of `text` inside script line `beat` begins / ends */
export const B = (beat: number, text: string, k = 1) => Math.round(find(beat, text, k).s * FPS);
export const BE = (beat: number, text: string, k = 1) => Math.round(find(beat, text, k).e * FPS);
/** compatibility with the template: the k-th occurrence anywhere */
export const W = (text: string, k = 1) => {
  const n = norm(text);
  let c = 0;
  for (const w of words) if (norm(w.w) === n && ++c === k) return Math.round(w.s * FPS);
  throw new Error(`story.ts: word "${text}" #${k} not in words.json`);
};
export const LEADF = 2;
/** mouth opening 0..1 while line `beat` is being spoken (about one flap per syllable, 0.17 s) */
export const talkAt = (beat: number, f: number) => {
  const t = f / FPS;
  for (const w of words) if (w.beat === beat && t >= w.s && t < w.e) { const n = Math.max(1, Math.round((w.e - w.s) / 0.17)); return Math.abs(Math.sin(Math.PI * ((t - w.s) / (w.e - w.s)) * n)); }
  return 0;
};
/** frames where each word of line `beat` starts (the talk drive keys head nods and tilts on them) */
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
/** first / last frame of a beat (turn) */
export const beatStart = (beat: number) => Math.round(words.filter((w) => w.beat === beat)[0].s * FPS);
export const beatEnd = (beat: number) => { const ws = words.filter((w) => w.beat === beat); return Math.round(ws[ws.length - 1].e * FPS); };
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
/** end card holds 10 f past the last word (template tail) */
export const TOTAL = VOICE_END + 10;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;

// ---------------- turns (for Bridge bubbles + log) ----------------
export type Turn = { beat: number; who: "Narasi" | "Rani" | "Maya" | "Dimas"; text: string };
export const TURNS: Turn[] = [
  { beat: 1, who: "Narasi", text: "Rani udah lima tahun pacaran sama Dimas. Lima tahun. Dan tiap minggu, ada aja yang bikin dia nangis. Sore itu, Rani cerita ke Maya." },
  { beat: 2, who: "Maya", text: "Ran... cerita dong. Kenapa lo nangis lagi?" },
  { beat: 3, who: "Rani", text: "Dimas selingkuh lagi, May." },
  { beat: 4, who: "Maya", text: "Dia ngapain lagi?" },
  { beat: 5, who: "Rani", text: "Ketahuan selingkuh. Terus janji, terus ngulangin lagi." },
  { beat: 6, who: "Maya", text: "Hah? Terus lo apain?" },
  { beat: 7, who: "Rani", text: "Gue yang minta maaf duluan." },
  { beat: 8, who: "Maya", text: "Lo yang disakitin, lo yang minta maaf? Dengerin gue. Putus aja, Ran." },
  { beat: 9, who: "Rani", text: "Udah lima tahun, May, lima tahun bareng-bareng. Sayang banget kalau putus, gue nggak bisa ninggalin dia." },
  { beat: 10, who: "Maya", text: "Gue sayang sama lo, Ran. Makanya gue ngomong." },
  { beat: 11, who: "Narasi", text: "Dan ini bukan pertama kalinya. Tiap ketahuan, Dimas selalu bilang hal yang sama." },
  { beat: 12, who: "Dimas", text: "Maaf ya, aku janji nggak bakal ngulangin lagi." },
  { beat: 13, who: "Rani", text: "Iya, aku percaya sama dia." },
  { beat: 14, who: "Narasi", text: "Padahal ujungnya selalu sama." },
  { beat: 15, who: "Narasi", text: "Kenapa Rani nggak bisa pergi, padahal dia tahu ini nyakitin? Karena buat Rani, lima tahun itu bukan cuma waktu. Itu modal. Waktu, tenaga, air mata, semuanya udah keluar." },
  { beat: 16, who: "Narasi", text: "Tapi kenapa sih, orang yang udah jelas-jelas disakitin malah nggak bisa pergi? Jawabannya ada di otak lo, dan angkanya bikin kaget. Lanjut part dua." },
];
// P4 cards land ON their words; the "LIMA TAHUN ITU MODAL" banner lands on "modal"
export const CARD_WAKTU = L(15, "Waktu"), CARD_TENAGA = L(15, "tenaga"), CARD_AIRMATA = L(15, "air"), CARD_MODAL = L(15, "modal");
// end card (full-screen PART 2 SEGERA) fades in over the last 45 f of the narration
export const ENDCARD_AT = VOICE_END - 45;

// ---------------- shots ----------------
export type ShotDef = { id: number; a: number; b: number; light: LightName; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName };
export type Light = LightName;
// shot starts: 2 f before the turn starts (the cut lands just before the line); P1 starts at 0
const S = (beat: number) => (beat === 1 ? 0 : beatStart(beat) - 2);
const PLAN: [string, number, LightName, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["wide", S(1), "day", "cafe", { sunAz: 150, sunEl: 35 }],      // P1: two-shot Rani + Maya, narasi
  ["maya1", S(2), "day", "cafe"],                                // M1
  ["rani1", S(3), "day", "cafe"],                                // R1
  ["maya2", S(4), "day", "cafe"],                                // M2
  ["rani2", S(5), "day", "cafe"],                                // R2
  ["maya3", S(6), "day", "cafe"],                                // M3
  ["rani3", S(7), "day", "cafe"],                                // R3
  ["maya4", S(8), "day", "cafe"],                                // M4 — "Putus aja, Ran."
  ["rani4", S(9), "day", "cafe"],                                // R4 — kalimat kunci, paling panjang
  ["maya5", S(10), "day", "cafe"],                               // M5
  ["flash1", S(11), "golden", "flash", { sunAz: 150, sunEl: 10 }], // P3 kilas balik sepia: wide
  ["dimas", S(12), "golden", "flash", { sunAz: 150, sunEl: 10 }],  // D1 memohon
  ["rani5", S(13), "golden", "flash", { sunAz: 150, sunEl: 10 }],  // R5 percaya
  ["flash2", S(14), "golden", "flash", { sunAz: 150, sunEl: 10 }], // N3 wide sepia
  ["cards", S(15), "day", "cafe"],                               // P4: Rani sendiri + kartu modal
  ["hook", S(16), "day", "cafe"],                                // P5: hook + end card
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, sun], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(sun ?? {}) }));
/** no white flash in this film */
export const FLASH_AT = TOTAL + 100;
export const BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
/** colour script: the flashback (shots 11-14) is sepia (warm=1 in Bridge); the hook gets a faint golden lift */
export const FLASHBACK: number[] = [SH.flash1, SH.dimas, SH.rani5, SH.flash2];
export const GOLD_FROM = SH.hook;
/** dialogue cuts inside one set are hard cuts; only the flashback in/out dissolves (12 f) */
export const NODIP = SHOTS.filter((s) => s.id !== SH.flash1 && s.id !== SH.cards).map((s) => s.id);
export const XFADE: Record<number, number> = { [SH.flash1]: 12, [SH.cards]: 12 };
export const blackoutAt = (_f: number) => 0;
/** no foreground framing objects in this film (the table does that job in-world) */
export const FOREGROUND: { kit: string; pos: V3; yaw?: number; s?: number; a: number; b: number }[] = [];
/** light pool per shot (look_gap.md fix 1): world centre [x, y, z] + radius (m). The subject sits in it, the frame edges fall to ~0.55 */
export const POOL: Record<number, [number, number, number, number]> = {
  [SH.wide]: [0, 1.2, 0.1, 2.8], [SH.maya1]: [0.62, 1.3, 0.05, 1.7], [SH.rani1]: [-0.62, 1.3, 0.05, 1.7],
  [SH.maya2]: [0.62, 1.3, 0.05, 1.7], [SH.rani2]: [-0.62, 1.3, 0.05, 1.7], [SH.maya3]: [0.62, 1.3, 0.05, 1.7],
  [SH.rani3]: [-0.62, 1.3, 0.05, 1.7], [SH.maya4]: [0.62, 1.3, 0.05, 1.7], [SH.rani4]: [-0.62, 1.3, 0.05, 1.9],
  [SH.maya5]: [0.62, 1.3, 0.05, 1.7], [SH.flash1]: [0, 1.2, 0.1, 2.8], [SH.dimas]: [0.62, 1.3, 0.05, 1.7],
  [SH.rani5]: [-0.62, 1.3, 0.05, 1.7], [SH.flash2]: [0, 1.2, 0.1, 2.8], [SH.cards]: [-0.45, 1.2, 0.1, 2.4],
  [SH.hook]: [0, 1.2, 0.1, 2.8],
};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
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
// one framing per shot: a slow push-in (0.15-0.3 m) over the shot, never a static hold.
// Rani sits screen-left (-0.62), Maya/Dimas screen-right (+0.62); the table (z 0.9) is foreground.
const CU_RANI: (f: number) => Shot = (f) => {
  const s = SHOTS[SH.rani1 - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  return { pos: [-0.62, 1.28 - 0.05 * u, 3.3 - 0.35 * u], look: [-0.62, 1.0, 0.05] };
};
const CU_MAYA: (f: number) => Shot = (f) => {
  const s = SHOTS[SH.maya1 - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  return { pos: [0.62, 1.28 - 0.05 * u, 3.3 - 0.35 * u], look: [0.62, 1.0, 0.05] };
};
const CU_DIMAS: (f: number) => Shot = (f) => {
  const s = SHOTS[SH.dimas - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  return { pos: [0.62, 1.36 - 0.06 * u, 2.25 - 0.3 * u], look: [0.62, 1.22, 0.05] };
};
const CU_RANI5: (f: number) => Shot = (f) => {
  const s = SHOTS[SH.rani5 - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  return { pos: [-0.62, 1.36 - 0.06 * u, 2.25 - 0.3 * u], look: [-0.62, 1.22, 0.05] };
};
const CAM: Record<number, Key[]> = {
  [SH.wide]: [{ f: 0, s: (f) => { const s = SHOTS[0], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)); return { pos: [0, 1.55 - 0.07 * u, 4.7 - 0.3 * u], look: [0, 1.05, 0.1] }; } }],
  [SH.maya1]: [{ f: 0, s: CU_MAYA }],
  [SH.rani1]: [{ f: 0, s: CU_RANI }],
  [SH.maya2]: [{ f: 0, s: CU_MAYA }],
  [SH.rani2]: [{ f: 0, s: CU_RANI }],
  [SH.maya3]: [{ f: 0, s: CU_MAYA }],
  [SH.rani3]: [{ f: 0, s: CU_RANI }],
  [SH.maya4]: [{ f: 0, s: (f) => { const s = SHOTS[SH.maya4 - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)); return { pos: [0.62, 1.28 - 0.05 * u, 3.2 - 0.3 * u], look: [0.62, 1.0, 0.05] }; } }],
  [SH.rani4]: [{ f: 0, s: (f) => { const s = SHOTS[SH.rani4 - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)); return { pos: [-0.62, 1.3 - 0.06 * u, 3.35 - 0.35 * u], look: [-0.62, 0.98, 0.05] }; } }],
  [SH.maya5]: [{ f: 0, s: CU_MAYA }],
  [SH.flash1]: [{ f: 0, s: (f) => { const s = SHOTS[SH.flash1 - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)); return { pos: [0.45, 1.58 - 0.05 * u, 4.9 - 0.25 * u], look: [0, 1.05, 0.1] }; } }],
  [SH.dimas]: [{ f: 0, s: CU_DIMAS }],
  [SH.rani5]: [{ f: 0, s: CU_RANI5 }],
  [SH.flash2]: [{ f: 0, s: (f) => { const s = SHOTS[SH.flash2 - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)); return { pos: [0.45, 1.55 - 0.05 * u, 3.85 - 0.2 * u], look: [0, 1.05, 0.1] }; } }],
  [SH.cards]: [{ f: 0, s: (f) => { const s = SHOTS[SH.cards - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)); return { pos: [-0.1, 1.5 - 0.06 * u, 4.0 - 0.3 * u], look: [-0.42, 1.12, 0.1] }; } }],
  [SH.hook]: [{ f: 0, s: (f) => { const s = SHOTS[SH.hook - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)); return { pos: [0, 1.55 - 0.08 * u, 4.7 - 0.4 * u], look: [0, 1.05, 0.1] }; } }],
};
export const camAt = (id: number, f: number): Cam => run(CAM[id], f);
/** thin-lens focus: the speaker's face per shot (default: the look target) */
const FACE: Record<number, V3> = {
  [SH.wide]: [0, 1.25, 0.05], [SH.maya1]: [0.62, 1.28, 0.05], [SH.rani1]: [-0.62, 1.28, 0.05],
  [SH.maya2]: [0.62, 1.28, 0.05], [SH.rani2]: [-0.62, 1.28, 0.05], [SH.maya3]: [0.62, 1.28, 0.05],
  [SH.rani3]: [-0.62, 1.28, 0.05], [SH.maya4]: [0.62, 1.28, 0.05], [SH.rani4]: [-0.62, 1.28, 0.05],
  [SH.maya5]: [0.62, 1.28, 0.05], [SH.flash1]: [0, 1.25, 0.05], [SH.dimas]: [0.62, 1.28, 0.05],
  [SH.rani5]: [-0.62, 1.28, 0.05], [SH.flash2]: [0, 1.25, 0.05], [SH.cards]: [-0.62, 1.28, 0.05],
  [SH.hook]: [0, 1.25, 0.05],
};
const CINF: Record<number, number> = {
  [SH.wide]: 8, [SH.maya1]: 12, [SH.rani1]: 12, [SH.maya2]: 12, [SH.rani2]: 12, [SH.maya3]: 12,
  [SH.rani3]: 12, [SH.maya4]: 12, [SH.rani4]: 13, [SH.maya5]: 12, [SH.flash1]: 8, [SH.dimas]: 12,
  [SH.rani5]: 12, [SH.flash2]: 8, [SH.cards]: 10, [SH.hook]: 8,
};
export const dofAt = (f: number) => {
  const id = shotAt(f).id;
  return { focus: (_f: number) => FACE[id], cInf: CINF[id] ?? 8 };
};
/** no zoom-blur moments in this film (the sepia/gold colour script rides on the ZoomBlur uniforms instead) */
export const zoomBlurAt = (_f: number) => 0;
