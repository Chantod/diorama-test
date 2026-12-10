import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";

/**
 * =====================================================================
 * BEDUL DAN LAMARAN KE-47 — episode 1 seri Bedul (31,7 dtk, 950f)
 * Format skill stickman-story-short. Remotion 2D murni (SVG/div),
 * tanpa Three.js, tanpa fal.ai / Veo / biaya apa pun ($0).
 *
 * KARAKTER (dikunci user 10 Des 2026 22.59 WIB): BEDUL — S1 Sistem
 * Informasi, sudah menganggur 2 tahun. Visual sama seperti Budi
 * sebelumnya (kepala bulat putih, beanie merah, syal kuning), tapi
 * nama di narasi/caption/storyboard adalah BEDUL. Jangan sebut Budi.
 *
 * Naskah SUDAH DISETUJUI user (jangan diubah):
 *   s1 "Bedul, sarjana Sistem Informasi. Sudah dua tahun nganggur."
 *   s2 "Lamaran ke-47 ditolak. Alasannya selalu sama: pengalaman
 *       minimal dua tahun."
 *   s3 "Padahal skill-nya ada. Dia bisa bikin website, bisa bikin
 *       kasir sederhana."
 *   s4 "Besoknya, Bedul bikinin warung ibu kasir sederhana. Gratis,
 *       buat latihan."
 *   s5 "Belum dapat kerja kantoran. Tapi hari itu, Bedul dapat uang
 *       pertama dari skill-nya sendiri."
 * Nada: inspiratif + empatik — Bedul tidak menunggu dipanggil kerja,
 * dia pakai ilmunya buat cari uang sendiri, satu langkah kecil dulu.
 *
 * VO: public/audio/stickman-bedul-ep1/vo.mp3 (suara D,
 *   avocado_v2:vg_id_m44, speed 92, loudnorm -16, 31,136 dtk) — span:
 *   p0 0–153f | p1 168–367f | p2 382–544f | p3 559–729f | p4 744–935f
 *   (jeda 0,5 dtk = 15f antar part; ekor 15f)
 * BGM: public/audio/gorengan/bgm.mp3, volume 0,25, endAt 950f.
 * Shot: s1 0–167 | s2 168–381 | s3 382–558 | s4 559–743 | s5 744–949.
 * Transisi: crossfade HANYA fade-in (12f) di atas scene lama.
 * Caption: max 3 kata, kata aktif kuning, timing proporsional panjang
 * kata di dalam span VO tiap part.
 *
 * Pelajaran dari episode sebelumnya (jangan diulangi):
 * - Kaki HARUS menapak lantai (berdiri y 1294 di lantai kayu, 1470 di jalan).
 * - Lengan harus benar-benar MENYENTUH objek yang dipegang/diantar.
 * - Prop jangan menempel di kepala sampai kebaca seperti halo.
 * - Pose harus jelas: lengan terlihat, tidak tertutup kepala.
 * - Tokoh yang berjalan harus benar-benar bergerak (bukan cuma geser).
 * =====================================================================
 */

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const INK = "#111111";
const SANS = "'Arial Rounded MT Bold', 'Helvetica Rounded', Arial, sans-serif";

/* ------------------------------ Bedul: kepala ------------------------------ */
type Expr = "neutral" | "sleepy" | "stiff" | "sad" | "determined" | "happy" | "relieved" | "thinking";

const BROWS: Record<Expr, [string, string]> = {
  neutral: ["M -52 -12 L -14 -16", "M 14 -16 L 52 -12"],
  sleepy: ["M -52 -8 L -14 -12", "M 14 -12 L 52 -8"],
  stiff: ["M -52 -22 L -14 -18", "M 14 -18 L 52 -22"],
  sad: ["M -52 -18 L -14 -6", "M 14 -6 L 52 -18"],
  determined: ["M -52 -8 L -12 -20", "M 12 -20 L 52 -8"],
  happy: ["M -52 -20 Q -33 -28 -14 -22", "M 14 -22 Q 33 -28 52 -20"],
  relieved: ["M -52 -20 Q -33 -26 -14 -20", "M 14 -20 Q 33 -26 52 -20"],
  thinking: ["M -52 -20 L -14 -14", "M 14 -14 L 52 -20"],
};

