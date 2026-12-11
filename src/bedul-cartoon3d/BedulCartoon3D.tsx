import React, { useContext, useEffect, useMemo, useState } from "react";
import { Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* BEDUL DAN BAPAK PEMULUNG — V3, gaya kit cartoon-3d-short VUXXE    */
/* (~/workspace/custom-skills/cartoon-3d-short-vuxxe/, SKILL.md +     */
/*  templates/bridge/: toon.ts, cast.ts, build.ts, story.ts,          */
/*  polyfork.ts, lights.ts, audio/sfx_gen.py).                        */
/*                                                                     */
/* Yang DIAMBIL dari skill (diterjemahkan ke pipeline proyek ini):     */
/*  - Orang kartun 2D FLAT (bean head h/w ~0,94, plum ink, mata       */
/*    0,26 W apart, dewasa 3,5 head-heights, stick limbs, ink-dot     */
/*    hands) di dalam set 3D PENUH.                                   */
/*  - Rumah + pohon + props dari model 3D low-poly CC0 (public        */
/*    domain, gratis, tanpa atribusi) di public/models/ — rumah       */
/*    kampung lengkap (dinding, atap, pintu, jendela, cerobong),      */
/*    BUKAN kotak polos. Shading two-tone Lambert + ink outline.      */
/*  - Kamera film: lensa lebar, smootherstep glide 18-40 f, setiap    */
/*    hold WAJIB creep push-in (tidak ada hold statis), tidak ada     */
/*    lompatan antar shot.                                             */
/*  - Ekspresi 10 macam (mata dulu baru aksi): malu, sedih, kaget,    */
/*    senyum, bahagia, tertawa, marah, khawatir, tekad, netral.       */
/*    Kedip 0,5-2,3 dtk. Wajah selalu di atas caption, tidak           */
/*    tertutup topi (brim di belakang kepala).                         */
/*  - SFX prosedural sesuai emosi (templates/audio/sfx_gen.py):       */
/*    langkah kaki, gerobak berderit, laci berderit, kertas, gasp +   */
/*    sting saat kaget, tawa ejekan, desah sedih, koin, burung,       */
/*    angin sore. Mix: music +3 dB, SFX -6 dB, voice tidak diubah,    */
/*    master -15 LUFS / -1,2 dBTP, speech ducking.                     */
/*  - Finish grade: hangat, saturasi +10%, vignette lembut.            */
/*  - Interior BERPLAFON (RoomShell: lantai, dinding samping,          */
/*    plafon, lis) — bukan set panggung.                               */
/*  - Tanpa em dash / en dash di teks layar mana pun.                  */
/*                                                                     */
/* Yang TIDAK dipakai dari skill (alasan):                             */
/*  - Voice Mark / Chatterbox English: video ini Bahasa Indonesia,     */
/*    VO suara D dipakai ulang (public/audio/bedul-pemulung/vo.mp3).   */
/*  - Render GPU / EGL: runner GitHub CPU tidak punya GPU; pakai       */
/*    setting GitHub yang sudah terbukti (--gl=swangle).               */
/*  - Aset Polyfork: lisensinya CC BY (butuh kredit), BUKAN CC0 —      */
/*    tidak dipakai sama sekali di v3 ini.                             */
/*  - 2K / --scale 1.3333: pipeline proyek ini 1080x1920.              */
/*                                                                     */
/* Naskah SAMA seperti BedulBapakPemulung (5 scene, 1 part VO/scene):  */
/*   p0 0-254f    Aku malu bapakku pemulung...                         */
/*   p1 270-719f  Teman-teman ngejek...                               */
/*   p2 734-1163f Suatu sore, aku buka laci bapak...                  */
/*   p3 1178-1410f Ternyata tiap botol...                             */
/*   p4 1425-1738f Besoknya, aku ikut bapak narik gerobak...          */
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
/* Glide (kit Cam, VUXXE): smootherstep 18-40 f, peak <= 25 px/f.
   Snap di v2 bikin frame terasa patah-patah, jadi diganti glide halus
   + creep push-in terus-menerus (tidak ada hold statis). */
const glideEase = (p: number) => p * p * p * (p * (p * 6 - 15) + 10);
const STRIDE = 0.55;
const walkPhaseFromDistance = (dist: number) => (dist / STRIDE) * Math.PI;
const blinkScale = (frame: number, offset = 0) => {
  const t = (frame + offset) % 110;
  if (t < 3 || t > 103) return 1;
  const k = t <= 6 ? (t - 3) / 3 : t >= 100 ? (103 - t) / 3 : 0;
  return 1 - 0.88 * k;
};

const SKIN = "#F0C08A";
const SKIN_BAPAK = "#D9A06B";
const CREAM_HEAD = "#F5E6C8";
const INK = "#1A1A1A";
const HAIR = "#2B2118";
const TEAL = "#2E7D6B";
const TEAL_DARK = "#1F5A4E";
const BROWN_DARK = "#5D4228";
const GREY_SHIRT = "#8D8578";
const PANTS_DARK = "#3A3F4A";
const PANTS_BAPAK = "#5A4A3A";
const SUNSET = "#FF8A3D";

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

/* ------------------------------ util 3D (set) ------------------------------ */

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

const TreeCode: React.FC<{ position: [number, number, number]; scale?: number }> = ({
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

const HouseCode: React.FC<{ position: [number, number, number]; scale?: number; color?: string }> = ({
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
    {/* cerobong + pot, daun jendela, anak tangga pintu (fallback) */}
    <mesh position={[1.0, 3.1, -0.5]}>
      <boxGeometry args={[0.35, 0.9, 0.35]} />
      <meshStandardMaterial color="#9A6B52" roughness={0.9} />
    </mesh>
    <mesh position={[1.0, 3.6, -0.5]}>
      <cylinderGeometry args={[0.12, 0.14, 0.25, 10]} />
      <meshStandardMaterial color="#6B4423" roughness={0.85} />
    </mesh>
    <mesh position={[0.32, 1.5, 1.22]}>
      <boxGeometry args={[0.12, 0.9, 0.04]} />
      <meshStandardMaterial color="#B0492F" roughness={0.85} />
    </mesh>
    <mesh position={[1.38, 1.5, 1.22]}>
      <boxGeometry args={[0.12, 0.9, 0.04]} />
      <meshStandardMaterial color="#B0492F" roughness={0.85} />
    </mesh>
    <mesh position={[-0.7, 0.06, 1.35]}>
      <boxGeometry args={[1.1, 0.12, 0.4]} />
      <meshStandardMaterial color="#C8B890" roughness={0.9} />
    </mesh>
  </group>
);

const Cart: React.FC<{ position: [number, number, number]; rotationY?: number; wheelAngle?: number }> = ({
  position,
  rotationY = 0,
  wheelAngle = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0.015 * Math.sin(wheelAngle * 1.5)]}>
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
    <mesh position={[-0.35, 1.2, -0.25]} scale={[1, 0.75, 1]}>
      <sphereGeometry args={[0.3, 16, 12]} />
      <meshStandardMaterial color="#C8B890" roughness={0.95} />
    </mesh>
    <mesh position={[0.45, 1.18, -0.2]} scale={[1, 0.7, 1]}>
      <sphereGeometry args={[0.26, 16, 12]} />
      <meshStandardMaterial color="#A89878" roughness={0.95} />
    </mesh>
    {[-0.3, 0.3].map((z, i) => (
      <mesh key={i} position={[-0.95, 0.95, z]} rotation={[0, 0, 0.6]}>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
        <meshStandardMaterial color="#3A3A3A" roughness={0.5} metalness={0.4} />
      </mesh>
    ))}
  </group>
);

/* Pagar kayu kampung: tiang + 2 rel. */
const Fence: React.FC<{ position: [number, number, number]; length?: number; rotationY?: number }> = ({
  position,
  length = 4,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {Array.from({ length: Math.floor(length) + 1 }, (_, i) => (
      <mesh key={i} position={[i - length / 2, 0.45, 0]}>
        <boxGeometry args={[0.09, 0.9, 0.09]} />
        <meshStandardMaterial color="#7A4A26" roughness={0.9} />
      </mesh>
    ))}
    {[0.3, 0.65].map((y, i) => (
      <mesh key={i} position={[0, y, 0]}>
        <boxGeometry args={[length + 0.2, 0.07, 0.05]} />
        <meshStandardMaterial color="#8A5A33" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

const BarrelCode: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <Blob position={[0, 0.06, 0]} scale={0.7} />
    <mesh position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.3, 0.34, 0.9, 14]} />
      <meshStandardMaterial color="#8A5A33" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.68, 0]}>
      <torusGeometry args={[0.32, 0.02, 8, 20]} />
      <meshStandardMaterial color="#3A3A3A" roughness={0.5} metalness={0.5} />
    </mesh>
    <mesh position={[0, 0.25, 0]}>
      <torusGeometry args={[0.33, 0.02, 8, 20]} />
      <meshStandardMaterial color="#3A3A3A" roughness={0.5} metalness={0.5} />
    </mesh>
  </group>
);

const Crate: React.FC<{ position: [number, number, number]; scale?: number; rotationY?: number }> = ({
  position,
  scale = 1,
  rotationY = 0.3,
}) => (
  <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
    <Blob position={[0, 0.06, 0]} scale={0.8} />
    <mesh position={[0, 0.3, 0]}>
      <boxGeometry args={[0.62, 0.6, 0.62]} />
      <meshStandardMaterial color="#A8763E" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.3, 0.32]}>
      <boxGeometry args={[0.62, 0.08, 0.03]} />
      <meshStandardMaterial color="#7A4A26" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.3, -0.32]}>
      <boxGeometry args={[0.62, 0.08, 0.03]} />
      <meshStandardMaterial color="#7A4A26" roughness={0.9} />
    </mesh>
  </group>
);

