import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";

/**
 * =====================================================================
 * BUDI PENGANGGURAN BEBAN KELUARGA — stickman story short (37,0 dtk, 1110f)
 * Format skill stickman-story-short. Remotion 2D murni (SVG/div),
 * tanpa Three.js, tanpa fal.ai / Veo / biaya apa pun ($0).
 *
 * Naskah SUDAH DISETUJUI user (jangan diubah):
 *   s1 "Budi sudah dua tahun nganggur. Tiap pagi, dia bangun paling
 *       siang di rumah."
 *   s2 "Tetangga nanya, 'kerja di mana sekarang?' Budi cuma senyum,
 *       padahal di dalam rasanya berat."
 *   s3 "Di rumah, semua ditanggung bapak dan ibu. Budi merasa, dia
 *       cuma beban."
 *   s4 "Suatu pagi, Budi bangun paling pagi. Dia bantu ibu masak,
 *       terus jualan sarapan di depan rumah."
 *   s5 "Belum kaya, belum kerja kantoran. Tapi hari itu, Budi pulang
 *       bawa uang pertama. Beban, pelan-pelan, jadi ringan."
 * Nada: empatik, bukan ngeledek — mulai dari yang kecil, dari bantu
 * di rumah dulu. Tidak ada yang instan, tidak ada yang tiba-tiba kaya.
 *
 * VO: public/audio/stickman-pengangguran/vo.mp3 (suara D,
 *   avocado_v2:vg_id_m44, speed 92, loudnorm -16, 36,48 dtk) — span:
 *   p0 0–176f | p1 191–406f | p2 422–594f | p3 609–819f | p4 834–1094f
 *   (jeda 0,5 dtk = 15f antar part)
 * BGM: public/audio/gorengan/bgm.mp3, volume 0,25, endAt 1110f.
 * Shot: s1 0–190 | s2 191–421 | s3 422–608 | s4 609–833 | s5 834–1109.
 * Transisi: crossfade HANYA fade-in (12f) di atas scene lama.
 * Caption: max 3 kata, kata aktif kuning, timing proporsional panjang
 * kata di dalam span VO tiap part.
 *
 * Pelajaran dari episode sebelumnya (jangan diulangi):
 * - Kaki HARUS menapak lantai (berdiri y 1294, duduk y 1470).
 * - Lengan harus benar-benar MENYENTUH objek yang dipegang/diantar.
 * - Prop jangan menempel di kepala sampai kebaca seperti halo.
 * - Pose harus jelas: lengan terlihat, tidak tertutup kepala.
 * Detail desain + beat table: src/stickman-pengangguran/README.md
 * =====================================================================
 */

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const INK = "#111111";
const SANS = "'Arial Rounded MT Bold', 'Helvetica Rounded', Arial, sans-serif";

/* ------------------------------ Budi: kepala (sama seperti episode kopi) ------------------------------ */
type Expr = "neutral" | "sleepy" | "stiff" | "sad" | "determined" | "happy" | "relieved";

const BROWS: Record<Expr, [string, string]> = {
  neutral: ["M -52 -12 L -14 -16", "M 14 -16 L 52 -12"],
  sleepy: ["M -52 -8 L -14 -12", "M 14 -12 L 52 -8"],
  stiff: ["M -52 -22 L -14 -18", "M 14 -18 L 52 -22"],
  sad: ["M -52 -18 L -14 -6", "M 14 -6 L 52 -18"],
  determined: ["M -52 -8 L -12 -20", "M 12 -20 L 52 -8"],
  happy: ["M -52 -20 Q -33 -28 -14 -22", "M 14 -22 Q 33 -28 52 -20"],
  relieved: ["M -52 -20 Q -33 -26 -14 -20", "M 14 -20 Q 33 -26 52 -20"],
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
    <circle r={78} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
    {/* beanie merah */}
    <path d="M -78 -20 A 78 78 0 0 1 78 -20 Z" fill="#E63946" stroke={INK} strokeWidth={5} />
    <line x1={-40} y1={-62} x2={-40} y2={-36} stroke="#B91C1C" strokeWidth={4} strokeLinecap="round" />
    <line x1={0} y1={-74} x2={0} y2={-38} stroke="#B91C1C" strokeWidth={4} strokeLinecap="round" />
    <line x1={40} y1={-62} x2={40} y2={-36} stroke="#B91C1C" strokeWidth={4} strokeLinecap="round" />
    <rect x={-80} y={-28} width={160} height={26} rx={13} fill="#C1121F" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-84} r={15} fill="#E63946" stroke={INK} strokeWidth={4} />
    {/* mata — sleepy: setengah tertutup */}
    <g transform={`translate(${lookX} ${lookY})`}>
      {expr === "happy" || expr === "relieved" ? (
        <>
          <path d="M -40 24 Q -30 12 -20 24" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M 20 24 Q 30 12 40 24" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={-30} cy={22} rx={8} ry={blink ? 1.5 : expr === "sleepy" ? 3.5 : 8} fill={INK} />
          <ellipse cx={30} cy={22} rx={8} ry={blink ? 1.5 : expr === "sleepy" ? 3.5 : 8} fill={INK} />
        </>
      )}
    </g>
    {BROWS[expr].map((d, i) => (
      <path key={i} d={d} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    ))}
    {expr === "stiff" ? (
      <line x1={-16} y1={58} x2={16} y2={58} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ) : expr === "happy" || expr === "relieved" ? (
      <path d="M -20 52 Q 0 74 20 52" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    ) : expr === "sad" ? (
      <path d="M -16 66 Q 0 52 16 66" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ) : expr === "sleepy" ? (
      <path d="M -10 60 Q 0 66 10 60" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ) : (
      <line x1={-14} y1={56} x2={14} y2={56} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    )}
  </g>
);

