import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";

/**
 * =====================================================================
 * BUDI PECINTA KOPI HITAM — stickman story short (32,5 dtk, 975f)
 * Format skill stickman-story-short. Remotion 2D murni (SVG/div),
 * tanpa Three.js, tanpa fal.ai / Veo / biaya apa pun ($0).
 *
 * Naskah SUDAH DISETUJUI user (jangan diubah):
 *   s1 "Budi pecinta kopi hitam sejati. Pahit, panas, tanpa gula."
 *   s2 "Suatu pagi, stok kopinya habis. Warung masih tutup, dompet
 *       tinggal receh."
 *   s3 "Dia ingat ampas kopi kemarin masih di saringan. Dia seduh
 *       ulang, pelan-pelan."
 *   s4 "Ternyata rasanya tetap pahit, tetap nikmat. Seruputan
 *       pertama hari itu."
 *   s5 "Buat pecinta kopi hitam, yang penting bukan kopinya yang
 *       mahal, tapi ritual paginya."
 * VO: public/audio/stickman-kopi/vo.mp3 (suara D, 32,09 dtk) — span:
 *   p0 0–167f | p1 182–360f | p2 375–564f | p3 579–749f | p4 764–963f
 * BGM: public/audio/gorengan/bgm.mp3, volume 0,25, endAt 975f.
 * Shot: s1 0–181 | s2 182–374 | s3 375–578 | s4 579–763 | s5 764–974.
 * Transisi: crossfade HANYA fade-in (12f) di atas scene lama.
 * Caption: max 3 kata, kata aktif kuning, timing proporsional panjang
 * kata di dalam span VO tiap part.
 *
 * Pelajaran dari episode 1 & 2 (jangan diulangi):
 * - Kaki HARUS menapak lantai (ep2 s4 Budi sempat melayang ~100px).
 * - Lengan jangan terlalu panjang/kaku (ep2 s2 lengan ke HP).
 * - Prop jangan menempel di kepala sampai kebaca seperti halo
 *   (ep2 s3 tutup panci di atas kepala).
 * - Pose memeluk/duduk harus jelas (ep1 s5 selimut kebaca dinding).
 * - Scene gelap butuh halo cahaya (ep1 s3 lengan kontras rendah) —
 *   episode ini semua scene pagi/terang, jadi kontras aman.
 * Detail desain + beat table: src/stickman-kopi/README.md
 * =====================================================================
 */

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const INK = "#111111";
const SANS = "'Arial Rounded MT Bold', 'Helvetica Rounded', Arial, sans-serif";

/* ------------------------------ Budi: kepala ------------------------------ */
type Expr = "neutral" | "stunned" | "confused" | "determined" | "happy" | "sad";

const BROWS: Record<Expr, [string, string]> = {
  neutral: ["M -52 -12 L -14 -16", "M 14 -16 L 52 -12"],
  stunned: ["M -52 -22 L -14 -26", "M 14 -26 L 52 -22"],
  confused: ["M -52 -24 L -14 -28", "M 14 -8 L 52 -14"],
  determined: ["M -52 -8 L -12 -20", "M 12 -20 L 52 -8"],
  happy: ["M -52 -20 Q -33 -28 -14 -22", "M 14 -22 Q 33 -28 52 -20"],
  sad: ["M -52 -18 L -14 -6", "M 14 -6 L 52 -18"],
};

const BudiHead: React.FC<{
  x: number;
  y: number;
  tilt?: number;
  lookX?: number;
  lookY?: number;
  blink?: boolean;
  expr?: Expr;
}> = ({ x, y, tilt = 0, lookX = 0, lookY = 0, blink = false, expr = "neutral" }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    {/* kepala bulat putih outline hitam tebal */}
    <circle r={78} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
    {/* beanie merah — menutupi atas kepala saja, wajah putih tetap lega */}
    <path d="M -78 -20 A 78 78 0 0 1 78 -20 Z" fill="#E63946" stroke={INK} strokeWidth={5} />
    <line x1={-40} y1={-62} x2={-40} y2={-36} stroke="#B91C1C" strokeWidth={4} strokeLinecap="round" />
    <line x1={0} y1={-74} x2={0} y2={-38} stroke="#B91C1C" strokeWidth={4} strokeLinecap="round" />
    <line x1={40} y1={-62} x2={40} y2={-36} stroke="#B91C1C" strokeWidth={4} strokeLinecap="round" />
    <rect x={-80} y={-28} width={160} height={26} rx={13} fill="#C1121F" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-84} r={15} fill="#E63946" stroke={INK} strokeWidth={4} />
    {/* mata */}
    <g transform={`translate(${lookX} ${lookY})`}>
      {expr === "happy" ? (
        <>
          <path d="M -40 24 Q -30 12 -20 24" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M 20 24 Q 30 12 40 24" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={-30} cy={22} rx={8} ry={blink ? 1.5 : 8} fill={INK} />
          <ellipse cx={30} cy={22} rx={8} ry={blink ? 1.5 : 8} fill={INK} />
        </>
      )}
    </g>
    {/* alis tebal ekspresif */}
    {BROWS[expr].map((d, i) => (
      <path key={i} d={d} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    ))}
    {/* mulut garis kecil */}
    {expr === "stunned" ? (
      <circle cx={0} cy={58} r={9} fill={INK} />
    ) : expr === "happy" ? (
      <path d="M -20 52 Q 0 74 20 52" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    ) : expr === "sad" ? (
      <path d="M -16 66 Q 0 52 16 66" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ) : expr === "confused" ? (
      <path d="M -12 62 Q 0 54 12 62" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ) : (
      <line x1={-14} y1={56} x2={14} y2={56} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    )}
  </g>
);

