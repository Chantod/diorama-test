import React, { useMemo } from "react";
import { Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* PERUGGIA DAN MONA LISA YANG HILANG — 63,1 dtk, 1080x1920, 30fps.   */
/* Rekonstruksi video Threads @elbiilll (63,1 dtk) pakai skill         */
/* stickman-advanced: karakter 2D flat ditempel di set museum 3D      */
/* semi-realistik (Three.js low-poly warm light), shot ketat, caption  */
/* putih bold outline hitam tebal, TANPA highlight kuning.             */
/*                                                                     */
/* Naskah + durasi VO (ukur nyata, lihat README.md):                  */
/*   p0 0-61f   p1 76-142f  p2 157-218f  p3 233-347f  p4 362-429f        */
/*   p5 444-637f  p6 652-878f  p7 893-1104f  p8 1119-1284f  p9 1299-1431f */
/*   montase 1446-1710f (tanpa VO)  p10 1710-1881f (speed 92, pelan)   */
/* Total 1893 frame (63,1 dtk). VO: public/audio/peruggia/vo.mp3.     */
/*                                                                     */
/* KARAKTER: geometri diambil persis dari SVG kit (viewBox 1024x1024:  */
/* kepala r=130 di cy=300, badan garis 512,430->512,620, stroke 14)    */
/* lalu digambar parametrik supaya pose bisa berubah (menunjuk,        */
/* ngintip, angkat bahu, jalan) tanpa mengubah desain kepala/aksesori. */
/* File kit asli disalin ke public/peruggia/kit/; prop koran dipakai   */
/* apa adanya (Img) karena headline-nya harus terbaca persis.          */
/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const smoothstep = (p: number) => p * p * (3 - 2 * p);
const INK = "#111111";

/* ------------------------------ stickman ------------------------------ */

type Expr = "neutral" | "smile" | "shock" | "worried" | "smug" | "angry" | "sad" | "shockMixed";
type Hat = "flat" | "flatGrey" | "bowler" | "beretBlue" | "beretBrown" | "police" | "none";
type Outfit =
  | "apron"
  | "white"
  | "police"
  | "suit"
  | "redSweater"
  | "greenVest"
  | "pinkApron"
  | "plain";
type ArmPose =
  | "down"
  | "point"
  | "pointLeft"
  | "forward"
  | "shrug"
  | "hold"
  | "wave"
  | "walk"
  | "pointDown";

const Stickman: React.FC<{
  x: number;
  y: number;
  size?: number; // lebar px (viewBox 1024)
  flip?: boolean;
  expr?: Expr;
  hat?: Hat;
  glasses?: boolean;
  moustache?: boolean;
  beard?: boolean;
  outfit?: Outfit;
  armPose?: ArmPose;
  walkPhase?: number;
  sweat?: boolean;
  opacity?: number;
  bob?: number;
}> = ({
  x,
  y,
  size = 420,
  flip = false,
  expr = "neutral",
  hat = "none",
  glasses = false,
  moustache = false,
  beard = false,
  outfit = "plain",
  armPose = "down",
  walkPhase,
  sweat = false,
  opacity = 1,
  bob = 0,
}) => {
  /* lengan: bahu (512,480) -> ujung tangan per pose */
  const armEnd = (side: -1 | 1): [number, number] => {
    const w = walkPhase !== undefined ? Math.sin(walkPhase + (side === 1 ? Math.PI : 0)) * 46 : 0;
    switch (armPose) {
      case "point":
        return side === 1 ? [800, 440] : [402, 560];
      case "pointLeft":
        return side === -1 ? [224, 440] : [622, 560];
      case "pointDown":
        return side === 1 ? [700, 700] : [402, 560];
      case "forward":
        return side === -1 ? [408, 620] : [616, 620];
      case "shrug":
        return side === -1 ? [372, 400] : [652, 400];
      case "hold":
        return side === -1 ? [466, 650] : [558, 650];
      case "wave":
        return side === 1 ? [712, 360] : [402, 560];
      case "walk":
        return side === -1 ? [402 + w, 560] : [622 - w, 560];
      default:
        return side === -1 ? [402, 560] : [622, 560];
    }
  };
  /* kaki: pinggul (512,620) -> sepatu; jalan = ayun + angkat */
  const legEnd = (side: -1 | 1): [number, number] => {
    if (walkPhase === undefined) return side === -1 ? [422, 830] : [602, 830];
    const ph = walkPhase + (side === 1 ? Math.PI : 0);
    return [
      (side === -1 ? 422 : 602) + Math.sin(ph) * 95,
      830 - Math.max(0, Math.cos(ph)) * 46,
    ];
  };
  const [aLx, aLy] = armEnd(-1);
  const [aRx, aRy] = armEnd(1);
  const [lLx, lLy] = legEnd(-1);
  const [lRx, lRy] = legEnd(1);
  const browTilt =
    expr === "angry" ? -0.45 : expr === "worried" || expr === "sad" ? 0.4 : expr === "shock" || expr === "shockMixed" ? -0.2 : 0.08;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + bob,
        width: size,
        height: size,
        opacity,
        transform: flip ? "scaleX(-1)" : undefined,
        pointerEvents: "none",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 1024 1024" style={{ display: "block" }}>
        {/* kaki garis hitam tipis + sepatu coklat */}
        <line x1="512" y1="620" x2={lLx} y2={lLy} stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <line x1="512" y1="620" x2={lRx} y2={lRy} stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <ellipse cx={lLx + 8} cy={lLy + 6} rx="36" ry="16" fill="#6B4423" stroke={INK} strokeWidth="8" />
        <ellipse cx={lRx - 8} cy={lRy + 6} rx="36" ry="16" fill="#6B4423" stroke={INK} strokeWidth="8" />
        {/* badan garis */}
        <line x1="512" y1="430" x2="512" y2="620" stroke={INK} strokeWidth="14" strokeLinecap="round" />
        {/* outfit (di atas garis badan, di bawah lengan) */}
        {outfit === "apron" && (
          <>
            <path d="M 427 440 L 597 440 L 582 680 L 442 680 Z" fill="#8B5A2B" stroke={INK} strokeWidth="10" />
            <line x1="452" y1="440" x2="452" y2="400" stroke="#8B5A2B" strokeWidth="16" />
            <line x1="572" y1="440" x2="572" y2="400" stroke="#8B5A2B" strokeWidth="16" />
            <rect x="467" y="520" width="90" height="70" rx="8" fill="#A06B35" stroke={INK} strokeWidth="8" />
          </>
        )}
        {outfit === "white" && (
          <rect x="447" y="430" width="130" height="190" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="10" />
        )}
        {outfit === "police" && (
          <>
            <rect x="447" y="430" width="130" height="190" rx="12" fill="#1E3A8A" stroke={INK} strokeWidth="10" />
            <circle cx="512" cy="480" r="10" fill="#FACC15" stroke={INK} strokeWidth="6" />
            <circle cx="512" cy="530" r="10" fill="#FACC15" stroke={INK} strokeWidth="6" />
          </>
        )}
        {outfit === "suit" && (
          <>
            <rect x="447" y="430" width="130" height="190" rx="12" fill="#8D8578" stroke={INK} strokeWidth="10" />
            <path d="M 512 445 L 530 472 L 520 545 L 504 545 L 494 472 Z" fill="#C0392B" stroke={INK} strokeWidth="6" />
          </>
        )}
        {outfit === "redSweater" && (
          <rect x="447" y="430" width="130" height="190" rx="12" fill="#C0392B" stroke={INK} strokeWidth="10" />
        )}
        {outfit === "greenVest" && (
          <>
            <rect x="447" y="430" width="130" height="190" rx="12" fill="#3F5A44" stroke={INK} strokeWidth="10" />
            <rect x="467" y="440" width="90" height="180" rx="8" fill="#E8821E" stroke={INK} strokeWidth="8" />
          </>
        )}
        {outfit === "pinkApron" && (
          <>
            <rect x="447" y="430" width="130" height="190" rx="12" fill="#8D8578" stroke={INK} strokeWidth="10" />
            <path d="M 512 445 L 530 472 L 520 545 L 504 545 L 494 472 Z" fill="#C0392B" stroke={INK} strokeWidth="6" />
            <path d="M 440 450 L 584 450 L 574 660 L 450 660 Z" fill="#F2A0B0" stroke={INK} strokeWidth="8" />
          </>
        )}
        {/* lengan garis + sarung tangan putih */}
        <line x1="512" y1="480" x2={aLx} y2={aLy} stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <line x1="512" y1="480" x2={aRx} y2={aRy} stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <circle cx={aLx} cy={aLy} r="20" fill="#FFFFFF" stroke={INK} strokeWidth="8" />
        <circle cx={aRx} cy={aRy} r="20" fill="#FFFFFF" stroke={INK} strokeWidth="8" />
        {/* kepala bulat putih */}
        <circle cx="512" cy="300" r="130" fill="#FFFFFF" stroke={INK} strokeWidth="14" />
        {/* mata */}
        {expr === "shockMixed" ? (
          <>
            <circle cx="464" cy="290" r="22" fill="none" stroke={INK} strokeWidth="10" />
            <circle cx="560" cy="290" r="12" fill={INK} />
          </>
        ) : expr === "shock" ? (
          <>
            <circle cx="464" cy="290" r="20" fill="none" stroke={INK} strokeWidth="10" />
            <circle cx="560" cy="290" r="20" fill="none" stroke={INK} strokeWidth="10" />
          </>
        ) : expr === "smug" ? (
          <>
            <rect x="440" y="284" width="48" height="10" rx="5" fill={INK} />
            <rect x="536" y="284" width="48" height="10" rx="5" fill={INK} />
          </>
        ) : (
          <>
            <circle cx="464" cy="290" r="12" fill={INK} />
            <circle cx="560" cy="290" r="12" fill={INK} />
          </>
        )}
        {/* alis tebal */}
        <rect x="430" y="238" width="68" height="14" rx="7" fill={INK} transform={`rotate(${browTilt * 57.3} 464 245)`} />
        <rect x="526" y="238" width="68" height="14" rx="7" fill={INK} transform={`rotate(${-browTilt * 57.3} 560 245)`} />
        {/* kacamata bulat */}
        {glasses && (
          <>
            <circle cx="464" cy="290" r="34" fill="none" stroke={INK} strokeWidth="8" />
            <circle cx="560" cy="290" r="34" fill="none" stroke={INK} strokeWidth="8" />
            <line x1="498" y1="290" x2="526" y2="290" stroke={INK} strokeWidth="8" />
          </>
        )}
        {/* mulut */}
        {expr === "smile" ? (
          <path d="M 462 345 Q 512 395 562 345" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        ) : expr === "shock" || expr === "shockMixed" ? (
          <circle cx="512" cy="362" r="18" fill="none" stroke={INK} strokeWidth="9" />
        ) : expr === "worried" ? (
          <path d="M 460 362 L 484 348 L 504 363 L 526 348 L 550 362" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        ) : expr === "smug" ? (
          <path d="M 478 360 Q 530 378 556 348" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        ) : expr === "sad" ? (
          <path d="M 472 372 Q 512 350 552 372" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        ) : expr === "angry" ? (
          <line x1="472" y1="362" x2="552" y2="362" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        ) : (
          <path d="M 472 355 Q 512 375 552 355" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        )}
        {/* kumis kecil */}
        {moustache && <path d="M 468 330 Q 512 348 556 330" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />}
        {/* janggut: blob coklat menutupi dagu, mulut kecil di atasnya */}
        {beard && (
          <>
            <ellipse cx="512" cy="415" rx="88" ry="58" fill="#5A4632" stroke={INK} strokeWidth="8" />
            <path d="M 478 408 Q 512 424 546 408" fill="none" stroke="#F2E3C2" strokeWidth="8" strokeLinecap="round" />
          </>
        )}
        {/* topi */}
        {hat === "flat" && (
          <>
            <path d="M 392 190 Q 512 110 632 190 L 632 205 L 392 205 Z" fill="#5C4033" stroke={INK} strokeWidth="10" />
            <rect x="380" y="200" width="264" height="16" rx="8" fill="#5C4033" stroke={INK} strokeWidth="8" />
          </>
        )}
        {hat === "flatGrey" && (
          <>
            <path d="M 392 190 Q 512 110 632 190 L 632 205 L 392 205 Z" fill="#8D8578" stroke={INK} strokeWidth="10" />
            <rect x="380" y="200" width="264" height="16" rx="8" fill="#8D8578" stroke={INK} strokeWidth="8" />
          </>
        )}
        {hat === "bowler" && (
          <>
            <path d="M 400 215 Q 400 118 512 118 Q 624 118 624 215 Z" fill="#1A1A1A" stroke={INK} strokeWidth="10" />
            <rect x="378" y="208" width="268" height="16" rx="8" fill="#1A1A1A" stroke={INK} strokeWidth="8" />
          </>
        )}
        {hat === "beretBlue" && (
          <>
            <ellipse cx="512" cy="178" rx="132" ry="46" fill="#2E5AAC" stroke={INK} strokeWidth="10" transform="rotate(-12 512 178)" />
            <line x1="512" y1="132" x2="512" y2="112" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          </>
        )}
        {hat === "beretBrown" && (
          <>
            <ellipse cx="512" cy="178" rx="132" ry="46" fill="#8B5A2B" stroke={INK} strokeWidth="10" transform="rotate(-12 512 178)" />
            <line x1="512" y1="132" x2="512" y2="112" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          </>
        )}
        {hat === "police" && (
          <>
            <path d="M 392 195 Q 512 115 632 195 L 632 210 L 392 210 Z" fill="#1E3A8A" stroke={INK} strokeWidth="10" />
            <rect x="380" y="205" width="264" height="16" rx="8" fill={INK} />
            <circle cx="512" cy="168" r="18" fill="#FACC15" stroke={INK} strokeWidth="8" />
          </>
        )}
        {/* tetes keringat biru muda */}
        {sweat && (
          <path d="M 648 190 Q 672 225 648 248 Q 624 225 648 190 Z" fill="#7FB3D5" stroke={INK} strokeWidth="7" />
        )}
      </svg>
    </div>
  );
};