const BedulHead: React.FC<{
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
    {/* mata */}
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
    ) : expr === "thinking" ? (
      <path d="M -12 58 Q 0 64 12 58" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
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
    <path d="M -70 -14 A 70 70 0 0 1 70 -14 Z" fill="#3E2723" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-72} r={22} fill="#3E2723" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-72} r={10} fill="#5D4037" />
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
    <path d="M -44 -4 L -12 -8" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M 12 -8 L 44 -4" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    {expr === "happy" ? (
      <path d="M -16 46 Q 0 62 16 46" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ) : expr === "sad" ? (
      <path d="M -14 58 Q 0 48 14 58" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ) : (
      <line x1={-12} y1={50} x2={12} y2={50} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    )}
    <circle cx={-44} cy={36} r={8} fill="#F4A988" opacity={0.7} />
    <circle cx={44} cy={36} r={8} fill="#F4A988" opacity={0.7} />
  </g>
);

const Daster: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = "#E76F9B" }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -34 0 L 34 0 L 62 168 L -62 168 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={-24} cy={60} r={9} fill="#FFFFFF" opacity={0.85} />
    <circle cx={18} cy={96} r={9} fill="#FFFFFF" opacity={0.85} />
    <circle cx={-6} cy={132} r={9} fill="#FFD98A" opacity={0.9} />
    <circle cx={30} cy={36} r={8} fill="#FFD98A" opacity={0.9} />
    <line x1={-22} y1={168} x2={-26} y2={196} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <line x1={22} y1={168} x2={26} y2={196} stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/* ------------------------------ Tetangga: topi hijau + kacamata ------------------------------ */
const TetanggaHead: React.FC<{ x: number; y: number; tilt?: number; blink?: boolean }> = ({
  x, y, tilt = 0, blink = false,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <circle r={72} fill="#FFE8D6" stroke={INK} strokeWidth={6} />
    <path d="M -72 -16 A 72 72 0 0 1 72 -16 Z" fill="#2A9D8F" stroke={INK} strokeWidth={4} />
    <rect x={-74} y={-24} width={148} height={14} rx={7} fill="#21867A" stroke={INK} strokeWidth={3} />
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

/* Ijazah berbingkai di dinding — tanpa tulisan, hanya garis + segel emas. */
const Diploma: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-130} y={-90} width={260} height={180} rx={10} fill="#8A5A2E" stroke="#6B4423" strokeWidth={5} />
    <rect x={-114} y={-74} width={228} height={148} rx={6} fill="#FFFDF5" stroke="#D9C08A" strokeWidth={3} />
    <rect x={-84} y={-54} width={168} height={8} rx={4} fill="#D9C08A" />
    <rect x={-84} y={-34} width={120} height={6} rx={3} fill="#D9C08A" />
    <rect x={-84} y={-18} width={140} height={6} rx={3} fill="#D9C08A" />
    <rect x={-84} y={-2} width={100} height={6} rx={3} fill="#D9C08A" />
    <circle cx={64} cy={30} r={22} fill="#FFC93C" stroke="#E8A100" strokeWidth={4} />
    <circle cx={64} cy={30} r={10} fill="#E8A100" />
    <path d="M 52 48 L 46 66 L 58 60 L 64 70 L 70 60 L 82 66 L 76 48 Z" fill="#E63946" stroke={INK} strokeWidth={3} />
  </g>
);

