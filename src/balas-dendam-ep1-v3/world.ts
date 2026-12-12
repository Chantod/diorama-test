// The whole short as one three.js scene: two indoor sets (the engagement hall + the corridor),
// the toon cast on cards, a sky dome (seen only through the corridor window), sun/hemi lights.
// update(id, f, camera) poses everything for shot `id` at frame f (a pure function of id + f).
// All set dressing is procedural (boxes + painted canvas textures) — no Kenney GLBs are available in
// this repo (public/bridge/kenney is empty), and no floating decoration: every prop is a real object
// (tables, curtains, chandelier, flowers, bench, plant, framed art, a real window with glass + light).
import * as THREE from "three";
import { getInputProps } from "remotion";
import { V, type Kit, lam, boxGeo, quad, Batch } from "./build";
import { ctex, planksHD, beamHD, rep } from "./paint";
import { LIGHTS, LOOK, type LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, POOL, type ShotDef } from "./story";
import { HALL, CORR, OX } from "./layout";
import { collide, groundAt, addPlate, addSolid, resetSolids, zfightReport, propReport } from "./solids";

/** no GLBs: every prop is built from boxes + painted textures, so the kit is empty by design */
export const loadKit = () => Promise.resolve({} as Kit);

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

// ---------------- painted textures (all procedural, CC0-free by construction) ----------------
const wallpaperTex = () => ctex("wallHall", 512, 512, (g) => {
  g.fillStyle = "#8d99ae"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "#7e8ba3"; g.fillRect(x, 0, 32, 512); }
  g.fillStyle = "#aab4c6";
  for (let y = 32; y < 512; y += 64) for (let x = 32; x < 512; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  g.fillStyle = "rgba(90,100,125,0.5)"; g.fillRect(0, 500, 512, 12);
});
const wallCorrTex = () => ctex("wallCorr", 512, 512, (g) => {
  g.fillStyle = "#d8cbb2"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "#cfc2a8"; g.fillRect(x, 0, 28, 512); }
  g.fillStyle = "rgba(120,100,70,0.25)";
  for (let y = 40; y < 512; y += 96) for (let x = 40; x < 512; x += 96) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
});
const carpetTex = () => ctex("carpet", 512, 256, (g) => {
  g.fillStyle = "#7a1f2b"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#c9a24e"; g.lineWidth = 10; g.strokeRect(14, 14, 484, 228);
  g.lineWidth = 3; g.strokeRect(34, 34, 444, 188);
  g.fillStyle = "#c9a24e";
  for (let x = 80; x < 512; x += 80) { g.save(); g.translate(x, 128); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); }
});
const curtainTex = () => ctex("curtain", 256, 512, (g) => {
  for (let x = 0; x < 256; x += 32) {
    const gr = g.createLinearGradient(x, 0, x + 32, 0);
    gr.addColorStop(0, "#5a1620"); gr.addColorStop(0.5, "#8a2833"); gr.addColorStop(1, "#5a1620");
    g.fillStyle = gr; g.fillRect(x, 0, 32, 512);
  }
});
const signTex = () => ctex("sign", 1024, 512, (g) => {
  g.fillStyle = "#f2e6c8"; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "#c9a24e"; g.lineWidth = 8; g.strokeRect(18, 18, 988, 476);
  g.lineWidth = 2; g.strokeRect(36, 36, 952, 440);
  g.fillStyle = "#5a3a1a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 118px Georgia, 'Times New Roman', serif";
  g.fillText("Rani \u2665 Dimas", 512, 200);
  g.font = "bold 62px Georgia, 'Times New Roman', serif"; g.fillStyle = "#7a5a2a";
  g.fillText("P E R T U N A N G A N", 512, 330);
  g.fillStyle = "#c9a24e"; g.font = "52px Georgia, serif";
  g.fillText("\u2766  \u2766  \u2766", 512, 430);
});
const artTex = (key: string, bg: string, petals: string[]) => ctex(key, 256, 320, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256, 320);
  g.strokeStyle = "rgba(90,70,50,0.6)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(128, 300); g.quadraticCurveTo(120, 200, 128, 90); g.stroke();
  petals.forEach((c, i) => {
    g.fillStyle = c;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + i;
      g.beginPath(); g.ellipse(128 + Math.cos(a) * 34, 120 + Math.sin(a) * 34 + i * 46, 26, 14, a, 0, 7); g.fill();
    }
    g.fillStyle = "#e3b23c"; g.beginPath(); g.arc(128, 120 + i * 46, 12, 0, 7); g.fill();
  });
});
const windowViewTex = () => ctex("windowView", 512, 320, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 320);
  gr.addColorStop(0, "#46648f"); gr.addColorStop(0.55, "#7d95bd"); gr.addColorStop(1, "#b9c4d6");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#3a4660";
  g.fillRect(0, 210, 150, 110); g.fillRect(130, 170, 180, 150); g.fillRect(300, 230, 212, 90);
  g.fillStyle = "#ffd9a0";
  g.fillRect(180, 200, 18, 24); g.fillRect(240, 230, 18, 24); g.fillRect(360, 250, 16, 20);
});

