// The café set of Drama Otak Part 1: one small warm café interior, built from primitives
// (Batch + lam + boxGeo/quad), no kit props. Warm cream walls, wood floor, a glowing window
// (afternoon sun, left), a chalk menu board (right), a round table with two cups, two chairs,
// a counter with a shelf of cups, a pendant lamp over the table, a rug, one framed picture.
// The flashback (P3) reuses this same set — the sepia comes from the light + grade, not new geometry.
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam, Kit, Ray, setSight } from "./build";
import { ctex } from "./paint";
import { NOINK } from "./ink";
import { addSolid, addPlate, label, resetSolids } from "./solids";
import { TABLE, TABLE_H, TABLE_R, CUP_RANI, CUP_MAYA, LAMP, WALL_BACK_Z, WALL_X, WALL_H, WINDOW, MENU, COUNTER } from "./layout";
import { SHOTS, camAt } from "./story";

export type Parts = { root: THREE.Object3D };

const box = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 2) =>
  addSolid([x0, y0, z0], [x1, y1, z1]) && b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const cyl = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, r: number, h: number, seg = 14) =>
  addSolid([x - r, y0, z - r], [x + r, y0 + h, z + r], "cyl") && b.add(new THREE.CylinderGeometry(r, r, h, seg).translate(x, y0 + h / 2, z), m);

// ---------------- painted textures ----------------
const floorTex = () => ctex("cafeFloor", 512, 512, (g, r) => {
  g.fillStyle = "#a97c50"; g.fillRect(0, 0, 512, 512);
  for (let p = 0; p < 8; p++) {
    const y0 = p * 64, c = new THREE.Color("#a97c50").offsetHSL(0, 0, (r() - 0.5) * 0.08);
    g.fillStyle = "#" + c.getHexString(); g.fillRect(0, y0, 512, 64);
    g.strokeStyle = "rgba(60,35,15,0.55)"; g.lineWidth = 3; g.strokeRect(-2, y0, 516, 64);
    for (let k = 0; k < 5; k++) { g.strokeStyle = "rgba(90,55,25,0.25)"; g.lineWidth = 1.5; g.beginPath();
      const yy = y0 + 8 + r() * 48; g.moveTo(0, yy); g.bezierCurveTo(170, yy + 4, 340, yy - 4, 512, yy); g.stroke(); }
    g.strokeStyle = "rgba(60,35,15,0.5)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo((p * 173) % 512, y0); g.lineTo((p * 173) % 512, y0 + 64); g.stroke();
  }
});
const menuTex = () => ctex("cafeMenu", 512, 384, (g) => {
  g.fillStyle = "#2e4038"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#d8cfae"; g.lineWidth = 8; g.strokeRect(16, 16, 480, 352);
  g.fillStyle = "#f2ead0"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 64px Georgia, serif"; g.fillText("MENU", 256, 62);
  g.font = "700 40px Georgia, serif";
  const lines = ["KOPI SUSU", "TEH MANIS", "ROTI BAKAR", "KENTANG GORENG"];
  lines.forEach((t, i) => { g.fillText(t, 256, 140 + i * 56); });
  g.strokeStyle = "rgba(242,234,208,0.5)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(90, 100); g.lineTo(422, 100); g.stroke();
});
const windowTex = () => ctex("cafeWindow", 256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#fff3c8"); gr.addColorStop(0.45, "#ffd98a"); gr.addColorStop(1, "#f2a95e");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(70, 60, 46, 20, -0.4, 0, 7); g.fill();
  g.beginPath(); g.ellipse(180, 110, 60, 24, 0.3, 0, 7); g.fill();
  g.fillStyle = "rgba(120,70,20,0.35)"; g.beginPath(); g.ellipse(200, 220, 70, 26, 0, 0, 7); g.fill(); // distant roofline
});
const pictureTex = () => ctex("cafePicture", 256, 192, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 192);
  gr.addColorStop(0, "#b8d0ec"); gr.addColorStop(0.6, "#e8d9b0"); gr.addColorStop(1, "#8a9a5a");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#5a6a4a"; g.beginPath(); g.moveTo(0, 192); g.lineTo(70, 110); g.lineTo(140, 192); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(90, 192); g.lineTo(180, 90); g.lineTo(256, 192); g.closePath(); g.fill();
  g.fillStyle = "#fff3c8"; g.beginPath(); g.arc(205, 42, 20, 0, 7); g.fill();
});
const rugTex = () => ctex("cafeRug", 512, 512, (g) => {
  g.fillStyle = "#b0603c"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#e8cfa4"; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 232, 0, 7); g.stroke();
  g.strokeStyle = "rgba(232,207,164,0.6)"; g.lineWidth = 4; g.beginPath(); g.arc(256, 256, 200, 0, 7); g.stroke();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; g.fillStyle = i % 2 ? "#e8cfa4" : "#7a3a28";
    g.beginPath(); g.arc(256 + 216 * Math.cos(a), 256 + 216 * Math.sin(a), 9, 0, 7); g.fill(); }
});