/* Syal kuning kecil — menempel di leher, bentuk TETAP (tidak melayang). */
const Scarf: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-48} y={-14} width={96} height={28} rx={14} fill="#FFC300" stroke={INK} strokeWidth={4.5} />
    <circle cx={30} cy={2} r={12} fill="#F0B429" stroke={INK} strokeWidth={4} />
    <rect x={22} y={10} width={20} height={18} rx={8} fill="#FFC300" stroke={INK} strokeWidth={4} />
  </g>
);

const Limb: React.FC<{ x1: number; y1: number; x2: number; y2: number; x3?: number; y3?: number }> = ({
  x1, y1, x2, y2, x3, y3,
}) => (
  <>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {x3 !== undefined && y3 !== undefined && (
      <line x1={x2} y1={y2} x2={x3} y2={y3} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    )}
  </>
);

/* ------------------------------ scene wrapper ------------------------------ */
/* Fade-in 12 frame di atas scene lama; scene lama TIDAK di-fade-out. */
const Scene: React.FC<{
  frame: number;
  start: number;
  zoom: number;
  duration: number;
  fadeIn?: boolean;
  children: React.ReactNode;
}> = ({ frame, start, zoom, duration, fadeIn = true, children }) => {
  const local = frame - start;
  const opacity = fadeIn ? clamp01(local / 12) : 1;
  const scale = 1 + (zoom - 1) * smooth(local / Math.max(1, duration));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "50% 62%",
      }}
    >
      {children}
    </div>
  );
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
    {children}
  </svg>
);

/* Halo cahaya lembut — penjamin kontras. */
const Halo: React.FC<{ x: number; y: number; r: number; color: string; opacity: number; id: string }> = ({
  x, y, r, color, opacity, id,
}) => (
  <>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={opacity} />
        <stop offset="60%" stopColor={color} stopOpacity={opacity * 0.45} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </>
);

/* ------------------------------ prop kopi (SELALU sama bentuknya) ------------------------------ */
/* Cangkir kopi hitam — prop utama. Badan hitam, kopi coklat gelap di dalam,
   gagang di kanan. Jangan pernah digambar beda. */
const CoffeeCup: React.FC<{ x: number; y: number; tilt?: number; scale?: number }> = ({
  x, y, tilt = 0, scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
    <path d="M -34 -26 L -28 22 Q -26 34 0 34 Q 26 34 28 22 L 34 -26 Z" fill="#1F1F1F" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-26} rx={34} ry={9} fill="#3E2723" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-26} rx={22} ry={5} fill="#2B1A12" />
    <path d="M 34 -18 Q 58 -18 58 -2 Q 58 14 34 12" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <line x1={-34} y1={-26} x2={34} y2={-26} stroke={INK} strokeWidth={3} />
  </g>
);

/* Uap kopi: 3 gumpalan putih naik bergantian — SELALU di atas cangkir/saringan. */
const Steam: React.FC<{ x: number; y: number; frame: number; scale?: number }> = ({ x, y, frame, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={0.85}>
    {[0, 1, 2].map((i) => {
      const cyc = ((frame / 26 + i / 3) % 1);
      const yy = -cyc * 58;
      const xx = Math.sin(cyc * Math.PI * 2 + i * 2.1) * 7;
      const op = 0.85 * (1 - cyc);
      const r = 7 + cyc * 9;
      return <circle key={i} cx={xx + (i - 1) * 14} cy={yy} r={r} fill="#FFFFFF" opacity={op} />;
    })}
  </g>
);

/* Toples kopi kaca — tutup merah, biji kopi coklat di dalam.
   `empty`: tanpa biji, kaca bening (stok habis). */
const CoffeeJar: React.FC<{ x: number; y: number; tilt?: number; scale?: number; empty?: boolean }> = ({
  x, y, tilt = 0, scale = 1, empty = false,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
    <rect x={-34} y={-64} width={68} height={128} rx={12} fill="#EDE8DC" stroke={INK} strokeWidth={4} opacity={empty ? 0.55 : 0.92} />
    <rect x={-34} y={-64} width={68} height={128} rx={12} fill="#FFFFFF" opacity={0.25} />
    {!empty && (
      <>
        <ellipse cx={-12} cy={-30} rx={12} ry={8} fill="#3E2723" stroke={INK} strokeWidth={2} />
        <ellipse cx={14} cy={-12} rx={12} ry={8} fill="#3E2723" stroke={INK} strokeWidth={2} />
        <ellipse cx={-10} cy={8} rx={12} ry={8} fill="#3E2723" stroke={INK} strokeWidth={2} />
        <ellipse cx={12} cy={26} rx={12} ry={8} fill="#3E2723" stroke={INK} strokeWidth={2} />
        <ellipse cx={-12} cy={42} rx={12} ry={8} fill="#3E2723" stroke={INK} strokeWidth={2} />
      </>
    )}
    <rect x={-38} y={-80} width={76} height={20} rx={8} fill="#C1121F" stroke={INK} strokeWidth={3.5} />
  </g>
);

/* Saringan kopi (V60): corong di atas gelas, ampas coklat di dalam. */
const CoffeeFilter: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* gelas penampung */}
    <path d="M -30 -6 L -24 58 Q -22 68 0 68 Q 22 68 24 58 L 30 -6 Z" fill="#DCE9F5" stroke={INK} strokeWidth={4} opacity={0.95} />
    <rect x={-30} y={-6} width={60} height={10} rx={4} fill="#B7C9DC" stroke={INK} strokeWidth={3} />
    {/* corong saringan */}
    <path d="M -52 -66 L 52 -66 L 18 -8 L -18 -8 Z" fill="#FFFDF5" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-66} rx={52} ry={10} fill="#6B4423" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-66} rx={34} ry={6} fill="#3E2723" />
    {/* ampas kopi */}
    <circle cx={-14} cy={-66} r={6} fill="#2B1A12" />
    <circle cx={10} cy={-62} r={6} fill="#2B1A12" />
    <circle cx={2} cy={-68} r={5} fill="#2B1A12" />
    {/* kaki dudukan */}
    <line x1={-40} y1={-14} x2={-40} y2={-6} stroke={INK} strokeWidth={4} />
    <line x1={40} y1={-14} x2={40} y2={-6} stroke={INK} strokeWidth={4} />
  </g>
);