// ---------------- materials ----------------
const M = {
  wallHall: () => lam("wallHall", () => ({ map: wallpaperTex() })),
  wallCorr: () => lam("wallCorr", () => ({ map: wallCorrTex() })),
  wainscot: () => lam("wainscot", () => ({ map: beamHD(), color: "#9a7a5e" })),
  floor: () => lam("floorWood", () => ({ map: rep(planksHD(), 1, 1), color: "#c8a878" })),
  carpet: () => lam("carpet", () => ({ map: carpetTex() })),
  curtain: () => lam("curtain", () => ({ map: curtainTex() })),
  sign: () => lam("sign", () => ({ map: signTex() })),
  gold: () => lam("gold", () => ({ color: "#c9a24e" })),
  goldDark: () => lam("goldDark", () => ({ color: "#8a6a2a" })),
  cloth: () => lam("cloth", () => ({ color: "#f2ede2" })),
  woodDark: () => lam("woodDark", () => ({ color: "#4a3428" })),
  woodMid: () => lam("woodMid", () => ({ color: "#6a4a34" })),
  candle: () => lam("candle", () => ({ color: "#f2e6c8", emissive: "#ffcf9e", emissiveIntensity: 1.4 })),
  flame: () => lam("flame", () => ({ color: "#ffb45a", emissive: "#ff9a3c", emissiveIntensity: 3.2 })),
  sconceGlow: () => lam("sconceGlow", () => ({ color: "#ffd9a0", emissive: "#ffb45a", emissiveIntensity: 2.4 })),
  art1: () => lam("art1", () => ({ map: artTex("artHall1", "#e8ddc8", ["#c98a9a", "#d9b48a"]) })),
  art2: () => lam("art2", () => ({ map: artTex("artHall2", "#dfe4ea", ["#8a9ab8", "#c9a24e"]) })),
  leaf: () => lam("leaf", () => ({ color: "#4a7a3a" })),
  pot: () => lam("pot", () => ({ color: "#8a5a3c" })),
  flowerPink: () => lam("flowerPink", () => ({ color: "#e8a0b0" })),
  flowerWhite: () => lam("flowerWhite", () => ({ color: "#f2ede2" })),
  flowerGold: () => lam("flowerGold", () => ({ color: "#e3b23c" })),
  vase: () => lam("vase", () => ({ color: "#7a8a9a" })),
  ceil: () => lam("ceil", () => ({ color: "#e8e0d0" })),
};
const tr = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const cyl = (rT: number, rB: number, h: number, seg = 20) => new THREE.CylinderGeometry(rT, rB, h, seg);
const sph = (r: number) => new THREE.SphereGeometry(r, 14, 10);
/** a quad facing yaw about Y (0 = +z, +PI/2 = +x, -PI/2 = -x), centred at (cx, cy, cz), w x h */
const faceQuad = (cx: number, cy: number, cz: number, w: number, h: number, yaw: number) => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const P = (lx: number, ly: number) => V(cx + lx * c, cy + ly, cz - lx * s);
  return quad(P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2));
};