/* Laptop — layar bisa berisi "code" / "email" / "kasir", tanpa teks. */
const Laptop: React.FC<{
  x: number;
  y: number;
  screen: "code" | "email" | "kasir";
  lidClose?: number; // 0 = terbuka penuh, 1 = tertutup
  glow?: boolean;
}> = ({ x, y, screen, lidClose = 0, glow = true }) => {
  const screenH = 150 - 120 * lidClose;
  return (
    <g transform={`translate(${x} ${y})`}>
      {glow && <ellipse cx={0} cy={-40} rx={190} ry={110} fill="#BFE3F0" opacity={0.35} />}
      {/* layar */}
      <rect x={-130} y={-150} width={260} height={screenH} rx={12} fill="#2B3A67" stroke={INK} strokeWidth={5} />
      {screenH > 60 && (
        <g>
          {screen === "code" && (
            <>
              <rect x={-112} y={-132} width={150} height={10} rx={5} fill="#57CC99" />
              <rect x={-112} y={-112} width={190} height={10} rx={5} fill="#FFD98A" />
              <rect x={-112} y={-92} width={120} height={10} rx={5} fill="#6AA9E8" />
              <rect x={-112} y={-72} width={170} height={10} rx={5} fill="#E76F9B" />
              <rect x={-112} y={-52} width={90} height={10} rx={5} fill="#57CC99" />
            </>
          )}
          {screen === "email" && (
            <>
              <rect x={-70} y={-120} width={140} height={90} rx={10} fill="#FFFDF5" stroke={INK} strokeWidth={4} />
              <path d="M -70 -120 L 0 -60 L 70 -120" fill="none" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={-52} r={26} fill="#E63946" stroke={INK} strokeWidth={4} />
              <line x1={-12} y1={-64} x2={12} y2={-40} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
              <line x1={12} y1={-64} x2={-12} y2={-40} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
            </>
          )}
          {screen === "kasir" && (
            <>
              <rect x={-112} y={-132} width={224} height={26} rx={8} fill="#2A9D8F" stroke={INK} strokeWidth={3} />
              <rect x={-112} y={-96} width={66} height={34} rx={8} fill="#FFC93C" stroke={INK} strokeWidth={3} />
              <rect x={-38} y={-96} width={66} height={34} rx={8} fill="#57CC99" stroke={INK} strokeWidth={3} />
              <rect x={36} y={-96} width={66} height={34} rx={8} fill="#E76F9B" stroke={INK} strokeWidth={3} />
              <rect x={-112} y={-52} width={66} height={34} rx={8} fill="#6AA9E8" stroke={INK} strokeWidth={3} />
              <rect x={-38} y={-52} width={66} height={34} rx={8} fill="#FFD98A" stroke={INK} strokeWidth={3} />
              <rect x={36} y={-52} width={66} height={34} rx={8} fill="#FF9E6B" stroke={INK} strokeWidth={3} />
              <rect x={-112} y={-8} width={224} height={16} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
            </>
          )}
        </g>
      )}
      {/* alas keyboard */}
      <rect x={-150} y={0} width={300} height={18} rx={8} fill="#9CA3AF" stroke={INK} strokeWidth={4} />
      <rect x={-110} y={4} width={220} height={8} rx={4} fill="#6B7280" />
    </g>
  );
};

/* Buku tulis warung — terbuka, garis coretan, tanpa teks. */
const Notebook: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -110 -10 L 0 -30 L 110 -10 L 110 50 L 0 70 L -110 50 Z" fill="#FFFDF5" stroke={INK} strokeWidth={4} />
    <line x1={0} y1={-30} x2={0} y2={70} stroke={INK} strokeWidth={3} />
    {[-14, 0, 14, 28, 42].map((dy, i) => (
      <g key={i}>
        <line x1={-96} y1={dy - 4} x2={-16} y2={dy - 14} stroke="#9CA3AF" strokeWidth={3} strokeLinecap="round" />
        <line x1={14} y1={dy - 14} x2={94} y2={dy - 4} stroke="#9CA3AF" strokeWidth={3} strokeLinecap="round" />
      </g>
    ))}
    <circle cx={70} cy={30} r={9} fill="#E63946" />
  </g>
);

/* Uang kertas hijau. */
const MoneyNotes: React.FC<{ x: number; y: number; tilt?: number }> = ({ x, y, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <rect x={-34} y={-16} width={68} height={32} rx={6} fill="#57CC99" stroke={INK} strokeWidth={3.5} />
    <rect x={-28} y={-11} width={56} height={22} rx={4} fill="#A7F3D0" stroke={INK} strokeWidth={2} />
    <circle cx={0} cy={0} r={8} fill="#2A9D8F" stroke={INK} strokeWidth={2} />
  </g>
);

/* Meja kerja: papan atas + kaki. */
const Desk: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 620 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={0} width={w} height={26} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
    <rect x={-w / 2 + 24} y={26} width={26} height={180} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={w / 2 - 50} y={26} width={26} height={180} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={-w / 2 + 60} y={40} width={w - 120} height={52} rx={6} fill="#C08A52" stroke="#6B4423" strokeWidth={3} />
    <circle cx={0} cy={66} r={7} fill="#6B4423" />
  </g>
);