/* Teko air panas logam — badan, cerat ke kiri-bawah, gagang kanan. */
const Kettle: React.FC<{ x: number; y: number; tilt?: number; scale?: number }> = ({
  x, y, tilt = 0, scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
    <path d="M -52 -10 L -78 34 L -62 40 L -40 8 Z" fill="#9CA3AF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={62} ry={52} fill="#C9CDD3" stroke={INK} strokeWidth={4.5} />
    <ellipse cx={-16} cy={-14} rx={28} ry={10} fill="#FFFFFF" opacity={0.7} />
    <path d="M 58 -26 Q 84 -6 76 26 Q 70 44 56 40" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <rect x={-14} y={-64} width={28} height={16} rx={8} fill={INK} />
    <circle cx={0} cy={-66} r={7} fill="#E63946" stroke={INK} strokeWidth={3} />
  </g>
);

/* Bangku kayu teras — dudukan + sandaran berslat + kaki. */
const Bench: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-150} y={-210} width={16} height={210} rx={7} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={134} y={-210} width={16} height={210} rx={7} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={-150} y={-210} width={300} height={20} rx={9} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-150} y={-148} width={300} height={18} rx={9} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-150} y={-86} width={300} height={18} rx={9} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-164} y={-8} width={328} height={26} rx={10} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
    <rect x={-140} y={18} width={20} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={120} y={18} width={20} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <line x1={-140} y1={110} x2={140} y2={110} stroke="#6B4423" strokeWidth={4} />
  </g>
);

/* Meja dapur: papan atas + kaki + laci bergaris. */
const Table: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 560 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={0} width={w} height={26} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
    <line x1={-w / 2 + 14} y1={10} x2={w / 2 - 14} y2={10} stroke="#8A5A2E" strokeWidth={2.5} />
    <rect x={-w / 2 + 24} y={26} width={26} height={170} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={w / 2 - 50} y={26} width={26} height={170} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={-w / 2 + 60} y={40} width={w - 120} height={52} rx={6} fill="#C08A52" stroke="#6B4423" strokeWidth={3} />
    <circle cx={0} cy={66} r={7} fill="#6B4423" />
  </g>
);

/* Matahari pagi + sinar. */
const Sun: React.FC<{ x: number; y: number; r?: number; frame: number }> = ({ x, y, r = 92, frame }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 46} fill="#FFD98A" opacity={0.35} />
    <circle r={r + 18} fill="#FFD98A" opacity={0.5} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4 + frame / 240;
      const x1 = Math.cos(a) * (r + 26);
      const y1 = Math.sin(a) * (r + 26);
      const x2 = Math.cos(a) * (r + 58);
      const y2 = Math.sin(a) * (r + 58);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFB703" strokeWidth={9} strokeLinecap="round" />;
    })}
    <circle r={r} fill="#FFC93C" stroke="#E8A100" strokeWidth={5} />
    <circle cx={-28} cy={-20} r={16} fill="#FFE066" opacity={0.8} />
  </g>
);

/* Burung pagi — 3 garis "v" melayang pelan. */
const Birds: React.FC<{ frame: number; yBase?: number }> = ({ frame, yBase = 320 }) => (
  <g stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.75}>
    {[0, 1, 2].map((i) => {
      const x = 180 + i * 260 + ((frame * 0.9 + i * 120) % 200) - 100;
      const y = yBase + i * 70 + Math.sin(frame / 18 + i * 2) * 10;
      const flap = Math.sin(frame / 6 + i * 2.4) * 7;
      return (
        <path key={i} d={`M ${x - 18} ${y + flap} Q ${x} ${y - 10} ${x + 18} ${y + flap}`} />
      );
    })}
  </g>
);