// ---------------- the hall set ----------------
const buildHall = (root: THREE.Object3D) => {
  const b = new Batch();
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
    b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat);
  // floor + red runner (the couple stands on it)
  box(-7, -0.1, -5, 7, 0, 5, M.floor(), 2);
  box(-1.1, 0, -4.4, 1.1, 0.01, 3.5, M.carpet());
  // back wall + wainscot + cornice; side walls + wainscot; ceiling (6 m high: no sky strip over the wall top in the wide shot)
  box(-7, 0, -5, 7, 6, -4.9, M.wallHall(), 2);
  box(-7, 0, -4.92, 7, 1.1, -4.86, M.wainscot(), 2);
  box(-7, 5.7, -4.92, 7, 6, -4.8, M.goldDark());
  box(-7, 0, -5, -6.9, 6, 5, M.wallHall(), 2);
  box(6.9, 0, -5, 7, 6, 5, M.wallHall(), 2);
  box(-6.92, 0, -5, -6.86, 1.1, 5, M.wainscot(), 2);
  box(6.86, 0, -5, 6.92, 1.1, 5, M.wainscot(), 2);
  // the ceiling needs its bottom face (boxGeo omits it unless bottom=true) — without it the sky shows through from below
  b.add(boxGeo(V(-7, 5.9, -5), V(7, 6, 5), 0, true), M.ceil());
  // stage platform + its carpet
  box(-3.5, 0, -4.9, 3.5, 0.25, -2.6, M.woodDark());
  box(-3.5, 0.25, -4.9, 3.5, 0.27, -2.6, M.carpet());
  // engagement sign (whole, inside the wide-shot frame) + gold frame + curtains + valance
  b.add(quad(V(-1.7, 1.9, -4.5), V(1.7, 1.9, -4.5), V(1.7, 3.5, -4.5), V(-1.7, 3.5, -4.5)), M.sign());
  box(-1.78, 1.82, -4.56, -1.7, 3.58, -4.5, M.gold());
  box(1.7, 1.82, -4.56, 1.78, 3.58, -4.5, M.gold());
  box(-1.78, 3.5, -4.56, 1.78, 3.58, -4.5, M.gold());
  box(-1.78, 1.82, -4.56, 1.78, 1.9, -4.5, M.gold());
  box(-2.6, 0.3, -4.7, -1.8, 4.6, -4.55, M.curtain());
  box(1.8, 0.3, -4.7, 2.6, 4.6, -4.55, M.curtain());
  box(-2.6, 4.2, -4.7, 2.6, 4.6, -4.55, M.curtain());
  // round tables with cloth, vase + flowers
  for (const [tx, tz] of HALL.TABLES) {
    b.add(cyl(0.78, 0.72, 0.7, 20), M.cloth(), tr(tx, 0.4, tz));
    b.add(cyl(0.75, 0.75, 0.06, 20), M.woodMid(), tr(tx, 0.78, tz));
    b.add(cyl(0.06, 0.09, 0.18, 12), M.vase(), tr(tx, 0.9, tz));
    b.add(sph(0.05), M.flowerPink(), tr(tx - 0.06, 1.04, tz));
    b.add(sph(0.05), M.flowerWhite(), tr(tx + 0.05, 1.06, tz + 0.02));
    b.add(sph(0.045), M.flowerGold(), tr(tx, 1.03, tz - 0.06));
    addSolid([tx - 0.78, 0, tz - 0.78], [tx + 0.78, 0.84, tz + 0.78], "cyl", "table");
  }
  // chandelier: gold ring + arms + candles + flames (the flames bloom)
  const [cx, cy, cz] = HALL.CHAND;
  b.add(cyl(0.55, 0.55, 0.06, 24), M.gold(), tr(cx, cy, cz));
  b.add(boxGeo(V(cx - 0.03, cy, cz - 0.03), V(cx + 0.03, cy + 1.75, cz + 0.03)), M.gold());
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, ax = cx + Math.cos(a) * 0.5, az = cz + Math.sin(a) * 0.5;
    b.add(boxGeo(V(Math.min(cx, ax) - 0.02, cy - 0.05, Math.min(cz, az) - 0.02), V(Math.max(cx, ax) + 0.02, cy + 0.02, Math.max(cz, az) + 0.02)), M.gold());
    b.add(cyl(0.025, 0.025, 0.22, 8), M.candle(), tr(ax, cy + 0.08, az));
    b.add(sph(0.045), M.flame(), tr(ax, cy + 0.24, az));
  }
  // framed art + sconces on the side walls and the back wall (backing quad = the frame, 1 cm behind the art)
  const picture = (x: number, y: number, z: number, yaw: number, mat: THREE.Material) => {
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    b.add(faceQuad(x - nx * 0.015, y, z - nz * 0.015, 1.02, 1.22, yaw), M.goldDark());
    b.add(faceQuad(x + nx * 0.015, y, z + nz * 0.015, 0.9, 1.1, yaw), mat);
  };
  picture(-6.88, 2.6, -2, Math.PI / 2, M.art1());
  picture(-6.88, 2.6, 2, Math.PI / 2, M.art2());
  picture(6.88, 2.6, -2, -Math.PI / 2, M.art2());
  picture(6.88, 2.6, 2, -Math.PI / 2, M.art1());
  const sconce = (x: number, y: number, z: number, yaw: number) => {
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    if (Math.abs(nx) > 0.5) box(x - 0.03, y - 0.12, z - 0.09, x + 0.03, y + 0.12, z + 0.09, M.gold());
    else box(x - 0.09, y - 0.12, z - 0.03, x + 0.09, y + 0.12, z + 0.03, M.gold());
    b.add(faceQuad(x + nx * 0.06, y + 0.27, z + nz * 0.06, 0.14, 0.3, yaw), M.sconceGlow());
  };
  sconce(-6.86, 2.0, 0, Math.PI / 2);
  sconce(6.86, 2.0, 0, -Math.PI / 2);
  sconce(-3.4, 2.2, -4.82, 0);
  sconce(3.4, 2.2, -4.82, 0);
  b.build(root);
  addPlate(-7, 7, -5, 5, 0, "hall floor");
};

