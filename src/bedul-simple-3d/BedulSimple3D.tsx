/**
 * BedulSimple3D — Bedul stickman SIMPLE 2D (locked) di depan BACKGROUND 3D.
 * Dunia 3D BERWARNA hangat sore: kampung dengan rumah-rumah lengkap
 * (dinding, atap genteng segitiga, pintu, jendela menyala, cerobong,
 * teras, pagar), jalan, trotoar, pohon, lampu jalan, langit senja.
 * BUKAN ARTLINE (dunia di sini berwarna, bukan hitam-putih).
 * Bedul 2D (BedulSimple.tsx, tanpa topi/hoodie) sebagai overlay di depan.
 * 150 frames @ 30fps, 1080x1920. Tanpa teks, tanpa audio.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BedulSimple } from "../bedul-stickman/BedulSimple";

const W = 1080;
const H = 1920;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smootherstep = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const seg = (frame: number, a: number, b: number) => smootherstep((frame - a) / (b - a));
const squintAt = (frame: number, center: number): number => {
  const d = frame - center;
  if (d < -4 || d >= 4) return 1;
  if (d < 0) return lerp(1, 0.55, smootherstep((d + 4) / 4));
  return lerp(0.55, 1, smootherstep(d / 4));
};

/* ---------------- RUMAH 3D (lengkap, bukan kotak polos) ---------------- */

type HouseProps = {
  pos: [number, number, number];
  rotY: number;
  wall: string;
  roof: string;
  w?: number;
  h?: number;
  d?: number;
  roofH?: number;
  lit?: boolean[]; // jendela kiri / kanan menyala atau tidak
  fs?: number; // skala pagar (default 1; v2 = 1.5 -> pagar ~1,05 m, setinggi pinggang/dada orang)
};

