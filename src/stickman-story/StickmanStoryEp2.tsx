import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";

/**
 * =====================================================================
 * BUDI DAN MATI LAMPU — episode 2 stickman story short (29,5 dtk, 886f)
 * Format skill stickman-story-short. Remotion 2D murni (SVG/div),
 * tanpa Three.js, tanpa fal.ai / Veo / biaya apa pun ($0).
 *
 * VO: public/audio/stickman-ep2/vo.mp3 (suara D, 28,48 dtk) — span per part:
 *   p0 0–187f | p1 202–373f | p2 388–532f | p3 547–700f | p4 715–855f
 * BGM: public/audio/gorengan/bgm.mp3, volume 0,25, endAt 886f.
 * Shot: s1 0–201 | s2 202–387 | s3 388–546 | s4 547–714 | s5 715–885.
 * Transisi: crossfade HANYA fade-in (12f) di atas scene lama — scene lama
 * tidak di-fade-out, jadi tidak pernah ada frame hitam.
 * Caption: max 3 kata, kata aktif kuning, timing proporsional panjang kata
 * di dalam span VO tiap part (faster-whisper tidak terinstall).
 *
 * Pelajaran dari episode 1 (jangan diulangi):
 * - Selimut di shot terakhir terbaca seperti dinding → episode ini TANPA
 *   selimut; Budi duduk di kursi di samping meja.
 * - Lengan di scene gelap kontrasnya rendah → scene malam selalu punya
 *   halo cahaya bulan / cahaya lilin di belakang Budi supaya garis hitam
 *   terbaca; kepala putih + syal kuning jadi penanda yang pop.
 * - Gelombang laut elips datar → tidak ada elips datar sebagai elemen
 *   latar; rumah, rak, balok langit-langit dibuat berlapis (atap, cerobong,
 *   jendela, garis serat kayu).
 * Detail desain + beat table: src/stickman-story/README-ep2.md
 * =====================================================================
 */

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/* pseudo-random deterministik (stabil antar frame) */
const rnd = (i: number, s: number) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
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

/* ------------------------------ cahaya & langit malam ------------------------------ */
/* Halo cahaya lembut di belakang Budi — penjamin kontras di scene gelap. */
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

const Stars: React.FC<{ frame: number; count?: number; yMax?: number }> = ({ frame, count = 46, yMax = 900 }) => (
  <g>
    {Array.from({ length: count }, (_, i) => {
      const x = 20 + rnd(i, 1) * 1040;
      const y = 30 + rnd(i, 2) * yMax;
      const r = 1.6 + rnd(i, 3) * 2.4;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(frame / 22 + i * 1.7));
      return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={tw} />;
    })}
  </g>
);

const Moon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 78 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 42} fill="#F5F0DC" opacity={0.14} />
    <circle r={r + 18} fill="#F5F0DC" opacity={0.22} />
    <circle r={r} fill="#F7F3DF" stroke="#E8E0BC" strokeWidth={3} />
    <circle cx={-24} cy={-14} r={13} fill="#E3D9B4" />
    <circle cx={22} cy={18} r={17} fill="#E3D9B4" />
    <circle cx={8} cy={-34} r={9} fill="#E3D9B4" />
    <circle cx={-38} cy={30} r={7} fill="#E3D9B4" />
  </g>
);

const Fireflies: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {Array.from({ length: 7 }, (_, i) => {
      const x = 120 + rnd(i, 5) * 840 + Math.sin(frame / 34 + i * 2.2) * 26;
      const y = 980 + rnd(i, 6) * 260 + Math.cos(frame / 28 + i * 1.4) * 18;
      const op = 0.35 + 0.6 * Math.abs(Math.sin(frame / 16 + i * 2.5));
      return (
        <g key={i} opacity={op}>
          <circle cx={x} cy={y} r={10} fill="#D8F26E" opacity={0.25} />
          <circle cx={x} cy={y} r={4} fill="#E9FF9A" />
        </g>
      );
    })}
  </g>
);