/* Etalase warung: meja + toples + piring. */
const WarungCounter: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-300} y={0} width={600} height={26} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={4} />
    <rect x={-276} y={26} width={24} height={170} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={252} y={26} width={24} height={170} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    {/* toples kaca */}
    <g transform="translate(-180 -26)">
      <rect x={-34} y={-70} width={68} height={70} rx={10} fill="#D6EAF8" stroke={INK} strokeWidth={4} opacity={0.9} />
      <rect x={-38} y={-82} width={76} height={16} rx={6} fill="#E63946" stroke={INK} strokeWidth={3.5} />
      <circle cx={-12} cy={-40} r={9} fill="#D9A441" />
      <circle cx={12} cy={-24} r={9} fill="#8A5A2E" />
      <circle cx={0} cy={-52} r={8} fill="#57CC99" />
    </g>
    {/* piring */}
    <g transform="translate(180 -14)">
      <ellipse cx={0} cy={0} rx={52} ry={14} fill="#FFFDF5" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-4} rx={36} ry={9} fill="#F2D8A0" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

/* ------------------------------ s1: kamar Bedul, duduk di depan laptop ------------------------------ */
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 60 && f <= 64) || (f >= 130 && f <= 134);
  /* Bedul mengetik: lengan kanan naik-turun pelan */
  const type = Math.sin(f / 7) * 5;
  return (
    <Stage>
      <defs>
        <linearGradient id="b1Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5E6C8" />
          <stop offset="100%" stopColor="#E8D3A8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#b1Wall)" />
      {/* jendela pagi */}
      <g>
        <rect x={760} y={240} width={260} height={340} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={6} />
        <rect x={772} y={252} width={236} height={316} fill="#8FC7DE" />
        <Sun x={940} y={340} r={36} frame={f} />
        <line x1={890} y1={240} x2={890} y2={580} stroke="#8A5A2E" strokeWidth={5} />
        <line x1={760} y1={410} x2={1020} y2={410} stroke="#8A5A2E" strokeWidth={5} />
      </g>
      {/* ijazah di dinding, di atas meja — jauh dari kepala Bedul */}
      <Diploma x={300} y={330} />
      {/* rak buku kecil */}
      <g transform="translate(120 900)">
        <rect x={-90} y={0} width={180} height={14} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
        <rect x={-70} y={-90} width={22} height={90} rx={4} fill="#E63946" stroke={INK} strokeWidth={3} />
        <rect x={-44} y={-80} width={22} height={80} rx={4} fill="#2A9D8F" stroke={INK} strokeWidth={3} />
        <rect x={-18} y={-96} width={22} height={96} rx={4} fill="#FFC93C" stroke={INK} strokeWidth={3} />
        <rect x={8} y={-76} width={22} height={76} rx={4} fill="#6AA9E8" stroke={INK} strokeWidth={3} />
        <rect x={34} y={-88} width={22} height={88} rx={4} fill="#E76F9B" stroke={INK} strokeWidth={3} />
        <rect x={60} y={-70} width={22} height={70} rx={4} fill="#57CC99" stroke={INK} strokeWidth={3} />
      </g>
      <WoodFloor />
      <Halo x={540} y={1000} r={380} color="#FFD98A" opacity={0.28} id="b1halo" />
      {/* kursi Bedul */}
      <g transform="translate(540 1180)">
        <rect x={-80} y={-150} width={16} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={64} y={-150} width={16} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={-80} y={-150} width={160} height={16} rx={7} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
        <rect x={-90} y={0} width={180} height={20} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
      </g>
      {/* Bedul DUDUK di kursi: badan tegak, kaki menekuk ke lantai y 1470 */}
      <Limb x1={540} y1={1010} x2={540} y2={1180} />
      <Limb x1={540} y1={1180} x2={600} y2={1300} x3={600} y3={1470} />
      <Limb x1={540} y1={1180} x2={480} y2={1300} x3={480} y3={1470} />
      {/* lengan kiri di meja, tangan MENYENTUH tepi meja */}
      {/* lengan kanan mengetik — digambar SETELAH laptop supaya tangan
          terlihat di keyboard, bukan tertutup layar */}
      <Scarf x={540} y={1016} />
      <BedulHead x={540} y={926} tilt={2} blink={blink} expr="neutral" />
      {/* meja kerja + laptop (laptop di atas meja, di depan Bedul) */}
      <Desk x={540} y={1180} w={620} />
      <Laptop x={540} y={1160} screen="code" />
      {/* lengan bawah pendek dari sisi laptop ke keyboard — tidak
          melintasi layar, tangan terlihat di keyboard */}
      <Limb x1={430} y1={1152} x2={470} y2={1160} x3={500} y3={1168} />
      <Limb x1={650} y1={1152} x2={610} y2={1160} x3={636} y3={1162 + type} />
    </Stage>
  );
};