/** sight lines of every camera of the film (camera ray at each shot's middle frame) */
export const sightLines = (): Ray[] => SHOTS.map((s) => {
  const f = Math.floor((s.a + s.b) / 2), c = camAt(s.id, f);
  const d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]).normalize();
  return { o: new THREE.Vector3(...c.pos), d, len: 9, core: true };
});

export const buildCafe = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Parts => {
  void kit;
  resetSolids();
  setSight(rays);
  const b = new Batch();
  const wood = lam("cafeWood", () => ({ color: "#7a5230" }));
  const woodDark = lam("cafeWoodDark", () => ({ color: "#5a3a22" }));
  const wallMat = lam("cafeWall", () => ({ color: "#f2e3c8" }));
  const wainsMat = lam("cafeWains", () => ({ color: "#8a5f3c" }));
  const floorMat = lam("cafeFloorM", () => ({ map: floorTex() }));
  const cream = lam("cafeCream", () => ({ color: "#f7efdd" }));
  const cupMat = lam("cafeCup", () => ({ color: "#fbf6ea" }));
  const coffeeMat = lam("cafeCoffee", () => ({ color: "#3a2418" }));
  const boardMat = lam("cafeBoard", () => ({ map: menuTex() }));
  const picMat = lam("cafePic", () => ({ map: pictureTex() }));
  const rugMat = lam("cafeRugM", () => ({ map: rugTex() }));
  const green = lam("cafeGreen", () => ({ color: "#2e4038" }));

  // ---- floor (y = 0) + rug under the table ----
  label("floor");
  addPlate(-WALL_X, WALL_X, WALL_BACK_Z, 5.5, 0, "floor");
  b.add(quad(V(-WALL_X, 0.001, 5.5), V(WALL_X, 0.001, 5.5), V(WALL_X, 0.001, WALL_BACK_Z), V(-WALL_X, 0.001, WALL_BACK_Z), 4, 4), floorMat);
  b.add(new THREE.CylinderGeometry(1.15, 1.15, 0.02, 28).translate(0, 0.012, 0.9), rugMat);
  // warm sun patch from the window on the floor (painted, not a light)
  b.add(quad(V(-2.5, 0.02, -1.2), V(-0.9, 0.02, -1.2), V(-0.2, 0.02, 0.4), V(-1.8, 0.02, 0.4)),
    lam("cafeSunPatch", () => ({ color: "#ffd98a" })));

  // ---- walls: back (z = -2.5) + sides (x = ±4), wainscot band 1 m ----
  label("walls");
  const back = (x0: number, x1: number) => {
    b.add(quad(V(x0, 0, WALL_BACK_Z), V(x1, 0, WALL_BACK_Z), V(x1, WALL_H, WALL_BACK_Z), V(x0, WALL_H, WALL_BACK_Z), 4, 2), wallMat);
    b.add(quad(V(x0, 0, WALL_BACK_Z + 0.02), V(x1, 0, WALL_BACK_Z + 0.02), V(x1, 1.0, WALL_BACK_Z + 0.02), V(x0, 1.0, WALL_BACK_Z + 0.02), 4, 1), wainsMat);
  };
  back(-WALL_X, WINDOW.x0); back(WINDOW.x1, MENU.x0); back(MENU.x1, WALL_X);
  // window opening above/below the glass
  b.add(quad(V(WINDOW.x0, 0, WALL_BACK_Z), V(WINDOW.x1, 0, WALL_BACK_Z), V(WINDOW.x1, WINDOW.y0, WALL_BACK_Z), V(WINDOW.x0, WINDOW.y0, WALL_BACK_Z)), wallMat);
  b.add(quad(V(WINDOW.x0, WINDOW.y1, WALL_BACK_Z), V(WINDOW.x1, WINDOW.y1, WALL_BACK_Z), V(WINDOW.x1, WALL_H, WALL_BACK_Z), V(WINDOW.x0, WALL_H, WALL_BACK_Z)), wallMat);
  for (const sx of [-1, 1]) {
    b.add(quad(V(sx * WALL_X, 0, WALL_BACK_Z), V(sx * WALL_X, 0, 5.5), V(sx * WALL_X, WALL_H, 5.5), V(sx * WALL_X, WALL_H, WALL_BACK_Z), 4, 2), wallMat);
    b.add(quad(V(sx * (WALL_X - 0.02), 0, WALL_BACK_Z), V(sx * (WALL_X - 0.02), 0, 5.5), V(sx * (WALL_X - 0.02), 1.0, 5.5), V(sx * (WALL_X - 0.02), 1.0, WALL_BACK_Z), 4, 1), wainsMat);
  }
  // ---- window: glowing glass (unlit plate) + frame + mullions ----
  const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW.x1 - WINDOW.x0, WINDOW.y1 - WINDOW.y0),
    new THREE.MeshBasicMaterial({ map: windowTex() }));
  winGlow.position.set((WINDOW.x0 + WINDOW.x1) / 2, (WINDOW.y0 + WINDOW.y1) / 2, WALL_BACK_Z + 0.01);
  winGlow.layers.set(NOINK); // the glow must not get world ink lines
  root.add(winGlow);
  const frame = lam("cafeWinFrame", () => ({ color: "#5a3a22" }));
  box(b, frame, WINDOW.x0 - 0.06, WINDOW.y0 - 0.06, WALL_BACK_Z, WINDOW.x0, WINDOW.y1 + 0.06, WALL_BACK_Z + 0.08, 0);
  box(b, frame, WINDOW.x1, WINDOW.y0 - 0.06, WALL_BACK_Z, WINDOW.x1 + 0.06, WINDOW.y1 + 0.06, WALL_BACK_Z + 0.08, 0);
  box(b, frame, WINDOW.x0, WINDOW.y1, WALL_BACK_Z, WINDOW.x1, WINDOW.y1 + 0.06, WALL_BACK_Z + 0.08, 0);
  box(b, frame, WINDOW.x0, WINDOW.y0 - 0.06, WALL_BACK_Z, WINDOW.x1, WINDOW.y0, WALL_BACK_Z + 0.08, 0);
  box(b, frame, (WINDOW.x0 + WINDOW.x1) / 2 - 0.03, WINDOW.y0, WALL_BACK_Z, (WINDOW.x0 + WINDOW.x1) / 2 + 0.03, WINDOW.y1, WALL_BACK_Z + 0.06, 0);
  box(b, frame, WINDOW.x0, (WINDOW.y0 + WINDOW.y1) / 2 - 0.03, WALL_BACK_Z, WINDOW.x1, (WINDOW.y0 + WINDOW.y1) / 2 + 0.03, WALL_BACK_Z + 0.06, 0);
  // window sill + a small potted plant on it
  box(b, wood, WINDOW.x0 - 0.1, WINDOW.y0 - 0.12, WALL_BACK_Z, WINDOW.x1 + 0.1, WINDOW.y0 - 0.06, WALL_BACK_Z + 0.22, 0);
  cyl(b, lam("cafePot", () => ({ color: "#b0603c" })), -2.3, WINDOW.y0 - 0.06, WALL_BACK_Z + 0.12, 0.09, 0.14, 10);
  b.add(new THREE.SphereGeometry(0.16, 12, 8).translate(-2.3, WINDOW.y0 + 0.18, WALL_BACK_Z + 0.12), lam("cafeLeaf", () => ({ color: "#4a7a3c" })));
  b.add(new THREE.SphereGeometry(0.12, 12, 8).translate(-2.18, WINDOW.y0 + 0.28, WALL_BACK_Z + 0.12), lam("cafeLeaf", () => ({ color: "#5a8a44" })));

  // ---- menu board (painted chalk) + framed picture ----
  b.add(quad(V(MENU.x0, MENU.y0, WALL_BACK_Z + 0.02), V(MENU.x1, MENU.y0, WALL_BACK_Z + 0.02), V(MENU.x1, MENU.y1, WALL_BACK_Z + 0.02), V(MENU.x0, MENU.y1, WALL_BACK_Z + 0.02)), boardMat);
  box(b, woodDark, MENU.x0 - 0.05, MENU.y0 - 0.05, WALL_BACK_Z, MENU.x0, MENU.y1 + 0.05, WALL_BACK_Z + 0.04, 0);
  box(b, woodDark, MENU.x1, MENU.y0 - 0.05, WALL_BACK_Z, MENU.x1 + 0.05, MENU.y1 + 0.05, WALL_BACK_Z + 0.04, 0);
  b.add(quad(V(-3.6, 1.5, WALL_BACK_Z + 0.02), V(-2.9, 1.5, WALL_BACK_Z + 0.02), V(-2.9, 2.05, WALL_BACK_Z + 0.02), V(-3.6, 2.05, WALL_BACK_Z + 0.02)), picMat);
  box(b, woodDark, -3.66, 1.44, WALL_BACK_Z, -2.84, 1.5, WALL_BACK_Z + 0.04, 0);
  box(b, woodDark, -3.66, 2.05, WALL_BACK_Z, -2.84, 2.11, WALL_BACK_Z + 0.04, 0);

  // ---- table: round top + pedestal + base ----
  label("table");
  cyl(b, wood, TABLE[0], TABLE_H - 0.05, TABLE[2], TABLE_R, 0.05, 28);
  cyl(b, woodDark, TABLE[0], 0.04, TABLE[2], 0.055, TABLE_H - 0.09, 12);
  cyl(b, woodDark, TABLE[0], 0.005, TABLE[2], 0.32, 0.035, 20);
  // ---- cups + saucers on the table ----
  for (const [cx, cz] of [[CUP_RANI[0], CUP_RANI[2]], [CUP_MAYA[0], CUP_MAYA[2]]]) {
    cyl(b, cupMat, cx, TABLE_H, cz, 0.09, 0.012, 16); // saucer
    cyl(b, cupMat, cx, TABLE_H + 0.012, cz, 0.055, 0.09, 16); // cup
    cyl(b, coffeeMat, cx, TABLE_H + 0.085, cz, 0.048, 0.012, 16); // coffee surface
  }
  // ---- chairs (seat + back + legs) at the two seats, facing +z ----
  label("chairs");
  for (const [sx, sz] of [[-0.62, 0.05], [0.62, 0.05]]) {
    box(b, wood, sx - 0.23, 0.44, sz - 0.48, sx + 0.23, 0.49, sz - 0.02, 0); // seat
    box(b, wood, sx - 0.23, 0.49, sz - 0.5, sx + 0.23, 0.82, sz - 0.45, 0); // back (low: must stay below chin level)
    for (const [lx, lz] of [[-0.19, -0.44], [0.19, -0.44], [-0.19, -0.06], [0.19, -0.06]])
      box(b, woodDark, sx + lx - 0.025, 0.005, sz + lz - 0.025, sx + lx + 0.025, 0.44, sz + lz + 0.025, 0);
  }

  // ---- counter (right wall) + shelf of cups above it ----
  label("counter");
  box(b, wood, COUNTER.x0, 0, COUNTER.z0, COUNTER.x1, COUNTER.h, COUNTER.z1);
  box(b, cream, COUNTER.x0 - 0.05, COUNTER.h, COUNTER.z0 - 0.05, COUNTER.x1 + 0.05, COUNTER.h + 0.05, COUNTER.z1 + 0.05, 0);
  box(b, woodDark, COUNTER.x0, 1.7, -2.4, COUNTER.x1, 1.74, -2.3, 0); // shelf
  for (let i = 0; i < 4; i++) cyl(b, i % 2 ? cupMat : lam("cafeCup2", () => ({ color: "#c9a24e" })), 3.25 + i * 0.16, 1.74, -2.35, 0.045, 0.1, 12);

  // ---- pendant lamp over the table: cord + shade (the warm glow itself is an fx in cast.ts) ----
  label("lamp");
  cyl(b, lam("cafeCord", () => ({ color: "#2a2230" })), LAMP[0], 2.5, LAMP[2], 0.012, 0.7, 8);
  b.add(new THREE.ConeGeometry(0.22, 0.22, 20, 1, true).translate(LAMP[0], 2.42, LAMP[2]), green);
  b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(LAMP[0], 2.34, LAMP[2]), lam("cafeBulb", () => ({ color: "#ffe2a8" })));

  b.build(root);
  setSight([]);
  return { root };
};