const Glint: React.FC<{ x: number; y: number; opacity: number; scale?: number }> = ({ x, y, opacity, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
    <circle r={34} fill="#FFFFFF" opacity={0.35} />
    <polygon points="0,-30 7,-7 30,0 7,7 0,30 -7,7 -30,0 -7,-7" fill="#FFFFFF" />
  </g>
);

/* ------------------------------ prop: rumah, tiang, dapur ------------------------------ */
/* Rumah kampung berlapis: atap + cerobong + jendela gelap + pintu. */
const House: React.FC<{ x: number; y: number; scale?: number; wall: string; roof: string; lit?: boolean }> = ({
  x, y, scale = 1, wall, roof, lit = false,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-26} y={-118} width={26} height={64} fill={wall} stroke="#0B1026" strokeWidth={3} />
    <rect x={-30} y={-122} width={34} height={12} rx={3} fill={roof} stroke="#0B1026" strokeWidth={3} />
    <path d="M -110 -40 L 0 -128 L 110 -40 Z" fill={roof} stroke="#0B1026" strokeWidth={4} strokeLinejoin="round" />
    <line x1={-72} y1={-66} x2={72} y2={-66} stroke="#0B1026" strokeWidth={3} opacity={0.5} />
    <rect x={-96} y={-44} width={192} height={116} fill={wall} stroke="#0B1026" strokeWidth={4} />
    <rect x={-72} y={-16} width={44} height={52} fill={lit ? "#FFD98A" : "#0A0F24"} stroke="#3A4A73" strokeWidth={3} />
    <line x1={-50} y1={-16} x2={-50} y2={36} stroke="#3A4A73" strokeWidth={2} />
    <line x1={-72} y1={10} x2={-28} y2={10} stroke="#3A4A73" strokeWidth={2} />
    <rect x={30} y={-16} width={44} height={52} fill="#0A0F24" stroke="#3A4A73" strokeWidth={3} />
    <line x1={52} y1={-16} x2={52} y2={36} stroke="#3A4A73" strokeWidth={2} />
    <line x1={30} y1={10} x2={74} y2={10} stroke="#3A4A73" strokeWidth={2} />
    <rect x={-18} y={6} width={38} height={66} fill="#0A0F24" stroke="#3A4A73" strokeWidth={3} />
    <circle cx={12} cy={40} r={3.5} fill="#8A97C0" />
  </g>
);

const PowerPole: React.FC<{ x: number; baseY: number; topY: number }> = ({ x, baseY, topY }) => (
  <g>
    <line x1={x} y1={baseY} x2={x} y2={topY} stroke="#0B1026" strokeWidth={12} strokeLinecap="round" />
    <line x1={x - 52} y1={topY + 26} x2={x + 52} y2={topY + 26} stroke="#0B1026" strokeWidth={9} strokeLinecap="round" />
    <circle cx={x - 44} cy={topY + 26} r={6} fill="#0B1026" />
    <circle cx={x + 44} cy={topY + 26} r={6} fill="#0B1026" />
    {/* kabel menjuntai ke kiri dan kanan */}
    <path d={`M ${x - 44} ${topY + 26} Q 300 ${topY + 130} 540 ${topY + 40}`} fill="none" stroke="#0B1026" strokeWidth={4} />
    <path d={`M ${x + 44} ${topY + 26} Q 800 ${topY + 120} 1060 ${topY + 30}`} fill="none" stroke="#0B1026" strokeWidth={4} />
  </g>
);

/* Lilin: badan putih + lelehan + sumbu + api (nyala = true). SELALU sama. */
const Candle: React.FC<{ x: number; y: number; lit: boolean; frame: number; scale?: number }> = ({
  x, y, lit, frame, scale = 1,
}) => {
  const flick = lit ? Math.sin(frame / 6) * 1.6 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {lit && (
        <>
          <circle cx={0} cy={-52} r={46} fill="#FFC65C" opacity={0.28} />
          <circle cx={0} cy={-52} r={26} fill="#FFD98A" opacity={0.5} />
        </>
      )}
      {/* piring kecil */}
      <ellipse cx={0} cy={6} rx={34} ry={8} fill="#C9CDD3" stroke={INK} strokeWidth={3} />
      {/* badan lilin + lelehan */}
      <rect x={-13} y={-44} width={26} height={50} rx={6} fill="#FFFDF5" stroke={INK} strokeWidth={3.5} />
      <path d="M -13 -30 Q -20 -18 -13 -8 Q -8 -16 -13 -30" fill="#FFFDF5" stroke={INK} strokeWidth={2.5} />
      <path d="M 13 -34 Q 20 -22 13 -12 Q 8 -20 13 -34" fill="#FFFDF5" stroke={INK} strokeWidth={2.5} />
      {lit ? (
        <g transform={`translate(${flick} 0)`}>
          <path d="M 0 -78 Q 12 -62 8 -48 Q 4 -38 0 -38 Q -4 -38 -8 -48 Q -12 -62 0 -78" fill="#FF9F1C" stroke="#E76F00" strokeWidth={2} />
          <path d="M 0 -66 Q 6 -56 4 -46 Q 2 -40 0 -40 Q -2 -40 -4 -46 Q -6 -56 0 -66" fill="#FFE066" />
          <line x1={0} y1={-44} x2={0} y2={-38} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : (
        <line x1={0} y1={-44} x2={2} y2={-52} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      )}
    </g>
  );
};

/* Tutup panci logam mengkilap — prop kunci episode ini, SELALU sama. */
const PotLid: React.FC<{ x: number; y: number; tilt?: number; scale?: number }> = ({ x, y, tilt = 0, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
    <ellipse rx={88} ry={22} fill="#D9D9DE" stroke={INK} strokeWidth={4.5} />
    <ellipse cx={-20} cy={-6} rx={44} ry={5} fill="#FFFFFF" opacity={0.85} />
    <ellipse cx={24} cy={4} rx={26} ry={4} fill="#FFFFFF" opacity={0.5} />
    <rect x={-12} y={-34} width={24} height={14} rx={7} fill={INK} />
  </g>
);

/* HP layar gelap + ikon baterai kosong merah. */
const Phone: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-24} y={-44} width={48} height={88} rx={10} fill="#1F2937" stroke={INK} strokeWidth={4} />
    <rect x={-18} y={-38} width={36} height={76} rx={6} fill="#0B1026" />
    {/* ikon baterai kosong */}
    <rect x={-10} y={-24} width={18} height={10} rx={2} fill="none" stroke="#E63946" strokeWidth={2.5} />
    <rect x={9} y={-21} width={3} height={4} fill="#E63946" />
    <line x1={-6} y1={-19} x2={4} y2={-19} stroke="#E63946" strokeWidth={2.5} strokeLinecap="round" />
    <circle cx={0} cy={32} r={4} fill="#374151" />
  </g>
);