/* ------------------------------ s2: email penolakan, laptop ditutup ------------------------------ */
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 60 && f <= 64) || (f >= 160 && f <= 164);
  /* amplop merah muncul di layar f 20–50 */
  const mailIn = smooth((f - 20) / 30);
  /* Bedul menunduk makin dalam f 60–110 */
  const bow = smooth((f - 60) / 50);
  const headY = 926 + 24 * bow;
  const headTilt = 2 + 14 * bow;
  /* laptop ditutup pelan f 150–200 */
  const close = smooth((f - 150) / 50);
  return (
    <Stage>
      <defs>
        <linearGradient id="b2Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8D3A8" />
          <stop offset="100%" stopColor="#D9C08A" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#b2Wall)" />
      {/* jendela sore, langit agak redup */}
      <g>
        <rect x={760} y={240} width={260} height={340} rx={10} fill="#FFD9A8" stroke="#8A5A2E" strokeWidth={6} />
        <rect x={772} y={252} width={236} height={316} fill="#FFC98A" />
        <Sun x={940} y={420} r={36} frame={f} />
        <line x1={890} y1={240} x2={890} y2={580} stroke="#8A5A2E" strokeWidth={5} />
        <line x1={760} y1={410} x2={1020} y2={410} stroke="#8A5A2E" strokeWidth={5} />
      </g>
      <Diploma x={300} y={330} />
      <WoodFloor />
      <Halo x={540} y={1000} r={360} color="#FFD98A" opacity={0.22} id="b2halo" />
      {/* kursi */}
      <g transform="translate(540 1180)">
        <rect x={-80} y={-150} width={16} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={64} y={-150} width={16} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={-80} y={-150} width={160} height={16} rx={7} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
        <rect x={-90} y={0} width={180} height={20} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
      </g>
      {/* Bedul DUDUK, menunduk lesu */}
      <Limb x1={540} y1={1010} x2={540} y2={1180} />
      <Limb x1={540} y1={1180} x2={600} y2={1300} x3={600} y3={1470} />
      <Limb x1={540} y1={1180} x2={480} y2={1300} x3={480} y3={1470} />
      {/* kedua lengan turun ke meja — digambar SETELAH laptop supaya
          tangan terlihat di tepi meja, bukan tertutup layar */}
      <Scarf x={540} y={1016} />
      <BedulHead x={540} y={headY} tilt={headTilt} blink={blink} expr="sad" />
      <Desk x={540} y={1180} w={620} />
      {/* laptop: layar email, amplop merah fade-in, lalu lid menutup */}
      <g opacity={mailIn}>
        <Laptop x={540} y={1160} screen="email" lidClose={close} glow={close < 0.5} />
      </g>
      <Limb x1={425} y1={1155} x2={432} y2={1166} x3={440} y3={1178} />
      <Limb x1={655} y1={1155} x2={648} y2={1166} x3={640} y3={1178} />
      {/* cangkir kopi dingin di samping laptop */}
      <g transform="translate(830 1150)">
        <path d="M -26 0 L 26 0 L 20 44 Q 18 54 0 54 Q -18 54 -20 44 Z" fill="#FFFDF5" stroke={INK} strokeWidth={4} />
        <path d="M 26 10 Q 44 14 34 30 Q 28 38 22 34" fill="none" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={0} rx={26} ry={7} fill="#3E2723" stroke={INK} strokeWidth={3} />
      </g>
    </Stage>
  );
};