const BenchCode: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.45, 0]}>
      <boxGeometry args={[1.4, 0.08, 0.45]} />
      <meshStandardMaterial color="#8A5A33" roughness={0.85} />
    </mesh>
    {[-0.55, 0.55].map((x, i) => (
      <mesh key={i} position={[x, 0.22, 0]}>
        <boxGeometry args={[0.08, 0.44, 0.4]} />
        <meshStandardMaterial color="#6B4423" roughness={0.85} />
      </mesh>
    ))}
  </group>
);

const BushCode: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <Blob position={[0, 0.06, 0]} scale={0.8} />
    <mesh position={[0, 0.35, 0]}>
      <sphereGeometry args={[0.42, 14, 10]} />
      <meshStandardMaterial color="#5E8F3E" roughness={0.9} />
    </mesh>
    <mesh position={[0.3, 0.25, 0.1]}>
      <sphereGeometry args={[0.28, 12, 10]} />
      <meshStandardMaterial color="#6FA344" roughness={0.9} />
    </mesh>
  </group>
);

/* Tiang lampu jalan kampung (menyala di sore hari). */
const LampCode: React.FC<{ position: [number, number, number]; lit?: boolean }> = ({ position, lit = false }) => (
  <group position={position}>
    <Blob position={[0, 0.06, 0]} scale={0.5} />
    <mesh position={[0, 1.3, 0]}>
      <cylinderGeometry args={[0.05, 0.07, 2.6, 8]} />
      <meshStandardMaterial color="#2A2320" roughness={0.6} />
    </mesh>
    <mesh position={[0, 2.65, 0]}>
      <sphereGeometry args={[0.16, 12, 10]} />
      <meshBasicMaterial color={lit ? "#FFD27A" : "#E8E4D8"} />
    </mesh>
    {lit && (
      <mesh position={[0, 2.65, 0]}>
        <sphereGeometry args={[0.3, 12, 10]} />
        <meshBasicMaterial color="#FFD27A" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    )}
  </group>
);

/* Detail tanah: daun, kerikil, sobekan kertas — set tidak pernah kosong. */
const Litter: React.FC<{ seed?: number }> = ({ seed = 1 }) => {
  const items = useMemo(() => {
    const out: { x: number; z: number; c: string; r: number; s: number }[] = [];
    let s = seed * 7919 + 13;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    const cols = ["#8A6B3E", "#A8B86B", "#D8C890", "#7A5A3A", "#E8E4D8", "#B0492F"];
    for (let i = 0; i < 42; i++) {
      out.push({
        x: -3.2 + rnd() * 6.4,
        z: -2.6 + rnd() * 5.2,
        c: cols[i % cols.length],
        r: rnd() * Math.PI,
        s: 0.06 + rnd() * 0.09,
      });
    }
    return out;
  }, [seed]);
  return (
    <group>
      {items.map((it, i) => (
        <mesh key={i} position={[it.x, 0.02, it.z]} rotation={[-Math.PI / 2, 0, it.r]}>
          <circleGeometry args={[it.s, 6]} />
          <meshBasicMaterial color={it.c} />
        </mesh>
      ))}
    </group>
  );
};