/* Syal kuning kecil — menempel di leher, bentuk TETAP. */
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

/* ------------------------------ Ibu: sanggul + daster ------------------------------ */
const IbuHead: React.FC<{
  x: number; y: number; tilt?: number; blink?: boolean; expr?: "neutral" | "sad" | "happy";
}> = ({ x, y, tilt = 0, blink = false, expr = "neutral" }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <circle r={70} fill="#FFE8D6" stroke={INK} strokeWidth={6} />
    {/* rambut + sanggul */}
    <path d="M -70 -14 A 70 70 0 0 1 70 -14 Z" fill="#3E2723" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-72} r={22} fill="#3E2723" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-72} r={10} fill="#5D4037" />
    {/* mata */}
    {expr === "happy" ? (
      <>
        <path d="M -36 20 Q -27 10 -18 20" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M 18 20 Q 27 10 36 20" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
    ) : (
      <>
        <ellipse cx={-27} cy={18} rx={7} ry={blink ? 1.5 : 7} fill={INK} />
        <ellipse cx={27} cy={18} rx={7} ry={blink ? 1.5 : 7} fill={INK} />
      </>
    )}
    {/* alis tipis */}
    <path d="M -44 -4 L -12 -8" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M 12 -8 L 44 -4" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    {/* mulut */}
    {expr === "happy" ? (
      <path d="M -16 46 Q 0 62 16 46" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ) : expr === "sad" ? (
      <path d="M -14 58 Q 0 48 14 58" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ) : (
      <line x1={-12} y1={50} x2={12} y2={50} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    )}
    {/* pipi merona tipis */}
    <circle cx={-44} cy={36} r={8} fill="#F4A988" opacity={0.7} />
    <circle cx={44} cy={36} r={8} fill="#F4A988" opacity={0.7} />
  </g>
);

/* Daster Ibu: trapesium bunga — dari bahu ke bawah lutut, kaki kecil di bawahnya. */
const Daster: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = "#E76F9B" }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -34 0 L 34 0 L 62 168 L -62 168 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={-24} cy={60} r={9} fill="#FFFFFF" opacity={0.85} />
    <circle cx={18} cy={96} r={9} fill="#FFFFFF" opacity={0.85} />
    <circle cx={-6} cy={132} r={9} fill="#FFD98A" opacity={0.9} />
    <circle cx={30} cy={36} r={8} fill="#FFD98A" opacity={0.9} />
    {/* kaki kecil di bawah daster */}
    <line x1={-22} y1={168} x2={-26} y2={196} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <line x1={22} y1={168} x2={26} y2={196} stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/* ------------------------------ Bapak: peci hitam + kemeja ------------------------------ */
const BapakHead: React.FC<{ x: number; y: number; tilt?: number }> = ({ x, y, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <circle r={72} fill="#FFE8D6" stroke={INK} strokeWidth={6} />
    {/* peci hitam */}
    <path d="M -72 -18 A 72 72 0 0 1 72 -18 Z" fill="#1F1F1F" stroke={INK} strokeWidth={4} />
    <rect x={-72} y={-26} width={144} height={14} rx={7} fill="#1F1F1F" stroke={INK} strokeWidth={3} />
    <ellipse cx={-28} cy={20} rx={7} ry={7} fill={INK} />
    <ellipse cx={28} cy={20} rx={7} ry={7} fill={INK} />
    <path d="M -48 -6 L -12 -10" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M 12 -10 L 48 -6" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <line x1={-12} y1={52} x2={12} y2={52} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    {/* kumis tipis */}
    <path d="M -16 40 Q 0 48 16 40" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
  </g>
);

/* ------------------------------ Tetangga: topi hijau + kacamata ------------------------------ */
const TetanggaHead: React.FC<{ x: number; y: number; tilt?: number; blink?: boolean }> = ({
  x, y, tilt = 0, blink = false,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <circle r={72} fill="#FFE8D6" stroke={INK} strokeWidth={6} />
    {/* topi hijau */}
    <path d="M -72 -16 A 72 72 0 0 1 72 -16 Z" fill="#2A9D8F" stroke={INK} strokeWidth={4} />
    <rect x={-74} y={-24} width={148} height={14} rx={7} fill="#21867A" stroke={INK} strokeWidth={3} />
    {/* kacamata bulat */}
    <circle cx={-28} cy={18} r={17} fill="none" stroke={INK} strokeWidth={4} />
    <circle cx={28} cy={18} r={17} fill="none" stroke={INK} strokeWidth={4} />
    <line x1={-11} y1={18} x2={11} y2={18} stroke={INK} strokeWidth={4} />
    <ellipse cx={-28} cy={18} rx={5} ry={blink ? 1 : 5} fill={INK} />
    <ellipse cx={28} cy={18} rx={5} ry={blink ? 1 : 5} fill={INK} />
    <path d="M -48 -8 L -12 -12" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M 12 -12 L 48 -8" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M -14 52 Q 0 60 14 52" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
  </g>
);

/* ------------------------------ scene wrapper ------------------------------ */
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

/* Uap: 3 gumpalan putih naik bergantian. */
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

/* Matahari + sinar. */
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

/* Lantai kayu — papan berserat. */
const WoodFloor: React.FC<{ y?: number }> = ({ y = 1300 }) => (
  <g>
    <rect y={y} width={1080} height={620} fill="#C08A52" />
    {[0, 1, 2, 3, 4].map((i) => {
      const yy = y + 20 + i * 120;
      return (
        <g key={i}>
          <line x1={0} y1={yy} x2={1080} y2={yy} stroke="#8A5A2E" strokeWidth={4} />
          <path d={`M 60 ${yy + 44} Q 360 ${yy + 34} 660 ${yy + 46} T 1020 ${yy + 42}`} fill="none" stroke="#8A5A2E" strokeWidth={3} opacity={0.6} />
        </g>
      );
    })}
  </g>
);

/* Meja makan: papan atas + kaki + laci. */
const Table: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 560 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={0} width={w} height={26} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
    <rect x={-w / 2 + 24} y={26} width={26} height={170} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={w / 2 - 50} y={26} width={26} height={170} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={-w / 2 + 60} y={40} width={w - 120} height={52} rx={6} fill="#C08A52" stroke="#6B4423" strokeWidth={3} />
    <circle cx={0} cy={66} r={7} fill="#6B4423" />
  </g>
);

/* Jam dinding — tanpa angka/tulisan, jarum menunjuk ~10:10 (siang). */
const WallClock: React.FC<{ x: number; y: number; hourDeg?: number; minDeg?: number }> = ({
  x, y, hourDeg = 305, minDeg = 60,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={62} fill="#FFFDF5" stroke={INK} strokeWidth={5} />
    <circle r={52} fill="none" stroke="#D9C08A" strokeWidth={2} />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
      const a = (i * Math.PI) / 6;
      return (
        <line key={i} x1={Math.sin(a) * 46} y1={-Math.cos(a) * 46} x2={Math.sin(a) * 52} y2={-Math.cos(a) * 52} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      );
    })}
    <line x1={0} y1={0} x2={Math.sin((hourDeg * Math.PI) / 180) * 30} y2={-Math.cos((hourDeg * Math.PI) / 180) * 30} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin((minDeg * Math.PI) / 180) * 44} y2={-Math.cos((minDeg * Math.PI) / 180) * 44} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <circle r={6} fill={INK} />
  </g>
);