/* ------------------------------ s3: warung ibu, buku tulis ------------------------------ */
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 60 && f <= 64) || (f >= 140 && f <= 144);
  /* Bedul berpikir: tangan kanan ke dagu f 40–120, lalu menunjuk buku f 130+ */
  const think = smooth((f - 40) / 20) * (1 - smooth((f - 120) / 20));
  const point = smooth((f - 130) / 20);
  /* Ibu mengaduk? Ibu di belakang etalase, tangan di buku */
  const ibuBob = Math.sin(f / 20) * 3;
  return (
    <Stage>
      <defs>
        <linearGradient id="b3Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5E6C8" />
          <stop offset="100%" stopColor="#E8D3A8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#b3Wall)" />
      {/* atap warung + spanduk polos (tanpa tulisan) */}
      <path d="M 60 420 L 540 300 L 1020 420 L 1020 470 L 60 470 Z" fill="#2A9D8F" stroke={INK} strokeWidth={4} />
      <rect x={60} y={470} width={960} height={18} rx={8} fill="#21867A" stroke={INK} strokeWidth={3} />
      {/* jendela rumah di belakang */}
      <rect x={80} y={560} width={180} height={220} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={5} />
      <line x1={170} y1={560} x2={170} y2={780} stroke="#8A5A2E" strokeWidth={4} />
      <line x1={80} y1={670} x2={260} y2={670} stroke="#8A5A2E" strokeWidth={4} />
      <WoodFloor />
      <Halo x={540} y={1000} r={400} color="#FFD98A" opacity={0.3} id="b3halo" />
      {/* etalase warung */}
      <WarungCounter x={540} y={1180} />
      {/* buku tulis terbuka di atas etalase, di tengah */}
      <Notebook x={540} y={1150} />
      {/* Ibu BERDIRI di belakang etalase (kiri), tangan MENYENTUH buku */}
      <Limb x1={330} y1={900} x2={330} y2={1080} />
      <Limb x1={330} y1={1080} x2={304} y2={1294} />
      <Limb x1={330} y1={1080} x2={356} y2={1294} />
      <Limb x1={330} y1={930} x2={400} y2={1020} x3={452} y3={1120} />
      <Limb x1={330} y1={930} x2={280} y2={1010} x3={270} y3={1090} />
      <Daster x={330} y={936} />
      <IbuHead x={330} y={856 + ibuBob} tilt={3} blink={blink} expr="neutral" />
      {/* Bedul BERDIRI di kanan etalase, kaki menapak lantai y 1294 */}
      <Limb x1={760} y1={900} x2={760} y2={1080} />
      <Limb x1={760} y1={1080} x2={732} y2={1294} />
      <Limb x1={760} y1={1080} x2={788} y2={1294} />
      {/* lengan kanan: ke dagu saat berpikir, lalu menunjuk buku */}
      {point > 0.5 ? (
        <Limb x1={760} y1={930} x2={690} y2={1010} x3={620} y3={1120} />
      ) : (
        <Limb x1={760} y1={930} x2={700} y2={990 - 20 * think} x3={716} y3={940 - 30 * think} />
      )}
      {/* lengan kiri di samping badan, tangan di saku (siku menekuk) */}
      <Limb x1={760} y1={930} x2={812} y2={1010} x3={800} y3={1090} />
      <Scarf x={760} y={906} />
      <BedulHead x={760} y={826} tilt={think > 0.5 ? -6 : 2} blink={blink} expr={think > 0.5 ? "thinking" : "determined"} />
    </Stage>
  );
};