/* Senter mati — badan + lensa gelap, tanpa sorotan. */
const Flashlight: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-11} y={-34} width={22} height={68} rx={9} fill="#E63946" stroke={INK} strokeWidth={3.5} />
    <rect x={-14} y={-46} width={28} height={16} rx={6} fill="#9CA3AF" stroke={INK} strokeWidth={3.5} />
    <circle cx={0} cy={-38} r={5} fill="#374151" />
    <line x1={-11} y1={-8} x2={11} y2={-8} stroke="#9E1B1B" strokeWidth={3} />
    <line x1={-11} y1={8} x2={11} y2={8} stroke="#9E1B1B" strokeWidth={3} />
  </g>
);

/* ------------------------------ elemen dapur / rumah ------------------------------ */
/* Jendela + sorot bulan miring + debu beterbangan di dalam sorot. */
const WindowMoon: React.FC<{ x: number; y: number; w?: number; h?: number; frame: number }> = ({
  x, y, w = 260, h = 330, frame,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} fill="#0B1026" stroke="#3A4A73" strokeWidth={6} />
    <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} fill="#16224A" />
    <Moon x={x + w - 78} y={y + 82} r={34} />
    <circle cx={x + 52} cy={y + 60} r={3} fill="#FFFFFF" opacity={0.9} />
    <circle cx={x + 92} cy={y + 130} r={2.5} fill="#FFFFFF" opacity={0.7} />
    <circle cx={x + 40} cy={y + 190} r={2} fill="#FFFFFF" opacity={0.8} />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#3A4A73" strokeWidth={5} />
    <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#3A4A73" strokeWidth={5} />
    {/* sorot bulan miring ke lantai */}
    <polygon
      points={`${x + 20},${y + h} ${x + w - 20},${y + h} ${x + w + 130},${y + h + 560} ${x - 110},${y + h + 560}`}
      fill="#BFD0FF"
      opacity={0.10}
    />
    {Array.from({ length: 6 }, (_, i) => (
      <circle
        key={i}
        cx={x + 30 + rnd(i, 9) * (w + 40) + Math.sin(frame / 40 + i) * 8}
        cy={y + h + 60 + rnd(i, 10) * 420 + ((frame * 0.35 + i * 90) % 120)}
        r={2.5}
        fill="#FFFFFF"
        opacity={0.5}
      />
    ))}
  </g>
);

