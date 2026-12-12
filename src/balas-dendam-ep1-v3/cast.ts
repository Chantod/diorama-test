// Cast for Balas Dendam Ep1 v3: lit flat toon sprites in the 3D hall / corridor.
// Pool / Actor / Fx are the cartoon-3d-short (rail) sprite classes, verbatim in behaviour:
// every frame each character asks for a drawing (key + draw call); the pool keeps one canvas per distinct drawing.
// Acting comes from rig.ts (springs, talk beats, expr morphs) — not from canned curves.
// Tears (Rani) and Laras's gold necklace are drawn on top of the card in the same canvas, so they are
// ONE colour / ONE style by construction (v2 defect 2: two tears of two colours — impossible here).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxContact, fxShadow, headBlob, type Outfit, type Expr, type FrontOpts, type SideOpts } from "./toon";
import { rigPose, type Beat, type Word } from "./rig";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { FPS, SHOTS } from "./story";
import { wordsOf } from "./story-data";
import { HALL, CORR, type V3 } from "./layout";
import type { LightName } from "./lights";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (glow, dust) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; add: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.add = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.6, 1.6) });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(mode: "cut" | "soft" | "add", tint = 1) {
    this.mesh.material = mode === "soft" ? this.soft : mode === "add" ? this.add : this.mat;
    this.mat.color.setScalar(tint);
    this.add.color.setScalar(1.6 * Math.max(1, tint));
  }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.add.map = t; this.mesh.renderOrder = this.mesh.material === this.add ? 2 : 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
  sy?: number;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number;
  flat?: boolean; rot?: number; mode?: "cut" | "soft" | "add"; tint?: number; wallYaw?: number };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3; fov?: number };
export type Stage = { places: Place[]; fx: FxPlace[] };

const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightName = "cold";
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

export type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean },
  fo: FrontOpts, so: SideOpts, scale = 1, dark = 0, post?: (p: Pen, side: boolean) => void): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = (who.i % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const dk = q(dark, 20), key = (view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`) + (dk ? `|d${dk}` : "");
  const draw = (p: Pen) => {
    if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2);
    if (post) post(p, view.side);
    if (dk) { const g = p.g; g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(14,10,24,${dk})`; g.fillRect(0, 0, 600, 1000); g.restore(); }
  };
  return { key, x, y, z, scale, mirror, draw, size: [w, h, k] };
};

const CONTACT: Record<LightName, [number, number, number]> = {
  day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.13, 0.24], cold: [0.16, 0.17, 0.28],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.075, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.08, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- the cast ----------------