/* ------------------------------ s4: Bedul bikinin kasir, Ibu melihat ------------------------------ */
const Scene4: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 60 && f <= 64) || (f >= 150 && f <= 154);
  /* Bedul mengetik cepat: kedua lengan naik-turun bergantian */
  const typeL = Math.sin(f / 6) * 5;
  const typeR = Math.sin(f / 6 + Math.PI) * 5;
  /* layar kasir menyala penuh setelah f 40 */
  const kasirOn = smooth((f - 40) / 25);
  /* Ibu tersenyum setelah f 120 */
  const ibuExpr = (f > 120 ? "happy" : "neutral") as "neutral" | "happy";
  return (
    <Stage>
      <defs>
        <linearGradient id="b4Wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5E6C8" />
          <stop offset="100%" stopColor="#E8D3A8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#b4Wall)" />
      <path d="M 60 420 L 540 300 L 1020 420 L 1020 470 L 60 470 Z" fill="#2A9D8F" stroke={INK} strokeWidth={4} />
      <rect x={60} y={470} width={960} height={18} rx={8} fill="#21867A" stroke={INK} strokeWidth={3} />
      <WoodFloor />
      <Halo x={540} y={1000} r={400} color="#FFD98A" opacity={0.32} id="b4halo" />
      {/* kursi Bedul */}
      <g transform="translate(620 1180)">
        <rect x={-80} y={-150} width={16} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={64} y={-150} width={16} height={150} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
        <rect x={-80} y={-150} width={160} height={16} rx={7} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
        <rect x={-90} y={0} width={180} height={20} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
      </g>
      {/* Ibu BERDIRI di kiri meja, melihat layar, tangan di meja */}
      <Limb x1={330} y1={900} x2={330} y2={1080} />
      <Limb x1={330} y1={1080} x2={304} y2={1294} />
      <Limb x1={330} y1={1080} x2={356} y2={1294} />
      <Limb x1={330} y1={930} x2={400} y2={1040} x3={440} y3={1140} />
      <Limb x1={330} y1={930} x2={280} y2={1010} x3={270} y3={1090} />
      <Daster x={330} y={936} />
      <IbuHead x={330} y={856} tilt={4} blink={blink} expr={ibuExpr} />
      {/* Bedul DUDUK di kursi kanan, kaki menekuk ke lantai y 1470 */}
      <Limb x1={620} y1={1010} x2={620} y2={1180} />
      <Limb x1={620} y1={1180} x2={680} y2={1300} x3={680} y3={1470} />
      <Limb x1={620} y1={1180} x2={560} y2={1300} x3={560} y3={1470} />
      {/* kedua lengan mengetik — digambar SETELAH laptop supaya tangan
          terlihat di keyboard, bukan tertutup layar */}
      <Scarf x={620} y={1016} />
      <BedulHead x={620} y={926} tilt={-2} blink={blink} expr="determined" />
      {/* meja kerja + laptop kasir */}
      <Desk x={620} y={1180} w={560} />
      <g opacity={0.35 + 0.65 * kasirOn}>
        <Laptop x={620} y={1160} screen="kasir" />
      </g>
      {/* lengan bawah pendek dari sisi laptop ke keyboard — tidak
          melintasi layar, tangan terlihat di keyboard */}
      <Limb x1={510} y1={1152} x2={550} y2={1160} x3={524} y3={1164 + typeL} />
      <Limb x1={730} y1={1152} x2={690} y2={1160} x3={712} y3={1164 + typeR} />
    </Stage>
  );
};

