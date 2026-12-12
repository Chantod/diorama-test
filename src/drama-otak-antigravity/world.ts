// Complete 3D world for "Drama Otak Part 1 — Versi Antigravity":
// ONE 3D low-poly cafe terrace at x=0 (round table, 2 chairs, corner walls —
// never a flat 0-degree frontal wall — diegetic menu board, street + shops +
// tree + bench across) and a sepia flashback street at x=60 (Dimas on the
// sidewalk, Rani in a doorway, archway the camera flies through in Shot 8).
// P4 metaphor props (coin stack + big hourglass) are revealed on the table in Shot 10.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ctex, rep, cloudHD, CLOUD_DAY, CLOUD_GOLD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, ShotDef, Light, camAt, clamp01, propsRevealAt,
} from "./story";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const matCache = new Map<string, THREE.MeshLambertMaterial>();
const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = matCache.get(key);
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()), 0.15) as THREE.MeshLambertMaterial;
    matCache.set(key, m);
  }
  return m;
};

const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0) => {
  const s = max.clone().sub(min), g = new THREE.BoxGeometry(s.x, s.y, s.z);
  g.translate((min.x + max.x) / 2, (min.y + max.y) / 2, (min.z + max.z) / 2);
  if (tile) {
    const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i));
      const u = nx > 0.5 ? pos.getZ(i) : pos.getX(i);
      const v = ny > 0.5 ? pos.getZ(i) : pos.getY(i);
      uv.setXY(i, u / tile, v / tile);
    }
  }
  return g;
};

class Batch {
  private map = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(g: THREE.BufferGeometry, m: THREE.Material, mat?: THREE.Matrix4) {
    const c = mat ? g.clone().applyMatrix4(mat) : g.clone();
    const list = this.map.get(m); if (list) list.push(c); else this.map.set(m, [c]);
  }
  build(root: THREE.Object3D, castShadow = true) {
    for (const [m, gs] of this.map) {
      const merged = mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)), false);
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, m);
      mesh.castShadow = castShadow; mesh.receiveShadow = true;
      root.add(mesh);
    }
  }
}

// ---------------- Painted Canvas2D textures ----------------
const tileTex = (key: string, c1: string, c2: string, grout: string) => ctex(key, 512, 512, (g) => {
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      g.fillStyle = ((x / 64 + y / 64) % 2 === 0) ? c1 : c2;
      g.fillRect(x, y, 64, 64);
    }
  }
  g.strokeStyle = grout; g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
});

const asphaltTex = () => ctex("asphaltDrama", 512, 512, (g) => {
  g.fillStyle = "#525864"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) {
    const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 512;
    const y = (Math.sin(i * 47.3) * 0.5 + 0.5) * 512;
    g.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.05)" : "rgba(18,22,28,0.08)";
    g.fillRect(x, y, 4, 4);
  }
});

const woodTex = () => ctex("woodDrama", 512, 512, (g) => {
  g.fillStyle = "#c88d56"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = y % 128 === 0 ? "#be824c" : "#cf955e";
    g.fillRect(0, y, 512, 62);
    g.fillStyle = "#87572c"; g.fillRect(0, y + 62, 512, 2);
  }
});

// Diegetic A-frame menu board (unlit material so the text stays readable)
const menuBoardTex = () => ctex("menuDrama", 512, 640, (g) => {
  g.fillStyle = "#22303c"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "#8a5a36"; g.lineWidth = 20; g.strokeRect(10, 10, 492, 620);
  g.fillStyle = "#ffd66b"; g.font = "900 64px 'Trebuchet MS', sans-serif";
  g.textAlign = "center";
  g.fillText("MENU", 256, 96);
  g.fillStyle = "#ffffff"; g.font = "700 40px 'Trebuchet MS', sans-serif";
  g.fillText("KOPI SUSU  18K", 256, 200);
  g.fillText("TEH MELATI  12K", 256, 280);
  g.fillText("ROTI BAKAR  15K", 256, 360);
  g.fillStyle = "#8ce8ff"; g.font = "800 36px 'Trebuchet MS', sans-serif";
  g.fillText("BUKA 10.00 - 21.00", 256, 480);
});

const shopSignTex = (label: string, bg: string) => ctex(`shop_${label}`, 1024, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#ffffff";
  g.font = "900 92px 'Montserrat', 'Trebuchet MS', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(label, 512, 128);
});