/* Tempat tidur: rangka kayu + bantal + selimut biru. */
const Bed: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* kepala tempat tidur — rendah, di belakang badan Budi, tidak memotong leher */}
    <rect x={-260} y={-120} width={20} height={120} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={-260} y={-120} width={520} height={18} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    {/* kasur + bantal */}
    <rect x={-250} y={-60} width={500} height={60} rx={12} fill="#FFFDF5" stroke="#D9C08A" strokeWidth={4} />
    <rect x={-240} y={-110} width={150} height={52} rx={20} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
    {/* selimut biru menutupi kaki */}
    <path d="M -60 -60 L 250 -60 L 250 40 Q 250 62 228 62 L -60 62 Q -84 62 -84 38 L -84 -38 Q -84 -60 -60 -60 Z" fill="#4A90D9" stroke={INK} strokeWidth={4} />
    <path d="M -60 -60 L 250 -60 L 250 -30 L -60 -30 Z" fill="#6AA9E8" stroke={INK} strokeWidth={3} />
    {/* kaki ranjang */}
    <rect x={-250} y={0} width={18} height={60} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={232} y={0} width={18} height={60} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
  </g>
);

/* Panci besar di atas kompor — untuk s4 (Ibu + Budi masak). */
const BigPot: React.FC<{ x: number; y: number; frame: number; scale?: number }> = ({ x, y, frame, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-72} y={0} width={144} height={64} rx={10} fill="#9CA3AF" stroke={INK} strokeWidth={4.5} />
    <ellipse cx={0} cy={0} rx={72} ry={14} fill="#6B7280" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={52} ry={8} fill="#D9A441" />
    <circle cx={-20} cy={-2} r={7} fill="#B45309" />
    <circle cx={16} cy={2} r={7} fill="#92400E" />
    <line x1={-72} y1={18} x2={-96} y2={10} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <line x1={72} y1={18} x2={96} y2={10} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <Steam x={0} y={-16} frame={frame} />
  </g>
);

/* Lapak sarapan: meja + atap terpal + panci + mangkok. */
const Stall: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* tiang + atap terpal biru */}
    <rect x={-260} y={-330} width={14} height={330} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={246} y={-330} width={14} height={330} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <path d="M -290 -330 L 290 -330 L 250 -392 L -250 -392 Z" fill="#2A9D8F" stroke={INK} strokeWidth={4} />
    <path d="M -290 -330 L 290 -330 L 250 -392 L -250 -392 Z" fill="#FFFFFF" opacity={0.12} />
    {/* meja lapak */}
    <rect x={-280} y={0} width={560} height={26} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
    <rect x={-256} y={26} width={24} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={232} y={26} width={24} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    {/* panci + mangkok di atas meja */}
    <BigPot x={-140} y={-64} frame={frame} scale={0.85} />
    <BigPot x={160} y={-64} frame={frame} scale={0.85} />
    <g transform="translate(60 -20)">
      <path d="M -44 0 L 44 0 L 34 34 Q 32 44 0 44 Q -32 44 -34 34 Z" fill="#FFFDF5" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={44} ry={9} fill="#F2D8A0" stroke={INK} strokeWidth={3.5} />
      <circle cx={-14} cy={-2} r={6} fill="#2A9D8F" />
      <circle cx={12} cy={0} r={6} fill="#E63946" />
    </g>
    {/* lampu gantung lapak */}
    <line x1={0} y1={-392} x2={0} y2={-352} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-336} r={16} fill="#FFD98A" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-336} r={30} fill="#FFD98A" opacity={0.35} />
  </g>
);