/* Rak dapur: papan + 3 toples berlapis + panci gantung. */
const KitchenShelf: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-170} y={0} width={340} height={16} rx={4} fill="#6B4423" stroke="#4A2E15" strokeWidth={3} />
    {/* toples 1: kerupuk */}
    <rect x={-150} y={-104} width={62} height={104} rx={10} fill="#D9C08A" stroke={INK} strokeWidth={3.5} />
    <rect x={-150} y={-118} width={62} height={16} rx={6} fill="#8B5E3C" stroke={INK} strokeWidth={3} />
    <ellipse cx={-119} cy={-70} rx={16} ry={10} fill="#F2D8A0" stroke={INK} strokeWidth={2.5} />
    <ellipse cx={-119} cy={-44} rx={16} ry={10} fill="#F2D8A0" stroke={INK} strokeWidth={2.5} />
    {/* toples 2: gula */}
    <rect x={-66} y={-92} width={58} height={92} rx={10} fill="#EDE8DC" stroke={INK} strokeWidth={3.5} />
    <rect x={-66} y={-106} width={58} height={16} rx={6} fill="#2A9D8F" stroke={INK} strokeWidth={3} />
    <circle cx={-37} cy={-58} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
    <circle cx={-37} cy={-32} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
    {/* toples 3: kopi */}
    <rect x={16} y={-98} width={60} height={98} rx={10} fill="#6B4423" stroke={INK} strokeWidth={3.5} />
    <rect x={16} y={-112} width={60} height={16} rx={6} fill="#C1121F" stroke={INK} strokeWidth={3} />
    <ellipse cx={46} cy={-62} rx={14} ry={8} fill="#3E2723" />
    <ellipse cx={46} cy={-40} rx={14} ry={8} fill="#3E2723" />
    {/* panci gantung di bawah rak */}
    <line x1={120} y1={16} x2={120} y2={44} stroke={INK} strokeWidth={3} />
    <circle cx={120} cy={86} r={42} fill="#8A97A5" stroke={INK} strokeWidth={4} />
    <circle cx={120} cy={86} r={30} fill="#6E7B88" stroke={INK} strokeWidth={3} />
    <line x1={120} y1={44} x2={120} y2={30} stroke={INK} strokeWidth={4} />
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
    <line x1={-w / 2 + 60} y1={66} x2={-16} y2={66} stroke="#8A5A2E" strokeWidth={2} />
    <line x1={16} y1={66} x2={w / 2 - 60} y2={66} stroke="#8A5A2E" strokeWidth={2} />
  </g>
);

/* Kursi kayu: sandaran berslat + dudukan + kaki. */
const Stool: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-84} y={-190} width={14} height={190} rx={6} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={70} y={-190} width={14} height={190} rx={6} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={-84} y={-190} width={168} height={18} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-84} y={-128} width={168} height={16} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-84} y={-66} width={168} height={16} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-96} y={-8} width={192} height={22} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-80} y={14} width={16} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={64} y={14} width={16} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <line x1={-80} y1={110} x2={80} y2={110} stroke="#6B4423" strokeWidth={4} />
  </g>
);

/* Balok langit-langit kayu berserat — latar s4, berlapis bukan elips datar. */
const CeilingBeams: React.FC = () => (
  <g>
    <rect width={1080} height={430} fill="#B07B45" />
    {[0, 1, 2, 3].map((i) => {
      const y = 40 + i * 100;
      return (
        <g key={i}>
          <rect x={-20} y={y} width={1120} height={58} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={4} />
          <path d={`M 40 ${y + 18} Q 300 ${y + 10} 560 ${y + 20} T 1040 ${y + 16}`} fill="none" stroke="#6B4423" strokeWidth={3} opacity={0.7} />
          <path d={`M 80 ${y + 40} Q 420 ${y + 32} 760 ${y + 42} T 1020 ${y + 38}`} fill="none" stroke="#6B4423" strokeWidth={2.5} opacity={0.5} />
        </g>
      );
    })}
    <rect y={420} width={1080} height={14} fill="#6B4423" />
  </g>
);

/* Kotak korek + batang korek (s3). */
const Matchbox: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-34} y={-14} width={68} height={28} rx={5} fill="#C1121F" stroke={INK} strokeWidth={3} />
    <rect x={-34} y={-6} width={68} height={7} fill="#5C1A1A" />
    <line x1={40} y1={-4} x2={78} y2={-18} stroke="#E8C88A" strokeWidth={4} strokeLinecap="round" />
    <circle cx={80} cy={-19} r={5} fill="#E63946" stroke={INK} strokeWidth={2} />
  </g>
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