/* Pot tanaman di teras. */
const PlantPot: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M -52 -60 L 52 -60 L 40 30 L -40 30 Z" fill="#C05621" stroke={INK} strokeWidth={4} />
    <rect x={-58} y={-72} width={116} height={16} rx={6} fill="#E76F51" stroke={INK} strokeWidth={3.5} />
    <path d="M 0 -72 Q -46 -130 -70 -190" fill="none" stroke="#2A9D8F" strokeWidth={9} strokeLinecap="round" />
    <path d="M 0 -72 Q 10 -140 44 -196" fill="none" stroke="#2A9D8F" strokeWidth={9} strokeLinecap="round" />
    <path d="M 0 -72 Q 0 -150 0 -210" fill="none" stroke="#2A9D8F" strokeWidth={9} strokeLinecap="round" />
    <ellipse cx={-62} cy={-180} rx={30} ry={14} fill="#2A9D8F" stroke={INK} strokeWidth={3} transform="rotate(-38 -62 -180)" />
    <ellipse cx={38} cy={-186} rx={30} ry={14} fill="#2A9D8F" stroke={INK} strokeWidth={3} transform="rotate(38 38 -186)" />
    <ellipse cx={0} cy={-200} rx={28} ry={13} fill="#57CC99" stroke={INK} strokeWidth={3} />
  </g>
);

/* Lantai kayu teras — papan berserat (bukan elips datar). */
const WoodFloor: React.FC<{ y?: number }> = ({ y = 1300 }) => (
  <g>
    <rect y={y} width={1080} height={620} fill="#C08A52" />
    {[0, 1, 2, 3, 4].map((i) => {
      const yy = y + 20 + i * 120;
      return (
        <g key={i}>
          <line x1={0} y1={yy} x2={1080} y2={yy} stroke="#8A5A2E" strokeWidth={4} />
          <path d={`M 60 ${yy + 44} Q 360 ${yy + 34} 660 ${yy + 46} T 1020 ${yy + 42}`} fill="none" stroke="#8A5A2E" strokeWidth={3} opacity={0.6} />
          <path d={`M 120 ${yy + 82} Q 480 ${yy + 74} 840 ${yy + 84} T 1000 ${yy + 80}`} fill="none" stroke="#8A5A2E" strokeWidth={2.5} opacity={0.45} />
        </g>
      );
    })}
  </g>
);

/* ------------------------------ s1: teras pagi, duduk + cangkir + uap ------------------------------ */
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 46 && f <= 50) || (f >= 132 && f <= 136);
  /* seruput kecil: cangkir naik ke mulut f 80–130 */
  const sip = smooth((f - 80) / 22) * (1 - smooth((f - 130) / 22));
  const cupY = -14 * sip;
  const cupTilt = -10 * sip;
  const breathe = Math.sin(f / 26) * 3;
  return (
    <Stage>
      <defs>
        <linearGradient id="s1Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE3B3" />
          <stop offset="55%" stopColor="#FFC98A" />
          <stop offset="100%" stopColor="#FF9E6B" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#s1Sky)" />
      <Sun x={856} y={300} r={88} frame={f} />
      <Birds frame={f} yBase={300} />
      {/* awan pagi tipis */}
      <g fill="#FFFFFF" opacity={0.85}>
        <ellipse cx={240} cy={220} rx={110} ry={26} />
        <ellipse cx={300} cy={200} rx={80} ry={24} />
        <ellipse cx={620} cy={150} rx={90} ry={22} />
      </g>
      {/* dinding rumah krem di kiri + pintu + jendela */}
      <rect x={0} y={380} width={340} height={920} fill="#F5E6C8" stroke="#D9C08A" strokeWidth={4} />
      <rect x={60} y={620} width={180} height={260} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={5} />
      <line x1={150} y1={620} x2={150} y2={880} stroke="#8A5A2E" strokeWidth={4} />
      <line x1={60} y1={750} x2={240} y2={750} stroke="#8A5A2E" strokeWidth={4} />
      <rect x={40} y={980} width={150} height={320} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={5} />
      <circle cx={168} cy={1140} r={8} fill="#FFD98A" stroke={INK} strokeWidth={3} />
      {/* pagar teras rendah di kanan */}
      <rect x={700} y={1180} width={380} height={120} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
      <line x1={700} y1={1220} x2={1080} y2={1220} stroke="#8A5A2E" strokeWidth={3} />
      <line x1={700} y1={1260} x2={1080} y2={1260} stroke="#8A5A2E" strokeWidth={3} />
      <WoodFloor />
      <PlantPot x={920} y={1420} scale={0.9} />
      <PlantPot x={120} y={1490} scale={0.7} />
      {/* halo hangat di belakang Budi */}
      <Halo x={470} y={1100} r={380} color="#FFD98A" opacity={0.35} id="s1halo" />
      {/* bangku teras */}
      <Bench x={470} y={1310} />
      {/* Budi DUDUK: pantat di dudukan (y~1300), kaki menapak lantai */}
      <g transform={`translate(0 ${breathe})`}>
        <Limb x1={470} y1={1108} x2={470} y2={1280} />
        <Limb x1={470} y1={1280} x2={560} y2={1300} x3={556} y3={1470} />
        <Limb x1={470} y1={1280} x2={388} y2={1300} x3={392} y3={1470} />
        {/* lengan KIRI di pangkuan */}
        <Limb x1={470} y1={1144} x2={420} y2={1220} x3={460} y3={1290} />
        {/* lengan KANAN ke cangkir di dekat mulut */}
        <Limb x1={470} y1={1144} x2={520} y2={1096} x3={566} y3={1052} />
        <g transform={`translate(0 ${cupY})`}>
          <CoffeeCup x={580} y={1036} tilt={cupTilt} />
          <Steam x={580} y={994} frame={f} />
        </g>
        <Scarf x={470} y={1114} />
        <BudiHead x={470} y={1024} tilt={-3} blink={blink} expr={f < 60 ? "neutral" : "happy"} />
      </g>
    </Stage>
  );
};