const House3D: React.FC<HouseProps> = ({
  pos,
  rotY,
  wall,
  roof,
  w = 3.4,
  h = 2.8,
  d = 3.0,
  roofH = 1.4,
  lit = [true, false],
  fs = 1,
}) => {
  const over = 0.35;
  const half = w / 2 + over;
  const slopeLen = Math.sqrt(half * half + roofH * roofH) + 0.15;
  const angle = Math.atan2(roofH, half);
  const gable = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(0, roofH);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, [w, roofH]);

  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* dinding */}
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wall} roughness={0.9} />
      </mesh>
      {/* segitiga gable depan + belakang */}
      <mesh geometry={gable} position={[0, h, d / 2 + 0.01]}>
        <meshStandardMaterial color={wall} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={gable} position={[0, h, -d / 2 - 0.01]} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial color={wall} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* atap genteng: dua bidang miring + garis nat genteng */}
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <mesh
            position={[(s * w) / 4, h + roofH / 2, 0]}
            rotation={[0, 0, -s * angle]}
          >
            <boxGeometry args={[slopeLen, 0.12, d + 0.6]} />
            <meshStandardMaterial color={roof} roughness={0.85} />
          </mesh>
          {[0.3, 0.7].map((f) => (
            <mesh
              key={f}
              position={[(s * w) / 4 + (s * 0.1) * f, h + roofH / 2 + 0.08, 0]}
              rotation={[0, 0, -s * angle]}
            >
              <boxGeometry args={[slopeLen, 0.03, 0.05]} />
              <meshStandardMaterial color="#000000" roughness={1} transparent opacity={0.18} />
            </mesh>
          ))}
        </group>
      ))}
      {/* cerobong bata */}
      <mesh position={[w * 0.28, h + roofH * 0.75, -d * 0.18]}>
        <boxGeometry args={[0.36, 0.95, 0.36]} />
        <meshStandardMaterial color="#9A5A3A" roughness={0.95} />
      </mesh>
      <mesh position={[w * 0.28, h + roofH * 0.75 + 0.52, -d * 0.18]}>
        <boxGeometry args={[0.48, 0.1, 0.48]} />
        <meshStandardMaterial color="#6B3A22" roughness={0.95} />
      </mesh>
      {/* pintu kayu + anak tangga teras */}
      <mesh position={[0, 0.78, d / 2 + 0.02]}>
        <planeGeometry args={[0.85, 1.55]} />
        <meshStandardMaterial color="#6B3A1F" roughness={0.85} />
      </mesh>
      <mesh position={[0.3, 0.78, d / 2 + 0.05]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#FFD66B" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.09, d / 2 + 0.35]}>
        <boxGeometry args={[1.4, 0.18, 0.7]} />
        <meshStandardMaterial color="#B8A88A" roughness={0.95} />
      </mesh>
      {/* teras: 2 tiang + atap kecil di atas pintu */}
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.85, d / 2 + 0.55]}>
          <cylinderGeometry args={[0.06, 0.06, 1.7, 8]} />
          <meshStandardMaterial color="#7A5230" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 1.78, d / 2 + 0.55]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[1.7, 0.08, 0.9]} />
        <meshStandardMaterial color={roof} roughness={0.85} />
      </mesh>
      {/* jendela: kiri menyala hangat / kanan gelap, + kusen silang */}
      {([-1, 1] as const).map((s, i) => (
        <group key={s} position={[(s * w) / 4, 1.75, d / 2 + 0.02]}>
          <mesh>
            <planeGeometry args={[0.75, 0.85]} />
            <meshStandardMaterial
              color={lit[i] ? "#FFD66B" : "#2A3A5A"}
              emissive={lit[i] ? "#FFB84D" : "#000000"}
              emissiveIntensity={lit[i] ? 0.9 : 0}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.06, 0.85, 0.03]} />
            <meshStandardMaterial color="#FFF6E6" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.75, 0.06, 0.03]} />
            <meshStandardMaterial color="#FFF6E6" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* pagar kayu di depan rumah */}
      <group position={[0, 0, d / 2 + 1.6]}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[-w / 2 + 0.3 + i * (w - 0.6) / 8, 0.35 * fs, 0]}>
            <boxGeometry args={[0.09, 0.7 * fs, 0.05]} />
            <meshStandardMaterial color="#A97A4A" roughness={0.95} />
          </mesh>
        ))}
        <mesh position={[0, 0.55 * fs, 0]}>
          <boxGeometry args={[w, 0.06, 0.05]} />
          <meshStandardMaterial color="#A97A4A" roughness={0.95} />
        </mesh>
      </group>
    </group>
  );
};

/* Pohon 3D: batang + 3 tajuk hijau */
const Tree3D: React.FC<{ pos: [number, number, number]; s?: number }> = ({ pos, s = 1 }) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 0.9, 0]}>
      <cylinderGeometry args={[0.14, 0.2, 1.8, 8]} />
      <meshStandardMaterial color="#7A5230" roughness={0.95} />
    </mesh>
    <mesh position={[0, 2.3, 0]}>
      <sphereGeometry args={[0.95, 14, 14]} />
      <meshStandardMaterial color="#4E8A44" roughness={0.95} />
    </mesh>
    <mesh position={[-0.6, 1.85, 0.2]}>
      <sphereGeometry args={[0.65, 12, 12]} />
      <meshStandardMaterial color="#5E9B4D" roughness={0.95} />
    </mesh>
    <mesh position={[0.6, 1.9, -0.15]}>
      <sphereGeometry args={[0.6, 12, 12]} />
      <meshStandardMaterial color="#3F7A38" roughness={0.95} />
    </mesh>
  </group>
);