/* Mona Lisa stickman: kepala bulat berjubah hitam (sengaja bukan lukisan asli). */
const MonaLisaFigure: React.FC<{ x: number; y: number; size?: number; opacity?: number }> = ({
  x,
  y,
  size = 300,
  opacity = 1,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size, opacity, pointerEvents: "none" }}>
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ display: "block" }}>
      <path d="M 110 400 L 140 210 L 260 210 L 290 400 Z" fill="#1A1A1A" stroke={INK} strokeWidth="8" />
      <path d="M 140 210 Q 200 150 260 210 L 250 260 Q 200 230 150 260 Z" fill="#2B2118" />
      <circle cx="200" cy="150" r="72" fill="#F2C9A0" stroke={INK} strokeWidth="8" />
      <path d="M 132 150 Q 128 60 200 62 Q 272 60 268 150 Q 250 95 200 95 Q 150 95 132 150 Z" fill="#2B2118" stroke={INK} strokeWidth="6" />
      <circle cx="176" cy="148" r="7" fill={INK} />
      <circle cx="224" cy="148" r="7" fill={INK} />
      <path d="M 182 182 Q 200 192 218 182" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M 150 260 Q 200 290 250 260" fill="none" stroke="#3A3A3A" strokeWidth="6" />
    </svg>
  </div>
);