/* ------------------------------ s2: dapur, toples kosong ------------------------------ */
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const slump = smooth((f - 110) / 20);
  const headY = 828 + 16 * slump;
  const expr: Expr = f < 110 ? "confused" : "sad";
  /* toples diangkat lalu dimiringkan — menunjukkan kosong */
  const jarTilt = -8 - 34 * smooth((f - 40) / 40);
  const jarY = 1010 - 12 * smooth((f - 40) / 40);
  const blink = (f >= 60 && f <= 64) || (f >= 150 && f <= 154);
  return (
    <Stage>
      <defs>
        <linearGradient id="s2Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5E6C8" />
          <stop offset="100%" stopColor="#E8D3A8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#s2Wall)" />
      {/* jendela: jalan + warung tutup (roller shutter turun, tanpa tulisan) */}
      <g>
        <rect x={700} y={280} width={300} height={360} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={6} />
        <rect x={712} y={292} width={276} height={336} fill="#8FC7DE" />
        <Sun x={940} y={380} r={34} frame={f} />
        <rect x={730} y={470} width={240} height={150} fill="#9CA3AF" stroke="#6B7280" strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={730} y1={494 + i * 24} x2={970} y2={494 + i * 24} stroke="#6B7280" strokeWidth={3} />
        ))}
        <rect x={740} y={540} width={220} height={70} fill="#6B7280" stroke="#4B5563" strokeWidth={3} />
        <line x1={850} y1={280} x2={850} y2={640} stroke="#8A5A2E" strokeWidth={5} />
        <line x1={700} y1={460} x2={1000} y2={460} stroke="#8A5A2E" strokeWidth={5} />
      </g>
      {/* rak dapur: toples kerupuk + gula */}
      <g transform="translate(240 520)">
        <rect x={-170} y={0} width={340} height={16} rx={4} fill="#6B4423" stroke="#4A2E15" strokeWidth={3} />
        <rect x={-150} y={-104} width={62} height={104} rx={10} fill="#D9C08A" stroke={INK} strokeWidth={3.5} />
        <rect x={-150} y={-118} width={62} height={16} rx={6} fill="#8B5E3C" stroke={INK} strokeWidth={3} />
        <ellipse cx={-119} cy={-70} rx={16} ry={10} fill="#F2D8A0" stroke={INK} strokeWidth={2.5} />
        <ellipse cx={-119} cy={-44} rx={16} ry={10} fill="#F2D8A0" stroke={INK} strokeWidth={2.5} />
        <rect x={-66} y={-92} width={58} height={92} rx={10} fill="#EDE8DC" stroke={INK} strokeWidth={3.5} />
        <rect x={-66} y={-106} width={58} height={16} rx={6} fill="#2A9D8F" stroke={INK} strokeWidth={3} />
        <circle cx={-37} cy={-58} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
        <circle cx={-37} cy={-32} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      </g>
      <WoodFloor />
      {/* meja dapur + receh + tutup toples */}
      <Table x={700} y={1180} w={520} />
      <g transform="translate(820 1168)">
        <circle cx={0} cy={0} r={13} fill="#FFD98A" stroke={INK} strokeWidth={3} />
        <circle cx={28} cy={6} r={13} fill="#FFD98A" stroke={INK} strokeWidth={3} />
        <circle cx={14} cy={-12} r={13} fill="#C9A227" stroke={INK} strokeWidth={3} />
      </g>
      <rect x={636} y={1152} width={56} height={16} rx={7} fill="#C1121F" stroke={INK} strokeWidth={3} />
      {/* halo pagi hangat di belakang Budi */}
      <Halo x={470} y={1060} r={380} color="#FFD98A" opacity={0.3} id="s2halo" />
      {/* Budi BERDIRI, kaki menapak lantai y 1294 */}
      <Limb x1={470} y1={912} x2={470} y2={1102} />
      <Limb x1={470} y1={1102} x2={418} y2={1294} />
      <Limb x1={470} y1={1102} x2={522} y2={1294} />
      {/* lengan KANAN memegang toples miring di depan dada */}
      <Limb x1={470} y1={948} x2={530} y2={980} x3={566} y3={1010} />
      {/* lengan KIRI menopang dari bawah */}
      <Limb x1={470} y1={948} x2={500} y2={1030} x3={540} y3={1072} />
      <CoffeeJar x={588} y={jarY} tilt={jarTilt} empty={true} />
      <Scarf x={470} y={918 + 16 * slump} />
      <BudiHead x={470} y={headY} tilt={6 * slump} blink={blink} expr={expr} />
    </Stage>
  );
};