const SKIN = "#C98A5B"; // sawo matang, same as v2 / Drama Otak — the cast's skin, locked across versions
export const RANI: Outfit = { jacket: "#d9a441", pants: "#3b5b9a", boots: "#5a3b2a", hat: "hair", hair: "#17120e", hairdo: "braid", skin: SKIN };
export const DIMAS: Outfit = { jacket: "#2e2e34", pants: "#2e2e34", boots: "#1c1c20", tie: "#7a1f2b", buttons: "#e8e4da", hat: "hair", hair: "#17120e", hairTop: 0.3, skin: SKIN, watch: true };
export const LARAS: Outfit = { jacket: "#7a1f2b", dress: "#7a1f2b", pants: "#4a1520", boots: "#3a1a1e", hat: "hair", hair: "#17120e", hairdo: "braid", skin: SKIN };
export const MAYA: Outfit = { jacket: "#a8d8b9", pants: "#3b3f52", boots: "#5a3b2a", glasses: true, hat: "hair", hair: "#17120e", hairTop: 0.5, skin: SKIN };
const GUEST_OUTFITS: Outfit[] = [
  { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1c1c20", tie: "#3a3a44", hat: "hair", hair: "#3a2a1a", skin: SKIN },
  { jacket: "#4a3a2a", pants: "#3a2f28", boots: "#2a1f18", hat: "hair", hair: "#17120e", skin: "#e8c39a" },
  { jacket: "#5a4a6a", dress: "#5a4a6a", pants: "#3a2f44", boots: "#2a2233", hat: "hair", hair: "#2a1a12", hairdo: "bun", skin: "#d9a986" },
  { jacket: "#3a4a3a", pants: "#2e2e34", boots: "#1c1c20", glasses: true, hat: "hair", hair: "#6a6a6a", skin: SKIN },
  { jacket: "#33303a", pants: "#33303a", boots: "#1c1c20", hat: "hair", hair: "#17120e", skin: "#e8c39a" },
  { jacket: "#6a3a3a", dress: "#6a3a3a", pants: "#452626", boots: "#2a1a1a", hat: "hair", hair: "#3a2a1a", hairdo: "bun", skin: "#d9a986" },
];
const WHO = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
const RANI_W = WHO(2, RANI, "rani"), DIMAS_W = WHO(3, DIMAS, "dimas"), LARAS_W = WHO(4, LARAS, "laras"), MAYA_W = WHO(5, MAYA, "maya");

// expression arcs (frame, expr, morph dur): the face already reads on the word — rig leads each change by 4 f
const RANI_EXPR: [number, Expr, number?][] = [[0, "neutral"], [401, "shock", 8], [840, "sad", 25], [1400, "stern", 15], [1840, "stern"], [2400, "smile_closed", 25]];
const DIMAS_EXPR: [number, Expr, number?][] = [[0, "neutral"], [227, "stern", 10], [648, "sly", 15], [2339, "shock", 8], [2500, "deadpan", 20]];
const LARAS_EXPR: [number, Expr, number?][] = [[0, "smug_content"], [2339, "nervous", 12]];
const MAYA_EXPR: [number, Expr, number?][] = [[0, "neutral"], [1016, "nervous", 12], [1643, "stern", 12], [1942, "aha", 6], [1966, "nervous", 12]];
const GUEST_EXPR: [number, Expr, number?][] = [[0, "neutral"], [840, "deadpan", 20]];

// body beats: lean / look / hand poses on the key words (rig springs make them overlap, never canned)
const RANI_BEATS: Beat[] = [
  { f: 1400, lean: 6, head: 3 }, { f: 1420, R: "point", lean: 8 },
  { f: 1560, R: "point", lean: 6 }, { f: 1840, lean: 5, head: 2 },
  { f: 1966, lean: 8, head: 2 }, { f: 1990, R: "point", lean: 10 },
  { f: 2339, lean: 4, head: -2 }, { f: 2400, lean: 0, head: 0 },
];
const DIMAS_BEATS: Beat[] = [
  { f: 227, lean: -4, head: -2 }, { f: 648, lean: 3 }, { f: 660, R: "palm", lean: 4 },
  { f: 2339, lean: -6, head: -4 },
];
const LARAS_BEATS: Beat[] = [
  { f: 515, lean: -3, head: 4 }, { f: 530, L: "hip", lean: -4 },
];
const MAYA_BEATS: Beat[] = [
  { f: 1016, lean: 4 }, { f: 1030, R: "palm", lean: 5 },
  { f: 1643, lean: 5 }, { f: 1660, R: "point", lean: 7 }, { f: 1942, lean: -3, head: -3 },
];

// ---------------- tears (Rani, one colour, one style) ----------------
// Rani cries from the humiliation (840) until she firms up (1400); the tears fade out over 30 f.
// Geometry: adult build, head centre hc = 975 - 6*H.b + sink, eyes at (300 ± 13u, hc), u = W/100.
// Two drops, same colour #7ec8f0, same shape, falling down the cheeks in turn — drawn on the card itself.
const TEAR_COL = "#7ec8f0";
const tearsAt = (f: number): number => {
  if (f < 840 || f >= 1430) return 0;
  if (f >= 1400) return 1 - (f - 1400) / 30;
  return Math.min(1, (f - 840) / 12);
};
const drawTears = (p: Pen, f: number, fo: FrontOpts, seed: number) => {
  const a = tearsAt(f);
  if (a <= 0) return;
  const H = headBlob(seed, 118, fo.facing ?? 0), W = 2 * H.a, u = W / 100;
  const sink = fo.sink ?? 0, hc = 975 - 6 * H.b + sink;
  const g = p.g;
  for (const [side, ph] of [[-1, 0], [1, 18]] as const) {
    const cyc = ((f + ph) % 36) / 36, y = hc + 10 * u + cyc * 22 * u, alpha = a * (cyc < 0.75 ? 1 : 1 - (cyc - 0.75) / 0.25);
    const x = 300 + side * 13 * u;
    g.save(); g.globalAlpha = Math.max(0, alpha);
    p.poly([[x, y - 7 * u], [x + 4 * u, y - 1 * u], [x + 3.4 * u, y + 4 * u], [x, y + 6.5 * u], [x - 3.4 * u, y + 4 * u], [x - 4 * u, y - 1 * u]], TEAR_COL, 2 * u);
    g.restore();
  }
};
// Laras's thin gold chain + pendant at the collar (her dress has no pearls: gold, not white)
const drawGoldChain = (p: Pen) => {
  const u = 2.36;
  p.stroke([[300 - 30 * u, 392], [300 - 15 * u, 408], [300, 414], [300 + 15 * u, 408], [300 + 30 * u, 392]], 2.4 * u, "#c9a24e");
  p.dot(300, 418, 3.4 * u, "#c9a24e");
};

// ---------------- staging ----------------
const norm = (dx: number, dz: number): [number, number] => { const l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
type CastMember = { who: Who; at: V3; face: [number, number]; expr: [number, Expr, number?][]; beats: Beat[]; words: Word[];
  /** overlay drawn on the card after the body (tears, necklace); skipped in profile — the geometry only fits the front view */
  post?: (p: Pen, f: number, fo: FrontOpts, side: boolean) => void; dark?: number };

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const f = Math.round(t * FPS), s = SHOTS[id - 1];
  LNAME = s.light;
  const out: Stage = { places: [], fx: [] };
  const hall = s.set === "hall";
  const faceCam = (at: V3): [number, number] => norm(cam.pos.x - at[0], cam.pos.z - at[2]);
  const members: CastMember[] = [];
  if (hall) {
    const wide = id === 1 || id === 6 || id === 15;
    members.push(
      { who: RANI_W, at: HALL.RANI, face: wide ? faceCam(HALL.RANI) : norm(1, 0), expr: RANI_EXPR, beats: RANI_BEATS, words: wordsOf("Rani"),
        post: (p, ff, fo, side) => { if (!side) drawTears(p, ff, fo, (RANI_W.i % 7) + 1); } },
      { who: DIMAS_W, at: HALL.DIMAS, face: wide ? faceCam(HALL.DIMAS) : norm(-1, 0), expr: DIMAS_EXPR, beats: DIMAS_BEATS, words: wordsOf("Dimas") },
      { who: LARAS_W, at: HALL.LARAS, face: wide ? faceCam(HALL.LARAS) : norm(0.78, 0.62), expr: LARAS_EXPR, beats: LARAS_BEATS, words: wordsOf("Laras"),
        post: (p, _ff, _fo, side) => { if (!side) drawGoldChain(p); } },
    );
    // the guests: they watch. In the wide shots they frame the couple; in close-ups the frustum culls them.
    HALL.GUESTS.forEach(([gx, gy, gz, yaw], i) => {
      const o = GUEST_OUTFITS[i % GUEST_OUTFITS.length];
      members.push({ who: WHO(10 + i, o, `guest${i}`), at: [gx, gy, gz], face: norm(-gx * 0.4, -1), expr: GUEST_EXPR, beats: [], words: [] });
      void yaw;
    });
  } else {
    members.push(
      { who: RANI_W, at: CORR.RANI, face: id === 8 || id === 10 || id === 12 || id === 14 ? faceCam(CORR.RANI) : norm(0.7, 0.7), expr: RANI_EXPR, beats: RANI_BEATS, words: wordsOf("Rani"),
        post: (p, ff, fo, side) => { if (!side) drawTears(p, ff, fo, (RANI_W.i % 7) + 1); } },
      { who: MAYA_W, at: CORR.MAYA, face: id === 7 || id === 9 || id === 13 ? faceCam(CORR.MAYA) : norm(-0.7, -0.7), expr: MAYA_EXPR, beats: MAYA_BEATS, words: wordsOf("Maya") },
    );
  }
  for (const m of members) {
    const { fo } = rigPose(f, m.who.o, m.beats, m.words, m.expr, m.who.i);
    const view = viewOf(cam, m.at[0], m.at[2], m.face[0], m.face[1]);
    const so: SideOpts = { mode: "stand", expr: fo.expr, blink: fo.blink, drag: fo.drag };
    const post = m.post ? (p: Pen, side: boolean) => m.post!(p, f, fo, side) : undefined;
    out.places.push(person(cam, m.who, m.at[0], m.at[1], m.at[2], view, fo, so, 1, m.dark ?? 0, post));
    blob(out, m.at[0], m.at[1], m.at[2], 1, 1);
  }
  return out;
};