/* Bingkai emas + interior hijau; isi: "mona" | "kosong" | "notice". */
const GoldFrame: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  kind?: "mona" | "kosong" | "notice";
  monaSize?: number;
}> = ({ x, y, w = 420, h = 560, kind = "mona", monaSize = 260 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, pointerEvents: "none" }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      <rect x="4" y="4" width={w - 8} height={h - 8} fill="#C9A227" stroke="#8B6914" strokeWidth="8" />
      <rect x="26" y="26" width={w - 52} height={h - 52} fill="#3F5A44" stroke="#6B4423" strokeWidth="6" />
      {kind === "kosong" && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={w / 2 - 90 + i * 60} cy={h / 2 - 40} r="10" fill="#1A1A1A" />
          ))}
          <line x1={w / 2 - 90} y1={h / 2 - 40} x2={w / 2 + 90} y2={h / 2 - 40} stroke="#1A1A1A" strokeWidth="4" />
        </>
      )}
    </svg>
    {kind === "mona" && <MonaLisaFigure x={(w - monaSize) / 2} y={h / 2 - monaSize / 2 + 10} size={monaSize} />}
    {kind === "notice" && (
      <div
        style={{
          position: "absolute",
          left: w / 2 - 110,
          top: h / 2 - 130,
          width: 220,
          height: 260,
          background: "#EFE6D0",
          border: `5px solid ${INK}`,
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i % 2 === 0 ? 10 : 190,
              top: i < 2 ? 10 : 230,
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: "#1A1A1A",
            }}
          />
        ))}
      </div>
    )}
  </div>
);

/* Koper kayu: papan coklat, 12 cincin logam, label kuning. */
const Suitcase: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 560, h = 380 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, pointerEvents: "none" }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      <rect x="6" y="6" width={w - 12} height={h - 12} fill="#A06B35" stroke={INK} strokeWidth="10" />
      <line x1="6" y1={h / 3} x2={w - 6} y2={h / 3} stroke={INK} strokeWidth="6" />
      <line x1="6" y1={(2 * h) / 3} x2={w - 6} y2={(2 * h) / 3} stroke={INK} strokeWidth="6" />
      <rect x="6" y="6" width="46" height={h - 12} fill="#8B5A2B" stroke={INK} strokeWidth="6" />
      <rect x={w - 52} y="6" width="46" height={h - 12} fill="#8B5A2B" stroke={INK} strokeWidth="6" />
      <rect x={w / 2 - 40} y="6" width="80" height={h - 12} fill="#8B5A2B" stroke={INK} strokeWidth="6" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <circle cx={70 + i * 84} cy={h / 2 - 52} r="13" fill="none" stroke="#C8C8C8" strokeWidth="7" />
          <circle cx={70 + i * 84} cy={h / 2 + 52} r="13" fill="none" stroke="#C8C8C8" strokeWidth="7" />
        </g>
      ))}
      <rect x={w - 150} y="26" width="110" height="70" fill="#FACC15" stroke={INK} strokeWidth="6" />
      <rect x={w / 2 - 60} y="-14" width="120" height="34" rx="12" fill="none" stroke={INK} strokeWidth="9" />
    </svg>
  </div>
);

/* ------------------------------ tekstur tanda (CanvasTexture) ------------------------------ */

const useSignTexture = (text: string, bg: string, fg: string, sub?: string) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 320;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 320);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 10;
    ctx.strokeRect(16, 16, 992, 288);
    ctx.fillStyle = fg;
    ctx.font = "900 130px Arial, Helvetica, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 512, sub ? 130 : 165);
    if (sub) {
      ctx.font = "700 58px Arial, Helvetica, sans-serif";
      ctx.fillText(sub, 512, 245);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [text, bg, fg, sub]);

/* ------------------------------ set 3D ------------------------------ */

/* Galeri Louvre: dinding coklat panel, lantai marmer, karpet merah emas,
   pilar krem, lampu gantung emas, bangku kayu, tong kayu (opsional). */
const GallerySet: React.FC<{ bench?: boolean; barrel?: boolean; wallColor?: string }> = ({
  bench = true,
  barrel = false,
  wallColor = "#8A6B4A",
}) => (
  <group>
    {/* lantai marmer */}
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#D8CDB8" roughness={0.6} />
    </mesh>
    {[-4, -2, 0, 2, 4].map((x) => (
      <mesh key={x} position={[x, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.05, 30]} />
        <meshBasicMaterial color="#B8A888" transparent opacity={0.5} />
      </mesh>
    ))}
    {/* dinding belakang + panel */}
    <mesh position={[0, 1.8, -2.8]}>
      <boxGeometry args={[9, 3.6, 0.2]} />
      <meshStandardMaterial color={wallColor} roughness={0.9} />
    </mesh>
    {[-3, -1.5, 0, 1.5, 3].map((x) => (
      <mesh key={x} position={[x, 1.8, -2.68]}>
        <boxGeometry args={[0.06, 3.2, 0.04]} />
        <meshStandardMaterial color="#6B4E33" roughness={0.9} />
      </mesh>
    ))}
    {/* karpet merah emas */}
    <mesh position={[0, 0.02, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.2, 6]} />
      <meshStandardMaterial color="#A03028" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.03, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.8, 5.6]} />
      <meshStandardMaterial color="#C9A227" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.04, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.5, 5.3]} />
      <meshStandardMaterial color="#A03028" roughness={0.95} />
    </mesh>
    {/* pilar krem */}
    {[-2.6, 2.6].map((x) => (
      <group key={x} position={[x, 0, -2.2]}>
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.22, 0.26, 3.2, 16]} />
          <meshStandardMaterial color="#EFE3C8" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.6, 0.24, 0.6]} />
          <meshStandardMaterial color="#D8C8A0" roughness={0.8} />
        </mesh>
        <mesh position={[0, 3.2, 0]}>
          <boxGeometry args={[0.6, 0.2, 0.6]} />
          <meshStandardMaterial color="#D8C8A0" roughness={0.8} />
        </mesh>
      </group>
    ))}
    {/* lampu gantung emas */}
    <group position={[0, 3.1, -0.6]}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
        <meshStandardMaterial color="#3A3A3A" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.24, 16, 12]} />
        <meshBasicMaterial color="#FFD27A" />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.4, 16, 12]} />
        <meshBasicMaterial color="#FFD27A" transparent opacity={0.14} depthWrite={false} />
      </mesh>
      <pointLight position={[0, -0.2, 0.4]} intensity={1.6} distance={8} color="#FFD27A" />
    </group>
    {/* bangku kayu */}
    {bench && (
      <group position={[0, 0, -0.9]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[2.2, 0.1, 0.6]} />
          <meshStandardMaterial color="#7A4A26" roughness={0.8} />
        </mesh>
        {[-0.95, 0.95].map((x) => (
          <mesh key={x} position={[x, 0.2, 0]}>
            <boxGeometry args={[0.12, 0.4, 0.5]} />
            <meshStandardMaterial color="#6B4423" roughness={0.85} />
          </mesh>
        ))}
      </group>
    )}
    {/* tong kayu */}
    {barrel && (
      <group position={[1.6, 0, -1.6]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.42, 0.38, 1.1, 16]} />
          <meshStandardMaterial color="#8B5A2B" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <torusGeometry args={[0.41, 0.03, 8, 20]} />
          <meshStandardMaterial color="#3A3A3A" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <torusGeometry args={[0.4, 0.03, 8, 20]} />
          <meshStandardMaterial color="#3A3A3A" roughness={0.6} metalness={0.4} />
        </mesh>
      </group>
    )}
  </group>
);

/* Halaman Louvre: lantai batu, fasad istana + piramida kaca, merpati,
   tumpukan koran terikat. */