/* ------------------------------ s1: tengah malam, kampung mati lampu ------------------------------ */
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const lookX = f < 60 ? -16 : f < 120 ? 16 : 0;
  const lookY = f >= 120 ? -14 : 0;
  const tilt = f < 60 ? -5 : f < 120 ? 5 : -6;
  const blink = (f >= 44 && f <= 48) || (f >= 150 && f <= 154);
  const expr: Expr = f < 120 ? "stunned" : "neutral";
  return (
    <Stage>
      <defs>
        <linearGradient id="s1Night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#060A1A" />
          <stop offset="55%" stopColor="#101A38" />
          <stop offset="100%" stopColor="#1B2A4A" />
        </linearGradient>
        <linearGradient id="s1Ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141B33" />
          <stop offset="100%" stopColor="#0B1026" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1150} fill="url(#s1Night)" />
      <Stars frame={f} />
      <Moon x={858} y={238} r={76} />
      {/* tanah jauh + garis pepohonan — alas rumah belakang (jangan melayang) */}
      <rect y={1040} width={1080} height={270} fill="#131A30" />
      {[60, 200, 420, 640, 880, 1020].map((x, i) => (
        <path key={i} d={`M ${x - 26} 1046 L ${x} ${986 + (i % 2) * 16} L ${x + 26} 1046 Z`} fill="#0E1428" />
      ))}
      {/* barisan rumah belakang (lebih gelap, lebih jauh) */}
      <House x={180} y={1020} scale={0.72} wall="#161E38" roof="#0E1428" />
      <House x={900} y={1000} scale={0.8} wall="#161E38" roof="#0E1428" />
      {/* tiang listrik + kabel menjuntai */}
      <PowerPole x={120} baseY={1420} topY={560} />
      {/* jalan kampung */}
      <rect y={1300} width={1080} height={620} fill="url(#s1Ground)" />
      <path d="M 0 1420 Q 270 1408 540 1420 T 1080 1416" fill="none" stroke="#232E52" strokeWidth={4} />
      <path d="M 0 1560 Q 270 1548 540 1560 T 1080 1556" fill="none" stroke="#232E52" strokeWidth={4} />
      <path d="M 0 1720 Q 270 1708 540 1720 T 1080 1716" fill="none" stroke="#232E52" strokeWidth={4} />
      {/* barisan rumah depan — semua jendela gelap */}
      <House x={330} y={1300} scale={0.95} wall="#232E52" roof="#141B33" />
      <House x={790} y={1310} scale={0.9} wall="#1E2947" roof="#141B33" />
      <Fireflies frame={f} />
      {/* halo bulan di belakang Budi — penjamin kontras lengan hitam */}
      <Halo x={540} y={1060} r={400} color="#BFD0FF" opacity={0.34} id="s1halo" />
      {/* Budi berdiri, menoleh kiri-kanan lalu menengadah ke langit gelap */}
      <Limb x1={540} y1={912} x2={540} y2={1102} />
      <Limb x1={540} y1={1102} x2={488} y2={1294} />
      <Limb x1={540} y1={1102} x2={592} y2={1294} />
      <Limb x1={540} y1={948} x2={478} y2={1020} x3={486} y3={1104} />
      <Limb x1={540} y1={948} x2={602} y2={1020} x3={594} y3={1104} />
      <Scarf x={540} y={918} />
      <BudiHead x={540} y={828} tilt={tilt} lookX={lookX} lookY={lookY} blink={blink} expr={expr} />
    </Stage>
  );
};

/* ------------------------------ s2: dapur gelap, HP lowbat, senter mati ------------------------------ */
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const slump = smooth((f - 120) / 20);
  const headY = 828 + 14 * slump;
  const expr: Expr = f < 120 ? "confused" : "sad";
  // Budi mengangkat HP, menatap layarnya, lalu bahu merosot
  const phoneBob = Math.sin(f / 24) * 4;
  return (
    <Stage>
      <defs>
        <linearGradient id="s2Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C2340" />
          <stop offset="100%" stopColor="#12172E" />
        </linearGradient>
        <linearGradient id="s2Floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#171D36" />
          <stop offset="100%" stopColor="#0E1226" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#s2Wall)" />
      <rect y={1300} width={1080} height={620} fill="url(#s2Floor)" />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke="#2A3558" strokeWidth={4} />
      <WindowMoon x={700} y={300} frame={f} />
      <KitchenShelf x={270} y={520} />
      {/* meja dapur + lilin kecil BELUM menyala */}
      <Table x={700} y={1180} w={520} />
      <Candle x={700} y={1148} lit={false} frame={f} />
      <Matchbox x={830} y={1168} />
      {/* halo bulan di belakang Budi — penjamin kontras lengan hitam */}
      <Halo x={470} y={1060} r={380} color="#BFD0FF" opacity={0.3} id="s2halo" />
      {/* Budi berdiri, HP di tangan kanan, senter di tangan kiri */}
      <Limb x1={470} y1={912} x2={470} y2={1102} />
      <Limb x1={470} y1={1102} x2={418} y2={1294} />
      <Limb x1={470} y1={1102} x2={522} y2={1294} />
      {slump < 0.5 ? (
        <>
          <Limb x1={470} y1={948} x2={540} y2={880} x3={592} y3={812} />
          <Limb x1={470} y1={948} x2={400} y2={1030} x3={392} y3={1112} />
        </>
      ) : (
        <>
          <Limb x1={470} y1={948} x2={532} y2={1010} x3={556} y3={1090} />
          <Limb x1={470} y1={948} x2={408} y2={1030} x3={400} y3={1112} />
        </>
      )}
      {slump < 0.5 ? (
        <Phone x={600} y={800 + phoneBob} rot={-8} />
      ) : (
        <Phone x={560} y={1080} rot={28} />
      )}
      <Flashlight x={392} y={1130} rot={slump < 0.5 ? -14 : 10} />
      <Scarf x={470} y={918 + 14 * slump} />
      <BudiHead x={470} y={headY} tilt={slump * 7} expr={expr} />
    </Stage>
  );
};

