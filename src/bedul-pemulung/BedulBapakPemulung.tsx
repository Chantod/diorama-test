import React, { useMemo } from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* BEDUL DAN BAPAK PEMULUNG — 60 detik, 3D boneka (stylised 3D).      */
/* RESET TOTAL dari stickman: karakter 3D low-poly / doll-like —       */
/* proporsi gemuk/chunky, muka polos minimal, shading lembut, warna    */
/* hangat saturasi tinggi, gerakan pelan dan emosional. Referensi      */
/* gaya: @cerita.bikintangis (cerita bikin nangis + twist).            */
/* Formula: tuduhan -> twist -> penebusan. Cerita ORIGINAL, bukan      */
/* copy video referensi.                                               */
/*                                                                     */
/* Naskah (VO suara D, avocado_v2:vg_id_m44, speed 92):               */
/*   p0 0-254f    Aku malu bapakku pemulung...                         */
/*   p1 270-719f  Teman-teman ngejek...                               */
/*   p2 734-1163f Suatu sore, aku buka laci bapak...                  */
/*   p3 1178-1410f Ternyata tiap botol...                             */
/*   p4 1425-1738f Besoknya, aku ikut bapak narik gerobak...          */
/* Total VO 57,962 dtk. Tanpa BGM — emosi dari suara, jeda, visual.   */
/* Caption: BESAR, KAPITAL, putih + kata aktif kuning (ala referensi). */
/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/* v2-smooth: easing khusus — linear DILARANG untuk gerakan tubuh/kamera.
   easeInOutCubic: semua gerakan posisi/rotasi utama (mulai & berhenti halus).
   easeOutCubic: gerakan yang melambat ke posisi akhir (duduk, menunduk).
   easeOutBack: overshoot ringan lalu settle (buku terangkat, kepala menoleh).
   smoothstep: transisi pose bertahap (menunduk kepala->bahu->badan). */
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeOutBack = (p: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
const smoothstep = (p: number) => p * p * (3 - 2 * p);
/* Fase jalan dari JARAK yang benar-benar ditempuh (bukan dari frame):
   stride = jarak per langkah (unit). Kalau posisi di-ease, fase ikut
   melambat — kaki menapak, tidak selip / melayang. */
const STRIDE = 0.55;
const walkPhaseFromDistance = (dist: number) => (dist / STRIDE) * Math.PI;
/* Kedip mata: periode ~110 frame, durasi 7 frame, skala Y mata 1 -> 0.12 -> 1. */
const blinkScale = (frame: number, offset = 0) => {
  const t = (frame + offset) % 110;
  if (t < 3 || t > 103) return 1;
  const k = t <= 6 ? (t - 3) / 3 : t >= 100 ? (103 - t) / 3 : 0;
  return 1 - 0.88 * k;
};

const SKIN = "#F0C08A";
const SKIN_BAPAK = "#D9A06B";
const HAIR = "#2B2118";
const TEAL = "#2E7D6B";
const BROWN_DARK = "#5D4228";
const GREY_SHIRT = "#8D8578";
const PANTS_DARK = "#3A3F4A";
const PANTS_BAPAK = "#5A4A3A";
const SUNSET = "#FF8A3D";

/* Scene boundaries (frame @30fps). Tiap scene = 1 part VO. */
const SCENES = [
  { start: 0, end: 269 },
  { start: 270, end: 733 },
  { start: 734, end: 1177 },
  { start: 1178, end: 1424 },
  { start: 1425, end: 1799 },
];

const SKY: string[] = [
  "linear-gradient(180deg,#FFE9B8 0%,#FFD9A0 55%,#F7C98A 100%)",
  "linear-gradient(180deg,#F2C98F 0%,#E8A86B 60%,#D98F52 100%)",
  "linear-gradient(180deg,#F5D9A8 0%,#EFC07F 60%,#E5AC68 100%)",
  "linear-gradient(180deg,#FFF3C4 0%,#FFD66E 60%,#FFC24D 100%)",
  "linear-gradient(180deg,#FF9E5E 0%,#FF7A4D 55%,#E85D3D 100%)",
];
const GROUND: string[] = ["#C9A06B", "#B98A5A", "#C9A06B", "#E8C078", "#D98A4E"];

/* ------------------------------ util 3D ------------------------------ */

const Blob: React.FC<{ position: [number, number, number]; scale?: number; opacity?: number }> = ({
  position,
  scale = 1,
  opacity = 0.2,
}) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[scale, scale, 1]}>
    <circleGeometry args={[0.55, 32]} />
    <meshBasicMaterial color="#1A0E04" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

const Sun: React.FC<{ position: [number, number, number]; scale?: number; color?: string }> = ({
  position,
  scale = 1,
  color = "#FFB84D",
}) => (
  <group position={position} scale={scale}>
    <mesh>
      <sphereGeometry args={[0.55, 24, 18]} />
      <meshBasicMaterial color={color} />
    </mesh>
    <mesh>
      <sphereGeometry args={[0.85, 24, 18]} />
      <meshBasicMaterial color={color} transparent opacity={0.25} depthWrite={false} />
    </mesh>
  </group>
);

const MiniTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <Blob position={[0, 0.06, 0]} scale={0.9} />
    <mesh position={[0, 0.4, 0]}>
      <cylinderGeometry args={[0.08, 0.11, 0.8, 10]} />
      <meshStandardMaterial color="#6B4423" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.05, 0]}>
      <sphereGeometry args={[0.45, 18, 14]} />
      <meshStandardMaterial color="#5E8F3E" roughness={0.85} />
    </mesh>
    <mesh position={[0.24, 0.85, 0.1]}>
      <sphereGeometry args={[0.3, 16, 12]} />
      <meshStandardMaterial color="#6FA344" roughness={0.85} />
    </mesh>
  </group>
);

/* Rumah kampung sederhana: dinding + atap piramida + pintu + jendela. */
const House: React.FC<{ position: [number, number, number]; scale?: number; color?: string }> = ({
  position,
  scale = 1,
  color = "#F2E3C2",
}) => (
  <group position={position} scale={scale}>
    <Blob position={[0, 0.06, 0]} scale={2.6} opacity={0.16} />
    <mesh position={[0, 1.1, 0]}>
      <boxGeometry args={[3.4, 2.2, 2.4]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
    <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[2.75, 1.3, 4]} />
      <meshStandardMaterial color="#B0492F" roughness={0.85} />
    </mesh>
    <mesh position={[-0.7, 0.75, 1.21]}>
      <boxGeometry args={[0.85, 1.5, 0.06]} />
      <meshStandardMaterial color="#7A4A26" roughness={0.8} />
    </mesh>
    <mesh position={[0.85, 1.5, 1.21]}>
      <boxGeometry args={[0.9, 0.9, 0.06]} />
      <meshStandardMaterial color="#7FB3D5" roughness={0.4} />
    </mesh>
    <mesh position={[0.85, 1.5, 1.25]}>
      <boxGeometry args={[0.06, 0.9, 0.03]} />
      <meshStandardMaterial color="#F2E3C2" roughness={0.8} />
    </mesh>
    <mesh position={[0.85, 1.5, 1.25]}>
      <boxGeometry args={[0.9, 0.06, 0.03]} />
      <meshStandardMaterial color="#F2E3C2" roughness={0.8} />
    </mesh>
  </group>
);

/* Gerobak pemulung: bak kayu + 2 roda + gagang + botol + karung. */
const Cart: React.FC<{ position: [number, number, number]; rotationY?: number; wheelAngle?: number }> = ({
  position,
  rotationY = 0,
  wheelAngle = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0.015 * Math.sin(wheelAngle * 1.5)]}>
    {/* v2: goyangan kecil gerobak saat didorong (secondary motion) */}
    <Blob position={[0, 0.06, 0]} scale={1.9} opacity={0.2} />
    {[-0.45, 0.45].map((z, i) => (
      <group key={i} position={[-0.55, 0.3, z]} rotation={[0, 0, wheelAngle]}>
        <mesh>
          <torusGeometry args={[0.26, 0.07, 12, 24]} />
          <meshStandardMaterial color="#2A2320" roughness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.06, 12]} />
          <meshStandardMaterial color="#C8B890" roughness={0.5} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0.75, 0]}>
      <boxGeometry args={[1.5, 0.6, 0.95]} />
      <meshStandardMaterial color="#8A5A33" roughness={0.85} />
    </mesh>
    <mesh position={[0, 1.08, 0]}>
      <boxGeometry args={[1.56, 0.06, 1.0]} />
      <meshStandardMaterial color="#6B4423" roughness={0.85} />
    </mesh>
    {/* botol plastik */}
    {[
      [-0.45, 0.15, 0.16],
      [-0.2, -0.1, 0.2],
      [0.05, 0.2, 0.16],
      [0.3, -0.05, 0.2],
      [0.5, 0.15, 0.16],
    ].map(([x, z, h], i) => (
      <group key={i} position={[x, 1.11 + h / 2, z]}>
        <mesh>
          <cylinderGeometry args={[0.07, 0.07, h + 0.28, 10]} />
          <meshStandardMaterial color={i % 2 ? "#7FB3D5" : "#A8D8A8"} roughness={0.3} transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, (h + 0.28) / 2 + 0.03, 0]}>
          <cylinderGeometry args={[0.03, 0.05, 0.08, 8]} />
          <meshStandardMaterial color="#E8E4D8" roughness={0.4} />
        </mesh>
      </group>
    ))}
    {/* karung */}
    <mesh position={[-0.35, 1.2, -0.25]} scale={[1, 0.75, 1]}>
      <sphereGeometry args={[0.3, 16, 12]} />
      <meshStandardMaterial color="#C8B890" roughness={0.95} />
    </mesh>
    <mesh position={[0.45, 1.18, -0.2]} scale={[1, 0.7, 1]}>
      <sphereGeometry args={[0.26, 16, 12]} />
      <meshStandardMaterial color="#A89878" roughness={0.95} />
    </mesh>
    {/* gagang dorong */}
    {[-0.3, 0.3].map((z, i) => (
      <mesh key={i} position={[-0.95, 0.95, z]} rotation={[0, 0, 0.6]}>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
        <meshStandardMaterial color="#3A3A3A" roughness={0.5} metalness={0.4} />
      </mesh>
    ))}
  </group>
);

