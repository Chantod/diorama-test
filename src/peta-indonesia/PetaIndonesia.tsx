import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* PETA INDONESIA — diorama papercraft ala opening Game of Thrones     */
/* (referensi: @teja_jakarulloh pakai skill papercraft v0.7.0).        */
/* Flyover peta kepulauan Indonesia kertas: kompas emas dari atas,     */
/* kamera terbang barat -> timur, tiap lokasi terlipat naik dari alas  */
/* (engsel overshoot 8-15% + quiver, settle ~1 dtk), nama lokasi       */
/* serif emas kiri bawah. Tanpa VO, tanpa dialog, BISU (tanpa musik —  */
/* tidak ada tema GOT / musik berhak cipta).                           */
/*                                                                     */
/* PAPER SPEC lengkap di README.md. Ringkas:                           */
/* PALETTE laut biru kehijauan #2F7A72, daratan krem #E3CF9F, sawah    */
/*         hijau muted #6E8F48, emas kompas #D9A441/#E9C46A, aksen      */
/*         merah #B0492F, tinta #4A2E14 (cut edge), bayangan amber     */
/*         di darat + teal di laut.                                    */
/* LIGHT   key hangat #FFDCB2 2,4, azimuth ~55 deg, elevasi ~50 deg;   */
/*         fill frontal 1/3 key; bayangan BERWARNA.                   */
/* LENS    FOV vertikal 30 deg, kamera 40-55 deg ke bawah (close-up    */
/*         landmark ~35-41 deg demi keterbacaan, spt deviasi Bedul);  */
/*         tanah printed penuh frame, tanpa langit/horizon.            */
/* MOTION  HANYA rotasi engsel; kamera keyframe eased tanpa teleport;  */
/*         TIDAK ada scale/stretch/fade-in pada benda kertas.         */
/* LIFE    burung kertas, ombak kecil, asap Bromo, kabut Borobudur,    */
/*         kapal kecil bergoyang.                                      */
/* FORMAT  1920x1080 16:9, 30fps, 2880 frame (96,0 dtk).               */
/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOutBack = (p: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};

/* RNG deterministik (seeded) — tekstur sama di semua frame/render. */
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* Hinge pop-up (law 10): kartu naik dari terlipat (-72 deg) ke tegak
   dengan overshoot 8-15% lalu quiver, settle ~1 dtk (28f). */
const hingeAngle = (frame: number, delay = 0) => {
  const t = clamp01((frame - delay) / 28);
  return (1 - easeOutBack(t)) * -1.25;
};

const EDGE = "#4A2E14"; // cut edge: garis coklat gelap tipis di siluet
const GOLD = "#D9A441";
const GOLD_LIGHT = "#E9C46A";
const SEA = "#2F7A72";
const LAND = "#E3CF9F";

/* Peta dunia: 80 x 40 unit. x: -40..40 (barat..timur), z: -20..20
   (utara..selatan, -z = utara). */
const MAP_W = 80;
const MAP_H = 40;
const mx = (x: number) => ((x + MAP_W / 2) / MAP_W) * 2048;
const mz = (z: number) => ((z + MAP_H / 2) / MAP_H) * 1024;

/* ------------------------------ tekstur kertas ------------------------------ */