// ---------------- Sky dome shader & sun/moon ----------------
const discTex = () => ctex("sunDiscDrama", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHaloDrama", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(Math.min(1, a) * 255);
  }
  g.putImageData(im, 0, 0);
});

const skyShader = () => new THREE.ShaderMaterial({
  depthWrite: false, side: THREE.BackSide, fog: false,
  uniforms: {
    c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
    c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
  },
  vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform vec3 c0,c1,c2,c3,c4;uniform vec4 e;varying vec3 vD;
    void main(){float a=asin(clamp(normalize(vD).y,-1.,1.));
    vec3 col=mix(c0,c1,smoothstep(0.,e.x,a));col=mix(col,c2,smoothstep(e.x,e.y,a));
    col=mix(col,c3,smoothstep(e.y,e.z,a));col=mix(col,c4,smoothstep(e.z,e.w,a));
    gl_FragColor=vec4(col,1.);}`,
});

const CLOUD_NIGHT = { lit: "#5a6ea8", mid: "#3c4c80", shade: "#25305a" };

export class World {
  root = new THREE.Group();
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bfe0f5", 25, 420);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<Light, THREE.CanvasTexture[]>;
  private sunCache = new Map<number, THREE.Vector3>();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];

  // Dynamic story props
  private windowGlassMat!: THREE.MeshBasicMaterial;
  private sunPatch!: THREE.Mesh;
  private coinStack!: THREE.Group;
  private hourglass!: THREE.Group;

  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4();
  private sph = new THREE.Sphere();
  private v = new THREE.Vector3();

  constructor() {
    this.hemi = new THREE.HemisphereLight("#ffffff", "#5a6370", 1.15);
    this.sun = new THREE.DirectionalLight("#fff6e4", 1.7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.root.add(this.hemi, this.sun, this.sun.target);

    this.skyMat = skyShader();
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 24), this.skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.root.add(this.sky);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: 0xffe4b8, transparent: true, depthWrite: false, fog: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: 0xffd09a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.sunDisc.layers.set(NOINK); this.sunHalo.layers.set(NOINK);
    this.root.add(this.sunHalo, this.sunDisc);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((i) => cloudHD(i, CLOUD_DAY)),
      golden: [0, 1, 2, 3].map((i) => cloudHD(i, CLOUD_GOLD)),
      night: [0, 1, 2, 3].map((i) => cloudHD(i, CLOUD_NIGHT)),
    };
    const cg = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3, d = 140 + (i % 3) * 45;
      const m = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 32 + (i % 3) * 14, Math.sin(a) * d);
      m.scale.set(42 + (i % 3) * 14, 18 + (i % 2) * 6, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.root.add(m);
    }

    this.buildAllZones();
  }

  private actor(i: number): Actor {
    while (this.actors.length <= i) this.actors.push(new Actor(this.root));
    return this.actors[i];
  }
  private fx(i: number): Fx {
    while (this.fxs.length <= i) this.fxs.push(new Fx(this.root));
    return this.fxs[i];
  }

  private makeChair(x: number, z: number, yaw: number, mat: THREE.Material, matDark: THREE.Material): void {
    // Simple wooden chair: seat + back + 4 legs, yawed to face the table
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), mat);
    seat.position.y = 0.48;
    g.add(seat); // backless stool: a backrest would block the sitter from side cameras (shots 2-6)
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.05), matDark);
      leg.position.set(lx, 0.24, lz);
      g.add(leg);
    }
    g.position.set(x, 0.08, z);
    g.rotation.y = yaw;
    g.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.root.add(g);
  }

  private makeCoinStack(): THREE.Group {
    const g = new THREE.Group();
    const gold = lam("coinGold", () => ({ color: "#f2b838" }));
    const goldDark = lam("coinGoldDark", () => ({ color: "#c98f1e" }));
    for (let i = 0; i < 12; i++) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.024, 18), i % 2 === 0 ? gold : goldDark);
      c.position.set((i % 3 === 0 ? 0.012 : i % 3 === 1 ? -0.01 : 0.004), 0.012 + i * 0.024, (i % 2 === 0 ? 0.008 : -0.008));
      c.castShadow = true;
      g.add(c);
    }
    // Scattered coins on the table
    for (let i = 0; i < 5; i++) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), gold);
      const a = i * 1.35;
      c.position.set(0.22 + Math.cos(a) * 0.14, 0.01, 0.16 + Math.sin(a) * 0.12);
      c.rotation.y = a;
      c.castShadow = true;
      g.add(c);
    }
    return g;
  }

  private makeHourglass(): THREE.Group {
    const g = new THREE.Group();
    const wood = lam("hgWood", () => ({ color: "#5a3a22" }));
    const glass = new THREE.MeshBasicMaterial({ color: "#bfe3ff", transparent: true, opacity: 0.45 });
    const sand = lam("hgSand", () => ({ color: "#f2c34b" }));
    // Frame: bottom + top discs, two side posts
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 20), wood);
    bot.position.y = 0.025;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.05, 20), wood);
    top.position.y = 0.6;
    g.add(bot, top);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.05), wood);
      post.position.set(s * 0.2, 0.325, 0);
      g.add(post);
    }
    // Glass bulbs (two cones tip to tip)
    const up = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.26, 20), glass);
    up.position.y = 0.44; up.rotation.x = Math.PI;
    const dn = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.26, 20), glass);
    dn.position.y = 0.19;
    g.add(up, dn);
    // Sand: mound in the bottom bulb + thin stream
    const mound = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.12, 16), sand);
    mound.position.y = 0.11;
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8), sand);
    stream.position.y = 0.315;
    g.add(mound, stream);
    g.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
    return g;
  }

  private buildAllZones() {
    const b = new Batch();
    const matAsphalt = lam("asph", () => ({ map: rep(asphaltTex(), 4, 4) }));
    const matWood = lam("wood", () => ({ map: rep(woodTex(), 2, 2) }));
    const matDarkIron = lam("iron", () => ({ color: "#343b46" }));
    const matCream = lam("cream", () => ({ color: "#f6e3c2" }));
    const matPeach = lam("peach", () => ({ color: "#e8c9a0" }));
    const matGold = lam("gold", () => ({ color: "#f2b838" }));
    const matGreen = lam("green", () => ({ color: "#2d8c4e" }));
    const matRed = lam("red", () => ({ color: "#d6382e" }));

    // =========================================================================
    // ZONE 1: CAFE TERRACE (x = 0) — corner walls, round table, street + shops
    // =========================================================================
    b.add(boxGeo(V(-14, -0.2, -14), V(14, 0, 14), 3), matAsphalt);
    // Raised terrace deck
    b.add(boxGeo(V(-3.4, 0, -2.2), V(3.4, 0.08, 2.6), 1.5), lam("patio", () => ({ map: rep(tileTex("cTile", "#ebd6b7", "#dfc6a2", "#b3946c"), 3, 3) })));
    // Corner walls: back wall (z=-2.2) + left wall (x=-3.4) — never flat frontal 0 deg
    b.add(boxGeo(V(-3.4, 0.08, -2.4), V(3.4, 3.3, -2.2)), matCream);
    b.add(boxGeo(V(-3.4, 0.08, -2.2), V(-3.2, 3.3, 2.6)), matPeach);
    // Awning stripes over the terrace (red/cream, angled view from the street)
    for (let i = 0; i < 6; i++) {
      b.add(boxGeo(V(-3.0 + i * 1.0, 2.9, -1.2), V(-2.0 + i * 1.0, 3.08, 0.6)), i % 2 === 0 ? matRed : matCream);
    }
    // Window on the back wall (warm glass at night, dark glass by day — swapped in update())
    this.windowGlassMat = new THREE.MeshBasicMaterial({ color: "#2c4a6b" });
    const winGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 0.06), this.windowGlassMat);
    winGlass.position.set(1.9, 2.0, -2.18);
    this.root.add(winGlass);
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.36, 0.04), matDarkIron);
    winFrame.position.set(1.9, 2.0, -2.2);
    // frame behind glass would hide it — instead draw 4 thin bars around the glass
    this.root.remove(winFrame);
    for (const [w, h, dx, dy] of [[1.56, 0.08, 0, 0.64], [1.56, 0.08, 0, -0.64], [0.08, 1.36, -0.74, 0], [0.08, 1.36, 0.74, 0]] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), matDarkIron);
      bar.position.set(1.9 + dx, 2.0 + dy, -2.17);
      this.root.add(bar);
    }
    // Warm sun patch on the deck under the window (day/golden only — hidden at night)
    this.sunPatch = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.1),
      new THREE.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.32, depthWrite: false })
    );
    this.sunPatch.rotation.x = -Math.PI / 2;
    this.sunPatch.rotation.z = 0.4;
    this.sunPatch.position.set(1.5, 0.095, -0.9);
    this.root.add(this.sunPatch);

    // Diegetic A-frame menu board (left foreground, clear of faces)
    const menuMat = new THREE.MeshBasicMaterial({ map: menuBoardTex(), toneMapped: false });
    const menuBoard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.05), menuMat);
    menuBoard.position.set(-2.6, 0.55, 2.0);
    menuBoard.rotation.y = -0.45;
    menuBoard.layers.set(NOINK);
    this.root.add(menuBoard);
    const menuLegL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.05), matDarkIron);
    menuLegL.position.set(-2.78, 0.09, 2.12);
    const menuLegR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.05), matDarkIron);
    menuLegR.position.set(-2.42, 0.09, 1.88);
    this.root.add(menuLegL, menuLegR);

    // Round table + pedestal + 2 coffee cups
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 28), matWood);
    tableTop.position.set(0, 0.68, 0.9); tableTop.castShadow = true; tableTop.receiveShadow = true;
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 12), matDarkIron);
    pedestal.position.set(0, 0.38, 0.9);
    const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.06, 20), matDarkIron);
    tableBase.position.set(0, 0.11, 0.9);
    this.root.add(tableTop, pedestal, tableBase);
    const cupMat = lam("cupCream", () => ({ color: "#f7f5ee" }));
    const coffeeMat = lam("coffee", () => ({ color: "#4a2c14" }));
    for (const [cx, cz] of [[-0.35, 1.15], [0.4, 0.65]] as const) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 14), cupMat);
      cup.position.set(cx, 0.76, cz); cup.castShadow = true;
      const cof = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.012, 14), coffeeMat);
      cof.position.set(cx, 0.805, cz);
      this.root.add(cup, cof);
    }
    // Two chairs, yawed to face the table (Rani left-near, Maya right-far)
    this.makeChair(-0.72, 1.5, 2.26, matWood, matDarkIron);
    this.makeChair(0.72, 0.3, -0.88, matWood, matDarkIron);

    // P4 metaphor props on the table (revealed in Shot 10, scale-in)
    this.coinStack = this.makeCoinStack();
    this.coinStack.position.set(0.38, 0.71, 1.05);
    this.hourglass = this.makeHourglass();
    this.hourglass.position.set(-0.38, 0.71, 0.95);
    this.coinStack.visible = false;
    this.hourglass.visible = false;
    this.root.add(this.coinStack, this.hourglass);

    // Street furniture across: tree (right) + bench (left, far enough from every camera)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.6, 10), lam("trunk", () => ({ color: "#6b4a2f" })));
    trunk.position.set(4.2, 0.8, 6.2); trunk.castShadow = true;
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), matGreen);
    leaf1.position.set(4.2, 2.1, 6.2); leaf1.scale.set(1, 0.85, 1); leaf1.castShadow = true;
    const leaf2 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), lam("leaf2", () => ({ color: "#3f9e58" })));
    leaf2.position.set(4.7, 1.7, 6.4); leaf2.castShadow = true;
    this.root.add(trunk, leaf1, leaf2);
    const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.45), matWood);
    benchSeat.position.set(-5.5, 0.45, 7.5); benchSeat.castShadow = true;
    const benchBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 0.06), matWood);
    benchBack.position.set(-5.5, 0.72, 7.72);
    this.root.add(benchSeat, benchBack);
    for (const bx of [-6.1, -4.9]) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.45, 0.4), matDarkIron);
      bl.position.set(bx, 0.22, 7.5);
      this.root.add(bl);
    }

    // Shops across the street (z 9..12) + streetlamp near the terrace
    b.add(boxGeo(V(-6.5, 0, 9), V(-2.5, 3.6, 12)), lam("shopA", () => ({ color: "#d8a87e" })));
    b.add(boxGeo(V(-1.5, 0, 9), V(2.5, 4.2, 12)), lam("shopB", () => ({ color: "#a4b8cf" })));
    b.add(boxGeo(V(3.5, 0, 9), V(7.5, 3.2, 12)), lam("shopC", () => ({ color: "#b6d9c7" })));
    for (let i = 0; i < 4; i++) {
      b.add(boxGeo(V(-6.2 + i * 1.0, 2.5, 8.7), V(-5.2 + i * 1.0, 2.66, 9.6)), i % 2 === 0 ? matRed : matCream);
      b.add(boxGeo(V(-1.2 + i * 1.0, 2.7, 8.7), V(-0.2 + i * 1.0, 2.86, 9.6)), i % 2 === 0 ? matCream : matGold);
    }
    // (Shop sign removed: it sat on the Shot-1 glide path and clipped the camera ~f=96.)


    // Background houses behind the cafe
    b.add(boxGeo(V(-9, 0, -10), V(-4.2, 5.2, -5)), lam("houseA", () => ({ color: "#d8a87e" })));
    b.add(boxGeo(V(4.2, 0, -10), V(9, 5.8, -5)), lam("houseB", () => ({ color: "#a4b8cf" })));

    // =========================================================================
    // ZONE 2: FLASHBACK STREET (x = 60) — sepia, golden light
    // =========================================================================
    b.add(boxGeo(V(48, -0.2, -12), V(72, 0, 12), 2.5), lam("sepiaPav", () => ({ map: rep(tileTex("sepTile", "#e6d3ae", "#dcc298", "#b3946c"), 4, 4) })));
    // House front with doorway (Rani stands in it) + second house with a window
    b.add(boxGeo(V(57, 0, -2.3), V(64, 3.6, -2.1)), lam("fbHouse", () => ({ color: "#f0d8ae" })));
    b.add(boxGeo(V(52, 0, -2.3), V(56.5, 3.2, -2.1)), lam("fbHouse2", () => ({ color: "#d8b48a" })));
    // Door (dark brown, recessed look via a slightly proud frame)
    b.add(boxGeo(V(61.05, 0, -2.18), V(61.95, 2.15, -2.08)), lam("fbDoor", () => ({ color: "#5a3a22" })));
    b.add(boxGeo(V(60.95, 2.15, -2.18), V(62.05, 2.3, -2.08)), matDarkIron);
    // Window on the second house
    const fbWin = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.06), new THREE.MeshBasicMaterial({ color: "#3a5a7a" }));
    fbWin.position.set(54.2, 1.9, -2.06);
    this.root.add(fbWin);
    // Archway the Shot-8 camera flies through (posts + lintel + small roof)
    b.add(boxGeo(V(57.12, 0, -0.75), V(57.3, 2.6, -0.45)), lam("archWood", () => ({ color: "#a8763e" })));
    b.add(boxGeo(V(58.7, 0, -0.75), V(58.88, 2.6, -0.45)), lam("archWood", () => ({ color: "#a8763e" })));
    b.add(boxGeo(V(57.07, 2.6, -0.78), V(58.93, 2.78, -0.42)), lam("archWood", () => ({ color: "#a8763e" })));
    b.add(boxGeo(V(56.97, 2.78, -0.85), V(59.03, 2.9, -0.35)), matRed);
    // Sidewalk strip where Dimas walks
    b.add(boxGeo(V(56, 0, 0.2), V(64, 0.1, 1.6)), lam("fbWalk", () => ({ color: "#e0cba6" })));
    // Flashback streetlamp (golden glow) + a house across the street for depth
    const fbLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.8, 10), matDarkIron);
    fbLamp.position.set(58.5, 1.4, 1.2);
    const fbLampHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffcf9e" }));
    fbLampHead.position.set(58.5, 2.85, 1.2);
    this.root.add(fbLamp, fbLampHead);
    b.add(boxGeo(V(57, 0, 6), V(63, 3.4, 9)), lam("fbAcross", () => ({ color: "#c9a06a" })));

    b.build(this.root);
  }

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

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);

    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);

    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);

    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;

    // Sun disc in golden, moon disc at night (same sprite, night preset colour)
    const showDisc = s.light === "golden" || s.light === "night";
    this.sunDisc.visible = this.sunHalo.visible = showDisc;
    if (showDisc) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }

    // ---- Cafe: window glass warms up at night, sun patch only in day/golden ----
    this.windowGlassMat.color.set(s.light === "night" ? "#ffd08a" : "#2c4a6b");
    this.sunPatch.visible = s.light !== "night";

    // ---- P4 props: coin stack + hourglass reveal on the table (Shot 10 scale-in) ----
    const rev = id === 10 ? propsRevealAt(f) : id > 10 ? 1 : 0;
    this.coinStack.visible = this.hourglass.visible = rev > 0;
    if (rev > 0) {
      const sc2 = Math.max(rev, 0.001);
      this.coinStack.scale.setScalar(sc2);
      this.hourglass.scale.setScalar(sc2);
    }

    // ---- Cast + FX ----
    const st = stage(id, f, cam.position);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [360, 600, 0.6];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.useGhost(!!p.ghost);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = !p.ghost && L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;

    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;

    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
