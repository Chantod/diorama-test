/**
 * BedulArtlineV2 — REVISI v2 dari teguran user:
 * 1) TANGAN BIASA SAJA — tangan r=12 (dulu r=19, jendol/bengkak),
 *    lambaian diangkat ~72° + goyang (dulu 128° lurus menunjuk).
 * 2) JALAN MAJU — walk-cycle kaki bergantian di komponen Bedul
 *    (dulu kaki lurus statis, terlihat meluncur/mundur); badan condong
 *    sedikit ke depan; kamera dolly maju 9.5 -> 4.8; garis tengah jalan
 *    digeser ke kiri (x=-1.1) dan jalur Bedul digeser ke kanan supaya
 *    garis tidak jatuh di antara kaki.
 * DUNIA 3D HITAM-PUTIH (Three.js) + BEDUL 2D BERWARNA (SVG v9).
 * 150 frames @ 30fps, 1080x1920. Tanpa teks, tanpa audio, tanpa watermark.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BedulStickman } from "../bedul-stickman/BedulStickman";

const W = 1080;
const H = 1920;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smootherstep = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const seg = (frame: number, a: number, b: number) => smootherstep((frame - a) / (b - a));

const blinkAt = (frame: number, center: number): number => {
  const d = frame - center;
  if (d < -4 || d >= 4) return 1;
  if (d < 0) return lerp(1, 0.12, smootherstep((d + 4) / 4));
  return lerp(0.12, 1, smootherstep(d / 4));
};

/* ---------------- DUNIA 3D (grayscale, gaya tinta) ---------------- */

