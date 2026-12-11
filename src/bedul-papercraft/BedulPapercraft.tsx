import React, { useMemo } from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* BEDUL DAN BAPAK PEMULUNG — RESET ke PAPERCRAFT pop-up book.         */
/* Skill: papercraft v0.7.0 (xikhar, MIT) — pop-up book / diorama      */
/* kertas: kartu cardstock datar bertepi potong tipis yang terlipat    */
/* naik dari alas, bayangan lembut BERWARNA dunia, lensa macro         */
/* tilt-shift, gerakan engsel yang tenang, suara kertas lembut.        */
/* Dibangun dengan three.js di Remotion, tanpa image generation.       */
/*                                                                     */
/* PAPER SPEC (SKILL.md section 3) — ditulis lengkap di README.md.     */
/* Ringkas:                                                            */
/* BRIEF   kampung Indonesia, sore hari, hangat, haru; Bedul malu      */
/*         bapaknya pemulung -> twist buku tabungan -> ikut narik       */
/*         gerobak.                                                    */
/* PALETTE tanah hangat: ground krem pucat #E8D9B0, jalan tanah        */
/*         #C9A06B, rumah krem #F2E3C2, atap bata #B0492F, daun        */
/*         hijau kertas #5E8F3E, teal Bedul #2E7D6B, abu Bapak         */
/*         #8D8578, aksen kuning #FFD60A + oranye senja #FF8A3D,       */
/*         tinta gelap #4A2E14 (cut edge), bayangan amber #A0602C.     */
/* LIGHT   key hangat #FFDCB2, azimuth ~55 deg dari sumbu kamera,      */
/*         elevasi ~50 deg, fill frontal 1/3 key, bayangan amber.     */
/* LENS    FOV vertikal 30 deg, kamera ~30 deg ke bawah, tanah         */
/*         printed melewati semua tepi frame (tanpa langit/horizon).   */
/* GROUND  jalan tanah kampung printed (jalan + rumput + bunga         */
/*         kertas), pita fokus di tengah, kartu rumput blur di tepi.  */
/* MOTION  HANYA rotasi engsel: naik cepat overshoot 8-15% + quiver,  */
/*         settle ~1 dtk; stagger 0,05-0,1 dtk; TIDAK ada             */
/*         scale/stretch/fade-in pada benda kertas.                   */
/* LIFE    daun jatuh, asap cerobong, burung kertas, debu sore.        */
/* BANNED  gloss/specular, bayangan abu-abu/hitam, halo putih merata, */
/*         kartu edge-on, horizon/langit, scale-pop, fade-in benda.   */
/*                                                                     */
/* Naskah / VO / caption SAMA PERSIS dengan versi 3D boneka            */
/* (BedulBapakPemulung): VO suara D 57,962 dtk, caption BESAR          */
/* KAPITAL putih + kata aktif kuning. Cerita TIDAK diubah.             */
/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeOutBack = (p: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
const smoothstep = (p: number) => p * p * (3 - 2 * p);
const STRIDE = 0.55;
const walkPhaseFromDistance = (dist: number) => (dist / STRIDE) * Math.PI;
const blinkScale = (frame: number, offset = 0) => {
  const t = (frame + offset) % 110;
  if (t < 3 || t > 103) return 1;
  const k = t <= 6 ? (t - 3) / 3 : t >= 100 ? (103 - t) / 3 : 0;
  return 1 - 0.88 * k;
};
/* Hinge pop-up (law 10): kartu naik dari posisi terlipat (-72 deg)
   ke tegak dengan overshoot 8-15% lalu quiver, settle ~1 dtk (28f).
   delay = stagger antar bagian (0,05-0,1 dtk = 2-3 frame per bagian). */
const hingeAngle = (frame: number, delay = 0) => {
  const t = clamp01((frame - delay) / 28);
  return (1 - easeOutBack(t)) * -1.25;
};

const EDGE = "#4A2E14"; // cut edge: garis coklat gelap tipis di siluet
const SKIN = "#F0C08A";
const SKIN_BAPAK = "#D9A06B";
const HAIR = "#2B2118";
const TEAL = "#2E7D6B";
const BROWN_DARK = "#5D4228";
const GREY_SHIRT = "#8D8578";
const PANTS_DARK = "#3A3F4A";
const PANTS_BAPAK = "#5A4A3A";
const GROUND_TONE = "#E8D9B0";
const ROAD_TONE = "#C9A06B";

/* Warna tanah printed per scene (ground lebih pucat/muted dari kartu). */
const GROUND_COLORS = ["#E8D9B0", "#E2CFA3", "#E8D9B0", "#EFD6A0", "#E8C08A"];

/* ------------------------------ tekstur kertas ------------------------------ */

/* Serat kertas halus (satu tile, dipakai di tanah + mahkota pohon). */
const useFibreTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    // transparan: hanya serat yang digambar, warna dasar tanah tetap terlihat
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const v = 215 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgba(${v},${v - 12},${v - 38},0.35)`;
      ctx.fillRect(x, y, 1 + Math.random() * 2, 1);
    }
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.strokeStyle = "rgba(160,130,90,0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 6 + Math.random() * 10, y + (Math.random() - 0.5) * 4);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

/* Tanah printed: jalan tanah kampung + rumput + bunga kertas + serat. */
const useGroundTexture = (base: string, fibre: THREE.Texture) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.drawImage(fibre.image as HTMLCanvasElement, 0, 0, 1024, 1024);
    // jalan tanah membujur (leading line, membengkok 2x)
    ctx.fillStyle = ROAD_TONE;
    ctx.beginPath();
    ctx.moveTo(452, 0);
    ctx.bezierCurveTo(440, 340, 500, 620, 470, 1024);
    ctx.lineTo(590, 1024);
    ctx.bezierCurveTo(620, 620, 560, 340, 572, 0);
    ctx.closePath();
    ctx.fill();
    // tapak kaki / kerikil di jalan
    ctx.fillStyle = "rgba(120,85,45,0.35)";
    for (let i = 0; i < 90; i++) {
      ctx.beginPath();
      ctx.arc(340 + Math.random() * 260, Math.random() * 1024, 2 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // rumput + bunga kertas di luar jalan
    for (let i = 0; i < 130; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      if (x > 430 && x < 610) continue;
      ctx.strokeStyle = i % 5 === 0 ? "#C96A3B" : "#5E8F3E";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 8, y - 10 - Math.random() * 8);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [base, fibre]);

/* Mahkota pohon: kolase daun (15-25 daun, tiap daun ~1/7 lebar mahkota). */
const useLeafTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#5E8F3E";
    ctx.fillRect(0, 0, 512, 512);
    const greens = ["#6FA344", "#4E7A33", "#7FA84E", "#5E8F3E"];
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = greens[i % greens.length];
      ctx.beginPath();
      ctx.ellipse(60 + Math.random() * 392, 60 + Math.random() * 392, 42 + Math.random() * 30, 30 + Math.random() * 22, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#C96A3B";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(80 + Math.random() * 352, 80 + Math.random() * 352, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

/* Halaman buku tabungan (sama seperti v2): "BUAT KULIAH BEDUL". */
const usePassbookTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 640;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#FFF8E8";
    ctx.fillRect(0, 0, 1024, 640);
    ctx.strokeStyle = "#B0492F";
    ctx.lineWidth = 12;
    ctx.strokeRect(20, 20, 984, 600);
    ctx.fillStyle = "#B0492F";
    ctx.font = "900 64px Arial, Helvetica, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BUKU TABUNGAN", 512, 110);
    ctx.fillStyle = "#22385E";
    ctx.font = "900 96px Arial, Helvetica, sans-serif";
    ctx.fillText("BUAT KULIAH", 512, 290);
    ctx.fillText("BEDUL", 512, 410);
    ctx.fillStyle = "#1E7A5A";
    ctx.font = "700 56px Arial, Helvetica, sans-serif";
    ctx.fillText("— BAPAK —", 512, 520);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

/* ------------------------------ util kertas ------------------------------ */

/* PBox: satu lembar kertas tebal (1,5-3% tinggi hero) sebagai box,
   matte total, dengan cut edge coklat gelap di siluet (EdgesGeometry).
   Per-sheet tone: variasi nilai +-5% dari seed (tidak berkedip). */
const PBox: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number, number];
  color: string;
  map?: THREE.Texture;
  seed?: number;
  edge?: boolean;
  castShadow?: boolean;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], size, color, map, seed = 0, edge = true, castShadow = true }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(size[0], size[1], size[2]), [size]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  const tone = useMemo(() => {
    const h = Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
    return 0.95 + h * 0.1;
  }, [seed]);
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0 });
    m.color.multiplyScalar(tone);
    if (map) m.map = map;
    return m;
  }, [color, tone, map]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={mat} castShadow={castShadow} receiveShadow />
      {edge && (
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={EDGE} />
        </lineSegments>
      )}
    </group>
  );
};

/* PCylinder: silinder matte (roda, botol, tiang) dengan cut edge. */
const PCylinder: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  args: [number, number, number, number];
  color: string;
  seed?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], args, color, seed = 0 }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]), [args]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={1} metalness={0} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={EDGE} />
      </lineSegments>
    </group>
  );
};

/* Contact shadow: smear gelap hangat di kaki benda (contact darkening). */
const Contact: React.FC<{ position: [number, number, number]; scale?: number; opacity?: number }> = ({
  position,
  scale = 1,
  opacity = 0.28,
}) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[scale, scale, 1]}>
    <circleGeometry args={[0.55, 32]} />
    <meshBasicMaterial color="#5A3214" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

/* Pop: pembungkus engsel — bagian naik dari terlipat ke tegak saat
   scene dimulai, stagger per delay. */
const Pop: React.FC<{ frame: number; delay?: number; position: [number, number, number]; children: React.ReactNode }> = ({
  frame,
  delay = 0,
  position,
  children,
}) => (
  <group position={position} rotation={[hingeAngle(frame, delay), 0, 0]}>
    {children}
  </group>
);

/* ------------------------------ matahari kertas ------------------------------ */

/* Matahari = kartu bundar datar (disc) menghadap kamera + sinar kertas. */
const PaperSun: React.FC<{ position: [number, number, number]; scale?: number; color?: string }> = ({
  position,
  scale = 1,
  color = "#FFB84D",
}) => (
  <group position={position} scale={scale}>
    <mesh rotation={[0.35, 0, 0]}>
      <circleGeometry args={[0.62, 32]} />
      <meshBasicMaterial color={color} />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <group key={i} position={[Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0]} rotation={[0.35, 0, a + Math.PI / 2]}>
          <PBox size={[0.09, 0.34, 0.04]} color={color} edge={false} castShadow={false} />
        </group>
      );
    })}
  </group>
);

/* ------------------------------ pohon kertas ------------------------------ */

/* Pohon = 2 bidang bersilangan 90 deg (full cross, law 1) + batang box. */
const PaperTree: React.FC<{ position: [number, number, number]; scale?: number; frame: number; delay?: number }> = ({
  position,
  scale = 1,
  frame,
  delay = 0,
}) => {
  const leaf = useLeafTexture();
  const sway = 0.02 * Math.sin(frame * 0.02 + position[0]);
  return (
    <Pop frame={frame} delay={delay} position={position}>
      <group scale={scale}>
        <Contact position={[0, 0.03, 0]} scale={0.9} />
        <PBox position={[0, 0.4, 0]} size={[0.16, 0.8, 0.16]} color="#6B4423" seed={3} />
        <group rotation={[0, sway, 0]}>
          <mesh position={[0, 1.15, 0]}>
            <planeGeometry args={[1.5, 1.5]} />
            <meshStandardMaterial map={leaf} roughness={1} metalness={0} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.5, 1.5]} />
            <meshStandardMaterial map={leaf} roughness={1} metalness={0} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </Pop>
  );
};

/* ------------------------------ rumah kertas ------------------------------ */

/* Rumah = box fold (dinding) + atap prisma lipat + jendela/pintu berlapis. */
const PaperHouse: React.FC<{ position: [number, number, number]; scale?: number; color?: string; frame: number; delay?: number }> = ({
  position,
  scale = 1,
  color = "#F2E3C2",
  frame,
  delay = 0,
}) => (
  <Pop frame={frame} delay={delay} position={position}>
    <group scale={scale}>
      <Contact position={[0, 0.03, 0]} scale={2.6} opacity={0.22} />
      <PBox position={[0, 1.1, 0]} size={[3.4, 2.2, 2.4]} color={color} seed={5} />
      {/* atap: prisma lipat (2 bidang miring + 2 segitiga ujung) */}
      <group rotation={[0, Math.PI / 4, 0]}>
        <PBox position={[0, 2.7, 0.6]} rotation={[0.69, 0, 0]} size={[3.9, 0.08, 1.56]} color="#B0492F" seed={6} />
        <PBox position={[0, 2.7, -0.6]} rotation={[-0.69, 0, 0]} size={[3.9, 0.08, 1.56]} color="#A03E28" seed={7} />
      </group>
      {/* pintu + jendela berlapis (lapisan di atas dinding) */}
      <PBox position={[-0.7, 0.75, 1.22]} size={[0.85, 1.5, 0.05]} color="#7A4A26" seed={8} />
      <PBox position={[0.85, 1.5, 1.22]} size={[0.9, 0.9, 0.05]} color="#7FB3D5" seed={9} />
      <PBox position={[0.85, 1.5, 1.26]} size={[0.06, 0.9, 0.03]} color="#F2E3C2" edge={false} castShadow={false} />
      <PBox position={[0.85, 1.5, 1.26]} size={[0.9, 0.06, 0.03]} color="#F2E3C2" edge={false} castShadow={false} />
      {/* cerobong + asap kertas (life) */}
      <PBox position={[1.1, 2.9, -0.5]} size={[0.35, 0.9, 0.35]} color="#8A5A33" seed={10} />
    </group>
  </Pop>
);

/* ------------------------------ gerobak kertas ------------------------------ */

/* Gerobak = bak box-fold + roda disc kertas + gagang + botol kartu + karung. */
const PaperCart: React.FC<{ position: [number, number, number]; rotationY?: number; wheelAngle?: number; frame: number; delay?: number }> = ({
  position,
  rotationY = 0,
  wheelAngle = 0,
  frame,
  delay = 0,
}) => (
  <Pop frame={frame} delay={delay} position={position}>
    <group rotation={[0, rotationY, 0.015 * Math.sin(wheelAngle * 1.5)]}>
      <Contact position={[0, 0.03, 0]} scale={1.9} />
      {[-0.45, 0.45].map((z, i) => (
        <group key={i} position={[-0.55, 0.3, z]} rotation={[0, 0, wheelAngle]}>
          <PCylinder args={[0.26, 0.26, 0.07, 20]} color="#2A2320" seed={11 + i} />
          <PCylinder args={[0.1, 0.1, 0.09, 12]} color="#C8B890" seed={13 + i} />
        </group>
      ))}
      <PBox position={[0, 0.75, 0]} size={[1.5, 0.6, 0.95]} color="#8A5A33" seed={15} />
      <PBox position={[0, 1.08, 0]} size={[1.56, 0.07, 1.0]} color="#6B4423" seed={16} />
      {/* botol kertas: kartu tipis warna biru/hijau */}
      {[
        [-0.45, 0.16],
        [-0.2, 0.2],
        [0.05, 0.16],
        [0.3, 0.2],
        [0.5, 0.16],
      ].map(([x, z], i) => (
        <PBox key={i} position={[x, 1.28, z]} size={[0.13, 0.36, 0.05]} color={i % 2 ? "#7FB3D5" : "#A8D8A8"} seed={20 + i} />
      ))}
      {/* karung: kotak pipih berlapis */}
      <PBox position={[-0.35, 1.22, -0.25]} size={[0.55, 0.22, 0.5]} color="#C8B890" seed={26} />
      <PBox position={[0.45, 1.2, -0.2]} size={[0.5, 0.2, 0.45]} color="#A89878" seed={27} />
      {/* gagang dorong */}
      {[-0.3, 0.3].map((z, i) => (
        <PBox key={i} position={[-0.95, 0.95, z]} rotation={[0, 0, 0.6]} size={[0.06, 0.5, 0.06]} color="#3A3A3A" seed={28 + i} />
      ))}
    </group>
  </Pop>
);

/* ------------------------------ tokoh kertas ------------------------------ */

type Expr = "neutral" | "ashamed" | "sad" | "shock" | "happy" | "smile";
type ArmPose = "down" | "forward" | "push" | "point" | "hold" | "wave";

/* Muka kertas: mata titik + alis + mulut dari lembar tipis di atas
   bidang muka (lapisan, bukan gambar). Berkedip via skala Y mata. */
const PaperFace: React.FC<{ expr: Expr; frame: number }> = ({ expr, frame }) => {
  const blink = blinkScale(frame);
  const browTilt = expr === "sad" || expr === "ashamed" ? 0.35 : expr === "shock" ? -0.25 : 0.1;
  return (
    <group>
      <PBox position={[-0.15, 0.06, 0.27]} size={[0.07, 0.1 * blink, 0.03]} color="#1A1A1A" edge={false} castShadow={false} />
      <PBox position={[0.15, 0.06, 0.27]} size={[0.07, 0.1 * blink, 0.03]} color="#1A1A1A" edge={false} castShadow={false} />
      <PBox position={[-0.15, 0.17, 0.27]} rotation={[0, 0, expr === "sad" || expr === "ashamed" ? browTilt : -browTilt]} size={[0.15, 0.035, 0.02]} color="#1A1A1A" edge={false} castShadow={false} />
      <PBox position={[0.15, 0.17, 0.27]} rotation={[0, 0, expr === "sad" || expr === "ashamed" ? -browTilt : browTilt]} size={[0.15, 0.035, 0.02]} color="#1A1A1A" edge={false} castShadow={false} />
      {expr === "happy" || expr === "smile" ? (
        <>
          <PBox position={[-0.06, -0.14, 0.27]} rotation={[0, 0, 0.5]} size={[0.12, 0.03, 0.02]} color="#1A1A1A" edge={false} castShadow={false} />
          <PBox position={[0.06, -0.14, 0.27]} rotation={[0, 0, -0.5]} size={[0.12, 0.03, 0.02]} color="#1A1A1A" edge={false} castShadow={false} />
          <PBox position={[-0.27, -0.05, 0.25]} size={[0.1, 0.07, 0.02]} color="#F08A7A" edge={false} castShadow={false} />
          <PBox position={[0.27, -0.05, 0.25]} size={[0.1, 0.07, 0.02]} color="#F08A7A" edge={false} castShadow={false} />
        </>
      ) : expr === "shock" ? (
        <PBox position={[0, -0.16, 0.27]} size={[0.11, 0.13, 0.02]} color="#1A1A1A" edge={false} castShadow={false} />
      ) : (
        <PBox position={[0, -0.16, 0.27]} size={[0.13, 0.03, 0.02]} color="#1A1A1A" edge={false} castShadow={false} />
      )}
    </group>
  );
};

/* PaperDoll: model kertas 3D (~14 kartu) — kepala box lipat, badan box
   fold, lengan/kaki kartu tipis di engsel bahu/pinggul, muka berlapis.
   Membaca dari semua sisi, berputar mengikuti arah jalan (law 8). */
const PaperDoll: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  shirt: string;
  pants: string;
  skin?: string;
  hairColor?: string;
  capColor?: string;
  moustache?: boolean;
  hunched?: boolean;
  seated?: boolean;
  expr?: Expr;
  frame: number;
  walkPhase?: number;
  armPose?: ArmPose;
  headTilt?: number;
  bodyTilt?: number;
  popDelay?: number;
}> = ({
  position,
  rotationY = 0,
  scale = 1,
  shirt,
  pants,
  skin = SKIN,
  hairColor = HAIR,
  capColor,
  moustache,
  hunched,
  seated,
  expr = "neutral",
  frame,
  walkPhase,
  armPose = "down",
  headTilt = 0,
  bodyTilt = 0,
  popDelay = 0,
}) => {
  const phase = walkPhase ?? 0;
  const walking = walkPhase !== undefined;
  const legL = walking ? Math.sin(phase) * 0.48 : 0;
  const legR = walking ? Math.sin(phase + Math.PI) * 0.48 : 0;
  const liftL = walking ? Math.max(0, Math.sin(phase + 0.6)) * 0.14 : 0;
  const liftR = walking ? Math.max(0, Math.sin(phase + Math.PI + 0.6)) * 0.14 : 0;
  const bob = walking ? -Math.cos(phase * 2) * 0.03 + 0.03 : 0.012 * Math.sin(frame * 0.07 + position[0] * 2);
  const breath = walking ? 0 : 0.015 * Math.sin(frame * 0.05 + position[0]);
  const squash = walking ? 1 + 0.02 * Math.cos(phase * 2) : 1 + breath;
  const armSwing = walking ? Math.sin(phase) * 0.25 : 0.04 * Math.sin(frame * 0.06);
  const armRot = (side: 1 | -1): [number, number, number] => {
    switch (armPose) {
      case "forward":
        return [-1.1, 0, side * 0.15];
      case "push":
        return [-1.35, 0, side * 0.1];
      case "point":
        return side === 1 ? [-1.5, 0, 0] : [-0.1, 0, 0.3];
      case "hold":
        return [-0.95, 0, side * 0.35];
      case "wave":
        return side === 1 ? [-2.4, 0, 0.2] : [-0.1, 0, 0.3];
      default:
        return [-0.12 + (side === 1 ? -armSwing : armSwing), 0, side * 0.28];
    }
  };
  const yOff = seated ? -0.42 : 0;
  return (
    <Pop frame={frame} delay={popDelay} position={[position[0], position[1] + bob + yOff, position[2]]}>
      <group rotation={[0, rotationY, 0]} scale={scale}>
        {/* kaki kartu — rotasi + foot lift per kaki */}
        <group position={[-0.16, 0.78, 0]} rotation={[seated ? -1.35 : legL, 0, 0]}>
          <PBox position={[0, -0.36, 0]} size={[0.2, 0.72, 0.1]} color={pants} seed={31} />
          <PBox position={[0, -0.72 + liftL, seated ? 0.06 : 0.05]} size={[0.18, 0.09, 0.32]} color="#2A2320" seed={32} />
        </group>
        <group position={[0.16, 0.78, 0]} rotation={[seated ? -1.35 : legR, 0, 0]}>
          <PBox position={[0, -0.36, 0]} size={[0.2, 0.72, 0.1]} color={pants} seed={33} />
          <PBox position={[0, -0.72 + liftR, seated ? 0.06 : 0.05]} size={[0.18, 0.09, 0.32]} color="#2A2320" seed={34} />
        </group>
        {/* badan box fold, sedikit membungkuk kalau hunched */}
        <group rotation={[hunched ? 0.14 : bodyTilt, 0, 0]} scale={[1, squash, 1]}>
          <PBox position={[0, 1.12, 0]} size={[0.72, 0.72, 0.4]} color={shirt} seed={35} />
          <PBox position={[0, 1.48, 0]} size={[0.66, 0.18, 0.38]} color={shirt} seed={36} />
          {/* kantong + kerah berlapis */}
          <PBox position={[-0.18, 1.15, 0.21]} size={[0.2, 0.22, 0.03]} color={shirt} seed={37} />
          <PBox position={[0, 1.44, 0.21]} size={[0.4, 0.08, 0.03]} color="#F2E3C2" edge={false} castShadow={false} />
          {/* lengan kartu */}
          <group position={[-0.42, 1.42, 0]} rotation={armRot(-1)}>
            <PBox position={[0, -0.26, 0]} size={[0.17, 0.55, 0.1]} color={shirt} seed={38} />
            <PBox position={[0, -0.56, 0]} size={[0.15, 0.14, 0.12]} color={skin} seed={39} />
          </group>
          <group position={[0.42, 1.42, 0]} rotation={armRot(1)}>
            <PBox position={[0, -0.26, 0]} size={[0.17, 0.55, 0.1]} color={shirt} seed={40} />
            <PBox position={[0, -0.56, 0]} size={[0.15, 0.14, 0.12]} color={skin} seed={41} />
          </group>
          {/* kepala box lipat + rambut/topo + muka */}
          <group position={[0, 1.98, 0]} rotation={[expr === "ashamed" || expr === "sad" ? 0.22 : headTilt, 0, headTilt * 0.5]}>
            <PBox position={[0, 0, 0]} size={[0.72, 0.66, 0.52]} color={skin} seed={42} />
            {capColor ? (
              <>
                <PBox position={[0, 0.38, 0]} size={[0.76, 0.16, 0.56]} color={capColor} seed={43} />
                <PBox position={[0, 0.32, 0.32]} size={[0.34, 0.05, 0.2]} color={capColor} seed={44} />
              </>
            ) : (
              <>
                <PBox position={[0, 0.38, 0]} size={[0.76, 0.16, 0.56]} color={hairColor} seed={45} />
                <PBox position={[-0.3, 0.18, 0]} size={[0.12, 0.4, 0.54]} color={hairColor} seed={46} />
                <PBox position={[0.3, 0.18, 0]} size={[0.12, 0.4, 0.54]} color={hairColor} seed={47} />
              </>
            )}
            {moustache && <PBox position={[0, -0.22, 0.27]} size={[0.22, 0.06, 0.03]} color="#4A3A28" edge={false} castShadow={false} />}
            <PaperFace expr={expr} frame={frame} />
          </group>
        </group>
      </group>
    </Pop>
  );
};

/* Daun jatuh (life): keping kertas kecil melayang turun + bergoyang. */
const FallingLeaves: React.FC<{ frame: number; count?: number }> = ({ frame, count = 6 }) => (
  <group>
    {Array.from({ length: count }).map((_, i) => {
      const seed = i * 7 + 3;
      const t = ((frame * 0.4 + seed * 31) % 300) / 300;
      const x = -2.5 + ((seed * 1.37) % 5) + Math.sin(t * 9 + seed) * 0.4;
      const y = 3.2 - t * 3.0;
      const z = -1.5 + ((seed * 2.11) % 3);
      return (
        <group key={i} position={[x, y, z]} rotation={[t * 4 + seed, 0, t * 3]}>
          <PBox size={[0.14, 0.02, 0.1]} color={i % 2 ? "#C96A3B" : "#E8B95A"} edge={false} castShadow={false} />
        </group>
      );
    })}
  </group>
);

/* Burung kertas (life): 2 bentuk V kecil melintas pelan di atas pepohonan. */
const PaperBirds: React.FC<{ frame: number }> = ({ frame }) => {
  const x = lerp(-3.2, 3.2, clamp01(frame / 374));
  return (
    <group position={[x, 3.4, -3.2]}>
      {[0, 0.5].map((dx, i) => (
        <group key={i} position={[dx, i * 0.25, 0]} rotation={[0.5, 0, 0]}>
          <PBox position={[-0.09, 0, 0]} rotation={[0, 0, 0.5]} size={[0.18, 0.03, 0.03]} color="#3A3F4A" edge={false} castShadow={false} />
          <PBox position={[0.09, 0, 0]} rotation={[0, 0, -0.5]} size={[0.18, 0.03, 0.03]} color="#3A3F4A" edge={false} castShadow={false} />
        </group>
      ))}
    </group>
  );
};

/* Rumput kertas di tepi bawah frame (miniature cue, law 6): kartu
   besar lembut yang menutupi tepi bawah — tepi bawah frame terasa
   dekat dan blur, skala mainan terbaca. */
const ForegroundTufts: React.FC<{ frame: number }> = ({ frame }) => {
  const sway = 0.015 * Math.sin(frame * 0.02);
  return (
    <group>
      {[
        [-2.8, 6.2, 0.95, 0.35],
        [-0.5, 6.5, 1.1, -0.25],
        [2.6, 6.3, 0.85, 0.3],
      ].map(([x, z, h, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, 0, r + sway]}>
          <PBox position={[0, h / 2, 0]} size={[0.32, h, 0.05]} color="#7A9A52" seed={80 + i} />
          <PBox position={[0.2, h * 0.4, 0.05]} rotation={[0, 0, 0.3]} size={[0.26, h * 0.8, 0.05]} color="#8FAE62" seed={83 + i} />
          <PBox position={[-0.2, h * 0.35, 0.04]} rotation={[0, 0, -0.3]} size={[0.24, h * 0.7, 0.05]} color="#6E8F48" seed={86 + i} />
        </group>
      ))}
    </group>
  );
};

/* ------------------------------ scene 1: hook ------------------------------ */

const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const p = easeInOutCubic(clamp01(f / 269));
  const bapakX = lerp(-1.7, -0.6, p);
  const bedulX = lerp(1.55, 1.25, p);
  const dist = bapakX - -1.7;
  const walk = walkPhaseFromDistance(dist);
  return (
    <group>
      <PaperHouse position={[-2.2, 0, -3.2]} scale={0.85} frame={f} delay={0} />
      <PaperTree position={[1.2, 0, -3.4]} scale={1.1} frame={f} delay={6} />
      <PaperSun position={[2.4, 3.6, -3.5]} scale={0.9} />
      <FallingLeaves frame={f} />
      <PaperCart position={[bapakX - 0.9, 0, 0.4]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} frame={f} delay={3} />
      <PaperDoll
        position={[bapakX, 0, 0.4]}
        rotationY={0.7}
        shirt={GREY_SHIRT}
        pants={PANTS_BAPAK}
        skin={SKIN_BAPAK}
        capColor={BROWN_DARK}
        moustache
        hunched
        expr="neutral"
        frame={f}
        walkPhase={walk}
        armPose="push"
        popDelay={6}
      />
      <Contact position={[bapakX, 0.03, 0.4]} scale={1} />
      <PaperDoll
        position={[bedulX, 0, 0.9]}
        rotationY={-0.3}
        shirt={TEAL}
        pants={PANTS_DARK}
        expr="ashamed"
        frame={f}
        armPose="down"
        headTilt={0.15}
        popDelay={9}
      />
      <Contact position={[bedulX, 0.03, 0.9]} scale={1} />
      <PaperDoll
        position={[2.2, 0, -0.9]}
        rotationY={-0.9}
        shirt="#C0392B"
        pants={PANTS_DARK}
        expr="happy"
        frame={f}
        armPose="point"
        scale={0.95}
        popDelay={12}
      />
      <PaperDoll
        position={[2.85, 0, -2.0]}
        rotationY={-0.7}
        shirt="#E8B95A"
        pants={PANTS_DARK}
        expr="happy"
        frame={f}
        armPose="wave"
        scale={0.92}
        popDelay={15}
      />
    </group>
  );
};

/* ------------------------------ scene 2: konflik ------------------------------ */

const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const sub = f < 150 ? "a" : "b";
  if (sub === "a") {
    const p = easeInOutCubic(clamp01(f / 150));
    const bedulX = lerp(0.6, -1.2, p);
    const dist = 0.6 - bedulX;
    return (
      <group>
        <PaperHouse position={[-2.4, 0, -2.6]} frame={f} delay={0} />
        <PaperSun position={[-2.4, 3.4, -3.5]} scale={0.8} color="#FFB36B" />
        <PaperDoll
          position={[1.45, 0, -0.2]}
          rotationY={-0.9}
          shirt="#C0392B"
          pants={PANTS_DARK}
          expr="happy"
          frame={f}
          armPose="point"
          scale={0.95}
          popDelay={3}
        />
        <PaperDoll
          position={[2.5, 0, -1.9]}
          rotationY={-0.7}
          shirt="#E8B95A"
          pants={PANTS_DARK}
          expr="happy"
          frame={f}
          armPose="wave"
          scale={0.92}
          popDelay={6}
        />
        <PaperDoll
          position={[bedulX, 0, 0.6]}
          rotationY={-0.55}
          shirt={TEAL}
          pants={PANTS_DARK}
          expr="sad"
          frame={f}
          walkPhase={walkPhaseFromDistance(dist)}
          popDelay={9}
        />
        <Contact position={[bedulX, 0.03, 0.6]} scale={1} />
      </group>
    );
  }
  const bf = f - 150;
  const lampFlicker = 1 + 0.06 * Math.sin(bf * 0.1);
  return (
    <group>
      {/* dinding dalam rumah (kartu besar) + lampu gantung kertas */}
      <PBox position={[0, 1.6, -2.8]} size={[7, 3.4, 0.15]} color="#E8C89A" seed={51} />
      <PBox position={[0, 3.0, -1.2]} size={[0.06, 0.9, 0.06]} color="#3A3A3A" seed={52} />
      <PBox position={[0, 2.5, -1.2]} size={[0.34, 0.4, 0.1]} color="#FFD27A" seed={53} />
      <pointLight position={[0, 2.4, -0.6]} intensity={1.4 * lampFlicker} distance={7} color="#FFD27A" />
      {/* meja makan box-fold + piring kertas */}
      <PBox position={[-0.9, 0.72, 0.2]} size={[1.9, 0.08, 1.0]} color="#8A5A33" seed={54} />
      {[-0.9, 0.9].map((z, i) => (
        <PBox key={i} position={[-0.9, 0.36, z]} size={[0.1, 0.72, 0.1]} color="#6B4423" seed={55 + i} />
      ))}
      <PCylinder position={[-1.2, 0.79, 0.2]} args={[0.2, 0.16, 0.05, 18]} color="#FFFFFF" seed={57} />
      <PBox position={[-1.2, 0.84, 0.2]} size={[0.16, 0.08, 0.16]} color="#E8B95A" seed={58} />
      <PCylinder position={[-0.5, 0.79, 0.2]} args={[0.2, 0.16, 0.05, 18]} color="#FFFFFF" seed={59} />
      <PBox position={[-1.2, 0.18, -0.75]} size={[0.8, 0.36, 0.45]} color="#7A4A26" seed={60} />
      <PaperDoll
        position={[-1.2, 0, -0.75]}
        rotationY={0}
        shirt={TEAL}
        pants={PANTS_DARK}
        expr="sad"
        frame={bf}
        seated
        armPose="forward"
        popDelay={3}
      />
      {/* pintu terbuka ke teras: Bapak makan sendiri di luar */}
      <PBox position={[1.9, 1.4, -2.7]} size={[1.6, 2.8, 0.1]} color="#6B4A30" seed={61} />
      <pointLight position={[1.9, 2.0, -1.0]} intensity={0.9} distance={4} color="#FFD27A" />
      <PaperDoll
        position={[1.9, 0, -1.9]}
        rotationY={0.3}
        shirt={GREY_SHIRT}
        pants={PANTS_BAPAK}
        skin={SKIN_BAPAK}
        capColor={BROWN_DARK}
        moustache
        hunched
        expr="neutral"
        frame={bf}
        seated
        scale={0.92}
        popDelay={9}
      />
      <PBox position={[1.9, 0.18, -1.9]} size={[0.9, 0.36, 0.45]} color="#7A4A26" seed={62} />
      <PCylinder position={[2.35, 0.38, -1.85]} args={[0.14, 0.11, 0.04, 16]} color="#FFFFFF" seed={63} />
    </group>
  );
};

/* ------------------------------ scene 3: twist ------------------------------ */

const Scene3: React.FC<{ f: number; passbook: THREE.Texture }> = ({ f, passbook }) => {
  const drawerOut = easeInOutCubic(clamp01((f - 20) / 60)) * 0.55;
  const bookUp = easeOutBack(clamp01((f - 130) / 80));
  const tremble = Math.sin(f * 0.9) * 0.012 * clamp01((f - 200) / 60);
  return (
    <group>
      <PBox position={[0, 1.6, -2.8]} size={[7, 3.4, 0.15]} color="#EFDDB6" seed={64} />
      {/* gambar berbingkai di dinding */}
      <PBox position={[-1.3, 1.9, -2.65]} size={[0.7, 0.9, 0.06]} color="#8A5A33" seed={65} />
      <PBox position={[-1.3, 1.9, -2.6]} size={[0.5, 0.7, 0.03]} color="#FFF8E8" seed={66} />
      {/* lemari + laci yang terbuka */}
      <PBox position={[0.55, 0.85, -1.6]} size={[1.5, 1.7, 0.9]} color="#7A4A26" seed={67} />
      <PBox position={[0.55, 1.25, -1.6 + drawerOut]} size={[1.4, 0.45, 0.8]} color="#8A5A33" seed={68} />
      <PBox position={[0.55, 1.25, -1.15 + drawerOut]} size={[0.18, 0.06, 0.04]} color="#C8B890" seed={69} />
      <PaperDoll
        position={[-0.6, 0, 0.1]}
        rotationY={0.5}
        shirt={TEAL}
        pants={PANTS_DARK}
        expr={f > 220 ? "shock" : "neutral"}
        frame={f}
        armPose="hold"
        headTilt={f > 220 ? -0.1 : 0.1}
        popDelay={3}
      />
      <Contact position={[-0.6, 0.03, 0.1]} scale={1} />
      {/* buku tabungan terbuka, naik dengan overshoot engsel */}
      <group
        position={[-0.15 + tremble, lerp(0.9, 1.35, bookUp), 0.75]}
        rotation={[0, -0.25, 0]}
        scale={lerp(0.55, 1.05, bookUp)}
      >
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.15, 0.72]} />
          <meshBasicMaterial map={passbook} />
        </mesh>
        <PBox position={[0, 0, -0.02]} size={[1.2, 0.77, 0.04]} color="#B0492F" seed={70} />
      </group>
      {f > 220 && f < 300 && (
        <mesh position={[-0.15, 1.35, 0.9]}>
          <sphereGeometry args={[0.5 + (f - 220) * 0.01, 20, 14]} />
          <meshBasicMaterial color="#FFD60A" transparent opacity={0.18 * (1 - (f - 220) / 80)} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/* ------------------------------ scene 4: kilas balik ------------------------------ */

const Scene4: React.FC<{ f: number }> = ({ f }) => {
  const vig = f < 82 ? 0 : f < 164 ? 1 : 2;
  const vf = vig === 0 ? f : vig === 1 ? f - 82 : f - 164;
  if (vig === 0) {
    const bendPhase = smoothstep(clamp01(vf / 30));
    const risePhase = easeOutCubic(clamp01((vf - 55) / 27));
    const bend = 0.32 * bendPhase * (1 - risePhase);
    const bottleLift = risePhase;
    const bottlePos: [number, number] = [lerp(-0.7, 0.35, bottleLift), lerp(0.7, 0.2, bottleLift)];
    return (
      <group>
        <PaperSun position={[2.4, 3.8, -3.5]} scale={1.1} />
        <PaperTree position={[-2.1, 0, -2.0]} frame={f} delay={0} />
        {[
          [-1.2, 0.3],
          [bottlePos[0], bottlePos[1]],
          [0.2, 0.2],
          [0.9, 0.6],
        ].map(([x, z], i) => (
          <group key={i} position={[x, i === 1 ? 0.14 + bottleLift * 0.55 : 0.14, z]} rotation={[0, 0, Math.PI / 2]}>
            <PCylinder args={[0.08, 0.08, 0.35, 10]} color={i % 2 ? "#7FB3D5" : "#A8D8A8"} seed={71 + i} />
          </group>
        ))}
        <PaperDoll
          position={[-0.4, 0, 0.5]}
          rotationY={0.4}
          shirt={GREY_SHIRT}
          pants={PANTS_BAPAK}
          skin={SKIN_BAPAK}
          capColor={BROWN_DARK}
          moustache
          hunched
          expr="neutral"
          frame={f}
          armPose="forward"
          bodyTilt={bend}
          headTilt={-0.2 * bendPhase}
          popDelay={3}
        />
        <Contact position={[-0.4, 0.03, 0.5]} scale={1} />
        <PaperCart position={[0.7, 0, -0.6]} rotationY={-0.5} frame={f} delay={6} />
      </group>
    );
  }
  if (vig === 1) {
    const p = easeInOutCubic(clamp01(vf / 82));
    const cartX = lerp(-1.6, 1.2, p);
    const dist = cartX - -1.6;
    return (
      <group>
        <PaperSun position={[0, 4.2, -3.5]} scale={1.5} color="#FFC24D" />
        <PaperTree position={[2.6, 0, -2.2]} scale={0.9} frame={f} delay={0} />
        <PaperCart position={[cartX - 0.9, 0, 0.3]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} frame={f} delay={3} />
        <PaperDoll
          position={[cartX, 0, 0.3]}
          rotationY={0.7}
          shirt={GREY_SHIRT}
          pants={PANTS_BAPAK}
          skin={SKIN_BAPAK}
          capColor={BROWN_DARK}
          moustache
          hunched
          expr="neutral"
          frame={f}
          walkPhase={walkPhaseFromDistance(dist)}
          armPose="push"
          popDelay={6}
        />
        <Contact position={[cartX, 0.03, 0.3]} scale={1} />
      </group>
    );
  }
  return (
    <group>
      <PBox position={[0, 1.6, -2.8]} size={[7, 3.4, 0.15]} color="#DCE8F2" seed={75} />
      <PBox position={[0, 0.8, -1.4]} size={[3.2, 1.6, 0.7]} color="#22385E" seed={76} />
      <PBox position={[0, 1.63, -1.4]} size={[3.3, 0.06, 0.8]} color="#C8B890" seed={77} />
      <PaperDoll
        position={[-0.9, 0, 0.1]}
        rotationY={0.2}
        shirt={GREY_SHIRT}
        pants={PANTS_BAPAK}
        skin={SKIN_BAPAK}
        capColor={BROWN_DARK}
        moustache
        hunched
        expr="smile"
        frame={f}
        armPose="forward"
        popDelay={3}
      />
      <Contact position={[-0.9, 0.03, 0.1]} scale={1} />
      <PaperDoll
        position={[1.1, 0.35, -2.4]}
        rotationY={0}
        shirt="#22385E"
        pants={PANTS_DARK}
        skin="#E8B98A"
        hairColor="#1A1A1A"
        expr="smile"
        frame={f}
        armPose="forward"
        scale={0.95}
        popDelay={9}
      />
      <PBox position={[0.1, 1.72, -1.4]} rotation={[0, 0, -0.08]} size={[0.42, 0.1, 0.28]} color="#1E7A5A" seed={78} />
      <PBox position={[0.05, 1.82, -1.35]} rotation={[0, 0, 0.12]} size={[0.42, 0.1, 0.28]} color="#2E9E6B" seed={79} />
    </group>
  );
};

/* ------------------------------ scene 5: penutup ------------------------------ */

const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const p = easeInOutCubic(clamp01(f / 374));
  const x = lerp(-2.6, 0.2, p);
  const dist = x - -2.6;
  const walk = walkPhaseFromDistance(dist);
  return (
    <group>
      <PaperSun position={[-2.0, 2.6, -3.8]} scale={1.1} color="#FF8A3D" />
      <PaperTree position={[3.3, 0, -1.5]} scale={0.9} frame={f} delay={0} />
      <PaperTree position={[-2.9, 0, -2.4]} scale={0.8} frame={f} delay={6} />
      <PaperHouse position={[2.3, 0, -3.0]} scale={0.85} frame={f} delay={3} />
      <FallingLeaves frame={f} count={8} />
      <PaperBirds frame={f} />
      <PaperCart position={[x - 0.9, 0, 0.3]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} frame={f} delay={3} />
      <PaperDoll
        position={[x, 0, 0.3]}
        rotationY={0.7}
        shirt={GREY_SHIRT}
        pants={PANTS_BAPAK}
        skin={SKIN_BAPAK}
        capColor={BROWN_DARK}
        moustache
        hunched
        expr="smile"
        frame={f}
        walkPhase={walk}
        armPose="push"
        popDelay={6}
      />
      <PaperDoll
        position={[x + 1.3, 0, 0.95]}
        rotationY={0.7}
        shirt={TEAL}
        pants={PANTS_DARK}
        expr="happy"
        frame={f}
        walkPhase={walk + Math.PI}
        armPose="push"
        popDelay={9}
      />
      <Contact position={[x, 0.03, 0.3]} scale={1.2} />
      <Contact position={[x + 1.3, 0.03, 0.95]} scale={1} />
    </group>
  );
};

/* ------------------------------ kamera ------------------------------ */

/* Lensa macro papercraft: FOV 30 deg, kamera ~30 deg ke bawah, tanah
   printed melewati semua tepi frame (tanpa langit/horizon). Posisi
   kamera di-blend 24 frame tiap ganti scene — tidak ada teleport. */
const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  useFrame((state) => {
    const { camera } = state;
    let from: [number, number, number];
    let to: [number, number, number];
    let look: [number, number, number];
    let q: number;
    let prevEnd: [number, number, number] | null = null;
    let prevLook: [number, number, number] | null = null;
    let lf = 0;
    if (frame < 270) {
      q = easeInOutCubic(clamp01(frame / 269));
      from = [0.0, 11.5, 19.0];
      to = [-0.2, 10.8, 17.5];
      look = [-0.2, 0.9, 0];
    } else if (frame < 420) {
      lf = frame - 270;
      q = easeInOutCubic(clamp01(lf / 150));
      from = [0.4, 10.5, 16.5];
      to = [0.2, 9.8, 15.2];
      look = [0.6, 0.9, 0];
      prevEnd = [-0.2, 10.8, 17.5];
      prevLook = [-0.2, 0.9, 0];
    } else if (frame < 734) {
      lf = frame - 420;
      q = easeInOutCubic(clamp01(lf / 314));
      from = [-0.4, 10.0, 16.0];
      to = [-0.2, 9.4, 14.6];
      look = [0, 0.9, 0];
      prevEnd = [0.2, 9.8, 15.2];
      prevLook = [0.6, 0.9, 0];
    } else if (frame < 1178) {
      lf = frame - 734;
      q = easeInOutCubic(clamp01(lf / 444));
      from = [0.3, 9.0, 13.5];
      to = [0, 8.4, 12.0];
      look = [0, 1.0, 0];
      prevEnd = [-0.2, 9.4, 14.6];
      prevLook = [0, 0.9, 0];
    } else if (frame < 1260) {
      lf = frame - 1178;
      q = easeInOutCubic(clamp01(lf / 82));
      from = [0.2, 9.6, 15.5];
      to = [0, 9.0, 14.0];
      look = [0, 0.9, 0];
      prevEnd = [0, 8.4, 12.0];
      prevLook = [0, 1.0, 0];
    } else if (frame < 1342) {
      lf = frame - 1260;
      q = easeInOutCubic(clamp01(lf / 82));
      from = [0.4, 11.0, 18.0];
      to = [0.2, 10.4, 16.5];
      look = [0, 0.9, 0];
      prevEnd = [0, 9.0, 14.0];
      prevLook = [0, 0.9, 0];
    } else if (frame < 1425) {
      lf = frame - 1342;
      q = easeInOutCubic(clamp01(lf / 83));
      from = [0.3, 9.8, 15.5];
      to = [0.1, 9.2, 14.0];
      look = [0, 0.9, 0];
      prevEnd = [0.2, 10.4, 16.5];
      prevLook = [0, 0.9, 0];
    } else {
      lf = frame - 1425;
      q = easeInOutCubic(clamp01(lf / 374));
      from = [0.5, 11.8, 20.0];
      to = [0.2, 11.0, 18.5];
      look = [0, 1.0, 0];
      prevEnd = [0.1, 9.2, 14.0];
      prevLook = [0, 0.9, 0];
    }
    let px = lerp(from[0], to[0], q);
    let py = lerp(from[1], to[1], q);
    let pz = lerp(from[2], to[2], q);
    let lx = look[0];
    let ly = look[1];
    let lz = look[2];
    if (prevEnd && prevLook && lf < 24) {
      const b = easeInOutCubic(clamp01(lf / 24));
      px = lerp(prevEnd[0], px, b);
      py = lerp(prevEnd[1], py, b);
      pz = lerp(prevEnd[2], pz, b);
      lx = lerp(prevLook[0], lx, b);
      ly = lerp(prevLook[1], ly, b);
      lz = lerp(prevLook[2], lz, b);
    }
    camera.position.set(px, py, pz);
    camera.lookAt(lx, ly, lz);
  });
  return null;
};

/* ------------------------------ caption besar kapital ------------------------------ */

type CaptionPart = { voStart: number; voEnd: number; chunks: string[][] };
const CAPTION_PARTS: CaptionPart[] = [
  {
    voStart: 0,
    voEnd: 254,
    chunks: [
      ["AKU", "MALU"],
      ["BAPAKKU", "PEMULUNG."],
      ["TIAP", "PULANG,", "BAPAK"],
      ["BAU", "DAN", "KOTOR."],
      ["AKU", "PURA-PURA"],
      ["NGGAK", "KENAL."],
    ],
  },
  {
    voStart: 270,
    voEnd: 719,
    chunks: [
      ["TEMAN-TEMAN", "NGEJEK,"],
      ["BAPAK", "LO", "PEMULUNG"],
      ["YA?"],
      ["AKU", "CUMA", "DIAM."],
      ["AKU", "MAKAN", "SENDIRI,"],
      ["NGGAK", "MAU", "DUDUK"],
      ["BARENG", "BAPAK."],
      ["BAPAK", "MAKAN", "DI", "TERAS,"],
      ["SENDIRIAN,"],
      ["SAMBIL", "SENYUM"],
      ["KE", "AKU."],
      ["SENYUM", "YANG", "BIKIN"],
      ["AKU", "MAKIN"],
      ["NGGAK", "ENAK."],
    ],
  },
  {
    voStart: 734,
    voEnd: 1163,
    chunks: [
      ["SUATU", "SORE,"],
      ["AKU", "BUKA"],
      ["LACI", "BAPAK."],
      ["ADA", "BUKU"],
      ["TABUNGAN."],
      ["AKU", "BUKA"],
      ["PELAN-PELAN."],
      ["ISINYA,", "BUAT"],
      ["KULIAH", "AKU."],
      ["TANGANKU", "GEMETAR."],
      ["DI", "HALAMAN", "PERTAMA,"],
      ["ADA", "TULISAN"],
      ["TANGAN", "BAPAK:"],
      ["BUAT", "KULIAH"],
      ["BEDUL."],
    ],
  },
  {
    voStart: 1178,
    voEnd: 1410,
    chunks: [
      ["TERNYATA", "TIAP"],
      ["BOTOL", "YANG"],
      ["BAPAK", "PUNGUT,"],
      ["TIAP", "GEROBAK"],
      ["YANG", "BAPAK"],
      ["DORONG"],
      ["DI", "BAWAH"],
      ["MATAHARI,"],
      ["ITU", "SEMUA"],
      ["BUAT", "AKU"],
      ["KULIAH."],
    ],
  },
  {
    voStart: 1425,
    voEnd: 1738,
    chunks: [
      ["BESOKNYA,", "AKU"],
      ["IKUT", "BAPAK"],
      ["NARIK", "GEROBAK."],
      ["PULANG", "BARENG,"],
      ["DI", "BAWAH"],
      ["MATAHARI", "SORE."],
      ["HARI", "ITU,"],
      ["UNTUK", "PERTAMA"],
      ["KALINYA,"],
      ["AKU", "NGGAK"],
      ["MALU", "JALAN"],
      ["DI", "SAMPING"],
      ["BAPAK."],
    ],
  },
];

type TimedWord = { start: number; end: number; chunk: number; indexInChunk: number };
type TimedPart = CaptionPart & { words: TimedWord[] };

const TIMED_PARTS: TimedPart[] = CAPTION_PARTS.map((p) => {
  const flat = p.chunks.flat();
  const totalLen = flat.reduce((a, w) => a + w.length, 0);
  const span = p.voEnd - p.voStart;
  const words: TimedWord[] = [];
  let cursor = p.voStart;
  p.chunks.forEach((chunk, ci) => {
    chunk.forEach((w, wi) => {
      const dur = (span * w.length) / totalLen;
      words.push({ start: cursor, end: cursor + dur, chunk: ci, indexInChunk: wi });
      cursor += dur;
    });
  });
  return { ...p, words };
});

const Caption: React.FC<{ frame: number }> = ({ frame }) => {
  let active: { chunk: string[]; hi: number } | null = null;
  for (const part of TIMED_PARTS) {
    if (frame < part.voStart || frame > part.voEnd + 12) continue;
    let w = part.words.find((wd) => frame >= wd.start && frame < wd.end);
    if (!w) {
      w = [...part.words].reverse().find((wd) => wd.start <= frame) ?? part.words[part.words.length - 1];
    }
    active = { chunk: part.chunks[w.chunk], hi: w.indexInChunk };
  }
  if (!active) return null;
  const chars = active.chunk.join(" ").length;
  const fontSize = chars > 22 ? 62 : chars > 15 ? 76 : 92;
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: 48,
        top: 1380,
        height: 220,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      {active.chunk.map((word, i) => (
        <span
          key={i}
          style={{
            fontFamily: "Arial Black, Arial, Helvetica, sans-serif",
            fontWeight: 900,
            fontSize,
            color: i === active.hi ? "#FFD60A" : "#FFFFFF",
            textShadow: "0 4px 0 rgba(0,0,0,0.35), 0 6px 22px rgba(0,0,0,0.55)",
            margin: "0 12px",
            whiteSpace: "nowrap",
            letterSpacing: 1,
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

/* ------------------------------ komposisi utama ------------------------------ */

export const BedulPapercraft: React.FC<{ testShot?: boolean }> = ({ testShot = false }) => {
  const frame = useCurrentFrame();
  const fibre = useFibreTexture();
  const passbook = usePassbookTexture();
  const sceneIdx = frame < 270 ? 0 : frame < 734 ? 1 : frame < 1178 ? 2 : frame < 1425 ? 3 : 4;
  const groundTex = useGroundTexture(GROUND_COLORS[sceneIdx], fibre);
  const BOUNDARIES = [270, 734, 1178, 1260, 1342, 1425];
  let dip = 0;
  for (const b of BOUNDARIES) {
    const d = Math.abs(frame - b);
    if (d < 12) dip = Math.max(dip, 0.5 * (1 - d / 12));
  }

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", backgroundColor: GROUND_TONE }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <ThreeCanvas
          width={1080}
          height={1920}
          camera={{ fov: 30, near: 0.1, far: 200, position: [0.4, 11.5, 19.0] }}
          gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
          shadows
        >
          {/* key hangat dari samping (azimuth ~55 deg, elevasi ~50 deg) */}
          <directionalLight
            position={[7, 9, 5]}
            intensity={2.4}
            color="#FFDCB2"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={-10}
            shadow-camera-far={40}
            shadow-bias={-0.0004}
          />
          {/* fill frontal 1/3 key + hemisphere hangat */}
          <directionalLight position={[-2, 4, 8]} intensity={0.8} color="#F2DCC2" />
          <hemisphereLight args={["#FFF0DA", "#B39A78", 0.5]} />
          <CameraRig frame={frame} />
          {/* tanah printed — melewati semua tepi frame, tanpa langit */}
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[90, 90]} />
            <meshStandardMaterial map={groundTex} roughness={1} metalness={0} />
          </mesh>
          {sceneIdx === 0 && <Scene1 f={frame} />}
          {sceneIdx === 1 && <Scene2 f={frame - 270} />}
          {sceneIdx === 2 && <Scene3 f={frame - 734} passbook={passbook} />}
          {sceneIdx === 3 && <Scene4 f={frame - 1178} />}
          {sceneIdx === 4 && <Scene5 f={frame - 1425} />}
          {sceneIdx !== 2 && <ForegroundTufts frame={frame} />}
        </ThreeCanvas>
      </div>
      {/* vignette hangat (grade) + dip antar scene */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "linear-gradient(to bottom, rgba(90,50,20,0.16) 0%, rgba(90,50,20,0) 14%, rgba(90,50,20,0) 82%, rgba(90,50,20,0.22) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `rgba(90,50,20,${dip})`,
        }}
      />
      <Caption frame={frame} />
      {!testShot && <Audio src={staticFile("audio/bedul-pemulung/vo.mp3")} />}
    </div>
  );
};