const CourtyardSet: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#B8AE98" roughness={0.95} />
    </mesh>
    {[-4, -2, 0, 2, 4].map((x) => (
      <mesh key={x} position={[x, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.06, 30]} />
        <meshBasicMaterial color="#8A8070" transparent opacity={0.5} />
      </mesh>
    ))}
    {/* fasad istana */}
    <mesh position={[-2.6, 1.4, -3.2]}>
      <boxGeometry args={[3.4, 2.8, 0.5]} />
      <meshStandardMaterial color="#D8C8A0" roughness={0.9} />
    </mesh>
    <mesh position={[2.6, 1.4, -3.2]}>
      <boxGeometry args={[3.4, 2.8, 0.5]} />
      <meshStandardMaterial color="#D8C8A0" roughness={0.9} />
    </mesh>
    {[-3.2, -2.6, -2.0, 2.0, 2.6, 3.2].map((x) => (
      <mesh key={x} position={[x, 1.5, -2.92]}>
        <boxGeometry args={[0.4, 1.0, 0.06]} />
        <meshStandardMaterial color="#7FB3D5" roughness={0.4} />
      </mesh>
    ))}
    {/* piramida kaca + alas */}
    <mesh position={[0, 0.08, -2.6]}>
      <boxGeometry args={[2.4, 0.16, 2.4]} />
      <meshStandardMaterial color="#C8B890" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.9, -2.6]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[1.5, 1.8, 4]} />
      <meshStandardMaterial color="#9CC8E8" roughness={0.15} metalness={0.2} transparent opacity={0.85} flatShading />
    </mesh>
    {/* merpati */}
    {[
      [-1.4, 0.9, 0.35],
      [-0.9, 1.2, 0.3],
      [1.5, 0.6, 0.32],
    ].map(([x, z, s], i) => (
      <group key={i} position={[x, 0.09, z]} scale={s}>
        <mesh scale={[1, 0.8, 1.4]}>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshStandardMaterial color="#8A8A92" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.14, 0.2]}>
          <sphereGeometry args={[0.08, 10, 8]} />
          <meshStandardMaterial color="#8A8A92" roughness={0.9} />
        </mesh>
      </group>
    ))}
    {/* tumpukan koran terikat */}
    <group position={[-2.2, 0, -0.6]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.1 + i * 0.16, 0]}>
          <boxGeometry args={[0.7, 0.14, 0.5]} />
          <meshStandardMaterial color="#EFE6D0" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[0.72, 0.05, 0.1]} />
        <meshStandardMaterial color="#6B4423" roughness={0.8} />
      </mesh>
    </group>
    {/* pohon kecil */}
    <group position={[3.4, 0, -2.4]}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.11, 0.8, 10]} />
        <meshStandardMaterial color="#6B4423" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <sphereGeometry args={[0.45, 16, 12]} />
        <meshStandardMaterial color="#5E8F3E" roughness={0.85} />
      </mesh>
    </group>
    <mesh position={[0, 0, 0]} visible={false}>
      <boxGeometry args={[0.01, 0.01, 0.01]} />
      <meshBasicMaterial />
    </mesh>
    {void frame}
  </group>
);

/* Ruang interogasi: dinding hijau-abu, meja kayu, lampu gantung. */
const InterrogationSet: React.FC = () => (
  <group>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#8A8078" roughness={0.95} />
    </mesh>
    <mesh position={[0, 1.8, -2.8]}>
      <boxGeometry args={[9, 3.6, 0.2]} />
      <meshStandardMaterial color="#5A6B5A" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.45, -0.8]}>
      <boxGeometry args={[2.6, 0.08, 1.1]} />
      <meshStandardMaterial color="#6B4423" roughness={0.8} />
    </mesh>
    {[-1.1, 1.1].map((x) => (
      <mesh key={x} position={[x, 0.22, -0.8]}>
        <boxGeometry args={[0.1, 0.44, 0.9]} />
        <meshStandardMaterial color="#5A3A20" roughness={0.85} />
      </mesh>
    ))}
    <group position={[0, 3.0, -0.4]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
        <meshStandardMaterial color="#3A3A3A" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshBasicMaterial color="#FFD27A" />
      </mesh>
      <pointLight position={[0, -0.2, 0.4]} intensity={1.4} distance={7} color="#FFD27A" />
    </group>
  </group>
);

/* Stasiun Firenze: peron, lokomotif uap + asap, tanda ungu FIRENZE. */
const StationSet: React.FC<{ frame: number; sign: THREE.Texture }> = ({ frame, sign }) => {
  const puff = (i: number) => {
    const cycle = (((frame * 0.7 + i * 55) % 150) + 150) % 150 / 150;
    return { y: 2.6 + cycle * 1.6, s: 0.18 + cycle * 0.4, o: 0.5 * (1 - cycle) };
  };
  return (
    <group>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#9A8A78" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.02, -1.6]}>
        <boxGeometry args={[9, 0.05, 1.6]} />
        <meshStandardMaterial color="#B8AE98" roughness={0.9} />
      </mesh>
      {/* tanda FIRENZE */}
      <mesh position={[0, 2.6, -2.7]}>
        <planeGeometry args={[3.4, 1.05]} />
        <meshBasicMaterial map={sign} />
      </mesh>
      <mesh position={[0, 2.6, -2.75]}>
        <boxGeometry args={[3.5, 1.15, 0.06]} />
        <meshStandardMaterial color="#5B2D8E" roughness={0.7} />
      </mesh>
      {/* lokomotif uap */}
      <group position={[1.2, 0, -2.0]}>
        <mesh position={[0, 0.75, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.55, 0.55, 2.2, 18]} />
          <meshStandardMaterial color="#2A2A30" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[1.0, 0.7, 1.6]} />
          <meshStandardMaterial color="#2A2A30" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[0.8, 1.7, 0]}>
          <cylinderGeometry args={[0.12, 0.16, 0.7, 10]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.35, 1.12]}>
          <circleGeometry args={[0.18, 16]} />
          <meshBasicMaterial color="#FFD27A" />
        </mesh>
        {[-0.7, 0, 0.7].map((x) => (
          <mesh key={x} position={[x, 0.3, 0.55]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.28, 0.07, 10, 20]} />
            <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
          </mesh>
        ))}
        {[0, 1, 2].map((i) => {
          const p = puff(i);
          return (
            <mesh key={i} position={[0.8, p.y, 0]} scale={p.s}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={p.o} depthWrite={false} />
            </mesh>
          );
        })}
      </group>
      {/* tiang lampu peron */}
      <mesh position={[2.6, 0.9, -1.4]}>
        <cylinderGeometry args={[0.05, 0.06, 1.8, 10]} />
        <meshStandardMaterial color="#2E2E34" roughness={0.6} />
      </mesh>
      <mesh position={[2.6, 1.85, -1.4]}>
        <sphereGeometry args={[0.14, 14, 10]} />
        <meshBasicMaterial color="#FFD27A" />
      </mesh>
    </group>
  );
};

/* Kantor Geri: lantai parquet, meja, tanda GERI, dinding krem. */
const OfficeSet: React.FC<{ sign: THREE.Texture }> = ({ sign }) => (
  <group>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#A67C52" roughness={0.85} />
    </mesh>
    {[-4, -2, 0, 2, 4].map((x) => (
      <mesh key={x} position={[x, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.05, 30]} />
        <meshBasicMaterial color="#8A6238" transparent opacity={0.6} />
      </mesh>
    ))}
    <mesh position={[0, 1.8, -2.8]}>
      <boxGeometry args={[9, 3.6, 0.2]} />
      <meshStandardMaterial color="#EFDDB6" roughness={0.95} />
    </mesh>
    <mesh position={[0, 2.5, -2.68]}>
      <planeGeometry args={[2.6, 0.8]} />
      <meshBasicMaterial map={sign} />
    </mesh>
    {/* meja + lukisan kecil di atasnya */}
    <mesh position={[0.4, 0.45, -0.9]}>
      <boxGeometry args={[2.4, 0.08, 1.0]} />
      <meshStandardMaterial color="#6B4423" roughness={0.8} />
    </mesh>
    {[-0.6, 1.4].map((x) => (
      <mesh key={x} position={[x, 0.22, -0.9]}>
        <boxGeometry args={[0.1, 0.44, 0.9]} />
        <meshStandardMaterial color="#5A3A20" roughness={0.85} />
      </mesh>
    ))}
    <mesh position={[0.4, 0.62, -0.9]}>
      <boxGeometry args={[0.3, 0.24, 0.04]} />
      <meshStandardMaterial color="#C9A227" roughness={0.5} />
    </mesh>
  </group>
);

