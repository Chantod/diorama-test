// Flat 2D cartoon cast & FX cards for "Kenapa Indomie Warmindo Selalu Lebih Enak?"
// Exact Pen API, superellipse bean heads, stick limbs, thick-thin plum outline (#241726),
// soft painted crescents, no blush, no catchlights. Design space 600 x 1000 (soles at y = 975).
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84];
const SH_CLOTH: C3 = [0.64, 0.66, 0.74];
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout";
export type HatKind = "cap" | "hair" | "headband" | "toque" | "longhair" | "bob" | null;
export type Outfit = {
  jacket: string;
  pants: string;
  boots: string;
  hat?: HatKind;
  tie?: string;
  buttons?: string;
  moustache?: string;
  skin?: string;
  hair?: string;
  build?: Build;
  apron?: boolean;
  scarf?: string;
  shoulderTowel?: boolean;
  tee?: string; // white tee panel down the chest (open jacket)
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

// ---------------- character presets ----------------
export const heroKosOutfit = (apron = false): Outfit => ({
  jacket: "#4f7ea8",
  pants: "#333b4d",
  boots: "#c29274",
  hat: apron ? "headband" : "hair",
  hair: "#221a18",
  skin: "#d9a378",
  buttons: "#dfe8f2",
  apron,
});

export const abangWarmindoOutfit = (): Outfit => ({
  jacket: "#d6382e",
  pants: "#283040",
  boots: INK,
  hat: "cap",
  skin: "#cf956b",
  buttons: "#f5c842",
  moustache: "#241726",
  build: "stout",
  shoulderTowel: true,
});

export const italianChefOutfit = (): Outfit => ({
  jacket: "#f5f7fa",
  pants: "#2b303a",
  boots: INK,
  hat: "toque",
  skin: "#f0cbb0",
  buttons: "#3a404d",
  moustache: "#2c1e1a",
  scarf: "#d6322b",
  build: "stout",
});

export const roommateOutfit = (): Outfit => ({
  jacket: "#438a66",
  pants: "#445263",
  boots: "#c29274",
  hat: "hair",
  hair: "#2b201c",
  skin: "#d49c72",
  buttons: "#cce3d6",
});

// ---------------- Drama Otak cast (locked looks) ----------------
export const raniOutfit = (): Outfit => ({
  jacket: "#d9a441", // mustard top
  pants: "#3a5a8c",  // blue jeans
  boots: "#6b4a2f",
  hat: "longhair",
  hair: "#1a1512",
  skin: "#ffe2c2",
});

export const mayaOutfit = (): Outfit => ({
  jacket: "#7fc8a9", // mint top
  pants: "#2b2f36",
  boots: "#3a3f46",
  hat: "bob",
  hair: "#14100e",
  skin: "#ffe2c2",
});

export const dimasOutfit = (): Outfit => ({
  jacket: "#23272e", // black jacket, open over a white tee
  pants: "#2b303a",
  boots: "#1a1d22",
  hat: "hair",
  hair: "#1a1512",
  skin: "#f0cbb0",
  tee: "#f5f7fa",
});

// ---------------- Pen ----------------
export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g; g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours & faces ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));

/** Design-space y of the face centre (eyes) for a front-facing adult body — mirrors
 *  bodyFront's geometry so cast.ts can place glasses etc. exactly on the face. */
export const headCenterY = (seed: number, mode: "sit" | "stand" = "sit"): number => {
  const Hb = 118 * (0.94 + 0.08 * (rnd(seed, 1) - 0.5));
  return mode === "sit" ? 975 - 3.6 * Hb : 975 - 6 * Hb;
};
const DEF_LIGHT = rad(-120);

export type Expr = "neutral" | "stern" | "grin" | "laugh" | "sleepy" | "nervous" | "shock" | "relief" | "pained" | "smile" | "smile_closed";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth";
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [4, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  sleepy: { eye: ["slit", "slit"], brow: [-2, 1], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK => (lid >= 1 && k !== "happy" && k !== "squeeze" ? "dash" : lid > 0 ? halfLid(k) : k);
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
  }
};
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
  }
};