/* Uang kertas hijau — di tangan Budi, diserahkan ke Ibu. */
const MoneyNotes: React.FC<{ x: number; y: number; tilt?: number }> = ({ x, y, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <rect x={-34} y={-16} width={68} height={32} rx={6} fill="#57CC99" stroke={INK} strokeWidth={3.5} />
    <rect x={-28} y={-11} width={56} height={22} rx={4} fill="#A7F3D0" stroke={INK} strokeWidth={2} />
    <circle cx={0} cy={0} r={8} fill="#2A9D8F" stroke={INK} strokeWidth={2} />
    <rect x={-34} y={-16} width={68} height={32} rx={6} fill="none" stroke={INK} strokeWidth={3.5} />
  </g>
);

/* Ayam kampung — detail hidup jalan kampung. */
const Chicken: React.FC<{ x: number; y: number; frame: number; scale?: number }> = ({ x, y, frame, scale = 1 }) => {
  const peck = Math.max(0, Math.sin(frame / 14)) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={0} rx={34} ry={24} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      <circle cx={26} cy={-26 - peck * 0.4} r={16} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      <path d="M 40 -28 L 52 -24 L 40 -20 Z" fill="#F59E0B" stroke={INK} strokeWidth={2.5} />
      <path d="M 26 -42 Q 30 -52 36 -44 Q 30 -46 26 -42 Z" fill="#E63946" stroke={INK} strokeWidth={2} />
      <path d="M -30 -8 Q -44 -14 -46 -2" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <line x1={-10} y1={22} x2={-12} y2={38} stroke="#F59E0B" strokeWidth={5} strokeLinecap="round" />
      <line x1={10} y1={22} x2={12} y2={38} stroke="#F59E0B" strokeWidth={5} strokeLinecap="round" />
      <circle cx={30} cy={-28 - peck * 0.4} r={3} fill={INK} />
    </g>
  );
};

/* ------------------------------ s1: kamar pagi, Budi bangun siang ------------------------------ */
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  /* Budi duduk tegak di ranjang f 30–90, lalu mengucek mata */
  const sitUp = smooth((f - 30) / 45);
  const headY = 1004 - 42 * sitUp;
  const rub = smooth((f - 100) / 18) * (1 - smooth((f - 150) / 18));
  const blink = (f >= 60 && f <= 64) || (f >= 150 && f <= 154);
  /* Bapak keluar pintu kiri — melangkah perlahan ke kiri */
  const bapakX = 150 - f * 0.25;
  return (
    <Stage>
      <defs>
        <linearGradient id="p1Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5E6C8" />
          <stop offset="100%" stopColor="#E8D3A8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#p1Wall)" />
      {/* jendela: matahari sudah tinggi */}
      <g>
        <rect x={700} y={240} width={300} height={360} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={6} />
        <rect x={712} y={252} width={276} height={336} fill="#8FC7DE" />
        <Sun x={940} y={340} r={40} frame={f} />
        <line x1={850} y1={240} x2={850} y2={600} stroke="#8A5A2E" strokeWidth={5} />
        <line x1={700} y1={420} x2={1000} y2={420} stroke="#8A5A2E" strokeWidth={5} />
      </g>
      {/* jam dinding ~10:10 */}
      <WallClock x={500} y={330} />
      {/* pintu kiri — Bapak baru keluar */}
      <rect x={36} y={560} width={170} height={560} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={5} />
      <circle cx={182} cy={840} r={9} fill="#FFD98A" stroke={INK} strokeWidth={3} />
      <WoodFloor />
      {/* Ibu: badan + daster dulu (kaki di bawah meja dapur) */}
      <Limb x1={830} y1={900} x2={830} y2={1080} />
      <Limb x1={830} y1={1080} x2={800} y2={1294} />
      <Limb x1={830} y1={1080} x2={860} y2={1294} />
      <Daster x={830} y={936} />
      {/* meja dapur SOLID (lemari) — menutupi kaki Ibu di bawahnya */}
      <g transform="translate(830 1080)">
        <rect x={-130} y={0} width={260} height={220} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
        <line x1={0} y1={0} x2={0} y2={220} stroke="#6B4423" strokeWidth={3} />
        <rect x={-110} y={30} width={90} height={160} rx={6} fill="#C08A52" stroke="#6B4423" strokeWidth={3} />
        <rect x={20} y={30} width={90} height={160} rx={6} fill="#C08A52" stroke="#6B4423" strokeWidth={3} />
        <circle cx={-30} cy={110} r={7} fill="#6B4423" />
        <circle cx={30} cy={110} r={7} fill="#6B4423" />
        <rect x={-130} y={0} width={260} height={20} rx={8} fill="#C08A52" stroke="#6B4423" strokeWidth={3} />
      </g>
      <BigPot x={830} y={1016} frame={f} scale={0.8} />
      <Halo x={830} y={1000} r={300} color="#FFD98A" opacity={0.25} id="p1halo" />
      {/* lengan Ibu MENYENTUH bibir panci */}
      <Limb x1={830} y1={930} x2={800} y2={1000} x3={818} y3={1024} />
      <Limb x1={830} y1={930} x2={862} y2={1000} x3={846} y3={1024} />
      <IbuHead x={830} y={856} tilt={4} blink={blink} expr="neutral" />
      {/* Bapak keluar pintu — badan kecil di kiri, tas di tangan */}
      <g opacity={bapakX > -40 ? 1 : 0}>
        <Limb x1={bapakX} y1={980} x2={bapakX} y2={1120} />
        <Limb x1={bapakX} y1={1120} x2={bapakX - 26} y2={1294} />
        <Limb x1={bapakX} y1={1120} x2={bapakX + 26} y2={1294} />
        <Limb x1={bapakX} y1={1010} x2={bapakX + 44} y2={1070} x3={bapakX + 58} y3={1140} />
        <rect x={bapakX + 48} y={1120} width={44} height={56} rx={8} fill="#8A5A2E" stroke={INK} strokeWidth={4} />
        <BapakHead x={bapakX} y={910} tilt={-2} />
      </g>
      {/* ranjang Budi */}
      <Bed x={430} y={1240} />
      <Halo x={430} y={1050} r={340} color="#FFD98A" opacity={0.3} id="p1halo2" />
      {/* Budi DUDUK di ranjang: badan tegak dari balik selimut, kaki di bawah selimut */}
      <Limb x1={430} y1={1080} x2={430} y2={1180} />
      {/* lengan kiri di atas selimut */}
      <Limb x1={430} y1={1110} x2={380} y2={1170} x3={340} y3={1180} />
      {/* lengan kanan mengucek mata — siku & tangan di LUAR kepala, tidak melintasi wajah */}
      <Limb x1={430} y1={1110} x2={512} y2={1050 - 30 * rub} x3={530} y3={1005 - 35 * rub} />
      <Scarf x={430} y={1086} />
      <BudiHead x={430} y={headY} tilt={-4} blink={blink} expr="sleepy" />
    </Stage>
  );
};