/* ------------------------------ karakter boneka ------------------------------ */

type Expr = "neutral" | "ashamed" | "sad" | "shock" | "happy" | "smile";
type ArmPose = "down" | "forward" | "push" | "point" | "hold" | "wave";

/* Muka minimal: mata titik, alis tipis, mulut (senyum / datar / O).
   v2: mata bisa berkedip (skala Y mengikuti blinkScale). */
const Face: React.FC<{ expr: Expr; skin: string; frame: number }> = ({ expr, skin, frame }) => {
  const browTilt = expr === "sad" || expr === "ashamed" ? 0.35 : expr === "shock" ? -0.25 : 0.1;
  const blink = blinkScale(frame);
  return (
    <group>
      {/* mata (berkedip) */}
      <mesh position={[-0.15, 0.06, 0.36]} scale={[1, blink, 1]}>
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshBasicMaterial color="#1A1A1A" />
      </mesh>
      <mesh position={[0.15, 0.06, 0.36]} scale={[1, blink, 1]}>
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshBasicMaterial color="#1A1A1A" />
      </mesh>
      {/* alis */}
      <mesh position={[-0.15, 0.16, 0.38]} rotation={[0, 0, expr === "sad" || expr === "ashamed" ? browTilt : -browTilt]}>
        <boxGeometry args={[0.14, 0.03, 0.02]} />
        <meshBasicMaterial color="#1A1A1A" />
      </mesh>
      <mesh position={[0.15, 0.16, 0.38]} rotation={[0, 0, expr === "sad" || expr === "ashamed" ? -browTilt : browTilt]}>
        <boxGeometry args={[0.14, 0.03, 0.02]} />
        <meshBasicMaterial color="#1A1A1A" />
      </mesh>
      {/* mulut */}
      {expr === "happy" || expr === "smile" ? (
        <mesh position={[0, -0.16, 0.37]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.1, 0.022, 8, 16, Math.PI]} />
          <meshBasicMaterial color="#1A1A1A" />
        </mesh>
      ) : expr === "shock" ? (
        <mesh position={[0, -0.16, 0.37]}>
          <torusGeometry args={[0.055, 0.02, 8, 16]} />
          <meshBasicMaterial color="#1A1A1A" />
        </mesh>
      ) : (
        <mesh position={[0, -0.16, 0.37]}>
          <boxGeometry args={[0.12, 0.025, 0.02]} />
          <meshBasicMaterial color="#1A1A1A" />
        </mesh>
      )}
      {/* pipi merona saat senyum */}
      {(expr === "happy" || expr === "smile") && (
        <>
          <mesh position={[-0.26, -0.06, 0.33]} scale={[1, 0.7, 0.4]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshBasicMaterial color="#F08A7A" transparent opacity={0.7} />
          </mesh>
          <mesh position={[0.26, -0.06, 0.33]} scale={[1, 0.7, 0.4]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshBasicMaterial color="#F08A7A" transparent opacity={0.7} />
          </mesh>
        </>
      )}
    </group>
  );
};

const Doll: React.FC<{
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
}) => {
  /* v2-smooth: siklus langkah dari FASE (bukan frame mentah).
     - Kaki kiri/kanan bergantian: rotasi = sin(fase) * 0.48, berlawanan.
     - Kaki yang mengayun ke depan terangkat (foot lift) — menapak saat
       kembali ke tanah, tidak selip.
     - Badan naik-turun 2x per siklus (bob = -cos(2*fase)) + squash
       halus, lengan ayun berlawanan dengan kaki.
     - Saat diam (walkPhase undefined): napas dada 0.012*sin + goyangan
       kecil — tokoh "hidup", bukan patung. */
  const phase = walkPhase ?? 0;
  const walking = walkPhase !== undefined;
  const legL = walking ? Math.sin(phase) * 0.48 : 0;
  const legR = walking ? Math.sin(phase + Math.PI) * 0.48 : 0;
  const liftL = walking ? Math.max(0, Math.sin(phase + 0.6)) * 0.14 : 0;
  const liftR = walking ? Math.max(0, Math.sin(phase + Math.PI + 0.6)) * 0.14 : 0;
  const bob = walking
    ? -Math.cos(phase * 2) * 0.03 + 0.03
    : 0.012 * Math.sin(frame * 0.07 + position[0] * 2);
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
    <group position={[position[0], position[1] + bob + yOff, position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      {/* kaki — rotasi + foot lift per kaki (v2) */}
      <group position={[-0.16, 0.78, 0]} rotation={[seated ? -1.35 : legL, 0, 0]}>
        <mesh position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.09, 0.1, 0.72, 10]} />
          <meshStandardMaterial color={pants} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.72 + liftL, seated ? 0.06 : 0.04]}>
          <boxGeometry args={[0.16, 0.08, 0.3]} />
          <meshStandardMaterial color="#2A2320" roughness={0.9} />
        </mesh>
      </group>
      <group position={[0.16, 0.78, 0]} rotation={[seated ? -1.35 : legR, 0, 0]}>
        <mesh position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.09, 0.1, 0.72, 10]} />
          <meshStandardMaterial color={pants} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.72 + liftR, seated ? 0.06 : 0.04]}>
          <boxGeometry args={[0.16, 0.08, 0.3]} />
          <meshStandardMaterial color="#2A2320" roughness={0.9} />
        </mesh>
      </group>
      {/* badan chunky, sedikit membungkuk kalau hunched — squash halus saat jalan */}
      <group rotation={[hunched ? 0.14 : bodyTilt, 0, 0]} scale={[1, squash, 1]}>
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.34, 0.4, 0.72, 18]} />
          <meshStandardMaterial color={shirt} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <sphereGeometry args={[0.34, 18, 14]} />
          <meshStandardMaterial color={shirt} roughness={0.8} />
        </mesh>
        {/* lengan */}
        <group position={[-0.4, 1.42, 0]} rotation={armRot(-1)}>
          <mesh position={[0, -0.26, 0]}>
            <cylinderGeometry args={[0.075, 0.07, 0.55, 10]} />
            <meshStandardMaterial color={shirt} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.55, 0]}>
            <sphereGeometry args={[0.08, 12, 10]} />
            <meshStandardMaterial color={skin} roughness={0.6} />
          </mesh>
        </group>
        <group position={[0.4, 1.42, 0]} rotation={armRot(1)}>
          <mesh position={[0, -0.26, 0]}>
            <cylinderGeometry args={[0.075, 0.07, 0.55, 10]} />
            <meshStandardMaterial color={shirt} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.55, 0]}>
            <sphereGeometry args={[0.08, 12, 10]} />
            <meshStandardMaterial color={skin} roughness={0.6} />
          </mesh>
        </group>
        {/* kepala + rambut/topo + muka */}
        <group position={[0, 1.95, 0]} rotation={[expr === "ashamed" || expr === "sad" ? 0.22 : headTilt, 0, headTilt * 0.5]}>
          <mesh>
            <sphereGeometry args={[0.42, 24, 18]} />
            <meshStandardMaterial color={skin} roughness={0.55} />
          </mesh>
          {capColor ? (
            <>
              <mesh position={[0, 0.08, 0]}>
                <sphereGeometry args={[0.44, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
                <meshStandardMaterial color={capColor} roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.09, 0.4]}>
                <boxGeometry args={[0.3, 0.04, 0.16]} />
                <meshStandardMaterial color={capColor} roughness={0.75} />
              </mesh>
            </>
          ) : (
            <mesh position={[0, 0.1, -0.02]}>
              <sphereGeometry args={[0.43, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.3]} />
              <meshStandardMaterial color={hairColor} roughness={0.7} />
            </mesh>
          )}
          {moustache && (
            <mesh position={[0, -0.24, 0.38]}>
              <boxGeometry args={[0.2, 0.05, 0.04]} />
              <meshStandardMaterial color="#4A3A28" roughness={0.8} />
            </mesh>
          )}
          <Face expr={expr} skin={skin} frame={frame} />
        </group>
      </group>
    </group>
  );
};