const faceFront = (
  p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false
) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 20 : 15) * u, cy + (stout ? 10 : 15) * u], stout ? 5.8 * u : 4.5 * u, 1.6 * u, moustache);
};

// ---------------- hats ----------------
const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(3 * (rnd(seed, 20) - 0.5));
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);

  if (o.hat === "cap") {
    const dome = R(ellPts(cx, crown + 0.32 * HH, 0.49 * W, 0.42 * HH, 180, 360));
    p.shadedFill(dome, "#e8982c", "#b86814", light, 0.48 * W, 0.35);
    p.poly(dome, null, ow);
    const [bx, by] = R([[cx, crown + 0.16 * HH]])[0];
    p.ell(bx, by, 7 * u, 6 * u, "#d6322b", 2 * u);
    const vx = cx + 10 * u * (facing || 1);
    const visor = R([[cx - 38 * u, crown + 0.31 * HH], [cx + 38 * u, crown + 0.31 * HH], [vx + 46 * u, crown + 0.40 * HH], [vx - 26 * u, crown + 0.40 * HH]]);
    p.shadedFill(visor, "#c47418", "#8c4a0a", light, 36 * u, 0.3);
    p.poly(visor, null, ow);
  } else if (o.hat === "toque") {
    // Tall pleated white Italian chef toque
    const puff = R([
      [cx - 34 * u, crown + 0.22 * HH], [cx - 46 * u, crown - 0.25 * HH], [cx - 26 * u, crown - 0.52 * HH],
      [cx, crown - 0.58 * HH], [cx + 26 * u, crown - 0.52 * HH], [cx + 46 * u, crown - 0.25 * HH], [cx + 34 * u, crown + 0.22 * HH],
    ]);
    p.shadedFill(puff, "#ffffff", "#d7dfe8", light, 0.52 * W, 0.35);
    p.poly(puff, null, ow);
    const band = R([[cx - 34 * u, crown + 0.14 * HH], [cx + 34 * u, crown + 0.14 * HH], [cx + 34 * u, crown + 0.30 * HH], [cx - 34 * u, crown + 0.30 * HH]]);
    p.shadedFill(band, "#eef2f7", "#c4cedb", light, 34 * u, 0.3);
    p.poly(band, null, ow);
    p.stroke(R([[cx - 14 * u, crown - 0.36 * HH], [cx - 12 * u, crown + 0.08 * HH]]), 2.4 * u, "#b5c0cf");
    p.stroke(R([[cx + 14 * u, crown - 0.36 * HH], [cx + 12 * u, crown + 0.08 * HH]]), 2.4 * u, "#b5c0cf");
  } else if (o.hat === "hair" || o.hat === "headband" || o.hat === "longhair" || o.hat === "bob") {
    const cut = crown + 0.42 * HH;
    const keep = (x: number, y: number) => y < cut;
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
    if (arc.length >= 3) {
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
      const col = o.hair ?? "#241b18";
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
    }
    if (o.hat === "longhair" || o.hat === "bob") {
      // One solid hair mass down both sides — no bald gaps. Longhair reaches the
      // shoulders (hc + ~68u), bob stops at the jaw (hc + ~38u). Inner edge stays
      // >= 36u from the face centre so eyes/brows/mouth are never covered.
      const bot = o.hat === "longhair" ? 68 : 38;
      const col = o.hair ?? "#241b18";
      for (const s of [-1, 1]) {
        const mass: P2[] = [
          [cx + s * 36 * u, hc - 18 * u], [cx + s * 48 * u, hc - 6 * u], [cx + s * 57 * u, hc + (bot * 0.4) * u],
          [cx + s * 53 * u, hc + (bot * 0.85) * u], [cx + s * 58 * u, hc + bot * u],
          [cx + s * 45 * u, hc + (bot + 4) * u], [cx + s * 40 * u, hc + (bot * 0.62) * u], [cx + s * 37 * u, hc + 5 * u],
        ];
        p.shadedFill(mass, col, mul(col, SH_FELT), light, H.a, 0.35);
        p.poly(mass, null, ow);
      }
    }
    if (o.hat === "headband") {
      // Serious late-night chef determination headband
      const band = R([[cx - 46 * u, crown + 0.25 * HH], [cx + 46 * u, crown + 0.25 * HH], [cx + 46 * u, crown + 0.36 * HH], [cx - 46 * u, crown + 0.36 * HH]]);
      p.shadedFill(band, "#e34234", "#a82419", light, 44 * u, 0.3);
      p.poly(band, null, 2.8 * u);
    }
  }
};

