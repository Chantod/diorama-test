/**
 * BedulTest2DV2 — TEST SHOT 10 detik V2: SFX asli CC0 + gerakan halus.
 * V2 vs V1: (1) semua SFX prosedural dibuang, diganti rekaman CC0 asli
 * (Openverse) + piano loop CC0; (2) walk cycle lutut menekuk, langkah
 * kecil (tidak ada kaki X), anticipation + follow-through, ekspresi
 * di-blend 12-15 frame, easing smootherstep di semua gerakan.
 *
 * BEDA AKAR dari 4 versi sebelumnya (bukan lapisan):
 * - TIDAK ADA Three.js / WebGL / GLB / model 3D / boneka / papercraft /
 *   stickman / voxel. Semua yang terlihat adalah SVG 2D yang digambar
 *   dengan tangan di kode ini: orang berproporsi manusia normal, rumah
 *   lengkap 2D, pohon, jalan, langit sore — gaya ilustrasi flat hangat
 *   (Kisah Teduh / Jadi Begini): warna flat, outline lembut, cel-shading
 *   2 tone, squash & stretch, walk cycle 2D.
 * - Kamera 2D: slow push-in + parallax tracking (latar bergerak, tokoh
 *   jalan di tempat), tanpa lompatan.
 * - VO: potongan 0-10 dtk dari vo.mp3 Bedul (suara D), caption 1-3 kata
 *   dari word-timing whisper (id, tiny) — lihat WORDS di bawah.
 * - SFX: mix prosedural (audio_build.py, generator skill VUXXE).
 */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const W = 1080;
const H = 1920;