/* ------------------------------ s2: depan rumah, tetangga bertanya ------------------------------ */
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 70 && f <= 74) || (f >= 170 && f <= 174);
  /* tetangga melangkah pelan ke kiri mendekat, lalu berhenti + melambai */
  const neighX = 830 - Math.min(f * 0.9, 90);
  const wave = Math.sin(f / 9) * 14 * smooth((f - 60) / 20);
  /* Budi senyum kaku: kepala sedikit menunduk di tengah shot */
  const bow = smooth((f - 90) / 25) * (1 - smooth((f - 170) / 25));
  return (
    <Stage>
      <defs>
        <linearGradient id="p2Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BFE3F0" />
          <stop offset="60%" stopColor="#E8F4F8" />
          <stop offset="100%" stopColor="#FFF3D6" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#p2Sky)" />
      <Sun x={880} y={260} r={80} frame={f} />
      <g fill="#FFFFFF" opacity={0.85}>
        <ellipse cx={240} cy={200} rx={110} ry={26} />
        <ellipse cx={300} cy={180} rx={80} ry={24} />
        <ellipse cx={620} cy={130} rx={90} ry={22} />
      </g>
      {/* rumah kiri + rumah kanan */}
      <rect x={0} y={560} width={300} height={740} fill="#F5E6C8" stroke="#D9C08A" strokeWidth={4} />
      <path d="M -20 560 L 150 440 L 320 560 Z" fill="#C05621" stroke={INK} strokeWidth={4} />
      <rect x={90} y={760} width={120} height={200} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={4} />
      <rect x={830} y={620} width={250} height={680} fill="#E8D3A8" stroke="#D9C08A" strokeWidth={4} />
      <path d="M 810 620 L 955 510 L 1100 620 Z" fill="#2A9D8F" stroke={INK} strokeWidth={4} />
      <rect x={900} y={800} width={110} height={180} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={4} />
      {/* jalan kampung + pagar */}
      <rect y={1300} width={1080} height={620} fill="#B9B3A8" />
      <line x1={0} y1={1420} x2={1080} y2={1420} stroke="#FFFFFF" strokeWidth={8} strokeDasharray="46 34" />
      <rect x={300} y={1180} width={480} height={120} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
      <line x1={300} y1={1220} x2={780} y2={1220} stroke="#8A5A2E" strokeWidth={3} />
      <line x1={300} y1={1260} x2={780} y2={1260} stroke="#8A5A2E" strokeWidth={3} />
      {/* ayam kampung mematuk */}
      <Chicken x={880} y={1470} frame={f} />
      <Chicken x={180} y={1560} frame={f + 30} scale={0.8} />
      <Halo x={470} y={1050} r={360} color="#FFD98A" opacity={0.28} id="p2halo" />
      {/* Budi BERDIRI di depan pagar, kaki menapak jalan y 1470 */}
      <Limb x1={470} y1={1088} x2={470} y2={1280} />
      <Limb x1={470} y1={1280} x2={418} y2={1470} />
      <Limb x1={470} y1={1280} x2={522} y2={1470} />
      {/* lengan kiri di samping badan, tangan kanan di dada (gugup) */}
      <Limb x1={470} y1={1120} x2={420} y2={1210} x3={432} y3={1280} />
      <Limb x1={470} y1={1120} x2={510} y2={1180} x3={492} y3={1220} />
      <Scarf x={470} y={1094} />
      <BudiHead x={470} y={1004} tilt={4 + 8 * bow} blink={blink} expr="stiff" />
      {/* Tetangga BERDIRI di kanan, kaki menapak jalan y 1470 */}
      <Limb x1={neighX} y1={1088} x2={neighX} y2={1280} />
      <Limb x1={neighX} y1={1280} x2={neighX - 52} y2={1470} />
      <Limb x1={neighX} y1={1280} x2={neighX + 52} y2={1470} />
      {/* lengan kanan tetangga terangkat melambai/bertanya */}
      <Limb x1={neighX} y1={1120} x2={neighX - 60} y2={1060} x3={neighX - 84} y3={980 + wave} />
      {/* lengan kiri di pinggang */}
      <Limb x1={neighX} y1={1120} x2={neighX + 56} y2={1190} x3={neighX + 30} y3={1250} />
      <TetanggaHead x={neighX} y={1004} tilt={-4} blink={blink} />
    </Stage>
  );
};