/* Penjara: dinding gelap + jeruji di depan. */
const PrisonSet: React.FC = () => (
  <group>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#5A5A60" roughness={0.95} />
    </mesh>
    <mesh position={[0, 1.8, -2.8]}>
      <boxGeometry args={[9, 3.6, 0.2]} />
      <meshStandardMaterial color="#4A4A52" roughness={0.95} />
    </mesh>
    {[-2.4, -1.2, 0, 1.2, 2.4].map((x) => (
      <mesh key={x} position={[x, 1.6, 0.9]}>
        <cylinderGeometry args={[0.05, 0.05, 3.4, 10]} />
        <meshStandardMaterial color="#2A2A2E" roughness={0.4} metalness={0.6} />
      </mesh>
    ))}
    <mesh position={[0, 3.2, 0.9]}>
      <boxGeometry args={[6, 0.12, 0.12]} />
      <meshStandardMaterial color="#2A2A2E" roughness={0.4} metalness={0.6} />
    </mesh>
    <mesh position={[0, 0.1, 0.9]}>
      <boxGeometry args={[6, 0.12, 0.12]} />
      <meshStandardMaterial color="#2A2A2E" roughness={0.4} metalness={0.6} />
    </mesh>
  </group>
);

/* Kamera bellows jadul di tripod (3D, untuk beat fotografer s5). */
const BellowsCamera3D: React.FC = () => (
  <group position={[0, 0, -0.6]}>
    {[-0.4, 0.4].map((x) => (
      <mesh key={x} position={[x, 0.55, 0]} rotation={[0, 0, x > 0 ? 0.3 : -0.3]}>
        <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
        <meshStandardMaterial color="#3A2A1A" roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, 0.55, -0.2]} rotation={[0, 0, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
      <meshStandardMaterial color="#3A2A1A" roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.35, 0]}>
      <boxGeometry args={[0.9, 0.5, 0.1]} />
      <meshStandardMaterial color="#2A2A2E" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.35, 0.35]}>
      <coneGeometry args={[0.22, 0.5, 4]} />
      <meshStandardMaterial color="#1A1A1A" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.35, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
      <meshStandardMaterial color="#9AA2AB" roughness={0.3} metalness={0.7} />
    </mesh>
  </group>
);

/* ------------------------------ kamera ------------------------------ */

type Cam = { from: [number, number, number]; to: [number, number, number]; look: [number, number, number] };
/* Scene boundaries (frame). Kamera di-blend 24f dari posisi akhir scene
   sebelumnya (pola Bedul v2) supaya tidak loncat. */
const SCENES = [
  { start: 0, end: 75 },
  { start: 76, end: 156 },
  { start: 157, end: 232 },
  { start: 233, end: 361 },
  { start: 362, end: 443 },
  { start: 444, end: 651 },
  { start: 652, end: 892 },
  { start: 893, end: 1118 },
  { start: 1119, end: 1298 },
  { start: 1299, end: 1445 },
  { start: 1446, end: 1709 },
  { start: 1710, end: 1892 },
];
const CAMS: Cam[] = [
  { from: [0.3, 2.4, 11.6], to: [0.1, 2.2, 10.2], look: [0, 1.3, 0] },
  { from: [0.2, 2.3, 10.8], to: [0, 2.1, 9.8], look: [0, 1.3, 0] },
  { from: [0.4, 2.2, 9.6], to: [0.2, 2.0, 8.6], look: [0.4, 1.2, 0] },
  { from: [0.1, 2.3, 10.6], to: [0, 2.1, 9.6], look: [0, 1.3, 0] },
  { from: [0.3, 2.6, 12.5], to: [0.1, 2.4, 11.4], look: [0, 1.2, 0] },
  { from: [0.2, 2.3, 10.4], to: [0, 2.1, 9.4], look: [0, 1.3, 0] },
  { from: [0.2, 2.3, 10.2], to: [0, 2.1, 9.2], look: [0, 1.3, 0] },
  { from: [0.3, 2.4, 11.2], to: [0.1, 2.2, 10.0], look: [0, 1.3, 0] },
  { from: [0.2, 2.3, 10.4], to: [0, 2.1, 9.4], look: [0, 1.3, 0] },
  { from: [0, 2.1, 8.6], to: [0.4, 2.4, 11.0], look: [0, 1.3, 0] },
  { from: [0.3, 2.4, 11.4], to: [0.1, 2.2, 10.2], look: [0, 1.3, 0] },
  { from: [0.3, 2.4, 11.6], to: [0.1, 2.2, 10.2], look: [0, 1.3, 0] },
];

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  useFrame((state) => {
    const { camera } = state;
    let idx = 0;
    for (let i = 0; i < SCENES.length; i++) if (frame >= SCENES[i].start) idx = i;
    const sc = SCENES[idx];
    const cam = CAMS[idx];
    const lf = frame - sc.start;
    const q = easeInOutCubic(clamp01(lf / Math.max(1, sc.end - sc.start)));
    let px = lerp(cam.from[0], cam.to[0], q);
    let py = lerp(cam.from[1], cam.to[1], q);
    let pz = lerp(cam.from[2], cam.to[2], q);
    let lx = cam.look[0];
    let ly = cam.look[1];
    let lz = cam.look[2];
    if (idx > 0 && lf < 24) {
      const b = easeInOutCubic(clamp01(lf / 24));
      const prev = CAMS[idx - 1];
      px = lerp(prev.to[0], px, b);
      py = lerp(prev.to[1], py, b);
      pz = lerp(prev.to[2], pz, b);
      lx = lerp(prev.look[0], lx, b);
      ly = lerp(prev.look[1], ly, b);
      lz = lerp(prev.look[2], lz, b);
    }
    camera.position.set(px, py, pz);
    camera.lookAt(lx, ly, lz);
  });
  return null;
};

/* ------------------------------ overlay 2D (karakter + frame + prop) ------------------------------ */

/* Kamera bellows jadul 2D (tripod + kotak + lensa) untuk beat fotografer s5. */
const BellowsCamera2D: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 380 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size, pointerEvents: "none" }}>
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ display: "block" }}>
      <line x1="200" y1="210" x2="110" y2="390" stroke="#3A2A1A" strokeWidth="14" strokeLinecap="round" />
      <line x1="200" y1="210" x2="290" y2="390" stroke="#3A2A1A" strokeWidth="14" strokeLinecap="round" />
      <line x1="200" y1="210" x2="200" y2="390" stroke="#3A2A1A" strokeWidth="14" strokeLinecap="round" />
      <rect x="120" y="110" width="160" height="100" rx="8" fill="#2A2A2E" stroke={INK} strokeWidth="8" />
      <path d="M 280 130 L 340 150 L 340 190 L 280 210 Z" fill="#1A1A1A" stroke={INK} strokeWidth="8" />
      <circle cx="352" cy="170" r="26" fill="#9AA2AB" stroke={INK} strokeWidth="8" />
      <circle cx="352" cy="170" r="12" fill="#5A7A9A" stroke={INK} strokeWidth="5" />
    </svg>
  </div>
);