// ---------------- bodyFront ----------------
const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
};
export type Prop = null | "chopsticks" | "strainer" | "cup" | "timer" | "packet" | "ladle";
export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit"; look?: number; blink?: boolean | number;
  lift?: number; prop?: Prop; tilt?: number; headTilt?: number; wave?: number; gesture?: "point" | "shrug" | "nose";
  light?: number; facing?: -1 | 0 | 1; seed?: number; alpha?: number;
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const {
    phase = 0, expr = "neutral", mode = "stand", look = 0, blink = false, lift = 55, prop = null, tilt = 0, headTilt = 0,
    wave, gesture, light = DEF_LIGHT, facing = 0, seed = 1, alpha = 1,
  } = opts;
  if (alpha < 1) p.g.globalAlpha = alpha;

  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;

  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      p.stroke([[f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u]], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.15 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], footW, footCol);
    }
  }

  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const T: Blob = {
    a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7,
  };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  type Arm = { pts: [P2, P2, P2]; front: boolean; role?: Prop };
  const arms: Arm[] = [];
  if (gesture === "shrug") {
    for (const side of [-1, 1]) {
      const S = sh(side);
      arms.push({ pts: [S, [tcx + side * (1.25 * T.a + 14 * u), S[1] + 0.25 * HH], [tcx + side * (1.42 * T.a + 24 * u), S[1] - 0.05 * HH]], front: true });
    }
  } else if (gesture === "point") {
    arms.push({ pts: hang(-1, 0), front: false });
    const S = sh(1);
    arms.push({ pts: [S, [tcx + 1.3 * T.a + 14 * u, S[1] + 0.05 * HH], [tcx + 1.6 * T.a + 32 * u, S[1] - 0.06 * HH]], front: true });
  } else if (gesture === "nose") {
    arms.push({ pts: hang(-1, 0), front: false });
    const S = sh(1);
    arms.push({ pts: [S, [tcx + 1.3 * T.a + 10 * u, S[1] + 0.1 * HH], [300 + 26 * u, chin - 0.35 * HH]], front: true });
  } else if (prop) {
    arms.push({ pts: hang(-1, -sw), front: false });
    const SR = sh(1);
    arms.push({ pts: [SR, [tcx + 1.15 * T.a + 10 * u, SR[1] + 0.25 * HH], [tcx + 1.25 * T.a + 20 * u, SR[1] - 0.02 * HH]], front: true, role: prop });
  } else if (mode === "sit") {
    for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  } else {
    arms.push({ pts: hang(-1, -sw), front: false });
    if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else arms.push({ pts: hang(1, sw), front: false });
  }

  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  for (const a of arms) if (!a.front) drawArm(a);

  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.tee) {
      // White tee under an open jacket: centre chest panel, chin -> torso bottom
      p.poly([[tcx - 16 * u, chin + 2 * u], [tcx + 16 * u, chin + 2 * u], [tcx + 24 * u, torsoBot - 4 * u], [tcx - 24 * u, torsoBot - 4 * u]], o.tee, 2.0 * u);
    }
    if (o.apron) {
      // Crisp white dorm-chef apron
      p.poly([[tcx - 0.62 * T.a, chin + 0.12 * HH], [tcx + 0.62 * T.a, chin + 0.12 * HH], [tcx + 0.85 * T.a, torsoBot], [tcx - 0.85 * T.a, torsoBot]], "#f7f8fa", 2.4 * u);
      p.stroke([[tcx - 0.4 * T.a, chin], [tcx - 0.4 * T.a, chin + 0.14 * HH]], 2.2 * u, "#d4dce6");
      p.stroke([[tcx + 0.4 * T.a, chin], [tcx + 0.4 * T.a, chin + 0.14 * HH]], 2.2 * u, "#d4dce6");
    }
    if (o.scarf) {
      p.poly([[tcx - 16 * u, chin], [tcx + 16 * u, chin], [tcx + 4 * u, chin + 0.26 * HH], [tcx - 14 * u, chin + 0.22 * HH]], o.scarf, 2.0 * u);
    }
    if (o.shoulderTowel) {
      // Classic Abang Warmindo shoulder towel
      p.poly([[tcx - 0.72 * T.a, chin - 2 * u], [tcx - 0.28 * T.a, chin + 6 * u], [tcx - 0.34 * T.a, chin + 0.62 * HH], [tcx - 0.78 * T.a, chin + 0.56 * HH]], "#f7f8fa", 2.4 * u);
      p.stroke([[tcx - 0.74 * T.a, chin + 0.46 * HH], [tcx - 0.36 * T.a, chin + 0.48 * HH]], 2.4 * u, "#3b82c4");
    }
    for (let i = 0; i < 3; i++) {
      const y = chin + 0.22 * HH + i * 0.2 * HH;
      if (y < torsoBot - 0.08 * HH && !o.apron && !o.tee) {
        p.dot(tcx + 2 * u * facing, y, 2.8 * u, INK);
        p.dot(tcx + 2 * u * facing, y, 2.0 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    }
  });
  p.inkRing(tp, ow, thick);

  // Held props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (a.role === "chopsticks") {
      p.stroke([[hx - 4 * u, hy + 4 * u], [hx + 34 * u, hy - 22 * u]], 2.6 * u, "#8c5828");
      p.stroke([[hx - 2 * u, hy + 6 * u], [hx + 36 * u, hy - 10 * u]], 2.6 * u, "#8c5828");
      p.dot(hx, hy, 5.5 * u);
    } else if (a.role === "strainer") {
      p.stroke([[hx, hy], [hx + 36 * u, hy - 24 * u]], 3.2 * u, "#7c8794");
      p.ell(hx + 44 * u, hy - 30 * u, 14 * u, 11 * u, "#b8c2ce", 2.6 * u, 0, 360, -30);
      p.dot(hx, hy, 5.5 * u);
    } else if (a.role === "ladle") {
      p.stroke([[hx, hy], [hx + 34 * u, hy - 20 * u]], 3.2 * u, "#8a94a3");
      p.ell(hx + 38 * u, hy - 22 * u, 9 * u, 7 * u, "#c4cdd8", 2.4 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (a.role === "cup") {
      p.poly([[hx - 10 * u, hy - 24 * u], [hx + 12 * u, hy - 24 * u], [hx + 9 * u, hy + 4 * u], [hx - 7 * u, hy + 4 * u]], "#bde8ff", 2.6 * u);
      p.stroke([[hx - 6 * u, hy - 14 * u], [hx + 8 * u, hy - 14 * u]], 2.2 * u, "#3498db");
      p.dot(hx, hy, 5.5 * u);
    } else if (a.role === "timer") {
      p.ell(hx + 4 * u, hy - 16 * u, 16 * u, 16 * u, "#f5f7fa", 2.8 * u);
      p.stroke([[hx + 4 * u, hy - 16 * u], [hx + 4 * u, hy - 25 * u]], 2.4 * u, "#d6322b");
      p.dot(hx, hy, 5.5 * u);
    } else if (a.role === "packet") {
      p.poly([[hx - 14 * u, hy - 22 * u], [hx + 16 * u, hy - 22 * u], [hx + 16 * u, hy + 10 * u], [hx - 14 * u, hy + 10 * u]], "#f5f0e1", 2.6 * u);
      p.poly([[hx - 13 * u, hy - 18 * u], [hx + 15 * u, hy - 18 * u], [hx + 15 * u, hy - 6 * u], [hx - 13 * u, hy - 6 * u]], "#d6322b", 0);
      p.poly([[hx - 13 * u, hy + 1 * u], [hx + 15 * u, hy + 1 * u], [hx + 15 * u, hy + 9 * u], [hx - 13 * u, hy + 9 * u]], "#2d8c4e", 0);
      p.dot(hx, hy, 5.5 * u);
    }
  }

  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing);
  const brim = o.hat === "cap" || o.hat === "toque";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
  if (alpha < 1) p.g.globalAlpha = 1;
};