/* ------------------------------ s3: nyalain lilin, pantulkan pakai tutup panci ------------------------------ */
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  const lit = f >= 34; // korek menyalakan lilin di awal shot
  const matchFlame = f < 34;
  const lidTilt = -18 + Math.sin(f / 25) * 7;
  const glintOn = lit && f % 48 < 16;
  return (
    <Stage>
      <defs>
        <linearGradient id="s3Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#232B4D" />
          <stop offset="100%" stopColor="#171D36" />
        </linearGradient>
        <linearGradient id="s3Floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B2140" />
          <stop offset="100%" stopColor="#10142A" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#s3Wall)" />
      <rect y={1300} width={1080} height={620} fill="url(#s3Floor)" />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke="#2A3558" strokeWidth={4} />
      <WindowMoon x={700} y={300} frame={f} />
      <KitchenShelf x={270} y={520} />
      <Table x={700} y={1180} w={520} />
      <Matchbox x={830} y={1168} />
      {/* lilin menyala di atas meja */}
      <Candle x={700} y={1148} lit={lit} frame={f} />
      {matchFlame && (
        <g transform={`translate(716 1096)`}>
          <path d="M 0 -14 Q 8 -4 5 4 Q 2 10 0 10 Q -2 10 -5 4 Q -8 -4 0 -14" fill="#FF9F1C" />
          <path d="M 0 -8 Q 4 -2 2 3 Q 0 6 0 6 Q 0 6 -2 3 Q -4 -2 0 -8" fill="#FFE066" />
        </g>
      )}
      {/* cahaya lilin hangat menyebar — penjamin kontras lengan + tutup */}
      {lit && <Halo x={700} y={1080} r={620} color="#FFC65C" opacity={0.5} id="s3halo" />}
      {/* halo bulan tipis di belakang Budi */}
      <Halo x={470} y={1060} r={360} color="#BFD0FF" opacity={0.22} id="s3halo2" />
      {/* Budi berdiri, kedua tangan mengangkat tutup seperti cermin */}
      <Limb x1={470} y1={912} x2={470} y2={1102} />
      <Limb x1={470} y1={1102} x2={418} y2={1294} />
      <Limb x1={470} y1={1102} x2={522} y2={1294} />
      <Limb x1={470} y1={948} x2={418} y2={810} x3={438} y3={700} />
      <Limb x1={470} y1={948} x2={522} y2={810} x3={502} y3={700} />
      <g transform={`translate(470 668) rotate(${lidTilt})`}>
        <PotLid x={0} y={0} />
      </g>
      {/* kilau + sinar pantul naik ke langit-langit */}
      <Glint x={540} y={632} opacity={glintOn ? 1 : 0.12} scale={1.2} />
      {glintOn && (
        <g stroke="#FFE9A8" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
          <line x1={540} y1={620} x2={500} y2={480} />
          <line x1={560} y1={620} x2={600} y2={470} />
          <line x1={520} y1={636} x2={430} y2={560} />
        </g>
      )}
      <Scarf x={470} y={918} />
      <BudiHead x={470} y={828} tilt={-3} expr="determined" />
    </Stage>
  );
};