/* ------------------------------ buku tabungan ------------------------------ */

/* Halaman buku tabungan yang terbuka: teks "BUAT KULIAH BEDUL". */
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

/* ------------------------------ scene 1: hook ------------------------------ */

/* Jalan depan rumah pagi. Bapak dorong gerobak pulang, Bedul menjauh
   sambil pura-pura main HP, 2 teman menunjuk + tertawa. */
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  /* v2: posisi di-easeInOutCubic; fase jalan & roda dihitung dari JARAK
     yang ditempuh — roda menggelinding (jarak/jari-jari 0.26), kaki menapak. */
  const p = easeInOutCubic(clamp01(f / 269));
  const bapakX = lerp(-1.7, -0.6, p);
  const bedulX = lerp(1.55, 1.25, p);
  const dist = bapakX - -1.7;
  const walk = walkPhaseFromDistance(dist);
  return (
    <group>
      <House position={[-1.9, 0, -2.6]} scale={0.9} />
      <MiniTree position={[2.5, 0, -2.4]} scale={0.8} />
      <Sun position={[2.4, 3.6, -3.5]} scale={0.9} />
      <Cart position={[bapakX - 0.9, 0, 0.4]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} />
      <Doll
        position={[bapakX, 0, 0.4]}
        rotationY={Math.PI / 2}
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
      />
      <Blob position={[bapakX, 0.06, 0.4]} scale={1} />
      {/* Bedul menjauh, kepala menunduk malu, HP di tangan */}
      <Doll
        position={[bedulX, 0, 0.9]}
        rotationY={-0.5}
        shirt={TEAL}
        pants={PANTS_DARK}
        expr="ashamed"
        frame={f}
        armPose="down"
        headTilt={0.15}
      />
      <Blob position={[bedulX, 0.06, 0.9]} scale={1} />
      {/* 2 teman menunjuk + tertawa */}
      <Doll
        position={[2.0, 0, -0.3]}
        rotationY={-0.9}
        shirt="#C0392B"
        pants={PANTS_DARK}
        expr="happy"
        frame={f}
        armPose="point"
        scale={0.95}
      />
      <Doll
        position={[2.75, 0, -1.9]}
        rotationY={-0.7}
        shirt="#E8B95A"
        pants={PANTS_DARK}
        expr="happy"
        frame={f}
        armPose="wave"
        scale={0.92}
      />
    </group>
  );
};