/* Skyline jauh: siluet rumah kota di kejauhan + awan datar. */
const Skyline: React.FC<{ color?: string }> = ({ color = "#D8A878" }) => (
  <group>
    {[
      [-4.5, 0.9, 1.6],
      [-3.2, 1.3, 2.0],
      [-1.8, 0.8, 1.4],
      [-0.4, 1.5, 2.2],
      [1.2, 1.0, 1.7],
      [2.8, 1.4, 2.1],
      [4.4, 0.9, 1.5],
    ].map(([x, h, w], i) => (
      <mesh key={i} position={[x, h / 2, -9.5]}>
        <boxGeometry args={[w, h, 0.4]} />
        <meshBasicMaterial color={color} />
      </mesh>
    ))}
    {[
      [-2.6, 4.6, 1.4],
      [0.4, 5.0, 1.8],
      [3.0, 4.4, 1.2],
      [-4.4, 5.3, 1.1],
      [4.6, 5.1, 1.5],
    ].map(([x, y, s], i) => (
      <mesh key={i} position={[x, y, -8.5]} scale={[s, s * 0.45, 1]}>
        <sphereGeometry args={[0.8, 16, 12]} />
        <meshBasicMaterial color="#FFF6E0" transparent opacity={0.9} />
      </mesh>
    ))}
    {/* bukit jauh + burung: sepertiga atas frame tidak boleh kosong */}
    <mesh position={[-3.8, 0.2, -11]} scale={[3.4, 1.0, 1]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshBasicMaterial color="#C8A878" />
    </mesh>
    <mesh position={[3.9, 0.1, -11]} scale={[3.8, 0.85, 1]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshBasicMaterial color="#C8A878" />
    </mesh>
    {[-1.6, 1.9].map((x, i) => (
      <group key={i} position={[x, 5.6, -8]}>
        <mesh position={[-0.12, 0, 0]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[0.28, 0.03, 0.03]} />
          <meshBasicMaterial color="#3A3A3A" />
        </mesh>
        <mesh position={[0.12, 0, 0]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.28, 0.03, 0.03]} />
          <meshBasicMaterial color="#3A3A3A" />
        </mesh>
      </group>
    ))}
  </group>
);


/* ------------------------------ aset CC0 + ruangan ------------------------------ */
/* Model 3D low-poly CC0 (public domain, gratis, tanpa atribusi) di
   public/models/. Dimuat lewat GLTFLoader + delayRender; kalau gagal,
   tiap komponen jatuh kembali ke versi kode (HouseCode, TreeCode,
   dst). Shading two-tone Lambert mengikuti skill VUXXE (polyfork.ts),
   tapi asetnya CC0 — bukan Polyfork (CC BY). */

type KitMap = Record<string, THREE.Object3D>;
const KitCtx = React.createContext<KitMap | null>(null);

const CC0_FILES = [
  "casa_simples_precario.glb",
  "casa_simples.glb",
  "casa_madeira_sul.glb",
  "casas_geminadas_precario.glb",
  "ipe_amarelo.glb",
  "arbustos.glb",
  "barril_chuva.glb",
  "banco_praca.glb",
  "poste_luz.glb",
  "cerca_madeira.glb",
  "terra_reta.glb",
  "pedras.glb",
];

const toLambert = (obj: THREE.Object3D) => {
  obj.traverse((ch) => {
    const m = ch as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
    m.material = new THREE.MeshLambertMaterial({
      color: mat.color ?? new THREE.Color("#CCCCCC"),
      map: (mat as unknown as { map?: THREE.Texture }).map ?? undefined,
    });
    m.castShadow = false;
    m.receiveShadow = true;
  });
};

const useCc0Kit = () => {
  const [kit, setKit] = useState<KitMap | null>(null);
  const [handle] = useState(() => delayRender("cc0-kit", { timeoutInMilliseconds: 60000 })); /* 60 dtk: 12 GLB paralel di VM lambat sempat timeout 30 dtk di satu still (pohon jatuh ke fallback) */
  useEffect(() => {
    let alive = true;
    const loader = new GLTFLoader();
    Promise.all(
      CC0_FILES.map((f) =>
        loader
          .loadAsync(staticFile(`models/${f}`))
          .then((g) => {
            toLambert(g.scene);
            return [f, g.scene] as const;
          })
          .catch(() => null),
      ),
    )
      .then((entries) => {
        if (!alive) return;
        const m: KitMap = {};
        entries.forEach((e) => {
          if (e) m[e[0]] = e[1];
        });
        setKit(m);
        continueRender(handle);
      })
      .catch(() => {
        if (alive) {
          setKit({});
          continueRender(handle);
        }
      });
    return () => {
      alive = false;
    };
  }, [handle]);
  return kit;
};

const Cc0Model: React.FC<{
  file: string;
  position: [number, number, number];
  rotationY?: number;
  height: number;
  fallback?: React.ReactNode;
}> = ({ file, position, rotationY = 0, height, fallback }) => {
  const kit = useContext(KitCtx);
  const placed = useMemo(() => {
    const s = kit?.[file];
    if (!s) return null;
    const box = new THREE.Box3().setFromObject(s);
    const h = Math.max(0.01, box.max.y - box.min.y);
    const sc = height / h;
    return { obj: s.clone(true), scale: sc, yOff: -box.min.y * sc };
  }, [kit, file, height]);
  if (!placed) return <>{fallback ?? null}</>;
  return (
    <primitive
      object={placed.obj}
      position={[position[0], position[1] + placed.yOff, position[2]]}
      rotation={[0, rotationY, 0]}
      scale={placed.scale}
    />
  );
};

/* Rumah / pohon / tong / bangku / tiang lampu / semak: aset CC0 kalau
   ada, versi kode kalau tidak. */
const House: React.FC<{ position: [number, number, number]; scale?: number; color?: string; cc0?: string }> = ({
  position,
  scale = 1,
  color = "#F2E3C2",
  cc0,
}) => {
  const kit = useContext(KitCtx);
  if (cc0 && kit?.[cc0])
    return (
      /* Pintu + jalan setapak model rumah ini menghadap -z; putar 180°
         supaya pintu menghadap kamera (+z). */
      <Cc0Model file={cc0} position={position} height={3.4 * scale} rotationY={Math.PI} fallback={<HouseCode position={position} scale={scale} color={color} />} />
    );
  return <HouseCode position={position} scale={scale} color={color} />;
};

const MiniTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => {
  const kit = useContext(KitCtx);
  if (kit?.["ipe_amarelo.glb"])
    return <Cc0Model file="ipe_amarelo.glb" position={position} height={2.3 * scale} fallback={<TreeCode position={position} scale={scale} />} />;
  return <TreeCode position={position} scale={scale} />;
};

const Barrel: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => {
  const kit = useContext(KitCtx);
  if (kit?.["barril_chuva.glb"])
    return <Cc0Model file="barril_chuva.glb" position={position} height={0.95 * scale} fallback={<BarrelCode position={position} scale={scale} />} />;
  return <BarrelCode position={position} scale={scale} />;
};

const Bench: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({ position, rotationY = 0 }) => {
  const kit = useContext(KitCtx);
  if (kit?.["banco_praca.glb"])
    return <Cc0Model file="banco_praca.glb" position={position} rotationY={rotationY} height={0.8} fallback={<BenchCode position={position} rotationY={rotationY} />} />;
  return <BenchCode position={position} rotationY={rotationY} />;
};

const LampPost: React.FC<{ position: [number, number, number]; lit?: boolean }> = ({ position, lit = false }) => {
  const kit = useContext(KitCtx);
  if (kit?.["poste_luz.glb"])
    return <Cc0Model file="poste_luz.glb" position={position} height={2.6} fallback={<LampCode position={position} lit={lit} />} />;
  return <LampCode position={position} lit={lit} />;
};

const Bush: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => {
  const kit = useContext(KitCtx);
  if (kit?.["arbustos.glb"])
    return <Cc0Model file="arbustos.glb" position={position} height={0.75 * scale} fallback={<BushCode position={position} scale={scale} />} />;
  return <BushCode position={position} scale={scale} />;
};

/* Ruangan BERPLAFON (perbaikan v2: interior dulu seperti set panggung
   tanpa plafon — di atas dinding 3,4 unit terlihat langit). */
const RoomShell: React.FC<{ wallColor: string }> = ({ wallColor }) => (
  <group>
    <mesh position={[0, 0.01, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[7.2, 6.4]} />
      <meshStandardMaterial color="#A8763E" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.7, -2.8]}>
      <boxGeometry args={[7.2, 3.4, 0.2]} />
      <meshStandardMaterial color={wallColor} roughness={0.95} />
    </mesh>
    <mesh position={[-3.5, 1.7, -0.6]}>
      <boxGeometry args={[0.2, 3.4, 4.4]} />
      <meshStandardMaterial color={wallColor} roughness={0.95} />
    </mesh>
    <mesh position={[3.5, 1.7, -0.6]}>
      <boxGeometry args={[0.2, 3.4, 4.4]} />
      <meshStandardMaterial color={wallColor} roughness={0.95} />
    </mesh>
    <mesh position={[0, 3.4, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[7.2, 4.4]} />
      <meshStandardMaterial color="#F2E8D5" roughness={0.95} />
    </mesh>
    <mesh position={[0, 3.28, -2.68]}>
      <boxGeometry args={[7.2, 0.12, 0.06]} />
      <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.12, -2.68]}>
      <boxGeometry args={[7.2, 0.24, 0.06]} />
      <meshStandardMaterial color="#8A6B4A" roughness={0.85} />
    </mesh>
  </group>
);

/* ------------------------------ orang kartun 2D FLAT ------------------------------ */
/* Kit: kepala bulat krem, muka hitam kecil, kostum gambar, anggota tubuh
   tipis, topi. Orang dibuat FLAT: semua bagian meshBasicMaterial (tanpa
   shading 3D) dengan outline tinta, berdiri di dalam set 3D — kontras
   flat vs 3D inilah yang dibaca sebagai stickman-advanced. */

type Expr =
  | "neutral"
  | "ashamed"
  | "sad"
  | "shock"
  | "happy"
  | "smile"
  | "laugh"
  | "angry"
  | "worried"
  | "determined";
type ArmPose = "down" | "forward" | "push" | "pull" | "point" | "hold" | "wave";
type HatKind = "capBack" | "cap" | "straw" | "bowler" | "none";

