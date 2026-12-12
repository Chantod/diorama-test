import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* STIKMAN-3D TEST 10 DETIK — bukti gaya kit jalan end-to-end          */
/* (stickman-advanced v3, kit ~/workspace/custom-skills/stikman-3d/,   */
/*  diterjemahkan ke Remotion + Three.js seperti BedulStikman3D).      */
/*                                                                     */
/* Micro-story visual TANPA VO: Bedul jalan santai di trotoar kampung  */
/* 3D, ketemu Bapak dorong gerobak botol, berhenti, senyum, melambai,  */
/* lalu pulang bareng. 5 shot, framing baru tiap ~2 detik.             */
/*                                                                     */
/* Yang dipakai dari kit (lihat README.md folder ini):                 */
/*  - Orang flat 2D di set 3D PENUH, kamera film fov lebar dekat,      */
/*    snap-then-creep, dip hangat 8 frame antar shot, caption putih    */
/*    1-2 kata di ~70% bawah frame, ekspresi berubah, grade hangat     */
/*    saturasi +10% + vignette lembut.                                 */
/*  - TIDAK pakai art pack kit/art_v3b/ (AI, belum disetujui user).    */
/*  - TIDAK pakai Blender EEVEE (OOM di VM, tanpa GPU). Render via     */
/*    GitHub Actions seperti BedulStikman3D.                           */
/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
/* Snap-then-creep (kit Cam): 65% perjalanan di 30% awal shot. */
const snapEase = (p: number) =>
  p < 0.3 ? 0.65 * easeOutCubic(p / 0.3) : 0.65 + 0.35 * easeInOutCubic((p - 0.3) / 0.7);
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

const Barrel: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => (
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

const Bench: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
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

const Bush: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => (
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

const LampPost: React.FC<{ position: [number, number, number]; lit?: boolean }> = ({ position, lit = false }) => (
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
    ].map(([x, y, s], i) => (
      <mesh key={i} position={[x, y, -8.5]} scale={[s, s * 0.45, 1]}>
        <sphereGeometry args={[0.8, 16, 12]} />
        <meshBasicMaterial color="#FFF6E0" transparent opacity={0.9} />
      </mesh>
    ))}
  </group>
);

/* ------------------------------ orang kartun 2D FLAT ------------------------------ */

type Expr = "neutral" | "ashamed" | "sad" | "shock" | "happy" | "smile";
type ArmPose = "down" | "forward" | "push" | "point" | "hold" | "wave";
type HatKind = "capBack" | "cap" | "straw" | "bowler" | "none";