/* ------------------------------ scene 2: konflik ------------------------------ */

/* 2a: teman ngejek, Bedul menunduk lalu jalan pergi.
   2b: makan malam — Bedul makan sendiri di meja, Bapak makan sendiri
   di teras (terlihat lewat pintu). */
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const sub = f < 150 ? "a" : "b";
  if (sub === "a") {
    /* v2: Bedul jalan pergi menghadap kamera lebih jelas (rotationY -0.55,
       bukan -1.1 yang 3/4 membelakangi); fase jalan dari jarak tempuh. */
    const p = easeInOutCubic(clamp01(f / 150));
    const bedulX = lerp(0.6, -1.2, p);
    const dist = 0.6 - bedulX;
    return (
      <group>
        <House position={[-2.4, 0, -2.6]} />
        <Sun position={[-2.4, 3.4, -3.5]} scale={0.8} color="#FFB36B" />
        <Doll
          position={[1.45, 0, -0.2]}
          rotationY={-0.9}
          shirt="#C0392B"
          pants={PANTS_DARK}
          expr="happy"
          frame={f}
          armPose="point"
          scale={0.95}
        />
        <Doll
          position={[2.5, 0, -1.9]}
          rotationY={-0.7}
          shirt="#E8B95A"
          pants={PANTS_DARK}
          expr="happy"
          frame={f}
          armPose="wave"
          scale={0.92}
        />
        <Doll
          position={[bedulX, 0, 0.6]}
          rotationY={-0.55}
          shirt={TEAL}
          pants={PANTS_DARK}
          expr="sad"
          frame={f}
          walkPhase={walkPhaseFromDistance(dist)}
        />
        <Blob position={[bedulX, 0.06, 0.6]} scale={1} />
      </group>
    );
  }
  const bf = f - 150;
  const lampFlicker = 1 + 0.06 * Math.sin(bf * 0.1);
  return (
    <group>
      {/* dinding dalam rumah, lampu gantung hangat */}
      <mesh position={[0, 1.6, -2.8]}>
        <boxGeometry args={[7, 3.4, 0.2]} />
        <meshStandardMaterial color="#E8C89A" roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.0, -1.2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.9, 8]} />
        <meshStandardMaterial color="#3A3A3A" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.5, -1.2]}>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshBasicMaterial color="#FFD27A" />
      </mesh>
      <mesh position={[0, 2.5, -1.2]}>
        <sphereGeometry args={[0.38, 16, 12]} />
        <meshBasicMaterial color="#FFD27A" transparent opacity={0.14 * lampFlicker} depthWrite={false} />
      </mesh>
      <pointLight position={[0, 2.4, -0.6]} intensity={1.4 * lampFlicker} distance={7} color="#FFD27A" />
      {/* meja makan + 2 piring */}
      <mesh position={[-0.9, 0.72, 0.2]}>
        <boxGeometry args={[1.9, 0.08, 1.0]} />
        <meshStandardMaterial color="#8A5A33" roughness={0.8} />
      </mesh>
      {[-0.9, 0.9].map((z, i) => (
        <mesh key={i} position={[-0.9, 0.72, z]}>
          <boxGeometry args={[0.1, 0.72, 0.1]} />
          <meshStandardMaterial color="#6B4423" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[-1.2, 0.78, 0.2]}>
        <cylinderGeometry args={[0.2, 0.16, 0.05, 18]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[-1.2, 0.82, 0.2]}>
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial color="#E8B95A" roughness={0.6} />
      </mesh>
      {/* piring kosong di sisi dekat — kursi Bapak kosong */}
      <mesh position={[-0.5, 0.78, 0.2]}>
        <cylinderGeometry args={[0.2, 0.16, 0.05, 18]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      {/* bangku di bawah Bedul */}
      <mesh position={[-1.2, 0.18, -0.75]}>
        <boxGeometry args={[0.8, 0.36, 0.45]} />
        <meshStandardMaterial color="#7A4A26" roughness={0.85} />
      </mesh>
      {/* Bedul duduk di sisi jauh meja, MENGHADAP kamera, menunduk sedih */}
      <Doll
        position={[-1.2, 0, -0.75]}
        rotationY={0}
        shirt={TEAL}
        pants={PANTS_DARK}
        expr="sad"
        frame={bf}
        seated
        armPose="forward"
      />
      {/* pintu terbuka ke teras: Bapak makan sendiri di luar */}
      <mesh position={[1.9, 1.4, -2.7]}>
        <boxGeometry args={[1.6, 2.8, 0.1]} />
        <meshStandardMaterial color="#6B4A30" roughness={0.9} />
      </mesh>
      <pointLight position={[1.9, 2.0, -1.0]} intensity={0.9} distance={4} color="#FFD27A" />
      <Doll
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
      />
      {/* bangku teras di bawah Bapak + piring di pangkuannya */}
      <mesh position={[1.9, 0.18, -1.9]}>
        <boxGeometry args={[0.9, 0.36, 0.45]} />
        <meshStandardMaterial color="#7A4A26" roughness={0.85} />
      </mesh>
      <mesh position={[2.35, 0.38, -1.85]}>
        <cylinderGeometry args={[0.14, 0.11, 0.04, 16]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
    </group>
  );
};

/* ------------------------------ scene 3: twist ------------------------------ */

/* Kamar sore. Bedul membuka laci, mengambil buku tabungan, membukanya —
   halaman "BUAT KULIAH BEDUL" menghadap kamera. */
const Scene3: React.FC<{ f: number; passbook: THREE.Texture }> = ({ f, passbook }) => {
  const drawerOut = easeInOutCubic(clamp01((f - 20) / 60)) * 0.55;
  /* v2: buku terangkat dengan easeOutBack — overshoot ringan lalu settle,
     bukan naik linear lalu berhenti mendadak. */
  const bookUp = easeOutBack(clamp01((f - 130) / 80));
  const tremble = Math.sin(f * 0.9) * 0.012 * clamp01((f - 200) / 60);
  return (
    <group>
      <mesh position={[0, 1.6, -2.8]}>
        <boxGeometry args={[7, 3.4, 0.2]} />
        <meshStandardMaterial color="#EFDDB6" roughness={0.95} />
      </mesh>
      <mesh position={[-1.3, 1.9, -2.65]}>
        <boxGeometry args={[0.7, 0.9, 0.06]} />
        <meshStandardMaterial color="#8A5A33" roughness={0.8} />
      </mesh>
      <mesh position={[-1.3, 1.9, -2.6]}>
        <boxGeometry args={[0.5, 0.7, 0.03]} />
        <meshStandardMaterial color="#FFF8E8" roughness={0.8} />
      </mesh>
      {/* lemari + laci yang terbuka */}
      <mesh position={[0.55, 0.85, -1.6]}>
        <boxGeometry args={[1.5, 1.7, 0.9]} />
        <meshStandardMaterial color="#7A4A26" roughness={0.85} />
      </mesh>
      <mesh position={[0.55, 1.25, -1.6 + drawerOut]}>
        <boxGeometry args={[1.4, 0.45, 0.8]} />
        <meshStandardMaterial color="#8A5A33" roughness={0.85} />
      </mesh>
      <mesh position={[0.55, 1.25, -1.15 + drawerOut]}>
        <boxGeometry args={[0.18, 0.06, 0.04]} />
        <meshStandardMaterial color="#C8B890" roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Bedul berlutut di depan lemari, lalu mengangkat buku */}
      <Doll
        position={[-0.6, 0, 0.1]}
        rotationY={0.5}
        shirt={TEAL}
        pants={PANTS_DARK}
        expr={f > 220 ? "shock" : "neutral"}
        frame={f}
        armPose="hold"
        headTilt={f > 220 ? -0.1 : 0.1}
      />
      <Blob position={[-0.6, 0.06, 0.1]} scale={1} />
      {/* buku tabungan terbuka, membesar ke kamera */}
      <group
        position={[-0.15 + tremble, lerp(0.9, 1.35, bookUp), 0.75]}
        rotation={[0, -0.25, 0]}
        scale={lerp(0.55, 1.05, bookUp)}
      >
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.15, 0.72]} />
          <meshBasicMaterial map={passbook} />
        </mesh>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.2, 0.77, 0.04]} />
          <meshStandardMaterial color="#B0492F" roughness={0.7} />
        </mesh>
      </group>
      {/* kilau reveal di detik twist */}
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