const FlatFace: React.FC<{ expr: Expr; frame: number }> = ({ expr, frame }) => {
  /* Kit (toon.ts face library, 14 ekspresi di VUXXE): mata dulu baru
     aksi. Setiap ekspresi beda di 4 tempat sekaligus — mata, alis,
     mulut, + tanda (pipi / keringat / air mata) — supaya terbaca di
     ukuran HP. */
  const blink = blinkScale(frame);
  const closed = expr === "happy" || expr === "laugh";
  const wide = expr === "shock";
  const half = expr === "sad" || expr === "ashamed" || expr === "worried";
  const narrow = expr === "angry"; /* determined TIDAK menyipit lagi —
    menyipit + alis miring ke dalam terbaca marah (f1200); determined
    kini mata bulat fokus + alis datar rendah */
  const eyeScaleY = closed ? 1 : narrow ? 0.45 : half ? 0.5 : wide ? 1.3 : blink;
  const eyeR = wide ? 0.068 : 0.05;
  const BROWS: Record<Expr, [number, number, number]> = {
    neutral: [0.08, -0.08, 0.17],
    ashamed: [0.4, -0.4, 0.16],
    sad: [0.42, -0.42, 0.16],
    worried: [0.3, -0.3, 0.19],
    shock: [0, 0, 0.23],
    happy: [0.1, -0.1, 0.17],
    smile: [0.08, -0.08, 0.17],
    laugh: [0.12, -0.12, 0.18],
    angry: [-0.45, 0.45, 0.15],
    determined: [0.02, -0.02, 0.15],
  };
  const brow = BROWS[expr];
  return (
    <group>
      {closed ? (
        <>
          <mesh position={[-0.15, 0.03, 0.05]}>
            <torusGeometry args={[0.055, 0.022, 8, 12, Math.PI]} />
            <meshBasicMaterial color={INK} />
          </mesh>
          <mesh position={[0.15, 0.03, 0.05]}>
            <torusGeometry args={[0.055, 0.022, 8, 12, Math.PI]} />
            <meshBasicMaterial color={INK} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[-0.15, 0.06, 0.05]} scale={[1, eyeScaleY, 1]}>
            <circleGeometry args={[eyeR, 16]} />
            <meshBasicMaterial color={INK} />
          </mesh>
          <mesh position={[0.15, 0.06, 0.05]} scale={[1, eyeScaleY, 1]}>
            <circleGeometry args={[eyeR, 16]} />
            <meshBasicMaterial color={INK} />
          </mesh>
        </>
      )}
      <mesh position={[-0.15, brow[2], 0.05]} rotation={[0, 0, brow[0]]}>
        <boxGeometry args={[0.14, 0.03, 0.02]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      <mesh position={[0.15, brow[2], 0.05]} rotation={[0, 0, brow[1]]}>
        <boxGeometry args={[0.14, 0.03, 0.02]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      {expr === "happy" || expr === "smile" ? (
        <mesh position={[0, -0.16, 0.05]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.1, 0.022, 8, 16, Math.PI]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      ) : expr === "laugh" ? (
        <group>
          <mesh position={[0, -0.15, 0.05]}>
            <circleGeometry args={[0.09, 16]} />
            <meshBasicMaterial color="#5A2020" />
          </mesh>
          <mesh position={[0, -0.19, 0.06]}>
            <circleGeometry args={[0.045, 12]} />
            <meshBasicMaterial color="#E87A7A" />
          </mesh>
        </group>
      ) : expr === "shock" ? (
        <mesh position={[0, -0.16, 0.05]}>
          <torusGeometry args={[0.055, 0.02, 8, 16]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      ) : expr === "sad" || expr === "ashamed" || expr === "worried" ? (
        <mesh position={[0, -0.19, 0.05]}>
          <torusGeometry args={[0.09, 0.022, 8, 16, Math.PI]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      ) : (
        <mesh position={[0, -0.16, 0.05]}>
          <boxGeometry args={[0.12, 0.025, 0.02]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      )}
      {(expr === "happy" || expr === "smile" || expr === "laugh" || expr === "ashamed") && (
        <>
          <mesh position={[-0.27, -0.06, 0.04]} scale={[1, 0.7, 1]}>
            <circleGeometry args={[0.06, 12]} />
            <meshBasicMaterial color="#F08A7A" transparent opacity={0.75} />
          </mesh>
          <mesh position={[0.27, -0.06, 0.04]} scale={[1, 0.7, 1]}>
            <circleGeometry args={[0.06, 12]} />
            <meshBasicMaterial color="#F08A7A" transparent opacity={0.75} />
          </mesh>
        </>
      )}
      {(expr === "shock" || expr === "worried") && (
        <mesh position={[0.31, 0.14, 0.04]} scale={[1, 1.4, 1]}>
          <circleGeometry args={[0.045, 12]} />
          <meshBasicMaterial color="#7FB3D5" />
        </mesh>
      )}
      {expr === "sad" && (
        <mesh position={[-0.15, -0.03, 0.04]}>
          <circleGeometry args={[0.035, 10]} />
          <meshBasicMaterial color="#7FB3D5" />
        </mesh>
      )}
    </group>
  );
};

const FlatHat: React.FC<{ kind: HatKind; color?: string; hairColor?: string }> = ({ kind, color, hairColor = HAIR }) => {
  if (kind === "none") {
    return (
      <mesh position={[0, 0.06, 0.04]}>
        <circleGeometry args={[0.43, 24, 0, Math.PI]} />
        <meshBasicMaterial color={hairColor} />
      </mesh>
    );
  }
  if (kind === "straw") {
    return (
      <group>
        {/* brim DI BELAKANG kepala (z negatif) supaya tidak menutupi muka */}
        <mesh position={[0, 0.16, -0.02]}>
          <circleGeometry args={[0.56, 24]} />
          <meshBasicMaterial color="#D8B45A" />
        </mesh>
        <mesh position={[0, 0.2, 0.03]}>
          <circleGeometry args={[0.32, 20, 0, Math.PI]} />
          <meshBasicMaterial color="#C8A44A" />
        </mesh>
      </group>
    );
  }
  if (kind === "bowler") {
    return (
      <group>
        {/* brim DI BELAKANG kepala supaya tidak menutupi muka (cacat v1:
            cakram hitam menutupi seluruh kepala teller) */}
        <mesh position={[0, 0.12, -0.02]}>
          <circleGeometry args={[0.44, 20]} />
          <meshBasicMaterial color={color ?? INK} />
        </mesh>
        <mesh position={[0, 0.16, 0.03]}>
          <circleGeometry args={[0.3, 20, 0, Math.PI]} />
          <meshBasicMaterial color={color ?? INK} />
        </mesh>
      </group>
    );
  }
  /* cap (Bapak, brim depan) / capBack (Bedul, topi dibalik, brim belakang) */
  const brimZ = kind === "capBack" ? -0.44 : 0.44;
  return (
    <group>
      <mesh position={[0, 0.06, 0.04]}>
        <circleGeometry args={[0.44, 24, 0, Math.PI]} />
        <meshBasicMaterial color={color ?? BROWN_DARK} />
      </mesh>
      <mesh position={[0, 0.1, brimZ]} rotation={[kind === "capBack" ? 0.25 : -0.25, 0, 0]}>
        <boxGeometry args={[0.3, 0.04, 0.16]} />
        <meshBasicMaterial color={color ?? BROWN_DARK} />
      </mesh>
    </group>
  );
};

const FlatPerson: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  shirt: string;
  pants: string;
  skin?: string;
  hat?: HatKind;
  hatColor?: string;
  hairColor?: string;
  moustache?: boolean;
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
  hat = "none",
  hatColor,
  hairColor,
  moustache,
  seated,
  expr = "neutral",
  frame,
  walkPhase,
  armPose = "down",
  headTilt = 0,
  bodyTilt = 0,
}) => {
  const phase = walkPhase ?? 0;
  const walking = walkPhase !== undefined;
  const legL = walking ? Math.sin(phase) * 0.5 : 0;
  const legR = walking ? Math.sin(phase + Math.PI) * 0.5 : 0;
  const liftL = walking ? Math.max(0, Math.sin(phase + 0.6)) * 0.14 : 0;
  const liftR = walking ? Math.max(0, Math.sin(phase + Math.PI + 0.6)) * 0.14 : 0;
  const bob = walking ? -Math.cos(phase * 2) * 0.03 + 0.03 : 0.012 * Math.sin(frame * 0.07 + position[0] * 2);
  const armSwing = walking ? Math.sin(phase) * 0.28 : 0.04 * Math.sin(frame * 0.06);
  const armRot = (side: 1 | -1): [number, number, number] => {
    switch (armPose) {
      case "forward":
        return [-1.1, 0, side * 0.15];
      case "push":
        return [-1.35, 0, side * 0.1];
      case "pull":
        /* narik gerobak: lengan menjangkau ke belakang (ke arah gerobak
           yang ada di belakang badan), bukan ke depan */
        return [0.55, 0, side * 0.15];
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
      {/* kaki tipis */}
      <group position={[-0.16, 0.78, 0]} rotation={[seated ? -1.35 : legL, 0, 0]}>
        <mesh position={[0, -0.36, 0]}>
          <boxGeometry args={[0.11, 0.72, 0.05]} />
          <meshBasicMaterial color={pants} />
        </mesh>
        <mesh position={[0, -0.72 + liftL, seated ? 0.06 : 0.05]}>
          <boxGeometry args={[0.2, 0.08, 0.1]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      </group>
      <group position={[0.16, 0.78, 0]} rotation={[seated ? -1.35 : legR, 0, 0]}>
        <mesh position={[0, -0.36, 0]}>
          <boxGeometry args={[0.11, 0.72, 0.05]} />
          <meshBasicMaterial color={pants} />
        </mesh>
        <mesh position={[0, -0.72 + liftR, seated ? 0.06 : 0.05]}>
          <boxGeometry args={[0.2, 0.08, 0.1]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      </group>
      {/* badan flat dengan outline tinta */}
      <group rotation={[bodyTilt, 0, 0]}>
        <mesh position={[0, 1.12, -0.02]}>
          <boxGeometry args={[0.68, 0.88, 0.04]} />
          <meshBasicMaterial color={INK} />
        </mesh>
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[0.6, 0.8, 0.06]} />
          <meshBasicMaterial color={shirt} />
        </mesh>
        {/* saku / trim kostum */}
        <mesh position={[0.14, 1.28, 0.04]}>
          <boxGeometry args={[0.16, 0.12, 0.02]} />
          <meshBasicMaterial color={INK} transparent opacity={0.25} />
        </mesh>
        <mesh position={[0, 1.5, 0.04]}>
          <boxGeometry args={[0.3, 0.05, 0.02]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} />
        </mesh>
        {/* lengan tipis + tangan krem */}
        <group position={[-0.38, 1.42, 0]} rotation={armRot(-1)}>
          <mesh position={[0, -0.26, 0]}>
            <boxGeometry args={[0.09, 0.55, 0.05]} />
            <meshBasicMaterial color={shirt} />
          </mesh>
          <mesh position={[0, -0.56, 0.01]}>
            <circleGeometry args={[0.08, 14]} />
            <meshBasicMaterial color={skin} />
          </mesh>
        </group>
        <group position={[0.38, 1.42, 0]} rotation={armRot(1)}>
          <mesh position={[0, -0.26, 0]}>
            <boxGeometry args={[0.09, 0.55, 0.05]} />
            <meshBasicMaterial color={shirt} />
          </mesh>
          <mesh position={[0, -0.56, 0.01]}>
            <circleGeometry args={[0.08, 14]} />
            <meshBasicMaterial color={skin} />
          </mesh>
        </group>
        {/* kepala bulat krem + outline tinta + topi + muka */}
        <group position={[0, 1.95, 0]} rotation={[expr === "ashamed" || expr === "sad" ? 0.22 : headTilt, 0, headTilt * 0.5]}>
          <mesh position={[0, 0, -0.01]}>
            <circleGeometry args={[0.46, 28]} />
            <meshBasicMaterial color={INK} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <circleGeometry args={[0.42, 28]} />
            <meshBasicMaterial color={CREAM_HEAD} />
          </mesh>
          <FlatHat kind={hat} color={hatColor} hairColor={hairColor} />
          {moustache && (
            <mesh position={[0, -0.24, 0.05]}>
              <boxGeometry args={[0.22, 0.05, 0.02]} />
              <meshBasicMaterial color="#4A3A28" />
            </mesh>
          )}
          <FlatFace expr={expr} frame={frame} />
        </group>
      </group>
    </group>
  );
};

/* ------------------------------ buku tabungan ------------------------------ */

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

const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const p = easeInOutCubic(clamp01(f / 269));
  const bapakX = lerp(-1.7, -0.6, p);
  const bedulX = lerp(1.55, 1.25, p);
  const dist = bapakX - -1.7;
  const walk = walkPhaseFromDistance(dist);
  return (
    <group>
      <House position={[-1.9, 0, -2.6]} scale={0.9} cc0="casa_simples_precario.glb" />
      <House position={[2.9, 0, -3.4]} scale={0.75} color="#E8D9B8" cc0="casa_madeira_sul.glb" />
      <MiniTree position={[2.5, 0, -2.4]} scale={0.8} />
      <MiniTree position={[-3.1, 0, -2.2]} scale={0.9} />
      <Fence position={[-2.2, 0, -1.2]} length={3.4} rotationY={0.15} />
      <Fence position={[2.6, 0, -1.4]} length={3.0} rotationY={-0.2} />
      <Barrel position={[-2.6, 0, 0.6]} />
      <Bench position={[2.9, 0, 1.2]} rotationY={-0.4} />
      <Sun position={[2.4, 3.6, -3.5]} scale={0.9} />
      <Skyline />
      <Litter seed={3} />
      <Cc0Model file="pedras.glb" position={[2.3, 0, 1.9]} height={0.35} />
      <Cc0Model file="pedras.glb" position={[-3.0, 0, 1.6]} height={0.3} />
      <Cart position={[bapakX - 0.9, 0, 0.4]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} />
      <FlatPerson
        position={[bapakX, 0, 0.4]}
        rotationY={1.05}
        shirt={GREY_SHIRT}
        pants={PANTS_BAPAK}
        skin={SKIN_BAPAK}
        hat="cap"
        hatColor={BROWN_DARK}
        moustache
        expr="neutral"
        frame={f}
        walkPhase={walk}
        armPose="pull"
      />
      <Blob position={[bapakX, 0.06, 0.4]} scale={1} />
      <FlatPerson
        position={[bedulX, 0, 0.9]}
        rotationY={-0.5}
        shirt={TEAL}
        pants={PANTS_DARK}
        hat="capBack"
        hatColor={TEAL_DARK}
        expr="ashamed"
        frame={f}
        armPose="down"
        headTilt={0.15}
      />
      <Blob position={[bedulX, 0.06, 0.9]} scale={1} />
      <FlatPerson
        position={[2.0, 0, -0.3]}
        rotationY={-0.9}
        shirt="#C0392B"
        pants={PANTS_DARK}
        hat="cap"
        hatColor="#7A2A1A"
        expr="laugh"
        frame={f}
        armPose="point"
        scale={0.95}
      />
      <FlatPerson
        position={[2.95, 0, -0.7]}
        rotationY={-0.7}
        shirt="#E8B95A"
        pants={PANTS_DARK}
        hat="straw"
        expr="laugh"
        frame={f}
        armPose="wave"
        scale={0.92}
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
        <House position={[-2.4, 0, -2.6]} cc0="casa_simples_precario.glb" />
        <House position={[3.0, 0, -3.2]} scale={0.7} color="#E8D9B8" cc0="casa_simples.glb" />
        <MiniTree position={[-3.0, 0, -2.0]} scale={0.9} />
        <Fence position={[2.4, 0, -1.6]} length={3.2} rotationY={-0.15} />
        <LampPost position={[2.9, 0, 0.8]} />
        <Barrel position={[-2.7, 0, 0.9]} />
        <Sun position={[-2.4, 3.4, -3.5]} scale={0.8} color="#FFB36B" />
        <Skyline />
        <Litter seed={5} />
        <FlatPerson
          position={[1.45, 0, -0.2]}
          rotationY={-0.9}
          shirt="#C0392B"
          pants={PANTS_DARK}
          hat="cap"
          hatColor="#7A2A1A"
          expr="laugh"
          frame={f}
          armPose="point"
          scale={0.95}
        />
        <FlatPerson
          position={[2.7, 0, -0.7]}
          rotationY={-0.7}
          shirt="#E8B95A"
          pants={PANTS_DARK}
          hat="straw"
          expr="laugh"
          frame={f}
          armPose="wave"
          scale={0.92}
        />
        <FlatPerson
          position={[bedulX, 0, 0.6]}
          rotationY={-0.55}
          shirt={TEAL}
          pants={PANTS_DARK}
          hat="capBack"
          hatColor={TEAL_DARK}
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
      <RoomShell wallColor="#E8C89A" />
      {/* jendela + tirai di dinding dalam */}
      <mesh position={[-2.2, 1.9, -2.65]}>
        <boxGeometry args={[0.9, 1.0, 0.06]} />
        <meshStandardMaterial color="#7FB3D5" roughness={0.4} />
      </mesh>
      <mesh position={[-2.2, 2.35, -2.6]}>
        <boxGeometry args={[1.1, 0.18, 0.05]} />
        <meshStandardMaterial color="#B0492F" roughness={0.8} />
      </mesh>
      {/* rak buku kecil + vas bunga */}
      <mesh position={[2.4, 1.2, -2.65]}>
        <boxGeometry args={[1.0, 1.6, 0.3]} />
        <meshStandardMaterial color="#7A4A26" roughness={0.85} />
      </mesh>
      {["#C0392B", "#2E7D6B", "#E8B95A", "#22385E"].map((c, i) => (
        <mesh key={i} position={[2.05 + i * 0.24, 1.55, -2.5]}>
          <boxGeometry args={[0.18, 0.5, 0.2]} />
          <meshStandardMaterial color={c} roughness={0.8} />
        </mesh>
      ))}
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
      <mesh position={[-0.5, 0.78, 0.2]}>
        <cylinderGeometry args={[0.2, 0.16, 0.05, 18]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[-1.2, 0.18, -0.75]}>
        <boxGeometry args={[0.8, 0.36, 0.45]} />
        <meshStandardMaterial color="#7A4A26" roughness={0.85} />
      </mesh>
      <FlatPerson
        position={[-1.2, 0, -0.75]}
        rotationY={0}
        shirt={TEAL}
        pants={PANTS_DARK}
        hat="capBack"
        hatColor={TEAL_DARK}
        expr={bf > 240 ? "worried" : "sad"}
        frame={bf}
        seated
        armPose="forward"
      />
      <mesh position={[1.9, 1.4, -2.7]}>
        <boxGeometry args={[1.6, 2.8, 0.1]} />
        <meshStandardMaterial color="#6B4A30" roughness={0.9} />
      </mesh>
      <pointLight position={[1.9, 2.0, -1.0]} intensity={0.9} distance={4} color="#FFD27A" />
      <FlatPerson
        position={[1.9, 0, -1.9]}
        rotationY={0.3}
        shirt={GREY_SHIRT}
        pants={PANTS_BAPAK}
        skin={SKIN_BAPAK}
        hat="cap"
        hatColor={BROWN_DARK}
        moustache
        expr="smile"
        frame={bf}
        seated
        scale={0.92}
      />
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

const Scene3: React.FC<{ f: number; passbook: THREE.Texture }> = ({ f, passbook }) => {
  const drawerOut = easeInOutCubic(clamp01((f - 20) / 60)) * 0.55;
  const bookUp = easeOutBack(clamp01((f - 130) / 80));
  const tremble = Math.sin(f * 0.9) * 0.012 * clamp01((f - 200) / 60);
  return (
    <group>
      <RoomShell wallColor="#EFDDB6" />
      <mesh position={[-1.3, 1.9, -2.65]}>
        <boxGeometry args={[0.7, 0.9, 0.06]} />
        <meshStandardMaterial color="#8A5A33" roughness={0.8} />
      </mesh>
      <mesh position={[-1.3, 1.9, -2.6]}>
        <boxGeometry args={[0.5, 0.7, 0.03]} />
        <meshStandardMaterial color="#FFF8E8" roughness={0.8} />
      </mesh>
      {/* poster kecil + jam dinding di kamar */}
      <mesh position={[-2.4, 1.8, -2.65]}>
        <boxGeometry args={[0.6, 0.8, 0.04]} />
        <meshStandardMaterial color="#2E7D6B" roughness={0.85} />
      </mesh>
      <mesh position={[2.3, 2.2, -2.65]}>
        <torusGeometry args={[0.22, 0.05, 10, 20]} />
        <meshStandardMaterial color="#22385E" roughness={0.6} />
      </mesh>
      <mesh position={[2.3, 2.2, -2.62]}>
        <circleGeometry args={[0.2, 20]} />
        <meshStandardMaterial color="#FFF8E8" roughness={0.8} />
      </mesh>
      <mesh position={[2.3, 2.28, -2.6]}>
        <boxGeometry args={[0.03, 0.16, 0.01]} />
        <meshBasicMaterial color={INK} />
      </mesh>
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
      {/* karpet kecil di lantai kamar */}
      <mesh position={[-0.4, 0.02, 1.2]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[1.6, 1.0]} />
        <meshStandardMaterial color="#B0492F" roughness={0.95} />
      </mesh>
      <FlatPerson
        position={[-0.6, 0, 0.1]}
        rotationY={0.5}
        shirt={TEAL}
        pants={PANTS_DARK}
        hat="capBack"
        hatColor={TEAL_DARK}
        expr={f > 220 ? "shock" : f > 130 ? "worried" : "neutral"}
        frame={f}
        armPose="hold"
        headTilt={f > 220 ? -0.1 : 0.1}
      />
      <Blob position={[-0.6, 0.06, 0.1]} scale={1} />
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
        <Sun position={[2.4, 3.8, -3.5]} scale={1.1} />
        <MiniTree position={[-2.1, 0, -2.0]} />
        <MiniTree position={[2.8, 0, -2.4]} scale={0.8} />
        <Fence position={[2.6, 0, -1.8]} length={3.0} rotationY={-0.2} />
        <Barrel position={[2.6, 0, 0.9]} />
        <Skyline />
        <Litter seed={7} />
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
        <FlatPerson
          position={[-0.4, 0, 0.5]}
          rotationY={0.4}
          shirt={GREY_SHIRT}
          pants={PANTS_BAPAK}
          skin={SKIN_BAPAK}
          hat="cap"
          hatColor={BROWN_DARK}
          moustache
          expr="determined"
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
    const p = easeInOutCubic(clamp01(vf / 82));
    const cartX = lerp(-1.6, 1.2, p);
    const dist = cartX - -1.6;
    return (
      <group>
        <Sun position={[0, 4.2, -3.5]} scale={1.5} color="#FFC24D" />
        <MiniTree position={[2.6, 0, -2.2]} scale={0.9} />
        <MiniTree position={[-2.8, 0, -2.4]} scale={0.8} />
        <Fence position={[-2.6, 0, -1.6]} length={3.0} rotationY={0.2} />
        <LampPost position={[2.9, 0, 1.0]} lit />
        <Skyline />
        <Litter seed={9} />
        <Cart position={[cartX - 0.9, 0, 0.3]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} />
        <FlatPerson
          position={[cartX, 0, 0.3]}
          rotationY={1.05}
          shirt={GREY_SHIRT}
          pants={PANTS_BAPAK}
          skin={SKIN_BAPAK}
          hat="cap"
          hatColor={BROWN_DARK}
          moustache
          expr="neutral"
          frame={f}
          walkPhase={walkPhaseFromDistance(dist)}
          armPose="pull"
        />
        <Blob position={[cartX, 0.06, 0.3]} scale={1} />
      </group>
    );
  }
  return (
    <group>
      <RoomShell wallColor="#DCE8F2" />
      {/* poster bank + tanaman hias loket */}
      <mesh position={[-2.4, 2.0, -2.65]}>
        <boxGeometry args={[0.8, 1.0, 0.04]} />
        <meshStandardMaterial color="#1E7A5A" roughness={0.85} />
      </mesh>
      <mesh position={[2.4, 0.5, -2.2]}>
        <cylinderGeometry args={[0.18, 0.14, 0.4, 10]} />
        <meshStandardMaterial color="#B0492F" roughness={0.8} />
      </mesh>
      <mesh position={[2.4, 0.85, -2.2]}>
        <sphereGeometry args={[0.22, 12, 10]} />
        <meshStandardMaterial color="#5E8F3E" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.8, -1.4]}>
        <boxGeometry args={[3.2, 1.6, 0.7]} />
        <meshStandardMaterial color="#22385E" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.63, -1.4]}>
        <boxGeometry args={[3.3, 0.06, 0.8]} />
        <meshStandardMaterial color="#C8B890" roughness={0.6} />
      </mesh>
      <FlatPerson
        position={[-0.9, 0, 0.1]}
        rotationY={0.2}
        shirt={GREY_SHIRT}
        pants={PANTS_BAPAK}
        skin={SKIN_BAPAK}
        hat="cap"
        hatColor={BROWN_DARK}
        moustache
        expr="smile"
        frame={f}
        armPose="forward"
      />
      <Blob position={[-0.9, 0.06, 0.1]} scale={1} />
      <FlatPerson
        position={[1.1, 0.35, -2.4]}
        rotationY={0}
        shirt="#22385E"
        pants={PANTS_DARK}
        skin="#E8B98A"
        hat="bowler"
        hatColor={INK}
        expr="smile"
        frame={f}
        armPose="forward"
        scale={0.95}
      />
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

const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const p = easeInOutCubic(clamp01(f / 374));
  const x = lerp(-2.6, 0.2, p);
  const dist = x - -2.6;
  const walk = walkPhaseFromDistance(dist);
  return (
    <group>
      <Sun position={[-1.6, 2.2, -3.8]} scale={1.6} color={SUNSET} />
      <MiniTree position={[2.7, 0, -2.2]} scale={0.9} />
      <MiniTree position={[-2.9, 0, -2.4]} scale={0.8} />
      <House position={[2.3, 0, -3.0]} scale={0.85} cc0="casa_simples.glb" />
      <Fence position={[-2.8, 0, -1.4]} length={3.0} rotationY={0.2} />
      <LampPost position={[3.0, 0, 0.9]} lit />
      <Bush position={[2.9, 0, 1.4]} />
      <Skyline color="#E8A878" />
      <Litter seed={11} />
      <Cart position={[x - 0.9, 0, 0.3]} rotationY={Math.PI / 2} wheelAngle={-dist / 0.26} />
      <FlatPerson
        position={[x, 0, 0.3]}
        rotationY={0.6}
        shirt={GREY_SHIRT}
        pants={PANTS_BAPAK}
        skin={SKIN_BAPAK}
        hat="cap"
        hatColor={BROWN_DARK}
        moustache
        expr="smile"
        frame={f}
        walkPhase={walk}
        armPose="pull"
      />
      <FlatPerson
        position={[x + 1.0, 0, 0.95]}
        rotationY={0.6}
        shirt={TEAL}
        pants={PANTS_DARK}
        hat="capBack"
        hatColor={TEAL_DARK}
        expr="happy"
        frame={f}
        walkPhase={walk + Math.PI}
        armPose="pull"
      />
      <Blob position={[x, 0.06, 0.3]} scale={1.2} />
      <Blob position={[x + 1.0, 0.06, 0.95]} scale={1} />
    </group>
  );
};

/* ------------------------------ kamera film (kit Cam) ------------------------------ */
/* Lensa sangat lebar (fov 60), dekat ke orang, framing baru tiap shot.
   Keyframe kamera: tiap segmen di-ease smootherstep glide + creep push-in
   (v3; snapEase v2 dihapus karena bikin patah-patah). Dissolve 8 frame
   antar shot diwujudkan sebagai dip hangat 8 frame selagi kamera tetap
   bergerak (render satu pass di Remotion tidak bisa double-exposure dua
   gambar; lihat README). Hard cut hanya di momen pukulan (batas scene). */

type V3 = [number, number, number];
type CamKey = { f: number; pos: V3; look: V3; fg?: "crate" | "barrel" | "bush" | "pot" };

const CAM_KEYS: CamKey[] = [
  { f: 0, pos: [0.6, 2.6, 11.5], look: [0, 1.2, 0] },
  { f: 42, pos: [0.5, 2.3, 8.5], look: [-0.2, 1.3, 0.4] },
  { f: 90, pos: [1.2, 2.2, 7.0], look: [1.2, 1.4, 0.9], fg: "crate" },
  { f: 140, pos: [2.2, 2.4, 8.0], look: [2.0, 1.4, -0.3] },
  { f: 190, pos: [0.4, 2.5, 9.5], look: [0, 1.2, 0.3] },
  { f: 240, pos: [0.0, 2.2, 7.5], look: [0.6, 1.3, 0.6] },
  { f: 270, pos: [0.8, 2.3, 8.5], look: [1.2, 1.3, -0.2] },
  { f: 320, pos: [-0.4, 2.2, 7.0], look: [-0.6, 1.3, 0.6] },
  { f: 370, pos: [0.2, 2.4, 9.0], look: [0, 1.2, 0] },
  { f: 420, pos: [-0.4, 2.3, 9.5], look: [-0.9, 1.1, 0] },
  { f: 480, pos: [-1.0, 2.0, 6.5], look: [-1.2, 1.1, -0.5], fg: "barrel" },
  { f: 540, pos: [0.6, 2.2, 8.0], look: [1.6, 1.2, -1.6] },
  { f: 600, pos: [-0.6, 2.1, 7.0], look: [-1.2, 1.2, -0.5] },
  { f: 670, pos: [0.2, 2.3, 9.0], look: [0, 1.1, 0] },
  { f: 734, pos: [0.3, 2.2, 8.5], look: [0, 1.2, -0.8] },
  { f: 800, pos: [-0.2, 2.0, 6.5], look: [-0.5, 1.0, 0], fg: "pot" },
  { f: 870, pos: [0.2, 1.9, 5.5], look: [-0.15, 1.2, 0.75] },
  { f: 950, pos: [0, 1.8, 4.8], look: [-0.15, 1.35, 0.75] },
  { f: 1030, pos: [-0.3, 2.0, 6.0], look: [-0.4, 1.3, 0.3], fg: "crate" },
  { f: 1110, pos: [0.2, 2.1, 7.5], look: [0, 1.2, 0] },
  { f: 1178, pos: [0.2, 2.3, 8.5], look: [-0.2, 1.0, 0.3] },
  { f: 1220, pos: [-0.2, 2.0, 6.5], look: [-0.4, 0.8, 0.5] },
  { f: 1260, pos: [0.4, 2.5, 10.5], look: [0, 1.2, 0.3] },
  { f: 1300, pos: [0.2, 2.3, 8.0], look: [0.3, 1.2, 0.3] },
  { f: 1342, pos: [0.3, 2.2, 8.5], look: [0, 1.2, -1.0] },
  { f: 1380, pos: [-0.4, 2.0, 6.5], look: [-0.7, 1.2, -0.5], fg: "barrel" },
  { f: 1425, pos: [0.5, 2.9, 12.5], look: [0, 1.3, 0.3] },
  { f: 1500, pos: [0.2, 2.5, 10.0], look: [0.3, 1.3, 0.5] },
  { f: 1580, pos: [0.6, 2.3, 8.5], look: [0.6, 1.35, 0.6], fg: "bush" },
  { f: 1660, pos: [0.2, 2.4, 9.5], look: [0.2, 1.3, 0.5] },
  { f: 1740, pos: [0.0, 2.2, 8.0], look: [0.4, 1.35, 0.6] },
  { f: 1799, pos: [0.0, 2.2, 8.0], look: [0.4, 1.35, 0.6] },
];

const camAt = (frame: number): { pos: V3; look: V3; key: CamKey } => {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && frame >= CAM_KEYS[i + 1].f) i++;
  const a = CAM_KEYS[i];
  const b = CAM_KEYS[i + 1];
  const p = clamp01((frame - a.f) / Math.max(1, b.f - a.f));
  const q = glideEase(p);
  const pos: V3 = [lerp(a.pos[0], b.pos[0], q), lerp(a.pos[1], b.pos[1], q), lerp(a.pos[2], b.pos[2], q)];
  const look: V3 = [lerp(a.look[0], b.look[0], q), lerp(a.look[1], b.look[1], q), lerp(a.look[2], b.look[2], q)];
  /* Creep push-in terus-menerus: kamera tidak pernah parkir (kit: hold
     statis >= 4 f terbaca sebagai freeze). */
  const creep = Math.min(0.05, 0.0012 * (frame - a.f));
  return {
    pos: [lerp(pos[0], look[0], creep), lerp(pos[1], look[1], creep), lerp(pos[2], look[2], creep)],
    look,
    key: a,
  };
};

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  useFrame((state) => {
    const { camera } = state;
    const { pos, look } = camAt(frame);
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
  });
  return null;
};