/* ------------------------------ s3: meja makan, Budi nunduk ------------------------------ */
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 60 && f <= 64) || (f >= 140 && f <= 144);
  /* Budi menunduk makin dalam di tengah shot */
  const bow = smooth((f - 50) / 30);
  const headY = 1004 + 26 * bow;
  const headTilt = 6 + 16 * bow;
  /* Ibu menyajikan: tangan kanan ke piring di meja */
  const serve = smooth((f - 30) / 25);
  return (
    <Stage>
      <defs>
        <linearGradient id="p3Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5E6C8" />
          <stop offset="100%" stopColor="#E8D3A8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#p3Wall)" />
      {/* lampu gantung hangat */}
      <line x1={540} y1={0} x2={540} y2={180} stroke={INK} strokeWidth={4} />
      <circle cx={540} cy={200} r={26} fill="#FFD98A" stroke={INK} strokeWidth={4} />
      <circle cx={540} cy={200} r={90} fill="#FFD98A" opacity={0.25} />
      {/* jendela sore */}
      <g>
        <rect x={760} y={280} width={260} height={320} rx={10} fill="#FFC98A" stroke="#8A5A2E" strokeWidth={6} />
        <rect x={772} y={292} width={236} height={296} fill="#FFB26B" />
        <Sun x={960} y={420} r={30} frame={f} />
        <line x1={890} y1={280} x2={890} y2={600} stroke="#8A5A2E" strokeWidth={5} />
        <line x1={760} y1={440} x2={1020} y2={440} stroke="#8A5A2E" strokeWidth={5} />
      </g>
      {/* kursi kosong Bapak + peci tergantung di sandaran */}
      <g transform="translate(880 1180)">
        <rect x={-70} y={-160} width={14} height={160} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={56} y={-160} width={14} height={160} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={-70} y={-160} width={140} height={16} rx={7} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
        <rect x={-84} y={0} width={168} height={20} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
        <path d="M -40 -176 A 40 40 0 0 1 40 -176 Z" fill="#1F1F1F" stroke={INK} strokeWidth={3.5} />
      </g>
      <WoodFloor />
      {/* meja makan — digeser kiri supaya Ibu (x 800) tidak tertutup/tertindih meja */}
      <Table x={500} y={1180} w={560} />
      <g transform="translate(420 1168)">
        <ellipse cx={0} cy={0} rx={52} ry={16} fill="#FFFDF5" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={-4} rx={38} ry={10} fill="#F2D8A0" stroke={INK} strokeWidth={3} />
      </g>
      <g transform="translate(620 1168)">
        <ellipse cx={0} cy={0} rx={46} ry={14} fill="#FFFDF5" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={-4} rx={32} ry={9} fill="#D9A441" stroke={INK} strokeWidth={3} />
      </g>
      <g transform="translate(700 1160)">
        <path d="M -30 0 L 30 0 L 24 22 Q 22 30 0 30 Q -22 30 -24 22 Z" fill="#2A9D8F" stroke={INK} strokeWidth={3.5} />
        <circle cx={-8} cy={-4} r={6} fill="#57CC99" />
        <circle cx={10} cy={-2} r={6} fill="#E63946" />
      </g>
      <Halo x={470} y={1050} r={360} color="#FFD98A" opacity={0.3} id="p3halo" />
      {/* Budi DUDUK di kursi kiri meja, kaki menapak lantai y 1470 */}
      <g>
        <rect x={330} y={1180} width={150} height={20} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
        <rect x={340} y={1200} width={16} height={130} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={454} y={1200} width={16} height={130} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
      </g>
      <Limb x1={405} y1={1088} x2={405} y2={1260} />
      <Limb x1={405} y1={1260} x2={470} y2={1300} x3={466} y3={1470} />
      <Limb x1={405} y1={1260} x2={350} y2={1300} x3={354} y3={1470} />
      {/* lengan Budi di meja, tangan MENYENTUH tepi meja */}
      <Limb x1={405} y1={1120} x2={470} y2={1170} x3={520} y3={1180} />
      <Limb x1={405} y1={1120} x2={370} y2={1170} x3={360} y3={1180} />
      <Scarf x={405} y={1094} />
      <BudiHead x={405} y={headY} tilt={headTilt} blink={blink} expr="sad" />
      {/* Ibu BERDIRI di kanan meja, menyajikan — tangan kanan MENYENTUH piring */}
      <Limb x1={800} y1={900} x2={800} y2={1080} />
      <Limb x1={800} y1={1080} x2={772} y2={1294} />
      <Limb x1={800} y1={1080} x2={828} y2={1294} />
      <Limb x1={800} y1={930} x2={740} y2={1010} x3={700} y3={1090} />
      {/* lengan kanan Ibu ke piring (bergerak turun saat serve) */}
      <Limb x1={800} y1={930} x2={730} y2={1040} x3={688} y3={1130 + 30 * (1 - serve)} />
      <Daster x={800} y={936} />
      <IbuHead x={800} y={856} tilt={-3} blink={blink} expr="neutral" />
    </Stage>
  );
};