const FlatFace: React.FC<{ expr: Expr; frame: number }> = ({ expr, frame }) => {
  const browTilt = expr === "sad" || expr === "ashamed" ? 0.35 : expr === "shock" ? -0.25 : 0.1;
  const blink = blinkScale(frame);
  return (
    <group>
      <mesh position={[-0.15, 0.06, 0.05]} scale={[1, blink, 1]}>
        <circleGeometry args={[0.05, 16]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      <mesh position={[0.15, 0.06, 0.05]} scale={[1, blink, 1]}>
        <circleGeometry args={[0.05, 16]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      <mesh position={[-0.15, 0.17, 0.05]} rotation={[0, 0, expr === "sad" || expr === "ashamed" ? browTilt : -browTilt]}>
        <boxGeometry args={[0.14, 0.03, 0.02]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      <mesh position={[0.15, 0.17, 0.05]} rotation={[0, 0, expr === "sad" || expr === "ashamed" ? -browTilt : browTilt]}>
        <boxGeometry args={[0.14, 0.03, 0.02]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      {expr === "happy" || expr === "smile" ? (
        <mesh position={[0, -0.16, 0.05]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.1, 0.022, 8, 16, Math.PI]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      ) : expr === "shock" ? (
        <mesh position={[0, -0.16, 0.05]}>
          <torusGeometry args={[0.055, 0.02, 8, 16]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      ) : (
        <mesh position={[0, -0.16, 0.05]}>
          <boxGeometry args={[0.12, 0.025, 0.02]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      )}
      {(expr === "happy" || expr === "smile") && (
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
      <group rotation={[bodyTilt, 0, 0]}>
        <mesh position={[0, 1.12, -0.02]}>
          <boxGeometry args={[0.68, 0.88, 0.04]} />
          <meshBasicMaterial color={INK} />
        </mesh>
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[0.6, 0.8, 0.06]} />
          <meshBasicMaterial color={shirt} />
        </mesh>
        <mesh position={[0.14, 1.28, 0.04]}>
          <boxGeometry args={[0.16, 0.12, 0.02]} />
          <meshBasicMaterial color={INK} transparent opacity={0.25} />
        </mesh>
        <mesh position={[0, 1.5, 0.04]}>
          <boxGeometry args={[0.3, 0.05, 0.02]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} />
        </mesh>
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

/* ------------------------------ jalan kampung (satu set) ------------------------------ */
/* Skala natural (pelajaran Bedul Lihat Mantan v2): rumah scale 1.5
   (tinggi ~5,3 unit, sekitar 2,2x tinggi Bedul 2,4 unit), Bedul jalan
   di TROTOAR (strip terang z 0,0-1,8), bukan tengah jalan. */

const Street: React.FC<{ f: number }> = ({ f }) => {
  /* Bedul: jalan -2,6 -> 0,0 (f 0-119), melambat 0,0 -> 0,35 (f 120-150),
     berhenti (f 150-239), jalan bareng Bapak 0,35 -> 0,0 (f 240-299). */
  const bedulX =
    f < 60
      ? lerp(-2.6, -1.2, easeInOutCubic(clamp01(f / 60)))
      : f < 120
        ? lerp(-1.2, 0.0, easeInOutCubic(clamp01((f - 60) / 60)))
        : f < 150
          ? lerp(0.0, 0.35, easeInOutCubic(clamp01((f - 120) / 30)))
          : f < 240
            ? 0.35
            : lerp(0.35, 0.0, easeInOutCubic(clamp01((f - 240) / 60)));
  const bedulDist = Math.max(0, bedulX + 2.6) + (f >= 240 ? Math.max(0, 0.35 - bedulX) : 0);
  const bedulWalk = f < 150 || f >= 240 ? walkPhaseFromDistance(bedulDist) : walkPhaseFromDistance(2.95);
  const bedulExpr: Expr = f < 180 ? "neutral" : "smile";
  const bedulArm: ArmPose = f >= 200 && f < 240 ? "wave" : f >= 240 ? "down" : "down";
  const bedulRotY = f < 120 ? -0.55 : f < 180 ? -0.35 : f < 240 ? 0.15 : -0.55;

  /* Bapak: masuk f 120, dorong gerobak 2,6 -> 1,95 (f 120-179),
     lalu jalan bareng 1,95 -> 1,55 (f 240-299). */
  const bapakX =
    f < 120 ? 2.6 : f < 180 ? lerp(2.6, 1.95, easeInOutCubic(clamp01((f - 120) / 60))) : f < 240 ? 1.95 : lerp(1.95, 1.55, easeInOutCubic(clamp01((f - 240) / 60)));
  const bapakDist = 2.6 - bapakX;
  const bapakWalk = f < 180 || f >= 240 ? walkPhaseFromDistance(bapakDist) : walkPhaseFromDistance(0.65);
  const bapakExpr: Expr = f < 240 ? "neutral" : "smile";

  return (
    <group>
      {/* trotoar terang + jalan aspal gelap */}
      <mesh position={[0, 0.015, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 1.8]} />
        <meshStandardMaterial color="#D8C4A0" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.008, 3.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 3.2]} />
        <meshStandardMaterial color="#8A7A68" roughness={0.95} />
      </mesh>
      <House position={[-3.2, 0, -3.4]} scale={1.5} />
      <House position={[1.4, 0, -3.8]} scale={1.5} color="#E8D9B8" />
      <House position={[5.2, 0, -3.4]} scale={1.3} color="#EFD9A8" />
      <MiniTree position={[-4.6, 0, -2.6]} scale={1.2} />
      <MiniTree position={[3.8, 0, -2.9]} scale={1.1} />
      <Fence position={[-2.6, 0, -1.5]} length={3.2} rotationY={0.1} />
      <Fence position={[2.8, 0, -1.7]} length={3.0} rotationY={-0.15} />
      <LampPost position={[3.1, 0, -0.8]} />
      <LampPost position={[-3.6, 0, 0.4]} />
      <Barrel position={[-2.9, 0, 1.6]} />
      <Bench position={[3.4, 0, 1.7]} rotationY={-0.4} />
      <Bush position={[-1.8, 0, -1.0]} scale={0.9} />
      <Crate position={[2.2, 0, 1.9]} rotationY={0.5} />
      <Sun position={[2.6, 4.8, -4.5]} scale={1.0} />
      <Skyline />
      <Litter seed={7} />
      <FlatPerson
        position={[bedulX, 0, 0.9]}
        rotationY={bedulRotY}
        shirt={TEAL}
        pants={PANTS_DARK}
        hat="capBack"
        hatColor={TEAL_DARK}
        expr={bedulExpr}
        frame={f}
        walkPhase={bedulWalk}
        armPose={bedulArm}
      />
      <Blob position={[bedulX, 0.06, 0.9]} scale={1} />
      {f >= 120 && (
        <>
          <Cart position={[bapakX + 0.9, 0, 0.5]} rotationY={-Math.PI / 2} wheelAngle={bapakDist / 0.26} />
          <FlatPerson
            position={[bapakX, 0, 0.5]}
            rotationY={-0.9}
            shirt={GREY_SHIRT}
            pants={PANTS_BAPAK}
            skin={SKIN_BAPAK}
            hat="cap"
            hatColor={BROWN_DARK}
            moustache
            expr={bapakExpr}
            frame={f}
            walkPhase={bapakWalk}
            armPose="push"
          />
          <Blob position={[bapakX, 0.06, 0.5]} scale={1} />
        </>
      )}
    </group>
  );
};

/* ------------------------------ kamera film (kit Cam) ------------------------------ */

type V3 = [number, number, number];
type CamKey = { f: number; pos: V3; look: V3; fg?: "crate" | "barrel" | "bush" | "pot" };

const CAM_KEYS: CamKey[] = [
  { f: 0, pos: [-1.0, 2.8, 11.5], look: [-1.4, 1.2, 0] },
  { f: 60, pos: [0.2, 2.2, 7.5], look: [-0.6, 1.3, 0.9], fg: "crate" },
  { f: 120, pos: [1.0, 2.3, 8.5], look: [1.0, 1.3, 0.6] },
  { f: 180, pos: [0.5, 2.0, 5.5], look: [0.5, 1.6, 0.9] },
  { f: 240, pos: [0.8, 2.6, 10.5], look: [0.8, 1.3, 0.6] },
  { f: 299, pos: [0.8, 2.6, 10.5], look: [0.8, 1.3, 0.6] },
];

const camAt = (frame: number): { pos: V3; look: V3; key: CamKey } => {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && frame >= CAM_KEYS[i + 1].f) i++;
  const a = CAM_KEYS[i];
  const b = CAM_KEYS[i + 1];
  const p = clamp01((frame - a.f) / Math.max(1, b.f - a.f));
  const q = snapEase(p);
  return {
    pos: [lerp(a.pos[0], b.pos[0], q), lerp(a.pos[1], b.pos[1], q), lerp(a.pos[2], b.pos[2], q)],
    look: [lerp(a.look[0], b.look[0], q), lerp(a.look[1], b.look[1], q), lerp(a.look[2], b.look[2], q)],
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

/* ------------------------------ caption putih 1-2 kata ------------------------------ */
/* Kit: 1-3 kata putih per tampilan, ~70% bawah frame (top 1340/1920).
   Tanpa VO di test ini, satu caption per shot. Tanpa em dash / en dash. */

const SHOT_CAPTIONS: { start: number; end: number; words: string[] }[] = [
  { start: 0, end: 59, words: ["BEDUL", "PULANG"] },
  { start: 60, end: 119, words: ["JALAN", "SANTAI"] },
  { start: 120, end: 179, words: ["KETEMU", "BAPAK"] },
  { start: 180, end: 239, words: ["SENYUM", "DULU"] },
  { start: 240, end: 299, words: ["GEROBAK", "BOTOL"] },
];

const Caption: React.FC<{ frame: number }> = ({ frame }) => {
  const shot = SHOT_CAPTIONS.find((s) => frame >= s.start && frame <= s.end);
  if (!shot) return null;
  const chars = shot.words.join(" ").length;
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
      {shot.words.map((word, i) => (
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

export const Stikman3DTest: React.FC = () => {
  const frame = useCurrentFrame();
  /* Dissolve 8 frame di tiap batas shot: dip hangat maks 0,20 selagi
     kamera tetap bergerak (bukan double-exposure sungguhan). */
  let dip = 0;
  for (const b of [60, 120, 180, 240]) {
    const d = Math.abs(frame - b);
    if (d < 4) dip = Math.max(dip, 0.2 * (1 - d / 4));
  }

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", backgroundColor: "#1A0E04" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg,#FFE9B8 0%,#FFD9A0 55%,#F7C98A 100%)",
        }}
      />
      {/* finish grade kit: hangat, saturasi +10% (filter di wrapper 3D) */}
      <div style={{ position: "absolute", inset: 0, filter: "saturate(1.1)" }}>
        <ThreeCanvas
          width={1080}
          height={1920}
          camera={{ fov: 60, near: 0.1, far: 120, position: [-1.0, 2.8, 11.5] }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        >
          <ambientLight intensity={0.55} />
          <directionalLight position={[6, 9, 6]} intensity={2.0} color="#FFE8C0" />
          <directionalLight position={[-6, 3, -2]} intensity={0.4} color="#BFE3FF" />
          <CameraRig frame={frame} />
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[60, 60]} />
            <meshStandardMaterial color="#C9A06B" roughness={0.95} />
          </mesh>
          <ForegroundProp frame={frame} />
          <Street f={frame} />
        </ThreeCanvas>
      </div>
      {/* vignette lembut 12% (kit finish grade) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(ellipse at center, rgba(46,26,8,0) 55%, rgba(46,26,8,0.12) 100%)",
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
    </div>
  );
};