/* ------------------------------ s5: teras, Tetangga bayar Bedul ------------------------------ */
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const blink = (f >= 60 && f <= 64) || (f >= 170 && f <= 174);
  /* Tetangga BERJALAN masuk dari kanan f 0–70 (langkah nyata, kaki bergantian) */
  const walkIn = smooth(f / 70);
  const neighX = 980 - 260 * walkIn;
  const step = Math.sin(f / 5) * 22 * (1 - walkIn);
  /* uang berpindah: dari tangan Tetangga ke tangan Bedul f 90–150 */
  const give = smooth((f - 90) / 60);
  const moneyX = 660 - 60 * give;
  const moneyY = 1120 - 16 * give;
  /* Bedul senyum lega setelah menerima */
  const bedulExpr = (f > 150 ? "relieved" : "happy") as "happy" | "relieved";
  return (
    <Stage>
      <defs>
        <linearGradient id="b5Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE3B3" />
          <stop offset="55%" stopColor="#FFC98A" />
          <stop offset="100%" stopColor="#FF9E6B" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#b5Sky)" />
      <Sun x={880} y={280} r={88} frame={f} />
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
      <Halo x={540} y={1050} r={420} color="#FFE9A8" opacity={0.4} id="b5halo" />
      {/* Bedul BERDIRI kiri, kaki menapak lantai y 1294 */}
      <Limb x1={430} y1={912} x2={430} y2={1102} />
      <Limb x1={430} y1={1102} x2={388} y2={1294} />
      <Limb x1={430} y1={1102} x2={472} y2={1294} />
      {/* lengan kanan Bedul terulur menerima — tangan MENYENTUH uang */}
      <Limb x1={430} y1={948} x2={520} y2={1040} x3={moneyX - 20} y3={moneyY} />
      {/* lengan kiri di samping badan, siku menekuk */}
      <Limb x1={430} y1={948} x2={380} y2={1030} x3={392} y3={1110} />
      <Scarf x={430} y={918} />
      <BedulHead x={430} y={828} tilt={-2} blink={blink} expr={bedulExpr} />
      {/* Tetangga BERDIRI kanan, kaki menapak lantai y 1294, langkah saat masuk */}
      <Limb x1={neighX} y1={912} x2={neighX} y2={1102} />
      <Limb x1={neighX} y1={1102} x2={neighX - 42 + step} y2={1294} />
      <Limb x1={neighX} y1={1102} x2={neighX + 42 - step} y2={1294} />
      {/* lengan kanan Tetangga terulur menyerahkan uang — tangan MENYENTUH uang */}
      <Limb x1={neighX} y1={948} x2={neighX - 60} y2={1030} x3={moneyX + 24} y3={moneyY + 4} />
      {/* lengan kiri di pinggang */}
      <Limb x1={neighX} y1={948} x2={neighX + 56} y2={1020} x3={neighX + 30} y3={1090} />
      <TetanggaHead x={neighX} y={828} tilt={3} blink={blink} />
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
    voEnd: 153,
    chunks: [
      ["Bedul,", "sarjana", "Sistem"],
      ["Informasi."],
      ["Sudah", "dua", "tahun"],
      ["nganggur."],
    ],
  },
  {
    voStart: 168,
    voEnd: 367,
    chunks: [
      ["Lamaran", "ke-47"],
      ["ditolak."],
      ["Alasannya", "selalu"],
      ["sama:", "pengalaman"],
      ["minimal", "dua"],
      ["tahun."],
    ],
  },
  {
    voStart: 382,
    voEnd: 544,
    chunks: [
      ["Padahal", "skill-nya"],
      ["ada."],
      ["Dia", "bisa"],
      ["bikin", "website,"],
      ["bisa", "bikin"],
      ["kasir", "sederhana."],
    ],
  },
  {
    voStart: 559,
    voEnd: 729,
    chunks: [
      ["Besoknya,", "Bedul"],
      ["bikinin", "warung"],
      ["ibu", "kasir"],
      ["sederhana."],
      ["Gratis,", "buat"],
      ["latihan."],
    ],
  },
  {
    voStart: 744,
    voEnd: 935,
    chunks: [
      ["Belum", "dapat"],
      ["kerja", "kantoran."],
      ["Tapi", "hari"],
      ["itu,", "Bedul"],
      ["dapat", "uang"],
      ["pertama", "dari"],
      ["skill-nya"],
      ["sendiri."],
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
export const StickmanBedulEp1: React.FC = () => {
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
      <Scene frame={frame} start={0} zoom={1.05} duration={168} fadeIn={false}>
        <Scene1 f={frame} />
      </Scene>
      <Scene frame={frame} start={168} zoom={1} duration={214}>
        <Scene2 f={frame - 168} />
      </Scene>
      <Scene frame={frame} start={382} zoom={1.05} duration={177}>
        <Scene3 f={frame - 382} />
      </Scene>
      <Scene frame={frame} start={559} zoom={1.06} duration={185}>
        <Scene4 f={frame - 559} />
      </Scene>
      <Scene frame={frame} start={744} zoom={1.05} duration={206}>
        <Scene5 f={frame - 744} />
      </Scene>
      <Caption frame={frame} />
      <Audio src={staticFile("audio/stickman-bedul-ep1/vo.mp3")} />
      <Audio src={staticFile("audio/gorengan/bgm.mp3")} volume={0.25} endAt={950} />
    </div>
  );
};