/* ------------------------------ s4: subuh, lapak sarapan ------------------------------ */
const Scene4: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 70 && f <= 74) || (f >= 170 && f <= 174);
  /* Budi mengaduk panci — lengan kanan bergerak naik-turun */
  const stir = Math.sin(f / 12) * 10;
  /* matahari terbit pelan */
  const sunY = 560 - smooth(f / 200) * 120;
  return (
    <Stage>
      <defs>
        <linearGradient id="p4Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B3A67" />
          <stop offset="45%" stopColor="#7A6A9B" />
          <stop offset="75%" stopColor="#FF9E6B" />
          <stop offset="100%" stopColor="#FFC98A" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#p4Sky)" />
      {/* bintang yang memudar */}
      <g fill="#FFFFFF" opacity={0.8 * (1 - smooth(f / 150))}>
        <circle cx={180} cy={140} r={5} />
        <circle cx={420} cy={90} r={4} />
        <circle cx={700} cy={160} r={5} />
        <circle cx={950} cy={110} r={4} />
        <circle cx={560} cy={200} r={4} />
      </g>
      <Sun x={880} y={sunY} r={70} frame={f} />
      {/* rumah di belakang lapak */}
      <rect x={60} y={700} width={280} height={600} fill="#5A4A6B" stroke="#3E3450" strokeWidth={4} />
      <path d="M 40 700 L 200 590 L 360 700 Z" fill="#3E3450" stroke={INK} strokeWidth={4} />
      <rect x={120} y={880} width={120} height={200} rx={8} fill="#3E3450" stroke={INK} strokeWidth={4} />
      <rect x={760} y={760} width={260} height={540} fill="#5A4A6B" stroke="#3E3450" strokeWidth={4} />
      <path d="M 740 760 L 890 660 L 1040 760 Z" fill="#3E3450" stroke={INK} strokeWidth={4} />
      {/* jalan */}
      <rect y={1300} width={1080} height={620} fill="#8A8378" />
      <line x1={0} y1={1420} x2={1080} y2={1420} stroke="#FFFFFF" strokeWidth={8} strokeDasharray="46 34" opacity={0.7} />
      <Stall x={540} y={1300} frame={f} />
      <Halo x={540} y={1050} r={420} color="#FFD98A" opacity={0.35} id="p4halo" />
      {/* Ibu di kiri lapak, mengaduk panci — tangan di panci */}
      <Limb x1={300} y1={900} x2={300} y2={1080} />
      <Limb x1={300} y1={1080} x2={272} y2={1294} />
      <Limb x1={300} y1={1080} x2={328} y2={1294} />
      {/* Ibu: tangan kanan MENYENTUH bibir panci kirinya */}
      <Limb x1={300} y1={930} x2={360} y2={1080} x3={398} y3={1214} />
      <Limb x1={300} y1={930} x2={250} y2={1010} x3={240} y3={1090} />
      <Daster x={300} y={936} />
      <IbuHead x={300} y={856} tilt={3} blink={blink} expr="neutral" />
      {/* Budi di kanan lapak: badan + kaki menapak lantai y 1294 */}
      <Limb x1={790} y1={900} x2={790} y2={1080} />
      <Limb x1={790} y1={1080} x2={762} y2={1294} />
      <Limb x1={790} y1={1080} x2={818} y2={1294} />
      {/* Budi: tangan kanan memegang sendok panjang — siku menekuk, tangan di
          ujung sendok (sendok yang menjembatani ke panci, bukan lengan yang memanjang) */}
      <Limb x1={790} y1={930} x2={730} y2={1000 + stir} x3={700} y3={1100 + stir} />
      <Limb x1={790} y1={930} x2={840} y2={1010} x3={852} y3={1090} />
      {/* sendok panjang di panci, di ujung tangan Budi */}
      <line x1={700} y1={1100 + stir} x2={700} y2={1228} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={700} cy={1232} rx={12} ry={7} fill="#9CA3AF" stroke={INK} strokeWidth={3} />
      <Scarf x={790} y={906} />
      <BudiHead x={790} y={826} tilt={-3} blink={blink} expr="determined" />
    </Stage>
  );
};