/* ------------------------------ s3: seduh ulang ampas di saringan ------------------------------ */
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  /* teko mulai menuang f 40 — cerat miring, aliran air turun ke saringan */
  const pour = smooth((f - 40) / 30);
  const kettleTilt = -6 - 22 * pour;
  const kettleY = 830 - 10 * pour;
  const blink = (f >= 70 && f <= 74) || (f >= 160 && f <= 164);
  return (
    <Stage>
      <defs>
        <linearGradient id="s3Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5E6C8" />
          <stop offset="100%" stopColor="#E8D3A8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#s3Wall)" />
      {/* jendela pagi */}
      <g>
        <rect x={700} y={280} width={300} height={360} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={6} />
        <rect x={712} y={292} width={276} height={336} fill="#8FC7DE" />
        <Sun x={940} y={380} r={34} frame={f} />
        <rect x={730} y={470} width={240} height={150} fill="#9CA3AF" stroke="#6B7280" strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={730} y1={494 + i * 24} x2={970} y2={494 + i * 24} stroke="#6B7280" strokeWidth={3} />
        ))}
        <line x1={850} y1={280} x2={850} y2={640} stroke="#8A5A2E" strokeWidth={5} />
        <line x1={700} y1={460} x2={1000} y2={460} stroke="#8A5A2E" strokeWidth={5} />
      </g>
      {/* rak dapur */}
      <g transform="translate(240 520)">
        <rect x={-170} y={0} width={340} height={16} rx={4} fill="#6B4423" stroke="#4A2E15" strokeWidth={3} />
        <rect x={-150} y={-104} width={62} height={104} rx={10} fill="#D9C08A" stroke={INK} strokeWidth={3.5} />
        <rect x={-150} y={-118} width={62} height={16} rx={6} fill="#8B5E3C" stroke={INK} strokeWidth={3} />
        <ellipse cx={-119} cy={-70} rx={16} ry={10} fill="#F2D8A0" stroke={INK} strokeWidth={2.5} />
        <ellipse cx={-119} cy={-44} rx={16} ry={10} fill="#F2D8A0" stroke={INK} strokeWidth={2.5} />
        <rect x={-66} y={-92} width={58} height={92} rx={10} fill="#EDE8DC" stroke={INK} strokeWidth={3.5} />
        <rect x={-66} y={-106} width={58} height={16} rx={6} fill="#2A9D8F" stroke={INK} strokeWidth={3} />
        <circle cx={-37} cy={-58} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
        <circle cx={-37} cy={-32} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      </g>
      <WoodFloor />
      {/* meja dapur + saringan kopi di atasnya */}
      <Table x={700} y={1180} w={520} />
      <CoffeeFilter x={700} y={1120} />
      <Steam x={700} y={1040} frame={f} />
      {/* halo pagi hangat di belakang Budi */}
      <Halo x={470} y={1060} r={380} color="#FFD98A" opacity={0.3} id="s3halo" />
      {/* Budi BERDIRI, kaki menapak lantai y 1294 */}
      <Limb x1={470} y1={912} x2={470} y2={1102} />
      <Limb x1={470} y1={1102} x2={418} y2={1294} />
      <Limb x1={470} y1={1102} x2={522} y2={1294} />
      {/* lengan KANAN mengangkat teko — siku di tengah, tangan di teko */}
      <Limb x1={470} y1={948} x2={560} y2={900} x3={640} y3={856} />
      {/* lengan KIRI menunjuk/menahan saringan dari jauh, tidak menyentuh */}
      <Limb x1={470} y1={948} x2={540} y2={1010} x3={600} y3={1060} />
      <Kettle x={656} y={kettleY + 22} tilt={kettleTilt} />
      {/* aliran air dari cerat teko ke saringan — tetes bergerak turun */}
      {pour > 0.2 && (
        <g opacity={pour}>
          {[0, 1, 2].map((i) => {
            const cyc = ((f / 10 + i / 3) % 1);
            const sx = 578 + cyc * 102;
            const sy = 886 + cyc * 126;
            return <circle key={i} cx={sx} cy={sy} r={5} fill="#7FB8E8" opacity={0.9} />;
          })}
          <line x1={578} y1={886} x2={680} y2={1012} stroke="#7FB8E8" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
        </g>
      )}
      <Scarf x={470} y={918} />
      <BudiHead x={470} y={828} tilt={-3} blink={blink} expr="determined" />
    </Stage>
  );
};