/* Montase 3 vignette: (a) pungut botol, (b) dorong gerobak di panas,
   (c) setor ke bank. */
const Scene4: React.FC<{ f: number }> = ({ f }) => {
  const vig = f < 82 ? 0 : f < 164 ? 1 : 2;
  const vf = vig === 0 ? f : vig === 1 ? f - 82 : f - 164;
  if (vig === 0) {
    /* v2: membungkuk BERTAHAP (smoothstep: kepala->bahu->badan) lalu bangun
       pelan; tangan MENYENTUH botol — botol terangkat dari tanah ke gerobak. */
    const bendPhase = smoothstep(clamp01(vf / 30));
    const risePhase = easeOutCubic(clamp01((vf - 55) / 27));
    const bend = 0.32 * bendPhase * (1 - risePhase);
    const bottleLift = risePhase;
    const bottlePos: [number, number] = [lerp(-0.7, 0.35, bottleLift), lerp(0.7, 0.2, bottleLift)];
    return (
      <group>
        <Sun position={[2.4, 3.8, -3.5]} scale={1.1} />
        <MiniTree position={[-2.1, 0, -2.0]} />
        {/* botol-botol di tanah — satu diangkat Bapak */}
        {[
          [-1.2, 0.3],
          [bottlePos[0], bottlePos[1]],
          [0.2, 0.2],
          [0.9, 0.6],
        ].map(([x, z], i) => (
          <group key={i} position={[x, i === 1 ? 0.12 + bottleLift * 0.55 : 0.12, z]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.08, 0.08, 0.35, 10]} />
              <meshStandardMaterial color={i % 2 ? "#7FB3D5" : "#A8D8A8"} roughness={0.3} transparent opacity={0.85} />
            </mesh>
          </group>
        ))}
        <Doll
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
        />
        <Blob position={[-0.4, 0.06, 0.5]} scale={1} />
        <Cart position={[0.7, 0, -0.6]} rotationY={-0.5} />
      </group>
    );
  }
  if (vig === 1) {
    /* v2: gerobak terasa BERAT — mulai pelan (easeInOutCubic), roda
       menggelinding dari jarak tempuh, langkah Bapak sinkron dengan gerobak. */
    const p = easeInOutCubic(clamp01(vf / 82));
    const cartX = lerp(-1.6, 1.2, p);
    const dist = cartX - -1.6;
    return (
      <group>
        <Sun position={[0, 4.2, -3.5]} scale={1.5} color="#FFC24D" />
        <MiniTree position={[2.6, 0, -2.2]} scale={0.9} />
        <Cart position={[cartX - 0.9, 0, 0.3]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} />
        <Doll
          position={[cartX, 0, 0.3]}
          rotationY={Math.PI / 2}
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
        />
        <Blob position={[cartX, 0.06, 0.3]} scale={1} />
      </group>
    );
  }
  return (
    <group>
      {/* loket bank: dinding biru + meja loket + teller */}
      <mesh position={[0, 1.6, -2.8]}>
        <boxGeometry args={[7, 3.4, 0.2]} />
        <meshStandardMaterial color="#DCE8F2" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.8, -1.4]}>
        <boxGeometry args={[3.2, 1.6, 0.7]} />
        <meshStandardMaterial color="#22385E" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.63, -1.4]}>
        <boxGeometry args={[3.3, 0.06, 0.8]} />
        <meshStandardMaterial color="#C8B890" roughness={0.6} />
      </mesh>
      <Doll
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
      />
      <Blob position={[-0.9, 0.06, 0.1]} scale={1} />
      {/* teller di balik loket */}
      <Doll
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
      />
      {/* uang di atas loket */}
      <mesh position={[0.1, 1.72, -1.4]} rotation={[0, 0, -0.08]}>
        <boxGeometry args={[0.42, 0.1, 0.28]} />
        <meshStandardMaterial color="#1E7A5A" roughness={0.6} />
      </mesh>
      <mesh position={[0.05, 1.82, -1.35]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.42, 0.1, 0.28]} />
        <meshStandardMaterial color="#2E9E6B" roughness={0.6} />
      </mesh>
    </group>
  );
};