/* Serat kertas halus (satu tile, dipakai di tanah peta). */
const useFibreTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    const rnd = mulberry32(7);
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * 256;
      const y = rnd() * 256;
      const v = 215 + Math.floor(rnd() * 40);
      ctx.fillStyle = `rgba(${v},${v - 12},${v - 38},0.35)`;
      ctx.fillRect(x, y, 1 + rnd() * 2, 1);
    }
    for (let i = 0; i < 60; i++) {
      const x = rnd() * 256;
      const y = rnd() * 256;
      ctx.strokeStyle = "rgba(160,130,90,0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 6 + rnd() * 10, y + (rnd() - 0.5) * 4);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

/* Peta Indonesia printed: laut biru kehijauan + daratan krem bergaris
   kontur topografi. Pulau digambar sebagai elips kasar (siluet
   kepulauan yang dikenali: Sumatra diagonal, Jawa memanjang,
   Kalimantan besar, Sulawesi bentuk K, Papua besar di timur). */
const useMapTexture = (fibre: THREE.Texture) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 1024;
    const ctx = c.getContext("2d")!;
    const rnd = mulberry32(42);
    // laut biru kehijauan
    const seaGrad = ctx.createLinearGradient(0, 0, 2048, 1024);
    seaGrad.addColorStop(0, "#35847B");
    seaGrad.addColorStop(0.5, "#2F7A72");
    seaGrad.addColorStop(1, "#276B64");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, 2048, 1024);
    // bercak laut lebih terang (arus) + garis kontur laut halus
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.02 + rnd() * 0.03})`;
      ctx.beginPath();
      ctx.ellipse(rnd() * 2048, rnd() * 1024, 120 + rnd() * 260, 40 + rnd() * 90, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      const y0 = rnd() * 1024;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(600, y0 + (rnd() - 0.5) * 120, 1400, y0 + (rnd() - 0.5) * 120, 2048, y0 + (rnd() - 0.5) * 80);
      ctx.stroke();
    }
    ctx.drawImage(fibre.image as HTMLCanvasElement, 0, 0, 2048, 1024);

    // --- pulau: elips kasar (x, z, rx, ry, rotDeg) dalam koordinat dunia
    const island = (x: number, z: number, rx: number, ry: number, rot: number) => {
      ctx.save();
      ctx.translate(mx(x), mz(z));
      ctx.rotate((rot * Math.PI) / 180);
      ctx.fillStyle = LAND;
      ctx.beginPath();
      ctx.ellipse(0, 0, (rx / MAP_W) * 2048, (ry / MAP_H) * 1024, 0, 0, Math.PI * 2);
      ctx.fill();
      // kontur topografi di dalam pulau (2 garis)
      ctx.strokeStyle = "#C4A468";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, (rx / MAP_W) * 2048 * 0.68, (ry / MAP_H) * 1024 * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(160,120,60,0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, (rx / MAP_W) * 2048 * 0.38, (ry / MAP_H) * 1024 * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };
    // Sumatra: diagonal panjang barat laut
    island(-24, -1, 9.5, 2.6, -38);
    island(-19.5, 2.2, 4.5, 2.0, -38);
    // Jawa: memanjang timur-barat
    island(-10, 3.2, 7.5, 1.5, 4);
    island(-3.5, 3.4, 2.2, 1.1, 0);
    // Bali + Nusa Tenggara: rantai pulau kecil
    island(-1.2, 4.6, 0.9, 0.6, 0);
    island(0.8, 5.0, 0.8, 0.5, 0);
    island(3.0, 5.2, 1.1, 0.55, 0);
    island(5.5, 5.0, 0.9, 0.5, 0);
    island(8.0, 4.6, 0.7, 0.45, 0);
    // Kalimantan: besar
    island(-6, -7, 6.5, 5.5, 0);
    island(-9, -3.5, 3.0, 2.4, 20);
    island(-2.5, -10.5, 2.8, 2.2, -15);
    // Sulawesi: bentuk K (3 lengan)
    island(4, -5, 2.6, 1.6, -30);
    island(6.5, -8, 1.8, 3.2, 15);
    island(6.5, -1.5, 1.6, 2.4, -20);
    island(2.5, -2.5, 1.8, 1.2, 40);
    // Maluku: titik-titik kecil
    island(11, -4, 0.7, 0.9, 0);
    island(12.5, -1.5, 0.6, 0.6, 0);
    island(10, -7.5, 0.6, 0.5, 0);
    // Papua: besar di timur
    island(24, -4, 9.5, 4.2, -8);
    island(31, -2.5, 4.0, 2.6, 10);
    island(17.5, -5.5, 3.2, 2.4, -10);
    // Raja Ampat: gugusan kecil di barat Papua (di laut)
    island(13, -5.5, 0.9, 0.7, 0);
    island(14.5, -4.3, 0.6, 0.5, 0);
    island(12, -4.2, 0.55, 0.45, 0);
    island(15.2, -6.2, 0.5, 0.4, 0);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [fibre]);

/* Mahkota pohon / palem: kolase daun hijau muted — latar transparan
   supaya bidangnya terbaca sebagai tajuk pohon, bukan kartu kotak. */
const useLeafTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    const rnd = mulberry32(11);
    const greens = ["#6FA344", "#4E7A33", "#7FA84E", "#5E8F3E"];
    // gugusan daun dalam lingkaran (tajuk), bukan kotak penuh
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * 185;
      const x = 256 + Math.cos(a) * r;
      const y = 256 + Math.sin(a) * r * 0.9;
      ctx.fillStyle = greens[i % greens.length];
      ctx.beginPath();
      ctx.ellipse(x, y, 42 + rnd() * 30, 30 + rnd() * 22, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#C96A3B";
    for (let i = 0; i < 5; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * 150;
      ctx.beginPath();
      ctx.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

/* Muka kompas: cincin emas, bintang 8 arah, motif batik (titik-titik),
   huruf arah N/T/S/B — digambar sebagai print kertas, bukan foto. */
const useCompassTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d")!;
    const cx = 512;
    const cy = 512;
    // dasar kertas krem
    ctx.fillStyle = "#EFE0B8";
    ctx.fillRect(0, 0, 1024, 1024);
    // cincin luar emas + cincin dalam
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(cx, cy, 500, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#EFE0B8";
    ctx.beginPath();
    ctx.arc(cx, cy, 470, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8A6A20";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 470, 0, Math.PI * 2);
    ctx.stroke();
    // motif batik: titik-titik di cincin
    ctx.fillStyle = "#8A6A20";
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // garis derajat halus
    ctx.strokeStyle = "rgba(138,106,32,0.5)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r1 = i % 6 === 0 ? 400 : 420;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * 432, cy + Math.sin(a) * 432);
      ctx.stroke();
    }
    // bintang 8 arah: 4 panjang (emas gelap) + 4 pendek (merah aksen)
    const star = (len: number, color: string, rot: number) => {
      ctx.fillStyle = color;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -len);
      ctx.lineTo(26, -26);
      ctx.lineTo(len, 0);
      ctx.lineTo(26, 26);
      ctx.lineTo(0, len);
      ctx.lineTo(-26, 26);
      ctx.lineTo(-len, 0);
      ctx.lineTo(-26, -26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    star(330, "#C98F2B", 0);
    star(330, "#C98F2B", Math.PI / 2);
    star(210, "#B0492F", Math.PI / 4);
    star(210, "#B0492F", (3 * Math.PI) / 4);
    // pusat: lingkaran emas + titik merah
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(cx, cy, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8A6A20";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#B0492F";
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    // huruf arah
    ctx.fillStyle = "#4A2E14";
    ctx.font = "900 64px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("U", cx, cy - 378);
    ctx.fillText("S", cx, cy + 378);
    ctx.fillText("B", cx - 378, cy);
    ctx.fillText("T", cx + 378, cy);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

/* Api emas Monas: lidah api (teardrop) emas di atas latar transparan,
   dipakai pada 2 bidang bersilangan — bukan kartu kuning kotak. */
const useFlameTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#F2D06B");
    grad.addColorStop(0.55, "#E9C46A");
    grad.addColorStop(1, "#D9A441");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(128, 8);
    ctx.bezierCurveTo(150, 70, 210, 110, 205, 175);
    ctx.bezierCurveTo(200, 225, 165, 248, 128, 248);
    ctx.bezierCurveTo(91, 248, 56, 225, 51, 175);
    ctx.bezierCurveTo(46, 110, 106, 70, 128, 8);
    ctx.closePath();
    ctx.fill();
    // lidah api dalam (lebih terang)
    ctx.fillStyle = "#F7E3A1";
    ctx.beginPath();
    ctx.moveTo(128, 90);
    ctx.bezierCurveTo(140, 130, 168, 150, 165, 190);
    ctx.bezierCurveTo(162, 220, 145, 232, 128, 232);
    ctx.bezierCurveTo(111, 232, 94, 220, 91, 190);
    ctx.bezierCurveTo(88, 150, 116, 130, 128, 90);
    ctx.closePath();
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

/* PBox: satu lembar kertas tebal (1,5-3% tinggi hero) sebagai box,
   matte total, dengan cut edge coklat gelap di siluet (EdgesGeometry). */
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

/* PCylinder: silinder matte dengan cut edge. */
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

/* Contact shadow: smear gelap hangat di kaki benda. */
const Contact: React.FC<{ position: [number, number, number]; scale?: number; opacity?: number; color?: string }> = ({
  position,
  scale = 1,
  opacity = 0.28,
  color = "#5A3214",
}) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[scale, scale, 1]}>
    <circleGeometry args={[0.55, 32]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

/* Pop: pembungkus engsel — bagian naik dari terlipat ke tegak. */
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

/* ------------------------------ kompas kertas ------------------------------ */

/* Kompas/astrolabe kertas emas di tengah laut (0,-10): disc printed
   + 2 cincin torus yang berputar pelan berlawanan arah. */
const PaperCompass: React.FC<{ frame: number; tex: THREE.Texture }> = ({ frame, tex }) => {
  const ringA = frame * 0.0016;
  const ringB = -frame * 0.0011;
  return (
    <group position={[0, 0, -10]}>
      {/* disc muka kompas */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.6, 48]} />
        <meshStandardMaterial map={tex} roughness={1} metalness={0} />
      </mesh>
      {/* alas disc lebih gelap (tebal kertas) */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.75, 48]} />
        <meshStandardMaterial color="#8A6A20" roughness={1} metalness={0} />
      </mesh>
      {/* cincin luar berputar pelan */}
      <group rotation={[0, ringA, 0]}>
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.9, 0.09, 10, 64]} />
          <meshStandardMaterial color={GOLD} roughness={1} metalness={0} />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <PBox
              key={i}
              position={[Math.cos(a) * 4.9, 0.12, Math.sin(a) * 4.9]}
              rotation={[0, -a, 0]}
              size={[0.34, 0.1, 0.16]}
              color="#B0492F"
              seed={100 + i}
            />
          );
        })}
      </group>
      {/* cincin dalam berputar berlawanan */}
      <group rotation={[0, ringB, 0]}>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.6, 0.06, 8, 64]} />
          <meshStandardMaterial color={GOLD_LIGHT} roughness={1} metalness={0} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <PBox
              key={i}
              position={[Math.cos(a) * 3.6, 0.16, Math.sin(a) * 3.6]}
              size={[0.14, 0.08, 0.14]}
              color={GOLD}
              seed={110 + i}
              edge={false}
            />
          );
        })}
      </group>
      {/* jarum kompas: kartu panjang menunjuk utara */}
      <group rotation={[0, 0.12 * Math.sin(frame * 0.008), 0]}>
        <PBox position={[0, 0.22, -1.1]} size={[0.22, 0.06, 2.2]} color="#B0492F" seed={120} />
        <PBox position={[0, 0.22, 1.0]} size={[0.22, 0.06, 1.9]} color="#EFE0B8" seed={121} />
        <PCylinder position={[0, 0.26, 0]} args={[0.16, 0.16, 0.1, 16]} color={GOLD} seed={122} />
      </group>
    </group>
  );
};

/* ------------------------------ pohon / palem kertas ------------------------------ */

/* Pohon = 2 bidang bersilangan 90 deg (full cross, law 1) + batang box. */
const PaperTree: React.FC<{ position: [number, number, number]; scale?: number; frame: number; delay?: number; leaf: THREE.Texture }> = ({
  position,
  scale = 1,
  frame,
  delay = 0,
  leaf,
}) => {
  const sway = 0.02 * Math.sin(frame * 0.02 + position[0]);
  return (
    <Pop frame={frame} delay={delay} position={position}>
      <group scale={scale}>
        <Contact position={[0, 0.03, 0]} scale={0.9} />
        <PBox position={[0, 0.4, 0]} size={[0.16, 0.8, 0.16]} color="#6B4423" seed={3} />
        <group rotation={[0, sway, 0]}>
          <mesh position={[0, 1.15, 0]}>
            <planeGeometry args={[1.5, 1.5]} />
            <meshStandardMaterial map={leaf} roughness={1} metalness={0} side={THREE.DoubleSide} transparent />
          </mesh>
          <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.5, 1.5]} />
            <meshStandardMaterial map={leaf} roughness={1} metalness={0} side={THREE.DoubleSide} transparent />
          </mesh>
        </group>
      </group>
    </Pop>
  );
};

/* ------------------------------ life: burung, ombak, asap, kabut ------------------------------ */

/* Burung kertas: 2 bentuk V kecil melintas pelan. */
const PaperBirds: React.FC<{ frame: number; startFrame: number; y?: number; z?: number }> = ({ frame, startFrame, y = 4.5, z = -6 }) => {
  const lf = Math.max(0, frame - startFrame);
  const x = lerp(-6, 6, clamp01(lf / 420));
  const flap = Math.sin(frame * 0.25) * 0.25;
  return (
    <group position={[x, y + 0.2 * Math.sin(frame * 0.05), z]}>
      {[0, 0.6].map((dx, i) => (
        <group key={i} position={[dx, i * 0.3, 0]} rotation={[0.4, 0, 0]}>
          <PBox position={[-0.1, 0, 0]} rotation={[0, 0, 0.5 + flap]} size={[0.2, 0.03, 0.03]} color="#3A3F4A" edge={false} castShadow={false} />
          <PBox position={[0.1, 0, 0]} rotation={[0, 0, -0.5 - flap]} size={[0.2, 0.03, 0.03]} color="#3A3F4A" edge={false} castShadow={false} />
        </group>
      ))}
    </group>
  );
};

/* Ombak kecil: busur putih tipis yang bergerak maju-mundur di laut. */
const Waves: React.FC<{ frame: number; center: [number, number]; count?: number }> = ({ frame, center, count = 5 }) => (
  <group>
    {Array.from({ length: count }).map((_, i) => {
      const seed = i * 3.7 + 1;
      const ph = ((frame * 0.008 + seed) % 1 + 1) % 1;
      const r = 1.2 + ph * 2.2;
      const a = seed * 1.9;
      return (
        <mesh
          key={i}
          position={[center[0] + Math.cos(a) * r, 0.08, center[1] + Math.sin(a) * r * 0.7]}
          rotation={[-Math.PI / 2, 0, a]}
        >
          <planeGeometry args={[0.7, 0.05]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35 * (1 - ph)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/* Asap Bromo: gumpalan kertas putih naik berulang, memudar di atas. */
const Smoke: React.FC<{ frame: number; position: [number, number, number] }> = ({ frame, position }) => (
  <group position={position}>
    {[0, 1, 2, 3].map((i) => {
      const cycle = (((frame * 0.55 + i * 45) % 180) + 180) % 180 / 180;
      const fadeIn = clamp01(cycle / 0.15);
      const fadeOut = 1 - clamp01((cycle - 0.5) / 0.5);
      return (
        <mesh
          key={i}
          position={[Math.sin((frame + i * 37) * 0.05) * 0.25, 0.2 + cycle * 2.2, Math.cos((frame + i * 29) * 0.04) * 0.15]}
          scale={0.2 + cycle * 0.4}
        >
          <sphereGeometry args={[1, 14, 10]} />
          <meshBasicMaterial color="#F5F0E0" transparent opacity={0.35 * fadeIn * fadeOut} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/* Kabut pagi Borobudur: lembar putih tembus pandang bergeser pelan,
   tipis + menempel tanah supaya tidak terbaca seperti kaca melayang.
   Posisi RELATIF terhadap grup Borobudur (pusat candi = 0,0). */
const Mist: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {[-4.3, -2.3, -0.8].map((z, i) => {
      const drift = Math.sin(frame * 0.006 + i * 2.1) * 0.8;
      return (
        <mesh key={i} position={[drift, 0.18 + i * 0.06, z]} rotation={[-Math.PI / 2, 0, 0.1 * i]}>
          <planeGeometry args={[4.2, 0.9]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.12} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/* Matahari kertas: disc datar + sinar. */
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

/* ------------------------------ lokasi 1: MONAS ------------------------------ */

/* Monas: tugu obelisk berlapis + api emas di puncak, pelataran
   bertingkat, kota kecil + pohon di sekitar, laut di kanan (peta). */
const Monas: React.FC<{ frame: number; start: number; leaf: THREE.Texture; flame: THREE.Texture }> = ({ frame, start, leaf, flame }) => {
  const f = Math.max(0, frame - start);
  return (
    <group position={[-13.5, 0, 3.2]}>
      {/* pelataran bertingkat */}
      <Pop frame={f} delay={0} position={[0, 0, 0]}>
        <Contact position={[0, 0.03, 0]} scale={3.6} opacity={0.2} />
        <PBox position={[0, 0.12, 0]} size={[3.0, 0.24, 3.0]} color="#C9A86A" seed={200} />
        <PBox position={[0, 0.36, 0]} size={[2.4, 0.24, 2.4]} color="#D9BC82" seed={201} />
        <PBox position={[0, 0.6, 0]} size={[1.9, 0.24, 1.9]} color="#E3CF9F" seed={202} />
      </Pop>
      {/* tugu: 3 lapis mengecil ke atas */}
      <Pop frame={f} delay={4} position={[0, 0, 0]}>
        <PBox position={[0, 1.35, 0]} size={[1.0, 1.5, 1.0]} color="#E8DCC0" seed={203} />
        <PBox position={[0, 2.35, 0]} size={[0.8, 1.0, 0.8]} color="#F2E6C8" seed={204} />
        <PBox position={[0, 3.1, 0]} size={[0.6, 0.7, 0.6]} color="#E8DCC0" seed={205} />
        {/* lis emas di badan tugu */}
        <PBox position={[0, 2.05, 0.42]} size={[0.84, 0.08, 0.04]} color={GOLD} edge={false} castShadow={false} />
        <PBox position={[0, 1.05, 0.52]} size={[1.04, 0.08, 0.04]} color={GOLD} edge={false} castShadow={false} />
      </Pop>
      {/* api emas di puncak: 2 bidang bersilangan bertekstur lidah api */}
      <Pop frame={f} delay={10} position={[0, 0, 0]}>
        <group position={[0, 3.85, 0]}>
          <mesh rotation={[0, 0, 0]}>
            <planeGeometry args={[0.55, 0.7]} />
            <meshBasicMaterial map={flame} side={THREE.DoubleSide} transparent />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.55, 0.7]} />
            <meshBasicMaterial map={flame} side={THREE.DoubleSide} transparent />
          </mesh>
        </group>
        <mesh position={[0, 3.85, 0]} rotation={[0.35, 0, 0]}>
          <circleGeometry args={[0.55, 24]} />
          <meshBasicMaterial color={GOLD_LIGHT} transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <PCylinder position={[0, 3.45, 0]} args={[0.22, 0.28, 0.18, 12]} color={GOLD} seed={206} />
      </Pop>
      {/* kota kecil di sekitar + pohon */}
      <Pop frame={f} delay={14} position={[0, 0, 0]}>
        <PBox position={[-2.2, 0.4, -1.2]} size={[0.7, 0.8, 0.7]} color="#D8C9A8" seed={207} />
        <PBox position={[-2.3, 0.9, -1.2]} size={[0.76, 0.1, 0.76]} color="#B0492F" seed={208} />
        <PBox position={[2.3, 0.55, -0.8]} size={[0.9, 1.1, 0.8]} color="#C9B892" seed={209} />
        <PBox position={[2.3, 1.15, -0.8]} size={[0.96, 0.1, 0.86]} color="#7A6A4A" seed={210} />
        <PBox position={[2.0, 0.3, 1.6]} size={[0.6, 0.6, 0.6]} color="#E3CF9F" seed={211} />
        <PBox position={[-1.9, 0.35, 1.7]} size={[0.65, 0.7, 0.65]} color="#D8C9A8" seed={212} />
      </Pop>
      <PaperTree position={[-2.6, 0, 0.6]} scale={0.8} frame={f} delay={18} leaf={leaf} />
      <PaperTree position={[2.7, 0, 0.9]} scale={0.9} frame={f} delay={21} leaf={leaf} />
      <PaperTree position={[0.9, 0, -2.4]} scale={0.7} frame={f} delay={24} leaf={leaf} />
    </group>
  );
};

/* ------------------------------ lokasi 2: BOROBUDUR ------------------------------ */

/* Borobudur: piramida bertingkat 4 lapis + stupa lonceng di puncak,
   stupa kecil di sekeliling, sawah hijau di depan, kabut pagi. */
const Borobudur: React.FC<{ frame: number; start: number; leaf: THREE.Texture }> = ({ frame, start, leaf }) => {
  const f = Math.max(0, frame - start);
  return (
    <group position={[-9.5, 0, 2.8]}>
      {/* skala 0,85: teras tidak bertabrakan dengan pelataran Monas */}
      <group scale={0.85}>
      {/* sawah hijau berpetak di depan — STATIS (bagian dari peta,
          bukan pop-up): kalau ikut engsel, sawah terangkat ke udara
          dan terbaca seperti papan hijau melayang di shot sebelumnya */}
      <group position={[0, 0, 0]}>
        <PBox position={[0, 0.05, 2.6]} size={[5.5, 0.08, 1.6]} color="#6E8F48" seed={220} edge={false} />
        <PBox position={[-1.4, 0.09, 2.6]} size={[0.06, 0.1, 1.6]} color="#8FAE62" edge={false} castShadow={false} />
        <PBox position={[0, 0.09, 2.6]} size={[0.06, 0.1, 1.6]} color="#8FAE62" edge={false} castShadow={false} />
        <PBox position={[1.4, 0.09, 2.6]} size={[0.06, 0.1, 1.6]} color="#8FAE62" edge={false} castShadow={false} />
        <Contact position={[0, 0.03, 0]} scale={5.0} opacity={0.2} />
      </group>
      {/* teras bertingkat: 4 lapis mengecil */}
      <Pop frame={f} delay={3} position={[0, 0, 0]}>
        <PBox position={[0, 0.2, 0]} size={[4.2, 0.4, 4.2]} color="#B8A888" seed={221} />
        <PBox position={[0, 0.55, 0]} size={[3.5, 0.35, 3.5]} color="#C4B494" seed={222} />
        <PBox position={[0, 0.88, 0]} size={[2.8, 0.35, 2.8]} color="#CFC0A0" seed={223} />
        <PBox position={[0, 1.18, 0]} size={[2.1, 0.3, 2.1]} color="#D8C9A8" seed={224} />
        {/* relief garis di tiap teras */}
        {[0.2, 0.55, 0.88].map((y, i) => (
          <PBox key={i} position={[0, y + 0.12, 2.11 - i * 0.35]} size={[4.2 - i * 0.7, 0.06, 0.04]} color="#8A7A58" edge={false} castShadow={false} />
        ))}
      </Pop>
      {/* stupa utama: lonceng + puncak */}
      <Pop frame={f} delay={9} position={[0, 0, 0]}>
        <PCylinder position={[0, 1.65, 0]} args={[0.55, 0.7, 0.6, 16]} color="#D8C9A8" seed={225} />
        <PCylinder position={[0, 2.05, 0]} args={[0.3, 0.45, 0.25, 12]} color="#CFC0A0" seed={226} />
        <PBox position={[0, 2.3, 0]} size={[0.12, 0.3, 0.12]} color="#B8A888" seed={227} />
      </Pop>
      {/* stupa kecil di sekeliling teras atas */}
      <Pop frame={f} delay={13} position={[0, 0, 0]}>
        {[
          [-1.3, -1.3],
          [1.3, -1.3],
          [-1.3, 1.3],
          [1.3, 1.3],
          [0, -1.55],
          [0, 1.55],
        ].map(([x, z], i) => (
          <group key={i}>
            <PCylinder position={[x, 1.45, z]} args={[0.2, 0.26, 0.28, 10]} color="#CFC0A0" seed={230 + i} />
            <PBox position={[x, 1.68, z]} size={[0.07, 0.14, 0.07]} color="#B8A888" seed={236 + i} />
          </group>
        ))}
      </Pop>
      <PaperTree position={[-3.2, 0, -1.6]} scale={0.9} frame={f} delay={17} leaf={leaf} />
      <PaperTree position={[3.3, 0, -1.2]} scale={0.8} frame={f} delay={20} leaf={leaf} />
      {/* pohon ketiga di depan-kiri (dekat sawah), BUKAN di belakang
          candi — dari arah kamera barat-daya pohon di belakang candi
          memotong badan stupa */}
      <PaperTree position={[-2.8, 0, 2.4]} scale={0.7} frame={f} delay={23} leaf={leaf} />
      </group>
      {f > 10 && <Mist frame={frame} />}
    </group>
  );
};

/* ------------------------------ lokasi 3: PRAMBANAN ------------------------------ */

/* Prambanan: 3 candi menjulang (menara runcing bertingkat) + candi
   kecil, batu abu-cokelat, langit sore hangat. */
const Prambanan: React.FC<{ frame: number; start: number; leaf: THREE.Texture }> = ({ frame, start, leaf }) => {
  const f = Math.max(0, frame - start);
  const spire = (x: number, z: number, h: number, delay: number, seedBase: number) => (
    <Pop frame={f} delay={delay} position={[x, 0, z]}>
      <Contact position={[0, 0.03, 0]} scale={1.6} opacity={0.22} />
      {/* badan candi bertingkat mengecil */}
      <PBox position={[0, 0.4, 0]} size={[1.1, 0.8, 1.1]} color="#A89878" seed={seedBase} />
      <PBox position={[0, 1.0, 0]} size={[0.9, 0.6, 0.9]} color="#B8A888" seed={seedBase + 1} />
      <PBox position={[0, 1.5, 0]} size={[0.7, 0.5, 0.7]} color="#C4B494" seed={seedBase + 2} />
      {/* puncak runcing: piramida 4 sisi (flat shading = faset kertas) */}
      <mesh position={[0, 1.75 + h * 0.28, 0]} castShadow>
        <coneGeometry args={[0.5, h * 0.55 + 0.4, 4]} />
        <meshStandardMaterial color="#A89878" roughness={1} metalness={0} flatShading />
      </mesh>
      {/* pintu + jendela berlapis */}
      <PBox position={[0, 0.45, 0.57]} size={[0.4, 0.7, 0.05]} color="#5A4632" seed={seedBase + 3} />
      <PBox position={[0, 1.05, 0.47]} size={[0.3, 0.4, 0.05]} color="#5A4632" seed={seedBase + 4} />
    </Pop>
  );
  return (
    <group position={[-6, 0, 3.0]}>
      {/* skala 0,9: alas tidak bertabrakan dengan teras Borobudur */}
      <group scale={0.9}>
      <Pop frame={f} delay={0} position={[0, 0, 0]}>
        <PBox position={[0, 0.1, 0]} size={[4.2, 0.2, 3.6]} color="#C9B892" seed={250} />
        <Contact position={[0, 0.03, 0]} scale={5.0} opacity={0.2} />
      </Pop>
      {spire(0, -0.6, 2.6, 4, 251)}
      {spire(-1.7, 0.6, 1.9, 9, 256)}
      {spire(1.7, 0.6, 1.9, 13, 261)}
      {/* candi kecil di depan */}
      <Pop frame={f} delay={17} position={[0, 0, 0]}>
        {[
          [-2.6, -0.9],
          [2.6, -0.9],
          [-0.9, 1.9],
          [0.9, 1.9],
        ].map(([x, z], i) => (
          <group key={i}>
            <PBox position={[x, 0.3, z]} size={[0.5, 0.6, 0.5]} color="#B8A888" seed={266 + i} />
            <mesh position={[x, 0.75, z]} castShadow>
              <coneGeometry args={[0.32, 0.4, 4]} />
              <meshStandardMaterial color="#A89878" roughness={1} metalness={0} flatShading />
            </mesh>
          </group>
        ))}
      </Pop>
      {/* pohon di depan-selatan (foreground) — hanya satu, di kanan:
          pohon kiri menutupi label PRAMBANAN di kiri bawah */}
      <PaperTree position={[3.4, 0, 2.8]} scale={0.75} frame={f} delay={24} leaf={leaf} />
      <PaperSun position={[1.5, 3.5, -4.0]} scale={0.9} color="#FFB36B" />
      </group>
    </group>
  );
};

/* ------------------------------ lokasi 4: BROMO ------------------------------ */

/* Bromo: kerucut gunung berapi besar + kawah, lautan pasir, asap
   mengepul, matahari terbit di belakang. */
const Bromo: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const f = Math.max(0, frame - start);
  return (
    <group position={[-2.6, 0, 3.4]}>
      {/* lautan pasir: lembar datar berombak (STATIS, bagian dari peta)
          — tidak sampai ke Tanah Lot */}
      <group position={[0, 0, 0]}>
        <PBox position={[0, 0.04, 0.4]} size={[5.5, 0.08, 2.6]} color="#C9A86A" seed={280} edge={false} />
        <PBox position={[-1.5, 0.08, 0.0]} size={[2.2, 0.06, 1.2]} color="#D9BC82" seed={281} edge={false} />
        <PBox position={[2.0, 0.08, 1.0]} size={[2.0, 0.06, 1.0]} color="#D9BC82" seed={282} edge={false} />
        <Contact position={[0, 0.03, 0]} scale={5.0} opacity={0.2} />
      </group>
      {/* kerucut gunung: kerucut terpancung (flat top = kawah) + lereng
          terang; tanpa torus — cincin torus yang terlipat terbaca
          seperti donat melayang di shot tetangga */}
      <Pop frame={f} delay={4} position={[0, 0, 0]}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 2.1, 2.6, 24]} />
          <meshStandardMaterial color="#8A6A52" roughness={1} metalness={0} flatShading />
        </mesh>
        {/* lereng terang di sisi kena cahaya */}
        <mesh position={[0.3, 1.15, 0.7]} rotation={[0.15, 0, -0.1]} castShadow>
          <coneGeometry args={[1.5, 1.9, 16]} />
          <meshStandardMaterial color="#A08062" roughness={1} metalness={0} flatShading />
        </mesh>
        {/* kawah: disc gelap di atas flat top */}
        <mesh position={[0, 2.61, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.6, 24]} />
          <meshStandardMaterial color="#3A2E24" roughness={1} metalness={0} />
        </mesh>
      </Pop>
      {/* bukit kecil di sekitar + pohon mati (batang kering) */}
      <Pop frame={f} delay={10} position={[0, 0, 0]}>
        <mesh position={[-3.0, 0.42, -1.0]} castShadow>
          <coneGeometry args={[0.9, 0.85, 16]} />
          <meshStandardMaterial color="#A08062" roughness={1} metalness={0} flatShading />
        </mesh>
        <mesh position={[2.8, 0.35, -0.7]} castShadow>
          <coneGeometry args={[0.75, 0.7, 16]} />
          <meshStandardMaterial color="#8A6A52" roughness={1} metalness={0} flatShading />
        </mesh>
        <PBox position={[-2.3, 0.35, 1.4]} size={[0.08, 0.7, 0.08]} color="#5A4632" seed={283} />
        <PBox position={[-2.3, 0.6, 1.4]} rotation={[0, 0, 0.6]} size={[0.06, 0.5, 0.06]} color="#5A4632" seed={284} />
      </Pop>
      {f > 8 && <Smoke frame={frame} position={[0, 2.6, 0]} />}
      <PaperSun position={[-1.0, 4.2, -5.0]} scale={1.1} color="#FFC24D" />
    </group>
  );
};

/* ------------------------------ lokasi 5: TANAH LOT ------------------------------ */

/* Tanah Lot: karang laut bertingkat + pura beratap bertingkat di atas,
   ombak kecil di sekeliling, laut Bali. */
const TanahLot: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const f = Math.max(0, frame - start);
  return (
    /* di laut selatan Bali (pura di atas karang lepas pantai) — cukup
       jauh dari kerucut Bromo supaya tidak bertabrakan */
    <group position={[-0.5, 0, 6.4]}>
      {/* karang: tumpukan batu berlapis */}
      <Pop frame={f} delay={0} position={[0, 0, 0]}>
        <Contact position={[0, 0.03, 0]} scale={3.4} opacity={0.22} color="#1F5A54" />
        <PBox position={[0, 0.3, 0]} size={[2.6, 0.6, 2.0]} color="#7A6A55" seed={300} />
        <PBox position={[0, 0.8, 0]} size={[2.1, 0.5, 1.6]} color="#8A7A62" seed={301} />
        <PBox position={[0, 1.2, 0]} size={[1.6, 0.4, 1.2]} color="#9A8870" seed={302} />
      </Pop>
      {/* pura: badan + 3 atap bertingkat (meru), kayu cokelat terang
          (bukan hitam — atap gelap pekat terbaca seperti noda) */}
      <Pop frame={f} delay={6} position={[0, 0, 0]}>
        <PBox position={[0, 1.6, 0]} size={[1.1, 0.5, 0.9]} color="#C9B892" seed={303} />
        <PBox position={[0, 1.95, 0]} size={[1.0, 0.08, 0.85]} color="#5A4632" seed={304} />
        {/* atap meru: 3 lapis miring mengecil */}
        <group rotation={[0, Math.PI / 4, 0]}>
          <PBox position={[0, 2.2, 0.26]} rotation={[0.6, 0, 0]} size={[1.15, 0.07, 0.55]} color="#7A5A3A" seed={305} />
          <PBox position={[0, 2.2, -0.26]} rotation={[-0.6, 0, 0]} size={[1.15, 0.07, 0.55]} color="#6B4E32" seed={306} />
        </group>
        <group rotation={[0, Math.PI / 4, 0]}>
          <PBox position={[0, 2.55, 0.2]} rotation={[0.6, 0, 0]} size={[0.9, 0.07, 0.45]} color="#7A5A3A" seed={307} />
          <PBox position={[0, 2.55, -0.2]} rotation={[-0.6, 0, 0]} size={[0.9, 0.07, 0.45]} color="#6B4E32" seed={308} />
        </group>
        <group rotation={[0, Math.PI / 4, 0]}>
          <PBox position={[0, 2.85, 0.15]} rotation={[0.6, 0, 0]} size={[0.6, 0.07, 0.35]} color="#7A5A3A" seed={309} />
          <PBox position={[0, 2.85, -0.15]} rotation={[-0.6, 0, 0]} size={[0.6, 0.07, 0.35]} color="#6B4E32" seed={310} />
        </group>
        <PBox position={[0, 3.05, 0]} size={[0.1, 0.25, 0.1]} color={GOLD} seed={311} />
        {/* pintu pura */}
        <PBox position={[0, 1.55, 0.47]} size={[0.35, 0.45, 0.05]} color="#5A4632" seed={312} />
      </Pop>
      {/* karang kecil kedua + pohon */}
      <Pop frame={f} delay={12} position={[0, 0, 0]}>
        <PBox position={[2.2, 0.2, 0.9]} size={[1.0, 0.4, 0.8]} color="#7A6A55" seed={313} />
        <PBox position={[2.2, 0.5, 0.9]} size={[0.6, 0.3, 0.5]} color="#8A7A62" seed={314} />
      </Pop>
      {f > 6 && <Waves frame={frame} center={[0, 0]} count={6} />}
    </group>
  );
};

/* ------------------------------ lokasi 6: RAJA AMPAT ------------------------------ */

/* Raja Ampat: gugusan pulau karst hijau di laut biru kehijauan,
   kapal kecil + burung kertas. Penutup rangkaian barat → timur. */
const RajaAmpat: React.FC<{ frame: number; start: number; leaf: THREE.Texture }> = ({ frame, start, leaf }) => {
  const f = Math.max(0, frame - start);
  const karst = (x: number, z: number, s: number, delay: number, seedBase: number) => (
    <Pop frame={f} delay={delay} position={[x, 0, z]}>
      <Contact position={[0, 0.03, 0]} scale={2.2 * s} opacity={0.22} color="#1F5A54" />
      {/* pulau karst: kerucut hijau + dasar batu (flat shading) */}
      <mesh position={[0, 0.55 * s, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.1 * s, 1.5 * s, 12]} />
        <meshStandardMaterial color="#4E7A33" roughness={1} metalness={0} flatShading />
      </mesh>
      <mesh position={[0.15 * s, 0.35 * s, 0.35 * s]} castShadow>
        <coneGeometry args={[0.7 * s, 0.9 * s, 10]} />
        <meshStandardMaterial color="#6FA344" roughness={1} metalness={0} flatShading />
      </mesh>
      <mesh position={[0, 0.15 * s, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.25 * s, 20]} />
        <meshStandardMaterial color="#C9B892" roughness={1} metalness={0} />
      </mesh>
      {/* pohon di puncak */}
      <group position={[0, 1.25 * s, 0]}>
        <mesh position={[0, 0.35 * s, 0]}>
          <planeGeometry args={[0.9 * s, 0.9 * s]} />
          <meshStandardMaterial map={leaf} roughness={1} metalness={0} side={THREE.DoubleSide} transparent />
        </mesh>
        <mesh position={[0, 0.35 * s, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.9 * s, 0.9 * s]} />
          <meshStandardMaterial map={leaf} roughness={1} metalness={0} side={THREE.DoubleSide} transparent />
        </mesh>
      </group>
    </Pop>
  );
  // kapal kecil bergoyang pelan di antara pulau
  const boatBob = 0.03 * Math.sin(frame * 0.05);
  const boatRock = 0.04 * Math.sin(frame * 0.04);
  return (
    <group position={[13, 0, -5.5]}>
      {karst(0, -0.8, 1.5, 0, 330)}
      {karst(-2.8, 1.0, 1.0, 5, 335)}
      {karst(2.6, 0.8, 1.1, 9, 340)}
      {karst(-1.2, -2.6, 0.8, 13, 345)}
      {karst(3.4, -1.8, 0.7, 17, 350)}
      {karst(-4.2, -1.2, 0.65, 21, 355)}
      {/* kapal kecil: lambung + layar segitiga */}
      <Pop frame={f} delay={24} position={[0.5, 0, 2.2]}>
        <group position={[0, boatBob, 0]} rotation={[0, 0.5, boatRock]}>
          <PBox position={[0, 0.15, 0]} size={[0.9, 0.22, 0.3]} color="#8A5A33" seed={360} />
          <PBox position={[0, 0.45, 0]} size={[0.05, 0.6, 0.05]} color="#5A4632" seed={361} />
          <mesh position={[0.18, 0.5, 0]}>
            <planeGeometry args={[0.55, 0.5]} />
            <meshStandardMaterial color="#EFE0B8" roughness={1} metalness={0} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Pop>
      {f > 10 && <Waves frame={frame} center={[0, 0]} count={6} />}
      {f > 20 && <PaperBirds frame={frame} startFrame={start + 20} y={4.2} z={-5.5} />}
    </group>
  );
};

/* ------------------------------ kamera ------------------------------ */

/* Shot list (frame global): kompas 0-359, Monas 360-779, Borobudur
   780-1199, Prambanan 1200-1559, Bromo 1560-1919, Tanah Lot 1920-2219,
   Raja Ampat 2220-2519, penutup 2520-2879. Kamera keyframe eased —
   tidak ada teleport; tiap segmen di-easeInOutCubic. */
type CamKey = { f: number; pos: [number, number, number]; look: [number, number, number] };
const CAM_KEYS: CamKey[] = [
  { f: 0, pos: [0, 24, -9.9], look: [0, 0, -10] }, // tepat di atas kompas
  { f: 180, pos: [0.5, 21, -6], look: [0, 0, -9] }, // mulai miring
  { f: 360, pos: [-10, 14, 11], look: [-13.5, 1, 3.2] }, // terbang ke Monas
  { f: 600, pos: [-16.8, 10, 12], look: [-13.5, 1.6, 3.2] }, // dekat Monas
  { f: 780, pos: [-14, 10.5, 12.5], look: [-9.5, 1, 2.8] }, // ke Borobudur
  { f: 1020, pos: [-12.2, 8.5, 10.2], look: [-9.5, 1.3, 2.8] }, // dekat Borobudur
  { f: 1200, pos: [-11, 9.5, 11], look: [-6, 1.5, 3.0] }, // ke Prambanan
  { f: 1420, pos: [-9.6, 9.5, 11], look: [-6, 1.7, 3.0] }, // dekat Prambanan
  { f: 1560, pos: [-9, 9.5, 11], look: [-2.6, 1.5, 3.4] }, // ke Bromo
  { f: 1780, pos: [-6.5, 9.5, 11], look: [-2.6, 1.6, 3.4] }, // dekat Bromo
  { f: 1920, pos: [-5.5, 9, 11.5], look: [-0.5, 1, 6.4] }, // ke Tanah Lot
  { f: 2100, pos: [-4.6, 9.5, 12.5], look: [-0.5, 1.3, 6.4] }, // dekat Tanah Lot
  { f: 2220, pos: [3, 11, 6], look: [13, 1, -5.5] }, // terbang timur ke Raja Ampat
  { f: 2440, pos: [9.5, 9, 4], look: [13, 1.2, -5.5] }, // dekat Raja Ampat
  { f: 2520, pos: [9, 11, 0], look: [6, 0, -8] }, // kembali ke barat
  { f: 2700, pos: [1, 18, -5], look: [0, 0, -10] }, // naik di atas kompas
  { f: 2880, pos: [0, 24, -9.9], look: [0, 0, -10] }, // tepat di atas kompas lagi
];

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  useFrame((state) => {
    const { camera } = state;
    let a = CAM_KEYS[0];
    let b = CAM_KEYS[CAM_KEYS.length - 1];
    for (let i = 0; i < CAM_KEYS.length - 1; i++) {
      if (frame >= CAM_KEYS[i].f && frame <= CAM_KEYS[i + 1].f) {
        a = CAM_KEYS[i];
        b = CAM_KEYS[i + 1];
        break;
      }
    }
    const q = easeInOutCubic(clamp01((frame - a.f) / Math.max(1, b.f - a.f)));
    camera.position.set(lerp(a.pos[0], b.pos[0], q), lerp(a.pos[1], b.pos[1], q), lerp(a.pos[2], b.pos[2], q));
    camera.lookAt(lerp(a.look[0], b.look[0], q), lerp(a.look[1], b.look[1], q), lerp(a.look[2], b.look[2], q));
  });
  return null;
};

/* ------------------------------ label lokasi + kartu judul ------------------------------ */

const SHOTS = [
  { start: 360, end: 779, label: "MONAS" },
  { start: 780, end: 1199, label: "BOROBUDUR" },
  { start: 1200, end: 1559, label: "PRAMBANAN" },
  { start: 1560, end: 1919, label: "BROMO" },
  { start: 1920, end: 2219, label: "TANAH LOT" },
  { start: 2220, end: 2519, label: "RAJA AMPAT" },
];

/* Nama lokasi serif emas kapital di kiri bawah (overlay, seperti GOT).
   Muncul 0,5 dtk setelah shot dimulai, hilang 0,5 dtk sebelum berakhir. */
const LocationLabel: React.FC<{ frame: number }> = ({ frame }) => {
  const shot = SHOTS.find((s) => frame >= s.start && frame <= s.end);
  if (!shot) return null;
  const opIn = clamp01((frame - shot.start - 15) / 12);
  const opOut = clamp01((shot.end - 15 - frame) / 12);
  const opacity = Math.min(opIn, opOut);
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        bottom: 84,
        opacity,
        transform: `translateY(${(1 - opacity) * 18}px)`,
      }}
    >
      <div
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontWeight: 700,
          fontSize: 88,
          letterSpacing: 10,
          color: GOLD_LIGHT,
          textShadow: "0 3px 0 rgba(74,46,20,0.9), 0 8px 28px rgba(0,0,0,0.6)",
          whiteSpace: "nowrap",
        }}
      >
        {shot.label}
      </div>
      <div style={{ width: 220, height: 5, background: GOLD, marginTop: 10, boxShadow: "0 2px 10px rgba(0,0,0,0.5)" }} />
    </div>
  );
};

/* Kartu judul penutup: "PETA INDONESIA" serif emas di pita cokelat
   gelap, muncul saat kamera kembali di atas kompas (f >= 2700). */
const TitleCard: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < 2700) return null;
  const opacity = clamp01((frame - 2700) / 24);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "linear-gradient(180deg, #4A2E14 0%, #3A2415 50%, #2E1C10 100%)",
          borderTop: `4px solid ${GOLD}`,
          borderBottom: `4px solid ${GOLD}`,
          padding: "34px 90px 30px",
          textAlign: "center",
          boxShadow: "0 12px 48px rgba(0,0,0,0.55)",
        }}
      >
        <div
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontWeight: 700,
            fontSize: 110,
            letterSpacing: 16,
            color: GOLD_LIGHT,
            textShadow: "0 3px 0 rgba(0,0,0,0.5)",
            whiteSpace: "nowrap",
          }}
        >
          PETA INDONESIA
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 30,
            letterSpacing: 12,
            color: "#D9BC82",
          }}
        >
          ◆&nbsp;&nbsp;N U S A N T A R A&nbsp;&nbsp;◆
        </div>
      </div>
    </div>
  );
};

/* ------------------------------ komposisi utama ------------------------------ */

export const PetaIndonesia: React.FC<{ testShot?: boolean }> = ({ testShot = false }) => {
  const frame = useCurrentFrame();
  /* Test shot 10 dtk: frame 0-149 = kompas (global 0-149),
     frame 150-299 = Monas (global 360-509). */
  const gf = testShot ? (frame < 150 ? frame : 360 + (frame - 150)) : frame;
  const fibre = useFibreTexture();
  const mapTex = useMapTexture(fibre);
  const leaf = useLeafTexture();
  const compassTex = useCompassTexture();
  const flame = useFlameTexture();

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden", backgroundColor: SEA }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <ThreeCanvas
          width={1920}
          height={1080}
          camera={{ fov: 30, near: 0.1, far: 200, position: [0, 24, -9.9] }}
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
            shadow-camera-left={-22}
            shadow-camera-right={22}
            shadow-camera-top={22}
            shadow-camera-bottom={-22}
            shadow-camera-far={60}
            shadow-bias={-0.0004}
          />
          {/* fill frontal 1/3 key + hemisphere hangat */}
          <directionalLight position={[-2, 4, 8]} intensity={0.8} color="#F2DCC2" />
          <hemisphereLight args={["#FFF0DA", "#B39A78", 0.5]} />
          <CameraRig frame={gf} />
          {/* peta printed — melewati semua tepi frame, tanpa langit */}
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[MAP_W, MAP_H]} />
            <meshStandardMaterial map={mapTex} roughness={1} metalness={0} />
          </mesh>
          <PaperCompass frame={gf} tex={compassTex} />
          <Monas frame={gf} start={360} leaf={leaf} flame={flame} />
          <Borobudur frame={gf} start={780} leaf={leaf} />
          <Prambanan frame={gf} start={1200} leaf={leaf} />
          <Bromo frame={gf} start={1560} />
          <TanahLot frame={gf} start={1920} />
          <RajaAmpat frame={gf} start={2220} leaf={leaf} />
        </ThreeCanvas>
      </div>
      {/* vignette hangat (grade) — pinggir lebih gelap, tengah tajam */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "linear-gradient(to bottom, rgba(90,50,20,0.14) 0%, rgba(90,50,20,0) 14%, rgba(90,50,20,0) 82%, rgba(90,50,20,0.20) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(ellipse 78% 62% at 50% 46%, rgba(0,0,0,0) 55%, rgba(46,26,8,0.18) 100%)",
        }}
      />
      <LocationLabel frame={gf} />
      <TitleCard frame={gf} />
    </div>
  );
};