/* ------------------------------ s4: cahaya mental ke langit-langit, kamar terang ------------------------------ */
const Scene4: React.FC<{ f: number }> = ({ f }) => {
  const cyc = (f % 44) / 44;
  const jump = 4 * cyc * (1 - cyc) * 46;
  const glintOp = 0.5 + 0.5 * Math.max(0, Math.sin(f / 8));
  const lidTilt = 12 + Math.sin(f / 12) * 8;
  return (
    <Stage>
      <defs>
        <linearGradient id="s4Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD9A0" />
          <stop offset="60%" stopColor="#FFBE78" />
          <stop offset="100%" stopColor="#F09A5A" />
        </linearGradient>
      </defs>
      <CeilingBeams />
      {/* kolam cahaya besar di langit-langit */}
      <Halo x={540} y={330} r={420} color="#FFF3B0" opacity={0.95} id="s4halo" />
      <rect x={0} y={434} width={1080} height={866} fill="url(#s4Wall)" />
      <rect y={1300} width={1080} height={620} fill="#C98A4B" />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke="#8A5A2E" strokeWidth={4} />
      {/* sinar turun dari langit-langit */}
      <g opacity={0.35} fill="#FFF3B0">
        <polygon points="420,434 660,434 760,1300 320,1300" />
        <polygon points="300,434 380,434 300,1300 180,1300" opacity={0.6} />
        <polygon points="700,434 780,434 900,1300 780,1300" opacity={0.6} />
      </g>
      {/* rak + meja kini terlihat hangat */}
      <KitchenShelf x={220} y={620} />
      <Table x={820} y={1180} w={420} />
      <Candle x={820} y={1148} lit={true} frame={f} />
      <PotLid x={950} y={1162} tilt={8} scale={0.7} />
      {/* Budi lompat kecil sambil mengangkat tutup tinggi-tinggi */}
      <g transform={`translate(0 ${-jump})`}>
        <Limb x1={470} y1={904} x2={470} y2={1094} />
        <Limb x1={470} y1={1094} x2={420} y2={1294 - jump * 0.3} />
        <Limb x1={470} y1={1094} x2={520} y2={1294 - jump * 0.3} />
        <Limb x1={470} y1={940} x2={540} y2={800} x3={570} y3={660} />
        <Limb x1={470} y1={940} x2={400} y2={880} x3={370} y3={800} />
        <g transform={`translate(578 622) rotate(${lidTilt})`}>
          <PotLid x={0} y={0} />
        </g>
        <Glint x={636} y={588} opacity={glintOp} scale={1.5} />
        {/* percik cahaya beterbangan */}
        {Array.from({ length: 5 }, (_, i) => (
          <circle
            key={i}
            cx={540 + Math.sin(f / 18 + i * 2.1) * 130}
            cy={700 + ((f * 2 + i * 160) % 500)}
            r={4}
            fill="#FFF3B0"
            opacity={0.7}
          />
        ))}
        <Scarf x={470} y={910} />
        <BudiHead x={470} y={820} tilt={-4} expr="happy" />
      </g>
    </Stage>
  );
};