/* ------------------------------ scene 5: penutup ------------------------------ */

/* Matahari sore. Bedul + Bapak dorong gerobak bersama, jalan pulang. */
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  /* v2: gerobak berat — mulai pelan lalu stabil (easeInOutCubic); roda
     menggelinding dari jarak; Bedul digeser lebih ke kanan/depan supaya
     Bapak tidak tertutup (v1: badan kanan Bapak tertutup Bedul). */
  const p = easeInOutCubic(clamp01(f / 374));
  const x = lerp(-2.6, 0.2, p);
  const dist = x - -2.6;
  const walk = walkPhaseFromDistance(dist);
  return (
    <group>
      <Sun position={[-1.6, 2.2, -3.8]} scale={1.6} color={SUNSET} />
      <MiniTree position={[2.7, 0, -2.2]} scale={0.9} />
      <MiniTree position={[-2.9, 0, -2.4]} scale={0.8} />
      <House position={[2.3, 0, -3.0]} scale={0.85} />
      <Cart position={[x - 0.9, 0, 0.3]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} />
      <Doll
        position={[x, 0, 0.3]}
        rotationY={Math.PI / 2}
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
      />
      <Doll
        position={[x + 1.0, 0, 0.95]}
        rotationY={Math.PI / 2}
        shirt={TEAL}
        pants={PANTS_DARK}
        expr="happy"
        frame={f}
        walkPhase={walk + Math.PI}
        armPose="push"
      />
      <Blob position={[x, 0.06, 0.3]} scale={1.2} />
      <Blob position={[x + 1.0, 0.06, 0.95]} scale={1} />
    </group>
  );
};

/* ------------------------------ kamera ------------------------------ */