/* ------------------------------ s4: teras, seruput pertama ------------------------------ */
const Scene4: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 50 && f <= 54) || (f >= 140 && f <= 144);
  /* seruput: cangkir naik ke mulut f 55–115, lalu turun pelan */
  const sip = smooth((f - 55) / 20) * (1 - smooth((f - 115) / 25));
  const cupY = -16 * sip;
  const cupTilt = -12 * sip;
  const breathe = Math.sin(f / 26) * 3;
  return (
    <Stage>
      <defs>
        <linearGradient id="s4Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF3D6" />
          <stop offset="55%" stopColor="#FFD9A0" />
          <stop offset="100%" stopColor="#FFB26B" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#s4Sky)" />
      <Sun x={856} y={240} r={96} frame={f} />
      <Birds frame={f} yBase={260} />
      <g fill="#FFFFFF" opacity={0.85}>
        <ellipse cx={240} cy={200} rx={110} ry={26} />
        <ellipse cx={300} cy={180} rx={80} ry={24} />
        <ellipse cx={620} cy={130} rx={90} ry={22} />
      </g>
      <rect x={0} y={380} width={340} height={920} fill="#F5E6C8" stroke="#D9C08A" strokeWidth={4} />
      <rect x={60} y={620} width={180} height={260} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={5} />
      <line x1={150} y1={620} x2={150} y2={880} stroke="#8A5A2E" strokeWidth={4} />
      <line x1={60} y1={750} x2={240} y2={750} stroke="#8A5A2E" strokeWidth={4} />
      <rect x={40} y={980} width={150} height={320} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={5} />
      <circle cx={168} cy={1140} r={8} fill="#FFD98A" stroke={INK} strokeWidth={3} />
      <rect x={700} y={1180} width={380} height={120} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
      <line x1={700} y1={1220} x2={1080} y2={1220} stroke="#8A5A2E" strokeWidth={3} />
      <line x1={700} y1={1260} x2={1080} y2={1260} stroke="#8A5A2E" strokeWidth={3} />
      <WoodFloor />
      <PlantPot x={920} y={1420} scale={0.9} />
      <PlantPot x={120} y={1490} scale={0.7} />
      <Halo x={470} y={1100} r={400} color="#FFE9A8" opacity={0.4} id="s4halo" />
      <Bench x={470} y={1310} />
      {/* Budi DUDUK, kaki menapak lantai */}
      <g transform={`translate(0 ${breathe})`}>
        <Limb x1={470} y1={1108} x2={470} y2={1280} />
        <Limb x1={470} y1={1280} x2={560} y2={1300} x3={556} y3={1470} />
        <Limb x1={470} y1={1280} x2={388} y2={1300} x3={392} y3={1470} />
        <Limb x1={470} y1={1144} x2={420} y2={1220} x3={460} y3={1290} />
        <Limb x1={470} y1={1144} x2={520} y2={1096} x3={566} y3={1052} />
        <g transform={`translate(0 ${cupY})`}>
          <CoffeeCup x={580} y={1036} tilt={cupTilt} />
          <Steam x={580} y={994} frame={f} />
        </g>
        <Scarf x={470} y={1114} />
        <BudiHead x={470} y={1024} tilt={-4} blink={blink} expr="happy" />
      </g>
    </Stage>
  );
};

/* ------------------------------ s5: pelajaran — duduk santai, cangkir di meja ------------------------------ */
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 56 && f <= 60) || (f >= 150 && f <= 154);
  const breathe = Math.sin(f / 28) * 3;
  /* napas tenang: bahu naik-turun pelan */
  return (
    <Stage>
      <defs>
        <linearGradient id="s5Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF8E1" />
          <stop offset="55%" stopColor="#FFE0A3" />
          <stop offset="100%" stopColor="#FFC078" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#s5Sky)" />
      <Sun x={856} y={210} r={100} frame={f} />
      <Birds frame={f} yBase={240} />
      <g fill="#FFFFFF" opacity={0.9}>
        <ellipse cx={240} cy={190} rx={110} ry={26} />
        <ellipse cx={300} cy={170} rx={80} ry={24} />
        <ellipse cx={620} cy={120} rx={90} ry={22} />
        <ellipse cx={480} cy={90} rx={70} ry={20} />
      </g>
      <rect x={0} y={380} width={340} height={920} fill="#F5E6C8" stroke="#D9C08A" strokeWidth={4} />
      <rect x={60} y={620} width={180} height={260} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={5} />
      <line x1={150} y1={620} x2={150} y2={880} stroke="#8A5A2E" strokeWidth={4} />
      <line x1={60} y1={750} x2={240} y2={750} stroke="#8A5A2E" strokeWidth={4} />
      <rect x={40} y={980} width={150} height={320} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={5} />
      <circle cx={168} cy={1140} r={8} fill="#FFD98A" stroke={INK} strokeWidth={3} />
      <rect x={700} y={1180} width={380} height={120} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
      <line x1={700} y1={1220} x2={1080} y2={1220} stroke="#8A5A2E" strokeWidth={3} />
      <line x1={700} y1={1260} x2={1080} y2={1260} stroke="#8A5A2E" strokeWidth={3} />
      <WoodFloor />
      <PlantPot x={920} y={1420} scale={0.9} />
      <PlantPot x={120} y={1490} scale={0.7} />
      <Halo x={470} y={1100} r={420} color="#FFE9A8" opacity={0.45} id="s5halo" />
      {/* meja kecil di samping bangku — cangkir sudah ditaruh di sini */}
      <g transform="translate(790 1420)">
        <rect x={-90} y={0} width={180} height={20} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
        <rect x={-70} y={20} width={16} height={130} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={54} y={20} width={16} height={130} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <CoffeeCup x={0} y={-30} scale={0.9} />
        <Steam x={0} y={-72} frame={f} scale={0.9} />
      </g>
      <Bench x={470} y={1310} />
      {/* Budi DUDUK SANTAI: tangan di dudukan bangku, kaki selonjor ke depan */}
      <g transform={`translate(0 ${breathe})`}>
        <Limb x1={470} y1={1108} x2={470} y2={1280} />
        {/* kaki selonjor: paha ke depan, betis lurus ke lantai */}
        <Limb x1={470} y1={1280} x2={580} y2={1330} x3={640} y3={1470} />
        <Limb x1={470} y1={1280} x2={368} y2={1330} x3={330} y3={1470} />
        {/* lengan santai di dudukan bangku — terlihat jelas di samping badan */}
        <Limb x1={470} y1={1144} x2={400} y2={1210} x3={350} y3={1288} />
        <Limb x1={470} y1={1144} x2={540} y2={1210} x3={590} y3={1288} />
        <Scarf x={470} y={1114} />
        <BudiHead x={470} y={1024} tilt={-2} blink={blink} expr="happy" />
      </g>
    </Stage>
  );
};