/* Bangunan kotak + outline tinta (EdgesGeometry) + jendela gelap. */
const Building: React.FC<{
  pos: [number, number, number];
  size: [number, number, number];
  tone: string;
  windows?: number;
}> = ({ pos, size, tone, windows = 4 }) => {
  const edges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(size[0], size[1], size[2])),
    [size]
  );
  const winRows = Math.max(1, Math.floor(size[1] / 1.6));
  const winCols = size[0] > 3 ? 2 : 1;
  const wins: [number, number][] = [];
  for (let r = 0; r < winRows; r++) {
    for (let c = 0; c < winCols; c++) {
      wins.push([
        -size[0] / 4 + (c * size[0]) / 2,
        -size[1] / 2 + 1.0 + r * 1.6,
      ]);
    }
  }
  // Jendela di sisi menghadap jalan (sisi dalam, x menghadap 0).
  const faceX = pos[0] > 0 ? -size[0] / 2 - 0.02 : size[0] / 2 + 0.02;
  return (
    <group position={pos}>
      <mesh>
        <boxGeometry args={size} />
        <meshStandardMaterial color={tone} roughness={0.95} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#0A0A0A" />
      </lineSegments>
      {/* atap datar gelap */}
      <mesh position={[0, size[1] / 2 + 0.06, 0]}>
        <boxGeometry args={[size[0] + 0.15, 0.12, size[2] + 0.15]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
      </mesh>
      {wins.slice(0, windows).map(([wx, wy], i) => (
        <mesh key={i} position={[faceX, wy, 0]} rotation={[0, pos[0] > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <planeGeometry args={[0.7, 0.9]} />
          <meshStandardMaterial color="#111111" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

/* Tiang lampu jalan (grayscale) */
const LampPost: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    <mesh position={[0, 1.6, 0]}>
      <cylinderGeometry args={[0.07, 0.09, 3.2, 8]} />
      <meshStandardMaterial color="#222222" roughness={0.8} />
    </mesh>
    <mesh position={[pos[0] > 0 ? -0.35 : 0.35, 3.2, 0]}>
      <boxGeometry args={[0.7, 0.12, 0.12]} />
      <meshStandardMaterial color="#222222" roughness={0.8} />
    </mesh>
    <mesh position={[pos[0] > 0 ? -0.65 : 0.65, 3.05, 0]}>
      <sphereGeometry args={[0.22, 12, 12]} />
      <meshStandardMaterial color="#F2F2F2" roughness={0.3} />
    </mesh>
  </group>
);

/* Bangku taman (grayscale) */
const Bench: React.FC<{ pos: [number, number, number]; rotY: number }> = ({ pos, rotY }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.45, 0]}>
      <boxGeometry args={[1.6, 0.08, 0.5]} />
      <meshStandardMaterial color="#3A3A3A" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.85, -0.22]} rotation={[0.15, 0, 0]}>
      <boxGeometry args={[1.6, 0.6, 0.07]} />
      <meshStandardMaterial color="#4A4A4A" roughness={0.9} />
    </mesh>
    {[-0.7, 0.7].map((x) => (
      <mesh key={x} position={[x, 0.22, 0]}>
        <boxGeometry args={[0.08, 0.45, 0.45]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/* Kamera 3D: dolly maju menyusuri jalan, eased, tanpa lompatan. */
const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  useFrame((state) => {
    const t = smootherstep(frame / 150);
    /* v2: dolly MAJU lebih jauh (9.5 -> 4.8) — kamera bergerak ke arah
       -z (ke dalam jalan); bangunan/lampu/trotoar relatif bergerak ke
       belakang, ke tepi frame. Itu arah maju yang benar. */
    const z = lerp(9.5, 4.8, t);
    const x = 0.18 * Math.sin(frame * 0.02);
    const y = 1.7 + 0.04 * Math.sin(frame * 0.05);
    state.camera.position.set(x, y, z);
    state.camera.lookAt(0, 1.1, -8);
  });
  return null;
};

/* Barisan bangunan kiri-kanan sepanjang jalan (z -2 .. -28). */
const BUILDINGS: { pos: [number, number, number]; size: [number, number, number]; tone: string }[] = [
  { pos: [-5.2, 2.1, -3], size: [3.2, 4.2, 3.0], tone: "#5A5A5A" },
  { pos: [5.2, 2.8, -5], size: [3.4, 5.6, 3.2], tone: "#3A3A3A" },
  { pos: [-5.4, 3.1, -8], size: [3.6, 6.2, 3.4], tone: "#2E2E2E" },
  { pos: [5.4, 1.9, -10], size: [3.2, 3.8, 3.0], tone: "#6E6E6E" },
  { pos: [-5.2, 2.5, -13], size: [3.2, 5.0, 3.0], tone: "#484848" },
  { pos: [5.2, 3.4, -15], size: [3.4, 6.8, 3.2], tone: "#222222" },
  { pos: [-5.4, 2.2, -18], size: [3.6, 4.4, 3.4], tone: "#7A7A7A" },
  { pos: [5.4, 2.7, -20], size: [3.2, 5.4, 3.0], tone: "#3F3F3F" },
  { pos: [-5.2, 3.0, -23], size: [3.2, 6.0, 3.0], tone: "#333333" },
  { pos: [5.2, 2.3, -25], size: [3.4, 4.6, 3.2], tone: "#5E5E5E" },
  /* siluet jauh di ujung jalan (fog yang memudarkan) */
  { pos: [-4.5, 4.0, -30], size: [4.0, 8.0, 3.0], tone: "#1C1C1C" },
  { pos: [4.5, 3.5, -30], size: [4.0, 7.0, 3.0], tone: "#262626" },
];

const World3D: React.FC<{ frame: number }> = ({ frame }) => (
  <ThreeCanvas
    width={W}
    height={H}
    camera={{ fov: 55, near: 0.1, far: 120, position: [0, 1.7, 9] }}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
  >
    <fog attach="fog" args={["#D8D8D8", 9, 32]} />
    <ambientLight intensity={1.0} />
    <directionalLight position={[5, 8, 4]} intensity={1.7} color="#FFFFFF" />
    <directionalLight position={[-4, 3, 2]} intensity={0.35} color="#C8C8C8" />
    <CameraRig frame={frame} />
    {/* tanah dasar abu-abu */}
    <mesh position={[0, -0.02, -10]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#8A8A8A" roughness={1} />
    </mesh>
    {/* jalan aspal gelap di tengah */}
    <mesh position={[0, 0.01, -10]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4.4, 60]} />
      <meshStandardMaterial color="#2B2B2B" roughness={0.95} />
    </mesh>
    {/* garis tengah jalan (putih, putus-putus) — v2: digeser ke x=-1.1
        (kiri jalur Bedul) supaya tidak jatuh di antara kaki Bedul. */}
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={i} position={[-1.1, 0.02, 6 - i * 3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 1.4]} />
        <meshStandardMaterial color="#EDEDED" roughness={0.8} />
      </mesh>
    ))}
    {/* trotoar kiri-kanan (keramik abu terang + nat) */}
    {[-3.4, 3.4].map((x) => (
      <group key={x}>
        <mesh position={[x, 0.03, -10]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.4, 60]} />
          <meshStandardMaterial color="#B8B8B8" roughness={0.9} />
        </mesh>
        {Array.from({ length: 20 }).map((_, i) => (
          <mesh key={i} position={[x, 0.04, 6 - i * 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.4, 0.06]} />
            <meshStandardMaterial color="#7A7A7A" roughness={0.9} />
          </mesh>
        ))}
      </group>
    ))}
    {BUILDINGS.map((b, i) => (
      <Building key={i} pos={b.pos} size={b.size} tone={b.tone} />
    ))}
    <LampPost pos={[-2.9, 0, -6]} />
    <LampPost pos={[2.9, 0, -12]} />
    <LampPost pos={[-2.9, 0, -18]} />
    <Bench pos={[-3.4, 0, -9]} rotY={Math.PI / 2} />
    <Bench pos={[3.4, 0, -16]} rotY={-Math.PI / 2} />
  </ThreeCanvas>
);

/* ---------------- BEDUL 2D (overlay, berwarna penuh) ---------------- */

export const BedulArtlineV2: React.FC = () => {
  const frame = useCurrentFrame();

  /* Kamera 2D: push-in pelan 1.00 -> 1.06 di sekitar Bedul (x=615). */
  const camScale = lerp(1.0, 1.06, seg(frame, 0, 150));
  const blink = Math.min(blinkAt(frame, 38), blinkAt(frame, 122));

  /* v2 — JALAN MAJU: walk-cycle 0.30 rad/frame (~1,4 langkah/detik),
     kaki bergantian maju (walkAmp 14°), bob sinkron dengan langkah
     (|cos| = 2 bob per siklus), badan condong 2° ke depan. */
  const walkPhase = frame * 0.3;
  const walkAmp = 14;
  const bobY = Math.abs(Math.cos(walkPhase)) * 8;
  /* 0-60f melambai (tangan kanan naik ~72°, goyang dari pergelangan),
     60-150f tangan turun + senyum ke kamera. */
  /* v2-fix: lambaian harus TETAP terangkat di samping kepala — wave
     dijaga di 0.88 ± 0.12 (bukan 0.68 ± 0.32 yang sempat turun sampai
     lengan menunjuk ke bawah-kanan). Di komponen, wave=1 -> -115°. */
  const waveEnv = 1 - seg(frame, 52, 68);
  const wave = waveEnv * (0.88 + 0.12 * Math.sin(frame * 0.55));
  const expr = frame < 60 ? "neutral" : "smile";
  const headTilt = 4 + (frame < 60 ? 2 * Math.sin(frame * 0.05) : lerp(2, -3, seg(frame, 60, 110)));
  const breathe = 1 + 0.006 * Math.sin(frame * 0.09);
  const hairSway = Math.sin(frame * 0.06) * 2;

  return (
    <AbsoluteFill style={{ background: "#EDEDED" }}>
      {/* DUNIA 3D HITAM-PUTIH (belakang) */}
      <div style={{ position: "absolute", inset: 0 }}>
        <World3D frame={frame} />
      </div>
      {/* Vignette tinta lembut di tepi (grayscale) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.16) 100%)",
        }}
      />
      {/* BEDUL 2D BERWARNA (depan, di atas dunia 3D) — jalur digeser ke
          kanan (x=615) supaya garis tengah jalan tidak di antara kakinya. */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <g transform={`translate(615 960) scale(${camScale}) translate(-615 -960)`}>
            {/* bayangan lembut di bawah kaki Bedul (menapak di jalan 3D) */}
            <ellipse cx={615} cy={1700} rx={180} ry={26} fill="#000000" opacity={0.22} />
            <g transform={`rotate(2 615 1700) translate(615 ${1075 + bobY}) scale(${1.02 * breathe})`}>
              <BedulStickman
                expr={expr}
                cap
                anger={0}
                blink={blink}
                headTilt={headTilt}
                armSwing={0}
                hairSway={hairSway}
                wave={wave}
                walkPhase={walkPhase}
                walkAmp={walkAmp}
              />
            </g>
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