// ---------------- the corridor set (a real window, not an orange panel) ----------------
const buildCorr = (root: THREE.Object3D) => {
  const b = new Batch();
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
    b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat);
  const W = CORR.WINDOW; // opening: x=+1.5 wall, z -1.8..-0.2, y 1.0..2.5
  box(-1.5, -0.1, -6, 1.5, 0, 6, M.floor(), 2);
  box(-0.7, 0, -6, 0.7, 0.01, 6, M.carpet());
  // -x wall (solid) + wainscot
  box(-1.55, 0, -6, -1.45, 3.2, 6, M.wallCorr(), 2);
  box(-1.5, 0, -6, -1.44, 1.0, 6, M.wainscot(), 2);
  // +x wall in four pieces around the window opening
  box(1.45, 0, -6, 1.55, 1.0, 6, M.wallCorr(), 2);
  box(1.45, 2.5, -6, 1.55, 3.2, 6, M.wallCorr(), 2);
  box(1.45, 1.0, -6, 1.55, 2.5, -1.8, M.wallCorr(), 2);
  box(1.45, 1.0, -0.2, 1.55, 2.5, 6, M.wallCorr(), 2);
  box(1.44, 0, -6, 1.5, 1.0, 6, M.wainscot(), 2);
  // end walls + ceiling + beams
  box(-1.5, 0, -6.05, 1.5, 3.2, -5.95, M.wallCorr(), 2);
  box(-1.5, 0, 5.95, 1.5, 3.2, 6.05, M.wallCorr(), 2);
  // the ceiling needs its bottom face (boxGeo omits it unless bottom=true) — without it the sky shows through from below
  b.add(boxGeo(V(-1.5, 3.1, -6), V(1.5, 3.2, 6), 0, true), M.ceil());
  for (const bz of [-4.5, -1.5, 1.5, 4.5]) box(-1.5, 2.95, bz - 0.09, 1.5, 3.1, bz + 0.09, M.woodDark());
  // the window: frame + mullions + glass + the world outside (dusk sky + rooftops)
  const fx0 = 1.5, fz0 = W.z - W.w / 2, fz1 = W.z + W.w / 2;
  box(fx0 - 0.06, W.y0 - 0.08, fz0 - 0.06, fx0 + 0.06, W.y0, fz1 + 0.06, M.woodMid());
  box(fx0 - 0.06, W.y1, fz0 - 0.06, fx0 + 0.06, W.y1 + 0.08, fz1 + 0.06, M.woodMid());
  box(fx0 - 0.06, W.y0, fz0 - 0.06, fx0 + 0.06, W.y1, fz0, M.woodMid());
  box(fx0 - 0.06, W.y0, fz1, fx0 + 0.06, W.y1, fz1 + 0.06, M.woodMid());
  box(fx0 - 0.03, W.y0, W.z - 0.03, fx0 + 0.03, W.y1, W.z + 0.03, M.woodMid());
  box(fx0 - 0.03, (W.y0 + W.y1) / 2 - 0.03, fz0, fx0 + 0.03, (W.y0 + W.y1) / 2 + 0.03, fz1, M.woodMid());
  b.add(quad(V(fx0, W.y0, fz0), V(fx0, W.y0, fz1), V(fx0, W.y1, fz1), V(fx0, W.y1, fz0)),
    twoTone(new THREE.MeshLambertMaterial({ color: "#bcd6f0", transparent: true, opacity: 0.18 })));
  // outside: dusk sky + rooftops, 1.5 m past the glass so the window has real depth
  b.add(quad(V(3.0, 0.6, -2.6), V(3.0, 0.6, 0.6), V(3.0, 3.0, 0.6), V(3.0, 3.0, -2.6)), lam("windowView", () => ({ map: windowViewTex() })));
  // bench + potted plant + sconce + framed art
  const [bx, , bz] = CORR.BENCH;
  box(bx - 0.7, 0.42, bz - 0.28, bx + 0.7, 0.5, bz + 0.28, M.woodMid());
  box(bx - 0.65, 0, bz - 0.22, bx - 0.55, 0.42, bz + 0.22, M.woodDark());
  box(bx + 0.55, 0, bz - 0.22, bx + 0.65, 0.42, bz + 0.22, M.woodDark());
  box(bx - 0.7, 0.5, bz + 0.22, bx + 0.7, 1.05, bz + 0.28, M.woodMid());
  addSolid([bx - 0.7, 0, bz - 0.28], [bx + 0.7, 1.05, bz + 0.28], "box", "bench");
  const [px, , pz] = CORR.PLANT;
  b.add(cyl(0.16, 0.12, 0.3, 14), M.pot(), tr(px, 0.15, pz));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const m = new THREE.Matrix4().makeRotationZ(0.5).premultiply(new THREE.Matrix4().makeRotationY(a));
    m.setPosition(px + Math.cos(a) * 0.08, 0.55, pz + Math.sin(a) * 0.08);
    b.add(boxGeo(V(-0.05, 0, -0.015), V(0.05, 0.55, 0.015)), M.leaf(), m);
  }
  // framed art + sconce on the -x wall (backing quad = the frame, 1 cm behind the art)
  b.add(faceQuad(-1.465, 2.25, -3.0, 1.02, 1.22, Math.PI / 2), M.goldDark());
  b.add(faceQuad(-1.435, 2.25, -3.0, 0.9, 1.1, Math.PI / 2), M.art1());
  b.add(boxGeo(V(-1.5, 1.88, 0.41), V(-1.44, 2.12, 0.59)), M.gold());
  b.add(faceQuad(-1.38, 2.27, 0.5, 0.14, 0.3, Math.PI / 2), M.sconceGlow());
  b.build(root);
  addPlate(-1.5 + OX, 1.5 + OX, -6, 6, 0, "corridor floor");
  // window light: a slanted shaft + a bright pool on the floor (additive, so it reads as light, not paint)
  const shaftMat = new THREE.MeshBasicMaterial({ color: "#cfe0f5", transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const shaft = new THREE.Mesh(quad(V(1.45, 1.1, -1.7), V(1.45, 1.1, -0.3), V(-0.7, 0.02, 0.2), V(-0.7, 0.02, -1.2)), shaftMat);
  shaft.layers.set(NOINK); root.add(shaft);
  const poolMat = new THREE.MeshBasicMaterial({ color: "#d8e4f5", transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const pool = new THREE.Mesh(quad(V(1.3, 0.02, -1.6), V(1.3, 0.02, -0.4), V(-0.5, 0.02, 0.1), V(-0.5, 0.02, -1.1)), poolMat);
  pool.layers.set(NOINK); root.add(pool);
};

// ---------------- the world ----------------
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit) {
    const R = this.root;
    resetSolids();
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunDisc.renderOrder = -0.5; this.sunDisc.frustumCulled = false; this.sunDisc.layers.set(NOINK);
    R.add(this.sunDisc);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    buildHall(R);
    // the corridor lives in its own subgroup, OX metres to the +x side: the two sets share one
    // world, so they must not overlap (an overlapping corridor wall hid the hall wide shot,
    // its ceiling shadowed the whole hall, and corridor shots saw the hall's stage behind Maya)
    const corrRoot = new THREE.Group();
    corrRoot.position.x = OX;
    R.add(corrRoot);
    buildCorr(corrRoot);
    if ((getInputProps() as { frameCheck?: boolean }).frameCheck) for (const l of [...zfightReport(), ...propReport()]) console.warn(l);
  }

  /** camera-relative sun, frozen per shot: the mean view direction turned by az, lifted by el */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    // both sets are interiors: the shade warms toward the room (interior_shade_mix), so faces never go dead blue
    TONE.uShadeLift.value.set(0.06, 0.05, 0.045);
    { const w = 0.45; TONE.uShadeCol.value.set(L.shade[0] + (0.5 - L.shade[0]) * w, L.shade[1] + (0.4 - L.shade[1]) * w, L.shade[2] + (0.58 - L.shade[2]) * w); }
    this.sun.shadow.radius = 4;
    const pool = POOL[id];
    if (pool) { const pv = V(pool[0], pool[1], pool[2]).applyMatrix4(cam.matrixWorldInverse); TONE.uPool.value.set(pv.x, pv.y, pv.z, pool[3]); }
    else TONE.uPool.value.set(0, 0, 0, 0);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light !== "day";
    this.sunDisc.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      (this.sunDisc.material as THREE.SpriteMaterial).color.set(s.light === "golden" ? new THREE.Color(6.0, 4.4, 2.4) : new THREE.Color(2.2, 2.4, 2.8));
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const ci = { pos: cam.position, right, sun: sunDir, fov: cam.fov };
    const st = stage(id, t, ci);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2 * (p.sy ?? 1), sc2);
      a.mesh.castShadow = L.actorShadow;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    if ((getInputProps() as { frameCheck?: boolean }).frameCheck) {
      if (f > SHOTS[id - 1].a) {
        const mk = (cc: ReturnType<typeof camAt>) => {
          const k = new THREE.PerspectiveCamera(cc.fov, 9 / 16, 0.05, 1500);
          k.position.set(...cc.pos); k.up.set(0, 1, 0); k.lookAt(...cc.look); k.rotateZ(cc.roll); k.updateMatrixWorld(); k.updateProjectionMatrix();
          return k;
        };
        const c0 = camAt(id, f - 1), k0 = mk(c0), k1 = mk(camAt(id, f));
        const d = Math.hypot(c0.look[0] - c0.pos[0], c0.look[1] - c0.pos[1], c0.look[2] - c0.pos[2]);
        const fwd = new THREE.Vector3(), rt = new THREE.Vector3(), upv = new THREE.Vector3(), pt = new THREE.Vector3(), a0 = new THREE.Vector3();
        k0.getWorldDirection(fwd); rt.setFromMatrixColumn(k0.matrixWorld, 0); upv.setFromMatrixColumn(k0.matrixWorld, 1);
        const hy = Math.tan((c0.fov * Math.PI) / 360) * d, hx = hy * (9 / 16);
        let sum = 0;
        for (const dk of [1, 2]) for (const gx of [-0.6, 0, 0.6]) for (const gy of [-0.6, 0, 0.6]) {
          pt.copy(k0.position).addScaledVector(fwd, d * dk).addScaledVector(rt, gx * hx * dk).addScaledVector(upv, gy * hy * dk);
          a0.copy(pt).project(k0); const b = pt.clone().project(k1);
          sum += Math.hypot((b.x - a0.x) * 360, (b.y - a0.y) * 640);
        }
        console.warn(`CAMSPD|${f}|${id}|${(sum / 18).toFixed(1)}`);
      }
      for (const p of st.places) {
        const who = p.key.split("|")[1] ?? "?", sc = p.scale ?? 1;
        const hits = collide(p.x, p.y + 0.06 * sc, p.y + 1.5 * sc, p.z, 0.15 * sc);
        for (const s of hits) console.warn(`COLLIDE|${f}|${id}|${who}|${s.n}@${s.a.map((v) => v.toFixed(2))}`);
        const g = groundAt(p.x, p.z, p.y);
        if (p.y < g - 0.002) console.warn(`FLOOR|${f}|${id}|${who}|sinks ${(g - p.y).toFixed(3)}`);
      }
      for (const p of st.places) {
        const sc2 = p.scale ?? 1, who = p.key.split("|")[1] ?? "?";
        let x0 = Infinity, x1 = -Infinity, y1 = -Infinity, behind = false;
        for (const sx of [-0.3, 0.3]) for (const hy of [0.05, 1.85]) {
          this.v.set(p.x, p.y + hy * sc2, p.z).addScaledVector(right, sx * sc2).project(cam);
          if (this.v.z > 1) behind = true;
          x0 = Math.min(x0, this.v.x); x1 = Math.max(x1, this.v.x); y1 = Math.max(y1, this.v.y);
        }
        if (behind || x1 < -1 || x0 > 1) continue;
        const cx = (x0 + x1) / 2, cut = x0 < -1 || x1 > 1 || y1 > 1;
        if (cut || Math.abs(cx) > 0.62) console.warn(`FRAMECHK|${f}|${id}|${who}|${x0.toFixed(2)}|${x1.toFixed(2)}|${y1.toFixed(2)}|${cut ? "CUT" : "EDGE"}`);
      }
    }
    let fi = 0;
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const fxm = this.fx(fi++);
      fxm.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      fxm.use(p.mode ?? "cut", p.tint ?? 1);
      fxm.mesh.visible = true;
      fxm.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) fxm.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else if (p.wallYaw !== undefined) fxm.mesh.rotation.set(0, p.wallYaw, p.rot ?? 0);
      else { fxm.mesh.quaternion.copy(cam.quaternion); fxm.mesh.rotateZ(p.rot ?? 0); }
      fxm.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }
}