/* ------------------------------ caption word-by-word ------------------------------ */
type CaptionPart = { voStart: number; voEnd: number; chunks: string[][] };
const CAPTION_PARTS: CaptionPart[] = [
  {
    voStart: 0,
    voEnd: 167,
    chunks: [
      ["Budi", "pecinta", "kopi"],
      ["hitam", "sejati."],
      ["Pahit,", "panas,"],
      ["tanpa", "gula."],
    ],
  },
  {
    voStart: 182,
    voEnd: 360,
    chunks: [
      ["Suatu", "pagi,"],
      ["stok", "kopinya", "habis."],
      ["Warung", "masih", "tutup,"],
      ["dompet", "tinggal", "receh."],
    ],
  },
  {
    voStart: 375,
    voEnd: 564,
    chunks: [
      ["Dia", "ingat", "ampas"],
      ["kopi", "kemarin", "masih"],
      ["di", "saringan."],
      ["Dia", "seduh", "ulang,"],
      ["pelan-pelan."],
    ],
  },
  {
    voStart: 579,
    voEnd: 749,
    chunks: [
      ["Ternyata", "rasanya"],
      ["tetap", "pahit,"],
      ["tetap", "nikmat."],
      ["Seruputan", "pertama"],
      ["hari", "itu."],
    ],
  },
  {
    voStart: 764,
    voEnd: 963,
    chunks: [
      ["Buat", "pecinta", "kopi"],
      ["hitam,", "yang", "penting"],
      ["bukan", "kopinya", "yang"],
      ["mahal,", "tapi", "ritual"],
      ["paginya."],
    ],
  },
];

type TimedWord = { start: number; end: number; chunk: number; indexInChunk: number };
type TimedPart = CaptionPart & { words: TimedWord[] };

/* Timing kata proporsional panjang kata di dalam span VO part-nya. */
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
    if (frame < part.voStart || frame > part.voEnd + 10) continue;
    let w = part.words.find((wd) => frame >= wd.start && frame < wd.end);
    if (!w) {
      w =
        [...part.words].reverse().find((wd) => wd.start <= frame) ??
        part.words[part.words.length - 1];
    }
    active = { chunk: part.chunks[w.chunk], hi: w.indexInChunk };
  }
  if (!active) return null;
  const chars = active.chunk.join(" ").length;
  const fontSize = chars > 26 ? 50 : chars > 21 ? 56 : 64;
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 1560,
        height: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(8,8,8,0.55)",
        borderRadius: 28,
        padding: "0 32px",
      }}
    >
      {active.chunk.map((word, i) => (
        <span
          key={i}
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize,
            color: i === active.hi ? "#FFD60A" : "#FFFFFF",
            textShadow: "0 3px 10px rgba(0,0,0,0.6)",
            margin: "0 10px",
            whiteSpace: "nowrap",
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

/* ------------------------------ komposisi utama ------------------------------ */
export const StickmanKopiHitam: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        backgroundColor: "#111111",
      }}
    >
      <Scene frame={frame} start={0} zoom={1.06} duration={182} fadeIn={false}>
        <Scene1 f={frame} />
      </Scene>
      <Scene frame={frame} start={182} zoom={1} duration={193}>
        <Scene2 f={frame - 182} />
      </Scene>
      <Scene frame={frame} start={375} zoom={1.06} duration={204}>
        <Scene3 f={frame - 375} />
      </Scene>
      <Scene frame={frame} start={579} zoom={1.05} duration={185}>
        <Scene4 f={frame - 579} />
      </Scene>
      <Scene frame={frame} start={764} zoom={1.06} duration={211}>
        <Scene5 f={frame - 764} />
      </Scene>
      <Caption frame={frame} />
      <Audio src={staticFile("audio/stickman-kopi/vo.mp3")} />
      <Audio src={staticFile("audio/gorengan/bgm.mp3")} volume={0.25} endAt={975} />
    </div>
  );
};