/* Pengumuman kosong: kertas beige + 4 pin hitam. */
const Notice: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 220, h = 280 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: "#EFE6D0",
      border: `5px solid ${INK}`,
      pointerEvents: "none",
    }}
  >
    {[
      [10, 10],
      [w - 28, 10],
      [10, h - 28],
      [w - 28, h - 28],
    ].map(([px, py], i) => (
      <div key={i} style={{ position: "absolute", left: px, top: py, width: 18, height: 18, borderRadius: "50%", background: "#1A1A1A" }} />
    ))}
  </div>
);

/* Jeruji penjara 2D di depan frame (untuk beat jalan keluar s6). */
const Bars: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {[-2, -1, 0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: 540 + i * 210 - 13, top: 0, width: 26, height: 1920, background: "#1A1A1A", opacity: 0.9 }} />
    ))}
  </div>
);

const Overlay: React.FC<{ idx: number; f: number; frame: number }> = ({ idx, f, frame }) => {
  const bob = Math.sin(frame * 0.07) * 4;
  switch (idx) {
    case 0: /* hook: Peruggia menunjuk lukisan */
      return (
        <>
          <GoldFrame x={600} y={300} w={380} h={520} kind="mona" monaSize={300} />
          <Stickman x={80} y={790} size={470} hat="flat" moustache outfit="apron" armPose="point" expr="neutral" bob={bob} />
        </>
      );
    case 1: /* polisi menunjuk Peruggia pegang panel kaca */
      return (
        <>
          <GoldFrame x={380} y={170} w={320} h={430} kind="mona" monaSize={250} />
          <Stickman x={330} y={760} size={470} hat="flat" moustache outfit="apron" armPose="forward" expr="worried" bob={bob} />
          <div
            style={{
              position: "absolute",
              left: 450,
              top: 990,
              width: 200,
              height: 250,
              background: "rgba(127,179,213,0.55)",
              border: `6px solid ${INK}`,
              pointerEvents: "none",
            }}
          />
          <Stickman x={720} y={780} size={430} hat="police" outfit="police" armPose="pointLeft" expr="angry" bob={bob} />
        </>
      );
    case 2: /* ngintip dari balik pilar, tong kayu di depan */
      return (
        <>
          <Stickman x={170} y={690} size={530} hat="flat" moustache outfit="apron" armPose="down" expr="worried" sweat bob={bob} />
          {/* pilar krem di depan sisi kiri Peruggia -> efek mengintip */}
          <div
            style={{
              position: "absolute",
              left: 130,
              top: 180,
              width: 230,
              height: 1150,
              background: "linear-gradient(90deg,#EFE3C8 0%,#EFE3C8 82%,#C8B890 100%)",
              border: `5px solid #D8C8A0`,
              pointerEvents: "none",
            }}
          />
          <div style={{ position: "absolute", left: 110, top: 160, width: 270, height: 50, background: "#D8C8A0", border: `5px solid #C8B890`, pointerEvents: "none" }} />
        </>
      );
    case 3: {
      /* turunkan lukisan, lalu bingkai KOSONG + pengumuman */
      if (f < 67) {
        const drop = easeInOutCubic(clamp01(f / 67)) * 130;
        return (
          <>
            <GoldFrame x={330} y={250 + drop} w={420} h={560} kind="mona" monaSize={300} />
            <Stickman x={330} y={800} size={470} hat="flat" moustache outfit="white" armPose="forward" expr="worried" bob={bob} />
          </>
        );
      }
      return (
        <>
          <GoldFrame x={330} y={250} w={420} h={560} kind="kosong" />
          <Notice x={800} y={380} w={190} h={240} />
        </>
      );
    }
    case 4: {
      /* jalan keluar halaman Louvre, polisi tangan terbuka */
      const p = easeInOutCubic(clamp01(f / 81));
      const px = lerp(120, 760, p);
      return (
        <>
          <Stickman x={px} y={820} size={440} hat="flat" moustache outfit="apron" armPose="walk" walkPhase={f * 0.32} expr="smug" bob={0} />
          <Stickman x={780} y={800} size={420} hat="police" outfit="police" armPose="shrug" expr="neutral" bob={bob} />
        </>
      );
    }
    case 5: {
      /* montase koran meledak — 5 beat */
      if (f < 51) {
        /* penjaga berjanggut menatap pengumuman kosong */
        return (
          <>
            <Notice x={700} y={360} w={230} h={290} />
            <Stickman x={220} y={800} size={560} beard outfit="greenVest" armPose="point" expr="sad" bob={bob} />
          </>
        );
      }
      if (f < 86) {
        /* close-up pengumuman beige 4 pin */
        return <Notice x={290} y={380} w={500} h={620} />;
      }
      if (f < 131) {
        /* kamera bellows + fotografer + polisi marah */
        return (
          <>
            <BellowsCamera2D x={350} y={700} size={380} />
            <Stickman x={700} y={800} size={420} hat="bowler" outfit="plain" armPose="pointDown" expr="neutral" bob={bob} />
            <Stickman x={120} y={800} size={420} hat="police" outfit="police" armPose="point" expr="angry" bob={bob} />
          </>
        );
      }
      if (f < 171) {
        /* anak koran: sweater merah + beret coklat + koran MONA LISA HILANG
           (SVG kit di-crop ke area korannya supaya latar beige tidak jadi poster) */
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 540,
                top: 800,
                width: 360,
                height: 60,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#FFFFFF",
                border: `5px solid ${INK}`,
                fontFamily: "Arial Black, Arial, sans-serif",
                fontWeight: 900,
                fontSize: 34,
                color: INK,
                pointerEvents: "none",
              }}
            >
              KORAN PAGI
            </div>
            <div style={{ position: "absolute", left: 540, top: 870, width: 330, height: 330, overflow: "hidden", pointerEvents: "none" }}>
              <Img
                src={staticFile("peruggia/kit/koran-mona-lisa-hilang.svg")}
                style={{ width: 541, height: 541, marginLeft: -64, marginTop: -53 }}
              />
            </div>
            <Stickman x={180} y={780} size={440} hat="beretBrown" outfit="redSweater" armPose="hold" expr="smile" bob={bob} />
          </>
        );
      }
      /* 4 pengunjung menatap pengumuman kosong di balik bangku, mata lebar */
      return (
        <>
          <Notice x={430} y={300} w={220} h={280} />
          {[90, 320, 640, 860].map((x, i) => (
            <Stickman key={i} x={x} y={1010} size={270} outfit="plain" armPose="down" expr="shock" bob={bob + i * 2} />
          ))}
        </>
      );
    }
    case 6: {
      /* interogasi Apollinaire & Picasso -> bebas -> angkat bahu -> koper */
      if (f < 88) {
        return (
          <>
            <Stickman x={120} y={900} size={440} hat="police" outfit="police" armPose="point" expr="angry" bob={bob} />
            <Stickman x={540} y={920} size={420} hat="beretBlue" moustache outfit="suit" armPose="down" expr="worried" bob={bob} />
            <Stickman x={790} y={920} size={420} hat="bowler" moustache outfit="plain" armPose="down" expr="worried" bob={bob} />
          </>
        );
      }
      if (f < 138) {
        const p = easeInOutCubic(clamp01((f - 88) / 50));
        const x1 = lerp(150, 620, p);
        return (
          <>
            <Stickman x={x1} y={950} size={420} hat="beretBlue" moustache outfit="suit" armPose="walk" walkPhase={f * 0.3} expr="smile" bob={0} />
            <Stickman x={x1 + 220} y={950} size={420} hat="bowler" moustache outfit="plain" armPose="walk" walkPhase={f * 0.3 + 2} expr="smile" bob={0} />
            <Bars />
          </>
        );
      }
      if (f < 178) {
        return (
          <Stickman x={230} y={560} size={620} hat="flat" moustache outfit="apron" armPose="shrug" expr="neutral" bob={bob} />
        );
      }
      /* close-up koper kayu + double-exposure Peruggia (hantu di kiri,
         jauh dari lampu gantung tengah supaya wajah tidak tertutup bola lampu) */
      return (
        <>
          <Stickman x={120} y={420} size={560} hat="flat" moustache outfit="apron" armPose="down" expr="neutral" opacity={0.25} />
          <Suitcase x={260} y={920} w={560} h={380} />
        </>
      );
    }
    case 7: {
      /* stasiun Firenze -> kantor Geri -> penangkapan */
      if (f < 67) {
        return (
          <>
            <Stickman x={40} y={900} size={420} hat="flat" moustache outfit="apron" armPose="hold" expr="neutral" bob={bob} />
            <Suitcase x={480} y={1090} w={300} h={200} />
          </>
        );
      }
      if (f < 147) {
        return (
          <>
            <GoldFrame x={430} y={320} w={300} h={400} kind="mona" monaSize={190} />
            <Stickman x={60} y={820} size={400} hat="flat" moustache outfit="apron" armPose="down" expr="neutral" bob={bob} />
            <Stickman x={760} y={760} size={450} hat="flatGrey" glasses outfit="pinkApron" armPose="pointLeft" expr="smile" bob={bob} />
          </>
        );
      }
      return (
        <>
          <Stickman x={120} y={940} size={430} hat="police" outfit="police" armPose="point" expr="angry" bob={bob} />
          <Stickman x={330} y={940} size={460} hat="flat" moustache outfit="apron" armPose="down" expr="shockMixed" bob={bob} />
          <Stickman x={760} y={940} size={430} hat="police" outfit="police" armPose="pointLeft" expr="angry" bob={bob} />
        </>
      );
    }
    case 8: {
      /* pengakuan di balik jeruji -> 3 potret glitch -> lukisan kembali */
      if (f < 61) {
        /* pengakuan di balik jeruji — jeruji 3D saja (tanpa overlay 2D
           supaya tidak dobel), Peruggia di antara jeruji */
        return (
          <Stickman x={160} y={680} size={560} hat="flat" moustache outfit="apron" armPose="shrug" expr="angry" bob={bob} />
        );
      }
      if (f < 111) {
        /* 3 potret pejabat berbingkai emas, pixel/glitch */
        const jit = (frame % 3) - 1;
        return (
          <>
            {[120, 420, 720].map((x, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x + (i === 1 ? jit * 8 : 0),
                  top: 400,
                  width: 240,
                  height: 300,
                  background: "#3F5A44",
                  border: "10px solid #C9A227",
                  pointerEvents: "none",
                }}
              >
                <svg width="240" height="300" viewBox="0 0 240 300" style={{ display: "block" }}>
                  <rect x="70" y="180" width="100" height="120" fill="#1A1A1A" />
                  <circle cx="120" cy="120" r="55" fill="#F2C9A0" stroke={INK} strokeWidth="6" />
                  <rect x="70" y="80" width="100" height="30" fill="#E8E4D8" stroke={INK} strokeWidth="4" />
                  <rect x="95" y="115" width="18" height="10" fill={INK} />
                  <rect x="130" y="115" width="18" height="10" fill={INK} />
                  <rect x="100" y="150" width="40" height="8" fill={INK} />
                  {i === 1 && <rect x="60" y="140" width="120" height="14" fill="#FACC15" opacity="0.85" />}
                  {i === 2 && <rect x="80" y="60" width="80" height="12" fill="#7FB3D5" opacity="0.8" />}
                </svg>
              </div>
            ))}
          </>
        );
      }
      return (
        <>
          <GoldFrame x={330} y={300} w={420} h={560} kind="mona" monaSize={300} />
          {[80, 320, 660, 900].map((x, i) => (
            <Stickman key={i} x={x} y={1000} size={260} outfit="plain" armPose="down" expr="smile" bob={bob + i * 2} />
          ))}
        </>
      );
    }
    case 9: {
      /* twist: close-up lukisan double-exposure, lalu pull-back bangku */
      if (f < 71) {
        /* twist: close-up lukisan, wajah raksasa Peruggia double-exposure
           DI ATAS bingkai (transparan) supaya terbaca */
        return (
          <>
            <GoldFrame x={240} y={220} w={600} h={800} kind="mona" monaSize={380} />
            <Stickman x={150} y={120} size={850} hat="flat" moustache outfit="apron" armPose="down" expr="neutral" opacity={0.28} />
          </>
        );
      }
      return (
        <>
          <GoldFrame x={390} y={350} w={300} h={400} kind="mona" monaSize={190} />
          <Stickman x={120} y={1020} size={260} outfit="plain" armPose="down" expr="neutral" bob={bob} />
          <Stickman x={820} y={1020} size={260} outfit="plain" armPose="down" expr="neutral" bob={bob} />
        </>
      );
    }
    case 10: {
      /* MONTASE 40-57 dtk (tidak tercapture — isi pengganti jujur, tanpa VO):
         koridor -> bangku + lukisan kembali -> dinding kosong -> lukisan kembali */
      if (f < 78) {
        const p = easeInOutCubic(clamp01(f / 78));
        return (
          <Stickman x={lerp(200, 700, p)} y={1000} size={260} hat="flat" moustache outfit="apron" armPose="walk" walkPhase={f * 0.3} expr="neutral" bob={0} />
        );
      }
      if (f < 171) {
        return (
          <>
            <GoldFrame x={390} y={350} w={300} h={400} kind="mona" monaSize={190} />
            <Stickman x={120} y={1020} size={260} outfit="plain" armPose="down" expr="smile" bob={bob} />
            <Stickman x={820} y={1020} size={260} outfit="plain" armPose="down" expr="smile" bob={bob} />
          </>
        );
      }
      const reveal = smoothstep(clamp01((f - 210) / 53));
      return (
        <>
          <GoldFrame x={390} y={350} w={300} h={400} kind="kosong" />
          <div style={{ opacity: reveal }}>
            <GoldFrame x={390} y={350} w={300} h={400} kind="mona" monaSize={190} />
          </div>
        </>
      );
    }
    case 11: {
      /* penutup: koridor lalu shot menunjuk lukisan = hook awal */
      if (f < 90) {
        return <GoldFrame x={420} y={420} w={240} h={320} kind="mona" monaSize={150} />;
      }
      return (
        <>
          <GoldFrame x={600} y={300} w={380} h={520} kind="mona" monaSize={300} />
          <Stickman x={80} y={790} size={470} hat="flat" moustache outfit="apron" armPose="point" expr="neutral" bob={bob} />
        </>
      );
    }
    default:
      return null;
  }
};

