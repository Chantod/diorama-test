// Cast staging & canvas pool for "Drama Otak Part 1 — Versi Antigravity"
import * as THREE from "three";
import {
  Pen, bodyFront, raniOutfit, mayaOutfit, dimasOutfit, headCenterY, fxBlob, Expr,
} from "./toon";
import { LIGHTS } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { SHOTS, clamp01, dimasWalkAt } from "./story";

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

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; softMat: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.softMat = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  useGhost(ghost: boolean) {
    this.mesh.material = ghost ? this.softMat : this.mat;
    this.mesh.renderOrder = ghost ? 2 : 1;
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.softMat.map = t; this.dmat.map = t; } }
}

export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number]; ghost?: boolean;
};
export type FxPlace = {
  key: string; cw: number; ch: number; draw: (p: Pen) => void;
  x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
};

const hh = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const blinkAt = (t: number, i: number): number => {
  const per = 0.7 + 1.5 * hh(i, 9);
  const ph = (t + hh(i, 3) * per) % per;
  if (ph < 0.04) return 0.5;
  if (ph < 0.11) return 1;
  if (ph < 0.15) return 0.5;
  return 0;
};
const qStep = (x: number, n = 12) => Math.round(x * n) / n;
const popScale = (f: number, f0: number) => {
  const u = clamp01((f - f0) / 6);
  return u < 1 ? 0.25 + 0.85 * Math.sin((u * Math.PI) / 2) : 1.0;
};

// ---------------- Drama Otak cast ----------------
// Seats at the round table (world.ts): Rani (-0.72, 0.38, 1.5), Maya (0.72, 0.38, 0.3).
// Flashback (x=60): Dimas on the sidewalk, Rani in the doorway (61.5, 0, -1.4).
// Expression map (plan): Rani sad/resigned = "pained" (+headTilt -4 resigned),
// doubt = "nervous"; Maya concern = "nervous", firm = "stern";
// Dimas plead = "nervous" + headTilt. Frame numbers are v5 placeholders —
// re-lock to the real Antigravity VO when it lands.
const RANI_SEED = 11, MAYA_SEED = 12, DIMAS_SEED = 13;

/** Maya's glasses, drawn AFTER bodyFront in the same canvas: two circles + bridge
 *  + temples at the face (design space 600x1000, face centre (300, hc), eyes ~13u apart). */
const drawGlasses = (p: Pen, seed: number, mode: "sit" | "stand") => {
  const hc = headCenterY(seed, mode);
  const ex = 31; // eye centres at 300 +/- 31 design units (13u, u = 2.36)
  p.ell(300 - ex, hc, 19, 19, null, 3);
  p.ell(300 + ex, hc, 19, 19, null, 3);
  p.stroke([[300 - 12, hc - 1], [300 + 12, hc - 1]], 3);
  p.stroke([[300 - 50, hc - 2], [300 - 104, hc - 8]], 3);
  p.stroke([[300 + 50, hc - 2], [300 + 104, hc - 8]], 3);
};