// ---------------- effects & cartoon badges ----------------
export const fxStarBadge = (p: Pen, label = "CHEF ★") => {
  const g = p.g, cx = 250, cy = 140;
  const pts: P2[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const rx = i % 2 === 0 ? 220 : 162, ry = i % 2 === 0 ? 114 : 82;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  p.poly(pts, "#ffd447", 10);
  g.fillStyle = INK;
  g.font = "900 76px 'Fredoka', 'Montserrat', 'Trebuchet MS', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(label, cx, cy + 4);
};

export const fxCrossedOut = (p: Pen, label: string, bg = "#7e3ff2") => {
  const g = p.g;
  p.ell(160, 160, 120, 120, bg, 8);
  // Bold red X behind banner so text stays 100% readable
  p.stroke([[76, 76], [244, 244]], 24, "#ffffff");
  p.stroke([[244, 76], [76, 244]], 24, "#ffffff");
  p.stroke([[76, 76], [244, 244]], 16, "#e6322b");
  p.stroke([[244, 76], [76, 244]], 16, "#e6322b");
  g.fillStyle = "#1f1424";
  g.strokeStyle = "#ffffff"; g.lineWidth = 6;
  g.beginPath(); g.roundRect(54, 128, 212, 64, 14); g.fill(); g.stroke();
  g.fillStyle = "#ffffff";
  g.font = "900 42px 'Trebuchet MS', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(label, 160, 162);
};

export const fxSteam = (p: Pen, phase: number, col = "#ffffff") => {
  const g = p.g;
  for (let i = 0; i < 3; i++) {
    const u = (phase + i * 0.33) % 1;
    const y = 210 - u * 160;
    const x = 110 + Math.sin(u * Math.PI * 2 + i) * 28;
    g.globalAlpha = 0.72 * Math.sin(u * Math.PI);
    p.ell(x, y, 28 + u * 16, 22 + u * 14, col, 0);
  }
  g.globalAlpha = 1;
};

export const fxAromaWaves = (p: Pen, phase: number) => {
  const g = p.g;
  for (let row = 0; row < 3; row++) {
    const y0 = 65 + row * 65;
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push([30 + t * 240, y0 + Math.sin(t * Math.PI * 3 - phase * Math.PI * 2 + row) * 16]);
    }
    g.globalAlpha = 0.9;
    p.stroke(pts, 14, INK);
    p.stroke(pts, 8, "#ffd447");
  }
  g.globalAlpha = 1;
};

export const fxSadCloud = (p: Pen, label = "HAMBAR...") => {
  const g = p.g;
  p.ell(145, 110, 86, 56, "#cfd7e3", 8);
  p.ell(225, 105, 74, 50, "#cfd7e3", 8);
  p.ell(185, 90, 96, 60, "#dce3ed", 0);
  p.ell(185, 102, 118, 60, null, 8);
  g.fillStyle = "#3a4556";
  g.font = "900 36px 'Trebuchet MS', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(label, 185, 106);
};

export const fxChecklist = (p: Pen, label: string) => {
  const g = p.g;
  g.fillStyle = "#26b368"; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.roundRect(14, 14, 332, 112, 24); g.fill(); g.stroke();
  g.fillStyle = "#ffffff";
  g.font = "900 44px 'Trebuchet MS', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(label, 180, 72);
};

export const fxQuestion = (p: Pen) => {
  const g = p.g;
  p.ell(96, 96, 66, 66, "#ffd447", 8);
  g.fillStyle = INK;
  g.font = "900 84px 'Fredoka', 'Trebuchet MS', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("?", 96, 102);
};

export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.2 - t), r0 * (1.2 - t), null, Math.max(4, 9 * (1 - t)));
};

export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