/* ------------------------------ caption putih, tanpa highlight kuning ------------------------------ */

type CaptionPart = { voStart: number; voEnd: number; chunks: string[][] };
const CAPTION_PARTS: CaptionPart[] = [
  { voStart: 0, voEnd: 61, chunks: [["SEORANG", "PEKERJA"], ["MUSEUM", "MENCURI"], ["MONA", "LISA."]] },
  { voStart: 76, voEnd: 142, chunks: [["NAMANYA", "VINCENZO"], ["PERUGGIA,", "TUKANG", "KACA"], ["ITALIA."]] },
  { voStart: 157, voEnd: 218, chunks: [["MINGGU", "MALAM,"], ["DIA", "BERSEMBUNYI"], ["DEKAT", "GALERI."]] },
  {
    voStart: 233,
    voEnd: 347,
    chunks: [["SENIN", "PAGI,"], ["DIA", "MENURUNKAN"], ["LUKISAN,", "MELEPAS"], ["KACA,", "MENYEMBUNYIKANNYA"], ["DI", "BALIK", "PAKAIAN."]],
  },
  { voStart: 362, voEnd: 429, chunks: [["DIA", "BERJALAN", "KELUAR."], ["TAK", "ADA", "YANG"], ["MENGHENTIKANNYA."]] },
  {
    voStart: 444,
    voEnd: 637,
    chunks: [
      ["DUA", "PULUH", "ENAM"],
      ["JAM", "KEMUDIAN", "BARU"],
      ["KETAHUAN."],
      ["PENJAGA", "MENGIRA"],
      ["LUKISAN", "SEDANG", "DIFOTO."],
      ["KORAN", "DUNIA", "MELEDAK."],
      ["RIBUAN", "ORANG", "DATANG"],
      ["MELIHAT", "DINDING", "KOSONG."],
    ],
  },
  {
    voStart: 652,
    voEnd: 878,
    chunks: [
      ["POLISI", "MENANYAI"],
      ["APOLLINAIRE", "DAN"],
      ["PICASSO,", "LALU"],
      ["MEMBEBASKAN", "MEREKA."],
      ["PERUGGIA", "DITANYAI,"],
      ["TAPI", "TAK", "DICURIGAI."],
      ["DUA", "TAHUN,"],
      ["LUKISAN", "DIAM", "DI"],
      ["DALAM", "KOPER", "TAK"],
      ["JAUH", "DARI", "LOUVRE."],
    ],
  },
  {
    voStart: 893,
    voEnd: 1104,
    chunks: [
      ["DESEMBER", "SEMBILAN", "BELAS"],
      ["TIGA", "BELAS,"],
      ["DIA", "KE", "FIRENZE,"],
      ["MENAWARKANNYA", "KE"],
      ["ALFREDO", "GERI."],
      ["GERI", "MEMANGGIL", "POLISI."],
      ["HARI", "ITU", "JUGA"],
      ["PERUGGIA", "DITANGKAP."],
      ["LUKISAN", "ITU", "ASLI."],
    ],
  },
  {
    voStart: 1119,
    voEnd: 1284,
    chunks: [
      ["DIA", "MENGAKU", "MENCURI"],
      ["DEMI", "TANAH", "AIRNYA."],
      ["HANYA", "TUJUH", "BULAN"],
      ["PENJARA."],
      ["MONA", "LISA", "KEMBALI"],
      ["KE", "LOUVRE", "JANUARI"],
      ["SEMBILAN", "BELAS", "EMPAT"],
      ["BELAS."],
    ],
  },
  {
    voStart: 1299,
    voEnd: 1431,
    chunks: [["SEBELUM", "DICURI,"], ["LUKISAN", "INI", "BELUM"], ["SEPOPULER", "SEKARANG."], ["IA", "JADI", "IKON"], ["JUSTRU", "SAAT", "DINDING"], ["KOSONG."]],
  },
  {
    voStart: 1710,
    voEnd: 1881,
    chunks: [["PADA", "SERIBU", "SEMBILAN"], ["RATUS", "SEBELAS,"], ["SEORANG", "PEKERJA"], ["MUSEUM", "MENCURI"], ["MONA", "LISA."]],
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

/* Semua kata PUTIH, outline hitam tebal — tanpa highlight kuning. */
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
  const fontSize = chars > 22 ? 60 : chars > 15 ? 74 : 90;
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: 48,
        top: 1400,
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
            WebkitTextStroke: "7px #111111",
            textShadow: "0 4px 0 rgba(0,0,0,0.35), 0 8px 24px rgba(0,0,0,0.6)",
            margin: "0 12px",
            whiteSpace: "nowrap",
            letterSpacing: 1,
            paintOrder: "stroke fill",
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

/* ------------------------------ komposisi utama ------------------------------ */

const SKY: string[] = [
  "linear-gradient(180deg,#F7EBCF 0%,#EFDDB6 55%,#DCC193 100%)",
  "linear-gradient(180deg,#F7EBCF 0%,#EFDDB6 55%,#DCC193 100%)",
  "linear-gradient(180deg,#E8D9B0 0%,#DCC193 55%,#C8A878 100%)",
  "linear-gradient(180deg,#F7EBCF 0%,#EFDDB6 55%,#DCC193 100%)",
  "linear-gradient(180deg,#FFE9B8 0%,#FFD9A0 55%,#F7C98A 100%)",
  "linear-gradient(180deg,#F7EBCF 0%,#EFDDB6 55%,#DCC193 100%)",
  "linear-gradient(180deg,#DCE8D8 0%,#C8D8C8 55%,#A8B8A8 100%)",
  "linear-gradient(180deg,#E8D8F0 0%,#D8C8E8 55%,#B8A8D8 100%)",
  "linear-gradient(180deg,#C8C8D0 0%,#A8A8B8 55%,#888898 100%)",
  "linear-gradient(180deg,#F7EBCF 0%,#EFDDB6 55%,#DCC193 100%)",
  "linear-gradient(180deg,#F7EBCF 0%,#EFDDB6 55%,#DCC193 100%)",
  "linear-gradient(180deg,#F7EBCF 0%,#EFDDB6 55%,#DCC193 100%)",
];

export const PeruggiaMonaLisa: React.FC<{ testShot?: boolean }> = ({ testShot = false }) => {
  const frame = useCurrentFrame();
  const firenzeSign = useSignTexture("FIRENZE", "#5B2D8E", "#FFFFFF", "STAZIONE");
  const geriSign = useSignTexture("GERI", "#22385E", "#FACC15", "ANTIQUARIO");
  let idx = 0;
  for (let i = 0; i < SCENES.length; i++) if (frame >= SCENES[i].start) idx = i;
  const sceneStart = SCENES[idx].start;
  const f = frame - sceneStart;
  const fade = clamp01((frame - sceneStart) / 15);
  const prevIdx = idx > 0 ? idx - 1 : 0;
  const BOUNDARIES = SCENES.slice(1).map((s) => s.start);
  let dip = 0;
  for (const b of BOUNDARIES) {
    const d = Math.abs(frame - b);
    if (d < 12) dip = Math.max(dip, 0.5 * (1 - d / 12));
  }
  const setFor = (i: number) => {
    if (i === 4) return <CourtyardSet frame={frame} />;
    if (i === 6) return <InterrogationSet />;
    if (i === 7) {
      if (f < 67) return <StationSet frame={frame} sign={firenzeSign} />;
      if (f < 147) return <OfficeSet sign={geriSign} />;
      return <OfficeSet sign={geriSign} />;
    }
    if (i === 8) {
      if (f < 61) return <PrisonSet />;
      if (f < 111) return <GallerySet bench={false} wallColor="#6B5A44" />;
      return <GallerySet />;
    }
    if (i === 2) return <GallerySet bench={false} barrel />;
    if (i === 3) return <GallerySet bench={false} />;
    if (i === 5) {
      if (f >= 86 && f < 131) return <GallerySet bench={false} />;
      return <GallerySet />;
    }
    return <GallerySet />;
  };

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", backgroundColor: "#1A0E04" }}>
      <div style={{ position: "absolute", inset: 0, background: SKY[prevIdx], opacity: 1 - fade }} />
      <div style={{ position: "absolute", inset: 0, background: SKY[idx], opacity: fade }} />
      <div style={{ position: "absolute", inset: 0 }}>
        <ThreeCanvas
          width={1080}
          height={1920}
          camera={{ fov: 42, near: 0.1, far: 120, position: [0.3, 2.4, 11.6] }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[6, 9, 6]} intensity={2.0} color="#FFE8C0" />
          <directionalLight position={[-6, 3, -2]} intensity={0.45} color="#BFE3FF" />
          <directionalLight position={[0, 4, -7]} intensity={0.6} color="#FFF2D6" />
          <CameraRig frame={frame} />
          {setFor(idx)}
          {idx === 5 && f >= 86 && f < 131 && <BellowsCamera3D />}
        </ThreeCanvas>
      </div>
      {/* overlay 2D: karakter + bingkai + prop */}
      <div style={{ position: "absolute", inset: 0 }}>
        <Overlay idx={idx} f={f} frame={frame} />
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
      {!testShot && <Audio src={staticFile("audio/peruggia/vo.mp3")} />}
    </div>
  );
};