/* ------------------------------ s5: pelajaran — duduk di kursi, lilin + tutup di meja ------------------------------ */
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const pat = Math.sin(f / 16) * 6;
  const drift = smooth(f / 170);
  return (
    <Stage>
      <defs>
        <linearGradient id="s5Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0B26E" />
          <stop offset="100%" stopColor="#D98A4E" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#s5Wall)" />
      <rect y={1300} width={1080} height={620} fill="#A9713F" />
      <line x1={0} y1={1300} x2={1080} y2={1300} stroke="#8A5A2E" strokeWidth={4} />
      {/* jendela: kampung di luar MASIH gelap — kontras hangat dalam vs gelap luar */}
      <g>
        <rect x={760} y={280} width={240} height={310} rx={10} fill="#0B1026" stroke="#6B4423" strokeWidth={6} />
        <rect x={770} y={290} width={220} height={290} fill="#101A38" />
        <circle cx={820} cy={340} r={2.5} fill="#FFFFFF" opacity={0.9} />
        <circle cx={900} cy={380} r={2} fill="#FFFFFF" opacity={0.7} />
        <circle cx={860} cy={330} r={2} fill="#FFFFFF" opacity={0.8} />
        <Moon x={940} y={360} r={26} />
        <line x1={880} y1={280} x2={880} y2={590} stroke="#6B4423" strokeWidth={5} />
        <line x1={760} y1={435} x2={1000} y2={435} stroke="#6B4423" strokeWidth={5} />
        {/* atap rumah tetangga yang gelap di luar jendela */}
        <path d="M 770 590 L 830 520 L 890 590 Z" fill="#0A0F24" />
        <path d="M 880 590 L 940 530 L 1000 590 Z" fill="#0A0F24" />
      </g>
      <KitchenShelf x={230} y={520} />
      {/* cahaya lilin hangat di tengah ruangan */}
      <Halo x={720} y={1080} r={560} color="#FFC65C" opacity={0.42} id="s5halo" />
      {/* kursi + Budi duduk — pantat di dudukan (y~1300), kaki menapak lantai */}
      <Stool x={430} y={1310} />
      {/* Budi duduk: badan tegak, paha ke depan, betis ke bawah */}
      <Limb x1={430} y1={1108} x2={430} y2={1280} />
      <Limb x1={430} y1={1280} x2={520} y2={1300} x3={516} y3={1470} />
      <Limb x1={430} y1={1280} x2={348} y2={1300} x3={352} y3={1470} />
      {/* lengan kanan ke meja, menepuk tutup pelan */}
      <Limb x1={430} y1={1144} x2={540} y2={1168} x3={640} y3={1168 + pat} />
      {/* lengan kiri di pangkuan */}
      <Limb x1={430} y1={1144} x2={380} y2={1220} x3={420} y3={1290} />
      <Scarf x={430} y={1114} />
      <BudiHead x={430} y={1024} expr="happy" />
      {/* meja di kanan Budi: tutup panci + lilin menyala + mug */}
      <Table x={780} y={1180} w={460} />
      <PotLid x={660} y={1162} tilt={-10} scale={0.75} />
      <Candle x={770} y={1148} lit={true} frame={f} />
      {/* mug hangat */}
      <g transform={`translate(880 1140)`}>
        <rect x={-20} y={-26} width={40} height={34} rx={6} fill="#2A9D8F" stroke={INK} strokeWidth={3.5} />
        <path d="M 20 -18 Q 34 -18 34 -8 Q 34 2 20 2" fill="none" stroke={INK} strokeWidth={3.5} />
        <path d="M -8 -34 Q -4 -44 0 -34 Q 4 -44 8 -34" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      </g>
      {/* bintang kecil di luar jendela bergeser pelan (kampung tetap gelap) */}
      <g opacity={0.5 + 0.3 * Math.sin(f / 30)}>
        <circle cx={810} cy={320} r={3} fill="#FFFFFF" />
      </g>
      <g transform={`translate(${-drift * 20} 0)`}>
        <circle cx={950} cy={500} r={4} fill="#FFD98A" opacity={0.9} />
      </g>
    </Stage>
  );
};

/* ------------------------------ caption word-by-word ------------------------------ */
type CaptionPart = { voStart: number; voEnd: number; chunks: string[][] };
const CAPTION_PARTS: CaptionPart[] = [
  {
    voStart: 0,
    voEnd: 187,
    chunks: [
      ["Tengah", "malam,"],
      ["lampu", "satu", "kampung"],
      ["mati."],
      ["Gelap", "semua,"],
      ["cuma", "Budi", "yang"],
      ["masih", "melek."],
    ],
  },
  {
    voStart: 202,
    voEnd: 373,
    chunks: [
      ["HP-nya", "lowbat,"],
      ["senternya", "mati."],
      ["Yang", "ada", "cuma"],
      ["satu", "lilin", "kecil"],
      ["di", "dapur."],
    ],
  },
  {
    voStart: 388,
    voEnd: 532,
    chunks: [
      ["Budi", "nyalain", "lilinnya,"],
      ["terus", "mantulin", "cahayanya"],
      ["pakai", "tutup", "panci."],
    ],
  },
  {
    voStart: 547,
    voEnd: 700,
    chunks: [
      ["Cahayanya", "mental", "ke"],
      ["langit-langit,"],
      ["satu", "kamar", "langsung"],
      ["terang", "benderang."],
    ],
  },
  {
    voStart: 715,
    voEnd: 855,
    chunks: [
      ["Kadang", "yang", "nyelamatin"],
      ["kamu", "bukan", "barang"],
      ["mahal,"],
      ["tapi", "akal."],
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
export const StickmanStoryEp2: React.FC = () => {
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
      <Scene frame={frame} start={0} zoom={1.06} duration={202} fadeIn={false}>
        <Scene1 f={frame} />
      </Scene>
      <Scene frame={frame} start={202} zoom={1} duration={186}>
        <Scene2 f={frame - 202} />
      </Scene>
      <Scene frame={frame} start={388} zoom={1.06} duration={159}>
        <Scene3 f={frame - 388} />
      </Scene>
      <Scene frame={frame} start={547} zoom={1.05} duration={168}>
        <Scene4 f={frame - 547} />
      </Scene>
      <Scene frame={frame} start={715} zoom={1.06} duration={171}>
        <Scene5 f={frame - 715} />
      </Scene>
      <Caption frame={frame} />
      <Audio src={staticFile("audio/stickman-ep2/vo.mp3")} />
      <Audio src={staticFile("audio/gorengan/bgm.mp3")} volume={0.25} endAt={886} />
    </div>
  );
};