export function stage(id: number, f: number, _camPos: THREE.Vector3): { places: Place[]; fx: FxPlace[] } {
  const t = f / 30, places: Place[] = [], fx: FxPlace[] = [];
  const L = LIGHTS[SHOTS[id - 1].light];
  const blobCol = `#${new THREE.Color(L.blob[0], L.blob[1], L.blob[2]).getHexString()}`;
  const addBlob = (x: number, y: number, z: number, w = 0.95, h = 0.55) => {
    fx.push({ key: `blob|${blobCol}`, cw: 128, ch: 128, draw: (p) => fxBlob(p, blobCol), x, y: y + 0.015, z, w, h, flat: true });
  };

  const raniSit = (expr: Expr, headTilt = 0, key = "") => {
    const bl = blinkAt(t, RANI_SEED);
    places.push({
      key: `rani|${expr}|${headTilt}|${bl}${key}`,
      draw: (p) => bodyFront(p, raniOutfit(), { expr, mode: "sit", blink: bl, facing: 1, seed: RANI_SEED, headTilt }),
      x: -0.72, y: 0.38, z: 1.5, scale: 0.96,
    });
    addBlob(-0.72, 0.38, 1.5);
  };
  const mayaSit = (expr: Expr, key = "") => {
    const bl = blinkAt(t, MAYA_SEED);
    places.push({
      key: `maya|${expr}|${bl}${key}`,
      draw: (p) => { bodyFront(p, mayaOutfit(), { expr, mode: "sit", blink: bl, facing: -1, seed: MAYA_SEED }); drawGlasses(p, MAYA_SEED, "sit"); },
      x: 0.72, y: 0.38, z: 0.3, scale: 0.96,
    });
    addBlob(0.72, 0.38, 0.3);
  };

  if (id === 1) {
    // P1 hook: both at the table, Rani sad, Maya listening
    raniSit("pained");
    mayaSit("nervous");
  } else if (id === 2) {
    // P1 tail + P2a: Maya asks, concerned
    raniSit("pained");
    mayaSit("nervous");
  } else if (id === 3) {
    // P2b-P2c long take: Rani answers, Maya presses
    raniSit("pained");
    mayaSit("nervous");
  } else if (id === 4) {
    // P2d "Ketahuan selingkuh": Rani, dutch tilt shot
    raniSit("pained");
    mayaSit("nervous");
  } else if (id === 5) {
    // P2e-P2g: Maya firms up — "stern" from "Putus" (f=1006)
    raniSit("pained");
    mayaSit(f >= 1081 ? "stern" : "nervous");
  } else if (id === 6) {
    // P2h klimaks: Rani resigned, head bowed
    raniSit("pained", -4);
    mayaSit("nervous");
  } else if (id === 7) {
    // P2i: Maya softens, Rani still bowed
    raniSit("pained", -2);
    mayaSit("nervous");
  } else if (id === 8) {
    // P3a flashback: Dimas walks the sepia sidewalk toward Rani's door
    const bl = blinkAt(t, DIMAS_SEED);
    const wk = dimasWalkAt(f);
    const phase = ((f - 1546) / 14) % 1;
    places.push({
      key: `dimasWalk|${qStep(phase, 12)}|${bl}`,
      draw: (p) => bodyFront(p, dimasOutfit(), {
        expr: "nervous", mode: "stroll", phase, blink: bl, facing: 1, seed: DIMAS_SEED, headTilt: 2,
      }),
      x: 59.3 + wk * 1.2, y: 0, z: 0.6, scale: 0.96,
    });
    addBlob(59.3 + wk * 1.2, 0, 0.6);
  } else if (id === 9) {
    // P3b-P3d: Dimas pleads on the sidewalk, Rani doubts in the doorway
    const bl1 = blinkAt(t, DIMAS_SEED);
    const bl2 = blinkAt(t, RANI_SEED);
    const raniExpr: Expr = f >= 1853 && f < 1937 ? "nervous" : "pained";
    places.push({
      key: `dimasPlead|${bl1}`,
      draw: (p) => bodyFront(p, dimasOutfit(), { expr: "nervous", mode: "stand", blink: bl1, facing: 1, seed: DIMAS_SEED, headTilt: 3 }),
      x: 60.2, y: 0, z: 0.6, scale: 0.96,
    });
    addBlob(60.2, 0, 0.6);
    places.push({
      key: `raniDoor|${raniExpr}|${bl2}`,
      draw: (p) => bodyFront(p, raniOutfit(), { expr: raniExpr, mode: "stand", blink: bl2, facing: -1, seed: RANI_SEED, headTilt: raniExpr === "nervous" ? -2 : 0 }),
      x: 61.5, y: 0, z: -1.4, scale: 0.96,
    });
    addBlob(61.5, 0, -1.4);
  } else if (id === 10) {
    // P4 "Itu modal": back at the table, night — Rani resigned at "modal." (f>=2201)
    raniSit("pained", f >= 2307 ? -4 : 0);
    mayaSit("nervous");
  } else if (id === 11) {
    // P4 cont: orbit to Rani's face
    raniSit("pained", -4);
    mayaSit("nervous");
  } else if (id === 12) {
    // P5 penutup: wide, both at the table
    raniSit("pained", -2);
    mayaSit("nervous");
  }

  return { places, fx };
}