/* ------------------------------ s5: teras sore, Budi serahkan uang ke Ibu ------------------------------ */
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 60 && f <= 64) || (f >= 180 && f <= 184);
  /* uang berpindah: dari tangan Budi ke tangan Ibu f 60–140 */
  const give = smooth((f - 60) / 60);
  const moneyX = 640 - 70 * give;
  const moneyY = 1120 - 20 * give;
  /* Ibu tersenyum lebar setelah menerima */
  const ibuExpr = (f > 140 ? "happy" : "neutral") as "neutral" | "happy";
  return (
    <Stage>
      <defs>
        <linearGradient id="p5Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE3B3" />
          <stop offset="55%" stopColor="#FFC98A" />
          <stop offset="100%" stopColor="#FF9E6B" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#p5Sky)" />
      <Sun x={880} y={300} r={92} frame={f} />
      <g fill="#FFFFFF" opacity={0.85}>
        <ellipse cx={240} cy={200} rx={110} ry={26} />
        <ellipse cx={300} cy={180} rx={80} ry={24} />
        <ellipse cx={620} cy={130} rx={90} ry={22} />
      </g>
      {/* dinding rumah + pintu */}
      <rect x={0} y={380} width={340} height={920} fill="#F5E6C8" stroke="#D9C08A" strokeWidth={4} />
      <rect x={60} y={620} width={180} height={260} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={5} />
      <line x1={150} y1={620} x2={150} y2={880} stroke="#8A5A2E" strokeWidth={4} />
      <line x1={60} y1={750} x2={240} y2={750} stroke="#8A5A2E" strokeWidth={4} />
      <rect x={40} y={980} width={150} height={320} rx={8} fill="#8A5A2E" stroke="#6B4423" strokeWidth={5} />
      <circle cx={168} cy={1140} r={8} fill="#FFD98A" stroke={INK} strokeWidth={3} />
      <WoodFloor />
      <Halo x={540} y={1050} r={420} color="#FFE9A8" opacity={0.4} id="p5halo" />
      {/* Budi BERDIRI kiri, kaki menapak lantai y 1294 */}
      <Limb x1={430} y1={912} x2={430} y2={1102} />
      <Limb x1={430} y1={1102} x2={388} y2={1294} />
      <Limb x1={430} y1={1102} x2={472} y2={1294} />
      {/* lengan kanan Budi terulur ke Ibu — tangan MENYENTUH uang */}
      <Limb x1={430} y1={948} x2={520} y2={1040} x3={moneyX - 20} y3={moneyY} />
      {/* lengan kiri di samping badan */}
      <Limb x1={430} y1={948} x2={380} y2={1030} x3={392} y3={1110} />
      <Scarf x={430} y={918} />
      <BudiHead x={430} y={828} tilt={-2} blink={blink} expr="relieved" />
      {/* Ibu BERDIRI kanan, kaki menapak lantai y 1294, tangan terulur menerima */}
      <Limb x1={700} y1={900} x2={700} y2={1080} />
      <Limb x1={700} y1={1080} x2={672} y2={1294} />
      <Limb x1={700} y1={1080} x2={728} y2={1294} />
      {/* kedua tangan Ibu terulur ke uang */}
      <Limb x1={700} y1={930} x2={640} y2={1020} x3={moneyX + 24} y3={moneyY + 4} />
      <Limb x1={700} y1={930} x2={650} y2={1080} x3={moneyX + 24} y3={moneyY + 18} />
      <Daster x={700} y={936} />
      <IbuHead x={700} y={856} tilt={-3} blink={blink} expr={ibuExpr} />
      {/* uang kertas di antara tangan mereka */}
      <MoneyNotes x={moneyX} y={moneyY} tilt={-8} />
    </Stage>
  );
};

/* ------------------------------ caption word-by-word ------------------------------ */
type CaptionPart = { voStart: number; voEnd: number; chunks: string[][] };
const CAPTION_PARTS: CaptionPart[] = [
  {
    voStart: 0,
    voEnd: 176,
    chunks: [
      ["Budi", "sudah", "dua"],
      ["tahun", "nganggur."],
      ["Tiap", "pagi,", "dia"],
      ["bangun", "paling"],
      ["siang", "di", "rumah."],
    ],
  },
  {
    voStart: 191,
    voEnd: 406,
    chunks: [
      ["Tetangga", "nanya,"],
      ["'kerja", "di", "mana"],
      ["sekarang?'"],
      ["Budi", "cuma", "senyum,"],
      ["padahal", "di", "dalam"],
      ["rasanya", "berat."],
    ],
  },
  {
    voStart: 422,
    voEnd: 594,
    chunks: [
      ["Di", "rumah,", "semua"],
      ["ditanggung", "bapak"],
      ["dan", "ibu."],
      ["Budi", "merasa,", "dia"],
      ["cuma", "beban."],
    ],
  },
  {
    voStart: 609,
    voEnd: 819,
    chunks: [
      ["Suatu", "pagi,", "Budi"],
      ["bangun", "paling"],
      ["pagi."],
      ["Dia", "bantu", "ibu"],
      ["masak,", "terus"],
      ["jualan", "sarapan"],
      ["di", "depan", "rumah."],
    ],
  },
  {
    voStart: 834,
    voEnd: 1094,
    chunks: [
      ["Belum", "kaya,", "belum"],
      ["kerja", "kantoran."],
      ["Tapi", "hari", "itu,"],
      ["Budi", "pulang", "bawa"],
      ["uang", "pertama."],
      ["Beban,", "pelan-pelan,"],
      ["jadi", "ringan."],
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
export const StickmanPengangguran: React.FC = () => {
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
      <Scene frame={frame} start={0} zoom={1.05} duration={191} fadeIn={false}>
        <Scene1 f={frame} />
      </Scene>
      <Scene frame={frame} start={191} zoom={1} duration={231}>
        <Scene2 f={frame - 191} />
      </Scene>
      <Scene frame={frame} start={422} zoom={1.05} duration={187}>
        <Scene3 f={frame - 422} />
      </Scene>
      <Scene frame={frame} start={609} zoom={1.06} duration={225}>
        <Scene4 f={frame - 609} />
      </Scene>
      <Scene frame={frame} start={834} zoom={1.05} duration={276}>
        <Scene5 f={frame - 834} />
      </Scene>
      <Caption frame={frame} />
      <Audio src={staticFile("audio/stickman-pengangguran/vo.mp3")} />
      <Audio src={staticFile("audio/gorengan/bgm.mp3")} volume={0.25} endAt={1110} />
    </div>
  );
};