/* Prop dekat lensa (kit: ~1 dari 5 shot, pojok bawah, jangan menutupi
   wajah/caption): ditempatkan 2,8 m di depan kamera, 0,95 m ke kanan. */
const ForegroundProp: React.FC<{ frame: number }> = ({ frame }) => {
  const { pos, look, key } = camAt(frame);
  if (!key.fg) return null;
  const fwd = new THREE.Vector3(look[0] - pos[0], 0, look[2] - pos[2]).normalize();
  const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
  const p: V3 = [
    pos[0] + fwd.x * 2.8 + right.x * 0.95,
    0,
    pos[2] + fwd.z * 2.8 + right.z * 0.95,
  ];
  if (key.fg === "crate") return <Crate position={p} scale={0.9} />;
  if (key.fg === "barrel") return <Barrel position={p} scale={0.9} />;
  if (key.fg === "bush") return <Bush position={p} scale={0.9} />;
  return (
    <group position={p}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.16, 0.13, 0.5, 10]} />
        <meshStandardMaterial color="#B0492F" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color="#5E8F3E" roughness={0.9} />
      </mesh>
    </group>
  );
};

/* ------------------------------ caption putih 1-3 kata ------------------------------ */
/* Kit: 1-3 kata putih per tampilan, sinkron kata, ~70% ke bawah frame
   (top 1340 dari 1920). Semua kata putih, tanpa highlight kuning —
   mengikuti kit, bukan versi boneka. Tanpa em dash / en dash. */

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
  let active: { chunk: string[] } | null = null;
  for (const part of TIMED_PARTS) {
    if (frame < part.voStart || frame > part.voEnd + 12) continue;
    let w = part.words.find((wd) => frame >= wd.start && frame < wd.end);
    if (!w) {
      w = [...part.words].reverse().find((wd) => wd.start <= frame) ?? part.words[part.words.length - 1];
    }
    active = { chunk: part.chunks[w.chunk] };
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
        top: 1340,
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
            color: "#FFFFFF",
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

export const BedulCartoon3D: React.FC<{ testShot?: boolean }> = ({ testShot = false }) => {
  const frame = useCurrentFrame();
  const kit = useCc0Kit();
  const passbook = usePassbookTexture();
  const sceneIdx = frame < 270 ? 0 : frame < 734 ? 1 : frame < 1178 ? 2 : frame < 1425 ? 3 : 4;
  const sceneStart = SCENES[sceneIdx].start;
  const fade = clamp01((frame - sceneStart) / 15);
  const prevIdx = sceneIdx > 0 ? sceneIdx - 1 : 0;
  const groundColor = GROUND[sceneIdx];
  const sunIntensity = sceneIdx === 4 ? 1.5 : sceneIdx === 1 ? 1.4 : 2.0;
  const ambient = sceneIdx === 4 ? 0.45 : 0.55;
  /* Dip hangat 12 frame HANYA di batas scene. Dip di tiap shot key
     di v2 (0,20 setiap ~50 f) bikin frame berkedip / terasa patah —
     dihapus: transisi antar shot kini murni glide kamera yang mulus. */
  let dip = 0;
  for (const b of [270, 734, 1178, 1425]) {
    const d = Math.abs(frame - b);
    if (d < 12) dip = Math.max(dip, 0.3 * (1 - d / 12));
  }

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", backgroundColor: "#1A0E04" }}>
      <div style={{ position: "absolute", inset: 0, background: SKY[prevIdx], opacity: 1 - fade }} />
      <div style={{ position: "absolute", inset: 0, background: SKY[sceneIdx], opacity: fade }} />
      {/* finish grade kit: hangat, saturasi +10% (filter di wrapper 3D) */}
      <div style={{ position: "absolute", inset: 0, filter: "saturate(1.1)" }}>
        <KitCtx.Provider value={kit}>
        <ThreeCanvas
          width={1080}
          height={1920}
          camera={{ fov: 60, near: 0.1, far: 120, position: [0.6, 2.6, 11.5] }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        >
          <ambientLight intensity={ambient} />
          <directionalLight position={[6, 9, 6]} intensity={sunIntensity} color="#FFE8C0" />
          <directionalLight position={[-6, 3, -2]} intensity={0.4} color="#BFE3FF" />
          <CameraRig frame={frame} />
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[60, 60]} />
            <meshStandardMaterial color={groundColor} roughness={0.95} />
          </mesh>
          <ForegroundProp frame={frame} />
          {sceneIdx === 0 && <Scene1 f={frame} />}
          {sceneIdx === 1 && <Scene2 f={frame - 270} />}
          {sceneIdx === 2 && <Scene3 f={frame - 734} passbook={passbook} />}
          {sceneIdx === 3 && <Scene4 f={frame - 1178} />}
          {sceneIdx === 4 && <Scene5 f={frame - 1425} />}
        </ThreeCanvas>
        </KitCtx.Provider>
      </div>
      {/* vignette lembut 12% (kit finish grade) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, rgba(46,26,8,0) 55%, rgba(46,26,8,0.12) 100%)",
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
      {!testShot && <Audio src={staticFile("audio/bedul-cartoon3d/mix.mp3")} />}
    </div>
  );
};