/* Tiang lampu jalan menyala hangat */
const LampPost: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    <mesh position={[0, 1.6, 0]}>
      <cylinderGeometry args={[0.07, 0.09, 3.2, 8]} />
      <meshStandardMaterial color="#2E2E2E" roughness={0.8} />
    </mesh>
    <mesh position={[pos[0] > 0 ? -0.35 : 0.35, 3.2, 0]}>
      <boxGeometry args={[0.7, 0.12, 0.12]} />
      <meshStandardMaterial color="#2E2E2E" roughness={0.8} />
    </mesh>
    <mesh position={[pos[0] > 0 ? -0.65 : 0.65, 3.05, 0]}>
      <sphereGeometry args={[0.22, 12, 12]} />
      <meshStandardMaterial color="#FFE9A8" emissive="#FFB84D" emissiveIntensity={1.4} roughness={0.3} />
    </mesh>
  </group>
);

const CameraRig: React.FC<{ frame: number; z0?: number; z1?: number; y?: number }> = ({
  frame,
  z0 = 10,
  z1 = 5.2,
  y = 1.8,
}) => {
  useFrame((state) => {
    const t = smootherstep(frame / 150);
    const z = lerp(z0, z1, t);
    const x = 0.15 * Math.sin(frame * 0.02);
    const yy = y + 0.03 * Math.sin(frame * 0.05);
    state.camera.position.set(x, yy, z);
    state.camera.lookAt(0, 1.2, -10);
  });
  return null;
};

/* 6 rumah: kiri-kanan jalan, warna/ukuran beda, depan menghadap jalan. */
const HOUSES: HouseProps[] = [
  { pos: [-5.6, 0, -4], rotY: Math.PI / 2, wall: "#F2D8A7", roof: "#B85C3E", w: 3.6, h: 2.9, d: 3.2, roofH: 1.5, lit: [true, true] },
  { pos: [5.6, 0, -7], rotY: -Math.PI / 2, wall: "#C96F4A", roof: "#7A3A22", w: 3.2, h: 2.6, d: 3.0, roofH: 1.3, lit: [true, false] },
  { pos: [-5.8, 0, -11], rotY: Math.PI / 2, wall: "#8AA87A", roof: "#5A3A22", w: 3.8, h: 3.1, d: 3.4, roofH: 1.6, lit: [false, true] },
  { pos: [5.8, 0, -14], rotY: -Math.PI / 2, wall: "#F2D06B", roof: "#A34A2E", w: 3.4, h: 2.8, d: 3.0, roofH: 1.4, lit: [true, true] },
  { pos: [-5.6, 0, -19], rotY: Math.PI / 2, wall: "#D08A5A", roof: "#6B3A22", w: 3.2, h: 2.7, d: 3.2, roofH: 1.4, lit: [true, false] },
  { pos: [5.6, 0, -24], rotY: -Math.PI / 2, wall: "#E8C9A0", roof: "#8A4A2E", w: 3.6, h: 3.0, d: 3.2, roofH: 1.5, lit: [false, true] },
];