/* ---------- helpers ---------- */
// smootherstep: turunan nol di kedua ujung — tidak ada snap di awal/akhir gerak
const smootherstep = (t: number) => { const x = clamp01(t); return x * x * x * (x * (x * 6 - 15) + 10); };
const easeOutBack = (t: number) => { const c = 1.2; const x = clamp01(t) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- caption words (whisper tiny, id; kata tampilan = naskah) ---------- */
type Word = { w: string; s: number; e: number };
const WORDS: Word[] = [
  { w: "Aku", s: 0.0, e: 0.4 }, { w: "malu", s: 0.4, e: 0.78 }, { w: "bapakku", s: 0.78, e: 1.24 },
  { w: "pemulung.", s: 1.24, e: 2.12 },
  { w: "Tiap", s: 2.52, e: 2.8 }, { w: "pulang,", s: 2.8, e: 3.08 }, { w: "bapak", s: 3.34, e: 3.64 },
  { w: "bau", s: 3.64, e: 4.0 }, { w: "dan", s: 4.0, e: 4.24 }, { w: "kotor,", s: 4.24, e: 5.14 },
  { w: "aku", s: 5.42, e: 5.54 }, { w: "pura-pura", s: 5.54, e: 6.02 }, { w: "nggak", s: 6.02, e: 6.2 },
  { w: "kenal", s: 6.2, e: 6.84 }, { w: "kalau", s: 6.84, e: 7.1 }, { w: "ada", s: 7.1, e: 7.38 },
  { w: "teman", s: 7.38, e: 7.68 }, { w: "yang", s: 7.68, e: 7.9 }, { w: "lihat.", s: 7.9, e: 8.28 },
];
const CHUNKS: Word[][] = [
  WORDS.slice(0, 3), WORDS.slice(3, 4), WORDS.slice(4, 7), WORDS.slice(7, 10),
  WORDS.slice(10, 13), WORDS.slice(13, 16), WORDS.slice(16, 19),
];

/* ---------- 2D person (proporsi manusia normal, wajah lengkap) ---------- */
export type Expr = "ashamed" | "neutral" | "tired" | "laugh" | "away" | "proud";
type PersonProps = {
  x: number; y: number; scale: number;
  skin: string; hair: string; shirt: string; pants: string; shoes: string;
  hairStyle: "short" | "capBack" | "flatCap" | "spiky";
  expr: Expr; phase: number; walkAmp: number; bobAmp: number;
  headTilt: number; // derajat, + = menunduk ke depan
  lookX: number; // arah pupil: -1 kiri, 0 tengah, 1 kanan
  lookY: number; // -1 atas, 0 tengah, 1 bawah
  moustache?: boolean; pointing?: boolean; bellyHand?: boolean;
  pushCart?: boolean; // lengan ke depan memegang gagang gerobak
  flip?: boolean;
  mood?: number; // 0 = malu, 1 = menoleh menjauh — di-blend halus, bukan ganti mendadak
};

const Person2D: React.FC<PersonProps> = (p) => {
  const frame = useCurrentFrame();
  // V2: langkah KECIL (walkAmp dikecilkan di pemakaian) + lutut menekuk.
  // Paha berayun +-walkAmp; betis menekuk saat kaki di fase ayun (lutut
  // terangkat) dan lurus saat kaki menapak — kaki tidak pernah membentuk X.
  const legSwing = Math.sin(p.phase) * p.walkAmp;
  const kneeA = Math.max(0, Math.sin(p.phase + Math.PI / 2)) * 26; // kaki kiri menekuk
  const kneeB = Math.max(0, Math.sin(p.phase - Math.PI / 2)) * 26; // kaki kanan menekuk
  const armSwing = Math.sin(p.phase + Math.PI) * p.walkAmp * 0.8;
  const bob = Math.abs(Math.cos(p.phase)) * p.bobAmp;
  const squash = 1 - 0.015 * Math.abs(Math.sin(p.phase));
  // napas: dada naik-turun pelan (idle selalu hidup) + topi tertinggal 0.4 rad
  const breathe = 1 + 0.008 * Math.sin(frame * 0.08);
  const capLag = -Math.sin(p.phase - 0.4) * 3;
  // kedip: tiap ~110 frame, 4 frame (offset supaya frame 0 tidak berkedip)
  const blink = (frame + 60) % 110 < 4 ? 0.12 : 1;
  // ekspresi
  const mouth =
    p.expr === "laugh" ? (
      <path d="M -16 -398 Q 0 -378 16 -398 Q 0 -386 -16 -398 Z" fill="#7A2E1D" />
    ) : p.expr === "ashamed" || p.expr === "away" ? (
      <path d="M -10 -392 Q 0 -396 10 -392" stroke="#5B2A1A" strokeWidth={4} fill="none" strokeLinecap="round" />
    ) : p.expr === "tired" ? (
      <path d="M -9 -392 Q 0 -390 9 -392" stroke="#5B2A1A" strokeWidth={4} fill="none" strokeLinecap="round" />
    ) : (
      <path d="M -11 -393 Q 0 -385 11 -393" stroke="#5B2A1A" strokeWidth={4.5} fill="none" strokeLinecap="round" />
    );
  const mood = p.mood ?? (p.expr === "away" ? 1 : 0);
  const browY = p.expr === "laugh" ? -2 : 6 - mood * 2;
  const browTilt = p.expr === "laugh" ? -6 : 10 - mood * 4;
  const eyeH = p.expr === "laugh" ? 2.5 : 7;
  const blushOp = p.expr === "laugh" ? 0 : 0.85 - mood * 0.35;
  return (
    <g transform={`translate(${p.x} ${p.y - bob}) scale(${p.flip ? -p.scale : p.scale} ${p.scale * squash})`}>
      {/* kaki V2: paha + betis (lutut menekuk), langkah kecil — tanpa X */}
      <g transform={`rotate(${legSwing} -17 -185)`}>
        <rect x={-30} y={-185} width={26} height={92} rx={12} fill={p.pants} />
        <g transform={`rotate(${-kneeA} -17 -93)`}>
          <rect x={-30} y={-100} width={26} height={86} rx={12} fill={p.pants} />
          <ellipse cx={-17} cy={-8} rx={22} ry={11} fill={p.shoes} />
        </g>
      </g>
      <g transform={`rotate(${-legSwing} 17 -185)`}>
        <rect x={4} y={-185} width={26} height={92} rx={12} fill={p.pants} opacity={0.92} />
        <g transform={`rotate(${-kneeB} 17 -93)`}>
          <rect x={4} y={-100} width={26} height={86} rx={12} fill={p.pants} opacity={0.92} />
          <ellipse cx={17} cy={-8} rx={22} ry={11} fill={p.shoes} />
        </g>
      </g>
      {/* badan (napas: skala halus) */}
      <g transform={`scale(1 ${breathe})`}>
      <path d="M -58 -372 Q -62 -260 -54 -182 L 54 -182 Q 62 -260 58 -372 Q 0 -388 -58 -372 Z" fill={p.shirt} />
      <path d="M -58 -372 Q -62 -260 -54 -182 L -20 -182 Q -26 -280 -22 -368 Z" fill="#000" opacity={0.08} />
      <path d="M -18 -378 Q 0 -368 18 -378 L 14 -360 Q 0 -352 -14 -360 Z" fill="#FFF7E8" opacity={0.9} />
      </g>
      {/* lengan */}
      {p.pushCart ? (
        <>
          {/* lengan dekat di gagang gerobak; lengan jauh mengayun normal */}
          <g transform="rotate(-72 -52 -350)">
            <rect x={-64} y={-352} width={24} height={150} rx={12} fill={p.shirt} />
            <circle cx={-52} cy={-196} r={13} fill={p.skin} />
          </g>
          <g transform={`rotate(${-armSwing} 52 -350)`}>
            <rect x={40} y={-352} width={24} height={150} rx={12} fill={p.shirt} opacity={0.92} />
            <circle cx={52} cy={-196} r={12} fill={p.skin} />
          </g>
        </>
      ) : p.pointing ? (
        <>
          {/* menunjuk ke kiri-atas (ke arah Bedul), jelas di udara */}
          <g transform="rotate(135 -52 -350)">
            <rect x={-64} y={-352} width={24} height={150} rx={12} fill={p.shirt} />
            <circle cx={-52} cy={-196} r={12} fill={p.skin} />
          </g>
          <g transform={`rotate(${armSwing} 52 -350)`}>
            <rect x={40} y={-352} width={24} height={150} rx={12} fill={p.shirt} opacity={0.92} />
            <circle cx={52} cy={-196} r={12} fill={p.skin} />
          </g>
        </>
      ) : p.bellyHand ? (
        <>
          <g transform="rotate(28 -52 -350)">
            <rect x={-64} y={-352} width={24} height={150} rx={12} fill={p.shirt} />
            <circle cx={-52} cy={-196} r={12} fill={p.skin} />
          </g>
          <g transform={`rotate(${-armSwing} 52 -350)`}>
            <rect x={40} y={-352} width={24} height={150} rx={12} fill={p.shirt} opacity={0.92} />
            <circle cx={52} cy={-196} r={12} fill={p.skin} />
          </g>
        </>
      ) : (
        <>
          <g transform={`rotate(${armSwing} -52 -350)`}>
            <rect x={-64} y={-352} width={24} height={150} rx={12} fill={p.shirt} />
            <circle cx={-52} cy={-196} r={12} fill={p.skin} />
          </g>
          <g transform={`rotate(${-armSwing} 52 -350)`}>
            <rect x={40} y={-352} width={24} height={150} rx={12} fill={p.shirt} opacity={0.92} />
            <circle cx={52} cy={-196} r={12} fill={p.skin} />
          </g>
        </>
      )}
      {/* kepala */}
      <g transform={`rotate(${p.headTilt} 0 -420)`}>
        <circle cx={0} cy={-430} r={56} fill={p.skin} />
        <circle cx={0} cy={-430} r={56} fill="none" stroke="#3A2415" strokeWidth={3} opacity={0.35} />
        {/* rambut / topi */}
        {p.hairStyle === "short" && (
          <path d="M -56 -438 Q -58 -492 0 -494 Q 58 -492 56 -438 Q 40 -470 0 -472 Q -40 -470 -56 -438 Z" fill={p.hair} />
        )}
        {p.hairStyle === "spiky" && (
          <path d="M -56 -436 L -50 -470 L -34 -460 L -20 -476 L -6 -462 L 8 -474 L 22 -462 L 38 -472 L 48 -458 L 56 -436 Q 40 -468 0 -470 Q -40 -468 -56 -436 Z" fill={p.hair} />
        )}
        {p.hairStyle === "capBack" && (
          <g transform={`rotate(${capLag} 0 -460)`}>
            <path d="M -56 -440 Q -56 -492 0 -492 Q 56 -492 56 -440 Q 30 -462 0 -464 Q -30 -462 -56 -440 Z" fill="#2E5E4E" />
          </g>
        )}
        {p.hairStyle === "flatCap" && (
          <>
            <path d="M -56 -442 Q -56 -488 0 -488 Q 56 -488 56 -442 L 40 -446 Q 0 -458 -40 -446 Z" fill="#6B4A2B" />
            {/* lidah topi di depan (kanan), tidak menutupi mata */}
            <ellipse cx={52} cy={-446} rx={24} ry={7} fill="#5A3D22" transform="rotate(-12 52 -446)" />
          </>
        )}
        {/* alis */}
        <path d={`M -34 ${-452 + browY} Q -22 ${-458 + browY - browTilt * 0.4} -10 ${-452 + browY}`} stroke="#2A1A10" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M 10 ${-452 + browY} Q 22 ${-458 + browY - browTilt * 0.4} 34 ${-452 + browY}`} stroke="#2A1A10" strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* mata */}
        <ellipse cx={-22 + p.lookX * 4} cy={-438 + p.lookY * 5} rx={7} ry={eyeH * blink} fill="#1E130C" />
        <ellipse cx={22 + p.lookX * 4} cy={-438 + p.lookY * 5} rx={7} ry={eyeH * blink} fill="#1E130C" />
        {/* hidung */}
        <path d="M 0 -436 Q 5 -424 -2 -420" stroke="#B97E4E" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {/* kumis: dua jambul kecil, tidak menyatu dengan mulut */}
        {p.moustache && (
          <>
            <ellipse cx={-13} cy={-413} rx={10} ry={3.2} fill="#3A2A1A" transform="rotate(-10 -13 -413)" />
            <ellipse cx={13} cy={-413} rx={10} ry={3.2} fill="#3A2A1A" transform="rotate(10 13 -413)" />
          </>
        )}
        {/* pipi malu */}
        <ellipse cx={-38} cy={-414} rx={11} ry={7} fill="#E87A6B" opacity={blushOp} />
        <ellipse cx={38} cy={-414} rx={11} ry={7} fill="#E87A6B" opacity={blushOp} />
        {/* mulut */}
        {mouth}
        {/* keringat (Bapak, lelah) */}
        {p.expr === "tired" && <path d="M 46 -462 Q 52 -448 46 -442 Q 40 -448 46 -462 Z" fill="#7FC4E8" opacity={0.9} />}
      </g>
    </g>
  );
};

/* ---------- rumah 2D lengkap ---------- */
const House2D: React.FC<{ x: number; y: number; s: number; wall: string; roof: string; door: string }> = ({ x, y, s, wall, roof, door }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* dinding */}
    <rect x={-150} y={-230} width={300} height={230} rx={8} fill={wall} stroke="#3A2415" strokeWidth={4} />
    <rect x={-150} y={-230} width={300} height={230} rx={8} fill="#000" opacity={0.06} />
    <rect x={90} y={-230} width={60} height={230} fill="#000" opacity={0.07} />
    {/* atap genteng (garis dijepit clipPath segitiga atap) */}
    <clipPath id={`roof-${x}`}>
      <path d="M -175 -225 L 0 -330 L 175 -225 Z" />
    </clipPath>
    <path d="M -175 -225 L 0 -330 L 175 -225 Z" fill={roof} stroke="#3A2415" strokeWidth={4} />
    <g clipPath={`url(#roof-${x})`}>
      {[0, 1, 2].map((r) => (
        <path key={r} d={`M ${-150 + r * 22} ${-252 - r * 26} L ${150 - r * 22} ${-252 - r * 26}`} stroke="#000" strokeWidth={3} opacity={0.18} />
      ))}
      {[-120, -80, -40, 0, 40, 80, 120].map((tx) => (
        <line key={tx} x1={tx} y1={-228} x2={tx * 0.55} y2={-318} stroke="#000" strokeWidth={2.5} opacity={0.14} />
      ))}
    </g>
    {/* cerobong */}
    <rect x={92} y={-330} width={34} height={70} rx={4} fill="#B07A5A" stroke="#3A2415" strokeWidth={3.5} />
    {/* pintu */}
    <path d="M -34 0 L -34 -118 Q -34 -140 0 -140 Q 34 -140 34 -118 L 34 0 Z" fill={door} stroke="#3A2415" strokeWidth={4} />
    <circle cx={20} cy={-62} r={5} fill="#FFD66B" />
    <path d="M -34 -118 L -34 -140 M 34 -118 L 34 -140" stroke="#3A2415" strokeWidth={3} />
    {/* jendela */}
    {[-108, 82].map((wx) => (
      <g key={wx}>
        <rect x={wx} y={-180} width={64} height={74} rx={6} fill="#BFE3F2" stroke="#3A2415" strokeWidth={4} />
        <line x1={wx + 32} y1={-180} x2={wx + 32} y2={-106} stroke="#3A2415" strokeWidth={3.5} />
        <line x1={wx} y1={-143} x2={wx + 64} y2={-143} stroke="#3A2415" strokeWidth={3.5} />
        <path d={`M ${wx + 4} -176 L ${wx + 28} -176 L ${wx + 28} -150 L ${wx + 4} -150 Z`} fill="#F2A541" opacity={0.85} />
        <path d={`M ${wx + 36} -176 L ${wx + 60} -176 L ${wx + 60} -150 L ${wx + 36} -150 Z`} fill="#F2A541" opacity={0.85} />
      </g>
    ))}
    {/* teras */}
    <rect x={-70} y={0} width={140} height={16} rx={4} fill="#C9B18C" stroke="#3A2415" strokeWidth={3} />
    {/* tanaman pot */}
    <path d="M -128 -6 L -118 -34 L -98 -34 L -88 -6 Z" fill="#C96F4A" />
    <circle cx={-108} cy={-48} r={16} fill="#5E9B4D" />
    <circle cx={-96} cy={-56} r={12} fill="#6FAE5C" />
  </g>
);

/* ---------- pohon 2D ---------- */
const Tree2D: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -16 0 L -10 -120 L 10 -120 L 16 0 Z" fill="#7A5230" />
    <circle cx={0} cy={-150} r={62} fill="#5E9B4D" />
    <circle cx={-48} cy={-118} r={44} fill="#6FAE5C" />
    <circle cx={48} cy={-118} r={44} fill="#548C44" />
    <circle cx={-20} cy={-178} r={34} fill="#7CBE6A" />
  </g>
);

/* ---------- gerobak 2D ---------- */
const Cart2D: React.FC<{ x: number; y: number; wheelRot: number }> = ({ x, y, wheelRot }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* roda */}
    <g transform={`translate(-95 0) rotate(${wheelRot})`}>
      <circle r={42} fill="#8A5A33" stroke="#3A2415" strokeWidth={5} />
      <circle r={14} fill="#D9B380" stroke="#3A2415" strokeWidth={3} />
      {[0, 60, 120].map((a) => (
        <line key={a} x1={-40} y1={0} x2={40} y2={0} stroke="#3A2415" strokeWidth={4} transform={`rotate(${a})`} />
      ))}
    </g>
    {/* bak kayu */}
    <rect x={-140} y={-120} width={280} height={92} rx={10} fill="#A97A4A" stroke="#3A2415" strokeWidth={4} />
    <line x1={-140} y1={-89} x2={140} y2={-89} stroke="#3A2415" strokeWidth={3} opacity={0.5} />
    <line x1={-140} y1={-58} x2={140} y2={-58} stroke="#3A2415" strokeWidth={3} opacity={0.5} />
    {/* botol + karung */}
    <rect x={-110} y={-168} width={26} height={52} rx={10} fill="#7FC4C9" stroke="#2E5E4E" strokeWidth={3} />
    <rect x={-72} y={-160} width={26} height={44} rx={10} fill="#9AD18A" stroke="#2E5E4E" strokeWidth={3} />
    <rect x={-34} y={-170} width={26} height={54} rx={10} fill="#E8E0C8" stroke="#2E5E4E" strokeWidth={3} />
    <path d="M 30 -120 Q 60 -172 110 -168 Q 140 -140 128 -120 Z" fill="#C9B18C" stroke="#3A2415" strokeWidth={3.5} />
    {/* gagang (ke belakang, ke tangan pendorong) */}
    <line x1={-140} y1={-60} x2={-190} y2={-290} stroke="#6B4A2B" strokeWidth={9} strokeLinecap="round" />
  </g>
);

/* ---------- komposisi utama ---------- */
export const BedulTest2DV2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS; // detik

  // kamera 2D V2: slow push-in 1.00 -> 1.07 + pan halus, SMOOTHERSTEP —
  // turunan nol di awal dan akhir, tidak ada snap.
  const camT = smootherstep(frame / 300);
  const camScale = lerp(1.0, 1.07, camT);
  const camX = lerp(0, -18, camT);

  // parallax tracking: latar bergerak ke kiri seolah kamera mengikuti pejalan
  const bgShift = smootherstep(frame / 300) * -110;
  const fgShift = smootherstep(frame / 300) * -210;

  // walk cycle V2: fase = integral laju langkah (bukan frame * konstanta),
  // supaya laju bisa berubah halus (Bedul mempercepat di akhir) tanpa lompat.
  // laju dasar 0.16 rad/frame; Bedul naik ke 0.26 rad/frame di 8.3-9.2 dtk.
  const walkRate = (f: number, fast: boolean) => {
    if (!fast) return 0.16 * f;
    const extra = (ff: number) => {
      const a = 249; // 8.3 dtk
      const b = 276; // 9.2 dtk
      if (ff <= a) return 0;
      if (ff >= b) return 0.10 * (b - a) + 0.10 * (ff - b);
      const u = (ff - a) / (b - a);
      return 0.10 * (b - a) * (3 * u * u - 2 * u * u * u);
    };
    return 0.16 * f + extra(f);
  };
  const phase = walkRate(frame, false);
  const bedulPhase = walkRate(frame, true);
  // roda gerobak: putaran mengikuti langkah Bapak + goyang sekunder (lag 3 frame)
  const wheelRot = frame * 2.2;
  const cartBob = Math.sin(phase - 0.5) * 2.5;

  // awan melayang pelan
  const cloudX = frame * 0.12;

  // ekspresi Bedul V2: mood di-BLEND 15 frame di tiap perubahan kata
  // (malu 0 -> menjauh 1 di 2.12 dtk, kembali ke malu di 6.84 dtk), bukan
  // ganti mendadak. Head tilt + arah pandang ikut di-blend dengan kurva sama.
  const blendAt = (tEdge: number, span = 0.5) => smootherstep((t - (tEdge - span / 2)) / span);
  const moodToAway = blendAt(2.12);
  const moodBack = blendAt(6.84);
  const bedulMood = moodToAway * (1 - moodBack);
  const bedulExpr: Expr = "ashamed";
  const bedulHeadTilt = lerp(lerp(14, 10, moodToAway), 16, moodBack);
  const bedulLookX = lerp(-1, 1, blendAt(5.42));
  const bedulLookY = 1;
  // Anticipation sebelum Bedul mempercepat langkah (8.3 dtk): 7.9-8.3 dtk
  // dia menunduk + berjongkok sedikit (squash), baru mendorong ke depan.
  const anticipation = smootherstep((t - 7.9) / 0.4) * (1 - smootherstep((t - 8.3) / 0.3));
  const bedulGapEased = 46 * smootherstep((frame - 249) / 51);

  // teman muncul saat kata "teman" (7.38 dtk = frame 221): easeOutBack
  // ringan (overshoot kecil, settle) selama 12 frame — bukan pop mendadak.
  const friendIn = easeOutBack((frame - 221) / 12);
  const friendScale = 0.6 + 0.4 * friendIn;
  const friendBounce = frame >= 221 ? Math.abs(Math.sin((frame - 221) * 0.28)) * 10 * (1 - smootherstep((frame - 221) / 30)) : 0;
  const haHaOp = smootherstep((t - 7.4) / 0.2) * (1 - smootherstep((t - 8.5) / 0.2));

  // caption: chunk aktif + kata aktif kuning
  const activeChunk = CHUNKS.find((c) => t >= c[0].s - 0.05 && t <= c[c.length - 1].e + 0.18);
  const activeWord = activeChunk?.find((w) => t >= w.s - 0.03 && t <= w.e + 0.05);

  return (
    <AbsoluteFill style={{ background: "#FFE3B3" }}>
      <Audio src={staticFile("audio/bedul-test2d/mix_v2.mp3")} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE9BE" />
            <stop offset="45%" stopColor="#F7C98F" />
            <stop offset="100%" stopColor="#BFE3F2" />
          </linearGradient>
        </defs>
        {/* kamera 2D: push-in di sekitar TENGAH frame (bukan pojok 0,0) */}
        <g transform={`translate(${540 + camX} 960) scale(${camScale}) translate(-540 -960)`}>
          {/* langit sore */}
          <rect x={-80} y={-60} width={1240} height={1560} fill="url(#sky)" />
          <circle cx={860} cy={330} r={118} fill="#FFD66B" opacity={0.95} />
          <circle cx={860} cy={330} r={150} fill="#FFD66B" opacity={0.25} />
          {/* burung */}
          <path d="M 300 260 Q 312 248 324 260 Q 336 248 348 260" stroke="#4A3A28" strokeWidth={5} fill="none" strokeLinecap="round" transform={`translate(${frame * 0.5} 0)`} />
          <path d="M 420 320 Q 430 310 440 320 Q 450 310 460 320" stroke="#4A3A28" strokeWidth={4.5} fill="none" strokeLinecap="round" transform={`translate(${frame * 0.4} 0)`} />
          {/* awan */}
          <g transform={`translate(${cloudX * 0.6} 0)`} opacity={0.95}>
            <ellipse cx={220} cy={180} rx={90} ry={30} fill="#FFF6E6" />
            <ellipse cx={280} cy={160} rx={70} ry={28} fill="#FFF6E6" />
          </g>
          <g transform={`translate(${-cloudX * 0.4} 0)`} opacity={0.9}>
            <ellipse cx={760} cy={120} rx={80} ry={26} fill="#FFF6E6" />
            <ellipse cx={820} cy={102} rx={58} ry={24} fill="#FFF6E6" />
          </g>

          {/* menara masjid + kubah (mengisi langit kiri) */}
          <g transform={`translate(${bgShift * 0.7} 0)`} opacity={0.92}>
            <rect x={52} y={820} width={44} height={600} rx={6} fill="#E8D9B0" stroke="#3A2415" strokeWidth={3.5} />
            <rect x={44} y={880} width={60} height={14} rx={6} fill="#C9A86A" stroke="#3A2415" strokeWidth={3} />
            <rect x={44} y={1080} width={60} height={14} rx={6} fill="#C9A86A" stroke="#3A2415" strokeWidth={3} />
            <path d="M 46 820 L 74 748 L 102 820 Z" fill="#5E8C6A" stroke="#3A2415" strokeWidth={3.5} />
            <circle cx={74} cy={740} r={7} fill="#FFD66B" />
          </g>
          {/* layang-layang */}
          <g transform={`translate(${620 + frame * 0.25} ${520 + Math.sin(frame * 0.05) * 14}) rotate(18)`}>
            <path d="M 0 -34 L 26 0 L 0 34 L -26 0 Z" fill="#E87A6B" stroke="#3A2415" strokeWidth={3} />
            <line x1={0} y1={-34} x2={0} y2={34} stroke="#3A2415" strokeWidth={2.5} />
            <line x1={-26} y1={0} x2={26} y2={0} stroke="#3A2415" strokeWidth={2.5} />
            <path d="M 0 34 Q 10 90 -6 150" stroke="#3A2415" strokeWidth={2.5} fill="none" />
            <path d="M 4 70 L 16 78 L 4 86 Z" fill="#F2D06B" />
            <path d="M -2 110 L 10 118 L -2 126 Z" fill="#F2D06B" />
          </g>
          {/* palem tinggi (mengisi langit kanan): 6 pelepah berbeda arah */}
          <g transform={`translate(${bgShift * 0.7} 0)`}>
            <path d="M 1020 1420 Q 1000 1150 1030 900 L 1052 900 Q 1030 1150 1052 1420 Z" fill="#8A6A42" />
            <path d="M 1040 905 Q 960 800 880 820 Q 960 860 1040 905 Z" fill="#5E9B4D" />
            <path d="M 1040 905 Q 990 780 930 760 Q 1000 830 1040 905 Z" fill="#6FAE5C" />
            <path d="M 1040 905 Q 1030 770 1010 720 Q 1050 800 1040 905 Z" fill="#548C44" />
            <path d="M 1040 905 Q 1100 790 1160 780 Q 1100 850 1040 905 Z" fill="#6FAE5C" />
            <path d="M 1040 905 Q 1120 830 1190 860 Q 1110 880 1040 905 Z" fill="#5E9B4D" />
            <path d="M 1040 905 Q 1070 780 1100 730 Q 1080 820 1040 905 Z" fill="#7CBE6A" />
          </g>

          {/* latar jauh: bukit + rumah + pohon (parallax lambat) */}
          <g transform={`translate(${bgShift} 0)`}>
            <path d="M -80 1500 Q 240 1280 540 1450 Q 820 1290 1160 1500 L 1160 1560 L -80 1560 Z" fill="#8FBC6E" />
            <path d="M -80 1500 Q 300 1360 640 1470 Q 900 1380 1160 1500 L 1160 1560 L -80 1560 Z" fill="#7CB85C" />
            <House2D x={150} y={1420} s={0.95} wall="#F2D8A7" roof="#C96F4A" door="#7A5230" />
            <House2D x={930} y={1400} s={0.85} wall="#F7E8C8" roof="#B85C3E" door="#5E7A4A" />
            <Tree2D x={470} y={1420} s={1.0} />
            <Tree2D x={700} y={1430} s={0.8} />
            {/* pagar */}
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x={-40 + i * 100} y={1408} width={12} height={52} rx={4} fill="#A97A4A" stroke="#3A2415" strokeWidth={2.5} />
            ))}
            <rect x={-40} y={1422} width={1180} height={10} rx={5} fill="#A97A4A" stroke="#3A2415" strokeWidth={2.5} />
          </g>

          {/* jalan */}
          <rect x={-80} y={1460} width={1240} height={190} fill="#D9C49A" />
          <rect x={-80} y={1460} width={1240} height={14} fill="#C9B18C" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={((i * 180 + bgShift * 1.4) % 1440) - 180} y={1548} width={90} height={12} rx={6} fill="#FFF3D6" opacity={0.85} />
          ))}

          {/* gerobak di DEPAN Bapak (didorong ke kanan) + Bapak + Bedul di belakang */}
          <g transform={`translate(0 ${cartBob})`}>
            <Cart2D x={750} y={1500} wheelRot={wheelRot} />
          </g>
          <Person2D
            x={470} y={1500} scale={0.92} skin="#E8B98A" hair="#3A2A1A" shirt="#8A8F96" pants="#6B4A2B" shoes="#4A3220"
            hairStyle="flatCap" expr="tired" phase={phase} walkAmp={12} bobAmp={4}
            headTilt={8} lookX={1} lookY={0} moustache pushCart
          />
          {/* Bedul V2: langkah kecil, fase mempercepat, anticipation squash, mood blend */}
          <g transform={`translate(${300 + bedulGapEased} ${anticipation * 8}) scale(${1 - anticipation * 0.03} ${1 + anticipation * 0.02})`}>
          <Person2D
            x={0} y={1500} scale={0.95} skin="#F2C79B" hair="#1E130C" shirt="#2E7D6B" pants="#3A3F4A" shoes="#2A2A2A"
            hairStyle="capBack" expr={bedulExpr} mood={bedulMood} phase={bedulPhase + 1.2} walkAmp={12} bobAmp={4}
            headTilt={bedulHeadTilt} lookX={bedulLookX} lookY={bedulLookY}
          />
          </g>

          {/* teman (kanan, muncul saat "teman") */}
          {friendIn > 0 && (
            <g transform={`translate(905 1500) scale(${friendScale}) translate(-905 -1500)`} opacity={friendIn}>
            <g transform={`translate(0 ${-friendBounce})`}>
              <Person2D
                x={825} y={1500} scale={0.9} skin="#F2C79B" hair="#1E130C" shirt="#D94F3D" pants="#2E4A6B" shoes="#2A2A2A"
                hairStyle="spiky" expr="laugh" phase={phase + 2.4} walkAmp={3} bobAmp={5}
                headTilt={-8} lookX={-1} lookY={0} pointing
              />
              <Person2D
                x={965} y={1500} scale={0.88} skin="#E8B98A" hair="#4A2F1B" shirt="#E8B93C" pants="#4A3A28" shoes="#2A2A2A"
                hairStyle="short" expr="laugh" phase={phase + 3.1} walkAmp={3} bobAmp={5}
                headTilt={-10} lookX={-1} lookY={0} bellyHand
              />
              {/* "HA HA" */}
              <g opacity={haHaOp}>
                <text x={905} y={1010} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontSize={44} fontWeight={900} fill="#FFF" stroke="#1E130C" strokeWidth={7} paintOrder="stroke">
                  HA HA
                </text>
              </g>
            </g>
            </g>
          )}

          {/* rumput depan (parallax cepat) */}
          <g transform={`translate(${fgShift} 0)`}>
            <rect x={-260} y={1650} width={1600} height={330} fill="#6FAE5C" />
            {Array.from({ length: 16 }).map((_, i) => (
              <path key={i} d={`M ${-200 + i * 95} 1680 L ${-188 + i * 95} 1636 L ${-176 + i * 95} 1680 Z`} fill="#548C44" />
            ))}
            {[
              [120, 1750, "#E87A6B"], [260, 1790, "#F2D06B"], [880, 1740, "#E87A6B"], [1020, 1800, "#FFF3D6"],
            ].map(([fx, fy, fc], i) => (
              <g key={i}>
                <circle cx={fx as number} cy={(fy as number) - 14} r={9} fill={fc as string} />
                <circle cx={(fx as number) - 9} cy={fy as number} r={9} fill={fc as string} />
                <circle cx={(fx as number) + 9} cy={fy as number} r={9} fill={fc as string} />
                <circle cx={fx as number} cy={fy as number} r={8} fill="#FFD66B" />
              </g>
            ))}
          </g>

          {/* caption 1-3 kata */}
          {activeChunk && (
            <text
              x={540} y={1760} textAnchor="middle" fontFamily="Arial Black, sans-serif"
              fontSize={64} fontWeight={900} fill="#FFF" stroke="#111" strokeWidth={12}
              paintOrder="stroke" strokeLinejoin="round"
            >
              {activeChunk.map((w, i) => (
                <tspan key={w.w + i} fill={activeWord === w ? "#FFD93B" : "#FFFFFF"} dx={i === 0 ? 0 : 22}>
                  {w.w}
                </tspan>
              ))}
            </text>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