/* v2-smooth: kamera TIDAK loncat antar scene. 24 frame pertama tiap scene,
   kamera di-blend (easeInOutCubic) dari posisi akhir scene sebelumnya ke
   posisi awal scene ini — transisi halus, bukan teleport. */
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
      from = [0.4, 2.6, 12.0];
      to = [0.2, 2.4, 11.0];
      look = [0.2, 1.2, 0];
    } else if (frame < 420) {
      lf = frame - 270;
      q = easeInOutCubic(clamp01(lf / 150));
      from = [0.4, 2.3, 8.8];
      to = [0.2, 2.1, 8.0];
      look = [0.6, 1.2, 0];
      prevEnd = [0.2, 2.4, 11.0];
      prevLook = [0.2, 1.2, 0];
    } else if (frame < 734) {
      lf = frame - 420;
      q = easeInOutCubic(clamp01(lf / 314));
      from = [-0.4, 2.3, 10.5];
      to = [-0.2, 2.1, 9.4];
      look = [0, 1.1, 0];
      prevEnd = [0.2, 2.1, 8.0];
      prevLook = [0.6, 1.2, 0];
    } else if (frame < 1178) {
      lf = frame - 734;
      q = easeInOutCubic(clamp01(lf / 444));
      from = [0.3, 2.1, 7.8];
      to = [0, 1.9, 6.9];
      look = [0, 1.2, 0];
      prevEnd = [-0.2, 2.1, 9.4];
      prevLook = [0, 1.1, 0];
    } else if (frame < 1260) {
      lf = frame - 1178;
      q = easeInOutCubic(clamp01(lf / 82));
      from = [0.2, 2.2, 9.2];
      to = [0, 2.0, 8.5];
      look = [0, 1.1, 0];
      prevEnd = [0, 1.9, 6.9];
      prevLook = [0, 1.2, 0];
    } else if (frame < 1342) {
      lf = frame - 1260;
      q = easeInOutCubic(clamp01(lf / 82));
      from = [0.4, 2.5, 11.5];
      to = [0.2, 2.3, 10.4];
      look = [0, 1.2, 0];
      prevEnd = [0, 2.0, 8.5];
      prevLook = [0, 1.1, 0];
    } else if (frame < 1425) {
      lf = frame - 1342;
      q = easeInOutCubic(clamp01(lf / 83));
      from = [0.3, 2.2, 8.8];
      to = [0.1, 2.0, 8.2];
      look = [0, 1.2, 0];
      prevEnd = [0.2, 2.3, 10.4];
      prevLook = [0, 1.2, 0];
    } else {
      lf = frame - 1425;
      q = easeInOutCubic(clamp01(lf / 374));
      from = [0.5, 2.9, 13.5];
      to = [0.2, 2.5, 11.8];
      look = [0, 1.3, 0];
      prevEnd = [0.1, 2.0, 8.2];
      prevLook = [0, 1.2, 0];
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

export const BedulBapakPemulung: React.FC<{ testShot?: boolean }> = ({ testShot = false }) => {
  const frame = useCurrentFrame();
  const passbook = usePassbookTexture();
  const sceneIdx = frame < 270 ? 0 : frame < 734 ? 1 : frame < 1178 ? 2 : frame < 1425 ? 3 : 4;
  const sceneStart = SCENES[sceneIdx].start;
  const fade = clamp01((frame - sceneStart) / 15);
  const prevIdx = sceneIdx > 0 ? sceneIdx - 1 : 0;
  const groundColor = GROUND[sceneIdx];
  const sunIntensity = sceneIdx === 4 ? 1.5 : sceneIdx === 1 ? 1.4 : 2.0;
  const ambient = sceneIdx === 4 ? 0.45 : 0.55;
  /* v2: dip-to-warm di setiap batas scene/vignette — potongan 3D yang
     tadinya kasar disembunyikan di balik fade hangat 12 frame. */
  const BOUNDARIES = [270, 734, 1178, 1260, 1342, 1425];
  let dip = 0;
  for (const b of BOUNDARIES) {
    const d = Math.abs(frame - b);
    if (d < 12) dip = Math.max(dip, 0.5 * (1 - d / 12));
  }

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", backgroundColor: "#1A0E04" }}>
      {/* langit hangat per scene, crossfade 15 frame */}
      <div style={{ position: "absolute", inset: 0, background: SKY[prevIdx], opacity: 1 - fade }} />
      <div style={{ position: "absolute", inset: 0, background: SKY[sceneIdx], opacity: fade }} />
      <div style={{ position: "absolute", inset: 0 }}>
        <ThreeCanvas
          width={1080}
          height={1920}
          camera={{ fov: 42, near: 0.1, far: 120, position: [0.6, 2.7, 13.5] }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        >
          <ambientLight intensity={ambient} />
          <directionalLight position={[6, 9, 6]} intensity={sunIntensity} color="#FFE8C0" />
          <directionalLight position={[-6, 3, -2]} intensity={0.4} color="#BFE3FF" />
          <CameraRig frame={frame} />
          {/* tanah */}
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[60, 60]} />
            <meshStandardMaterial color={groundColor} roughness={0.95} />
          </mesh>
          {sceneIdx === 0 && <Scene1 f={frame} />}
          {sceneIdx === 1 && <Scene2 f={frame - 270} />}
          {sceneIdx === 2 && <Scene3 f={frame - 734} passbook={passbook} />}
          {sceneIdx === 3 && <Scene4 f={frame - 1178} />}
          {sceneIdx === 4 && <Scene5 f={frame - 1425} />}
        </ThreeCanvas>
      </div>
      {/* vignette hangat */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "linear-gradient(to bottom, rgba(46,26,8,0.18) 0%, rgba(46,26,8,0) 14%, rgba(46,26,8,0) 82%, rgba(46,26,8,0.24) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `rgba(46,26,8,${dip})`,
        }}
      />
      <Caption frame={frame} />
      {!testShot && <Audio src={staticFile("audio/bedul-pemulung/vo.mp3")} />}
    </div>
  );
};