export const World3D: React.FC<{
  frame: number;
  /** skala rumah (v2 = 1.5): rumah lebih besar + lebih dekat ke jalan */
  houseScale?: number;
  fov?: number;
  camZ0?: number;
  camZ1?: number;
  camY?: number;
  fogFar?: number;
}> = ({ frame, houseScale = 1, fov = 55, camZ0 = 10, camZ1 = 5.2, camY = 1.8, fogFar = 38 }) => (
  <ThreeCanvas
    width={W}
    height={H}
    camera={{ fov, near: 0.1, far: 120, position: [0, camY, camZ0] }}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
  >
    <color attach="background" args={["#F2A96B"]} />
    <fog attach="fog" args={["#F2B880", 12, fogFar]} />
    <ambientLight intensity={0.9} />
    <hemisphereLight args={["#FFE0B0", "#5A6B4A", 0.7]} />
    <directionalLight position={[5, 8, 4]} intensity={1.6} color="#FFE0B0" />
    <directionalLight position={[-4, 3, 2]} intensity={0.3} color="#C8B8FF" />
    <CameraRig frame={frame} z0={camZ0} z1={camZ1} y={camY} />
    {/* matahari senja di ujung jalan */}
    <mesh position={[2.5, 4.5, -36]}>
      <sphereGeometry args={[2.2, 20, 20]} />
      <meshStandardMaterial color="#FF9A3C" emissive="#FF7A1A" emissiveIntensity={1.2} roughness={1} />
    </mesh>
    {/* tanah rumput */}
    <mesh position={[0, -0.02, -12]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[70, 70]} />
      <meshStandardMaterial color="#6FAE5C" roughness={1} />
    </mesh>
    {/* jalan aspal */}
    <mesh position={[0, 0.01, -12]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4.6, 70]} />
      <meshStandardMaterial color="#3A3A3A" roughness={0.95} />
    </mesh>
    {/* garis tengah kuning putus-putus, di kiri jalur Bedul */}
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={i} position={[-1.2, 0.02, 6 - i * 3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 1.4]} />
        <meshStandardMaterial color="#FFD66B" roughness={0.8} />
      </mesh>
    ))}
    {/* trotoar kiri-kanan */}
    {[-3.5, 3.5].map((x) => (
      <mesh key={x} position={[x, 0.03, -12]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 70]} />
        <meshStandardMaterial color="#D9C49A" roughness={0.9} />
      </mesh>
    ))}
    {HOUSES.map((h, i) => (
      <House3D
        key={i}
        {...h}
        w={h.w! * houseScale}
        h={h.h! * houseScale}
        d={h.d! * houseScale}
        roofH={h.roofH! * houseScale}
        pos={[h.pos[0] * (houseScale > 1 ? 0.72 : 1), 0, h.pos[2] * 0.85 - 1]}
        fs={houseScale}
      />
    ))}
    <Tree3D pos={[-4.2, 0, -9]} s={1.1 * (houseScale > 1 ? 1.4 : 1)} />
    <Tree3D pos={[4.3, 0, -17]} s={0.9 * (houseScale > 1 ? 1.4 : 1)} />
    <Tree3D pos={[-4.4, 0, -27]} s={1.2 * (houseScale > 1 ? 1.4 : 1)} />
    <group scale={[1, houseScale > 1 ? 1.4 : 1, 1]}>
      <LampPost pos={[-2.9, 0, -6]} />
      <LampPost pos={[2.9, 0, -13]} />
      <LampPost pos={[-2.9, 0, -21]} />
    </group>
  </ThreeCanvas>
);

/* ---------------- BEDUL 2D SIMPLE (overlay depan) ---------------- */

export const BedulSimple3D: React.FC = () => {
  const frame = useCurrentFrame();
  const camScale = lerp(1.0, 1.04, seg(frame, 0, 150));
  const blink = Math.min(squintAt(frame, 38), squintAt(frame, 122));
  const smile = lerp(0.6, 1, seg(frame, 40, 120));
  const headTilt = -3 * seg(frame, 60, 110) * (1 - seg(frame, 135, 150));
  const breathe = 1 + 0.005 * Math.sin(frame * 0.08);
  const bobY = Math.sin(frame * 0.08) * 3;
  const hairSway = Math.sin(frame * 0.06) * 2;
  const armSwing = 0.06 + 0.045 * Math.sin(frame * 0.07);

  return (
    <AbsoluteFill style={{ background: "#F2A96B" }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <World3D frame={frame} />
      </div>
      {/* vignette hangat lembut */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(60,20,0,0.18) 100%)",
        }}
      />
      {/* BEDUL 2D SIMPLE di depan dunia 3D, kaki menapak di jalan */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <g transform={`translate(540 960) scale(${camScale}) translate(-540 -960)`}>
            <ellipse cx={540} cy={1725} rx={170} ry={24} fill="#000000" opacity={0.22} />
            <g transform={`translate(540 ${1130 + bobY}) scale(${1.05 * breathe})`}>
              <BedulSimple
                smile={smile}
                blink={blink}
                headTilt={headTilt}
                armSwing={armSwing}
                hairSway={hairSway}
              />
            </g>
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
