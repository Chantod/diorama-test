import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";

/**
 * =====================================================================
 * BEDUL DAN WIFI TETANGGA — keseharian Bedul yang nyeleneh dan lucu
 * (31,5 dtk, 944f). Format skill stickman-story-short. Remotion 2D
 * murni (SVG/div), tanpa Three.js, tanpa fal.ai / Veo / biaya apa pun.
 *
 * KARAKTER (dikunci user 10 Des 2026 22.59 WIB): BEDUL — S1 Sistem
 * Informasi, sudah menganggur 2 tahun. Semua cerita stickman pakai
 * Bedul, BUKAN Budi. Visual: kepala bulat putih, beanie merah, syal
 * kuning. Jangan sebut Budi.
 *
 * Naskah SUDAH DISETUJUI user (jangan diubah):
 *   s1 "Bedul nebeng WiFi tetangga. Gratis, kencang, dan dia nggak
 *       pernah bayar."
 *   s2 "Suatu hari, passwordnya diganti. Bedul langsung panik, kuota
 *       tinggal 100 MB."
 *   s3 "Dia nebak semua password: nama kucing, tanggal lahir
 *       tetangga, sampai nama mantan."
 *   s4 "Yang kena malah WiFi warung sebelah. Bedul senyum, 'yang
 *       penting nyambung.'"
 *   s5 "Kadang, WiFi gratis itu bukan soal sinyal. Tapi soal nekat."
 * Nada: keseharian yang nyeleneh dan lucu.
 *
 * VO: public/audio/stickman-bedul-wifi/vo.mp3 (suara D,
 *   avocado_v2:vg_id_m44, speed 92, loudnorm -16, 30,962 dtk) — span:
 *   p0 0–161f | p1 176–377f | p2 392–584f | p3 599–762f | p4 777–929f
 *   (jeda 0,5 dtk = 15f antar part; ekor 15f)
 * BGM: public/audio/gorengan/bgm.mp3, volume 0,25, endAt 944f.
 * Shot: s1 0–175 | s2 176–391 | s3 392–598 | s4 599–776 | s5 777–943.
 * Transisi: crossfade HANYA fade-in (12f) di atas scene lama.
 * Caption: max 3 kata, kata aktif kuning, timing proporsional panjang
 * kata di dalam span VO tiap part.
 *
 * Pelajaran dari episode sebelumnya (jangan diulangi):
 * - Kaki HARUS menapak lantai (lantai teras y 1470).
 * - Lengan harus benar-benar MENYENTUH objek yang dipegang (HP).
 * - Prop jangan menempel di kepala sampai kebaca seperti halo.
 * - Pose harus jelas: lengan terlihat, tidak tertutup kepala.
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
type Expr = "neutral" | "happy" | "relieved" | "thinking" | "determined" | "panic" | "shocked" | "sad";

const BROWS: Record<Expr, [string, string]> = {
  neutral: ["M -52 -12 L -14 -16", "M 14 -16 L 52 -12"],
  happy: ["M -52 -20 Q -33 -28 -14 -22", "M 14 -22 Q 33 -28 52 -20"],
  relieved: ["M -52 -20 Q -33 -26 -14 -20", "M 14 -20 Q 33 -26 52 -20"],
  thinking: ["M -52 -20 L -14 -14", "M 14 -14 L 52 -20"],
  determined: ["M -52 -8 L -12 -20", "M 12 -20 L 52 -8"],
  panic: ["M -52 -26 L -14 -16", "M 14 -16 L 52 -26"],
  shocked: ["M -52 -26 Q -33 -32 -14 -24", "M 14 -24 Q 33 -32 52 -26"],
  sad: ["M -52 -18 L -14 -6", "M 14 -6 L 52 -18"],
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
          <ellipse cx={-30} cy={22} rx={expr === "panic" || expr === "shocked" ? 10 : 8} ry={blink ? 1.5 : expr === "panic" || expr === "shocked" ? 11 : 8} fill={INK} />
          <ellipse cx={30} cy={22} rx={expr === "panic" || expr === "shocked" ? 10 : 8} ry={blink ? 1.5 : expr === "panic" || expr === "shocked" ? 11 : 8} fill={INK} />
        </>
      )}
    </g>
    {BROWS[expr].map((d, i) => (
      <path key={i} d={d} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    ))}
    {expr === "panic" || expr === "shocked" ? (
      <circle cx={0} cy={60} r={expr === "shocked" ? 12 : 9} fill="none" stroke={INK} strokeWidth={6} />
    ) : expr === "happy" || expr === "relieved" ? (
      <path d="M -20 52 Q 0 74 20 52" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    ) : expr === "sad" ? (
      <path d="M -16 66 Q 0 52 16 66" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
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

/* Lantai teras — ubin terakota. */
const TerraceFloor: React.FC<{ y?: number }> = ({ y = 1300 }) => (
  <g>
    <rect y={y} width={1080} height={620} fill="#D9A05B" />
    {[0, 1, 2].map((i) => {
      const yy = y + 30 + i * 190;
      return <line key={i} x1={0} y1={yy} x2={1080} y2={yy} stroke="#A9713F" strokeWidth={4} />;
    })}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const xx = 90 + i * 180;
      return <line key={i} x1={xx} y1={y} x2={xx} y2={1920} stroke="#A9713F" strokeWidth={3} opacity={0.7} />;
    })}
  </g>
);

/* Ikon sinyal WiFi (busur hijau). */
const WifiIcon: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#2A9D8F" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round">
    <path d="M -34 -6 Q 0 -40 34 -6" />
    <path d="M -22 8 Q 0 -14 22 8" />
    <path d="M -10 20 Q 0 10 10 20" />
    <circle cx={0} cy={30} r={5} fill={color} stroke="none" />
  </g>
);

/* HP — layar bisa berisi wifi / wrong / guess / list / video. Teks di
   layar HP BOLEH (bagian dari cerita): nama WiFi + tebakan password. */
const Phone: React.FC<{
  x: number;
  y: number;
  tilt?: number;
  screen: "wifi" | "wrong" | "guess" | "list" | "video";
  guess?: string;
  guessWrong?: boolean;
}> = ({ x, y, tilt = 0, screen, guess = "", guessWrong = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <rect x={-85} y={-150} width={170} height={300} rx={22} fill="#1F2937" stroke={INK} strokeWidth={5} />
    <rect x={-72} y={-138} width={144} height={276} rx={12} fill="#FFFDF5" stroke={INK} strokeWidth={3} />
    <rect x={-30} y={-138} width={60} height={12} rx={6} fill="#1F2937" />
    {screen === "wifi" && (
      <g>
        <WifiIcon x={0} y={-40} s={1.5} color="#2A9D8F" />
        <circle cx={0} cy={60} r={26} fill="#2A9D8F" stroke={INK} strokeWidth={4} />
        <path d="M -10 60 L -3 68 L 12 52" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <text x={0} y={118} textAnchor="middle" fontFamily={SANS} fontSize={20} fontWeight={800} fill={INK}>Terhubung</text>
      </g>
    )}
    {screen === "wrong" && (
      <g>
        <circle cx={0} cy={-30} r={42} fill="#E63946" stroke={INK} strokeWidth={4} />
        <line x1={-16} y1={-46} x2={16} y2={-14} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
        <line x1={16} y1={-46} x2={-16} y2={-14} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
        {/* gembok */}
        <rect x={-24} y={40} width={48} height={40} rx={8} fill="#9CA3AF" stroke={INK} strokeWidth={4} />
        <path d="M -14 40 L -14 26 Q -14 12 0 12 Q 14 12 14 26 L 14 40" fill="none" stroke={INK} strokeWidth={5} />
        <text x={0} y={118} textAnchor="middle" fontFamily={SANS} fontSize={15} fontWeight={800} fill="#E63946">Password salah</text>
      </g>
    )}
    {screen === "guess" && (
      <g>
        <rect x={-62} y={-96} width={124} height={46} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        <text x={0} y={-64} textAnchor="middle" fontFamily={SANS} fontSize={guess.length > 9 ? 17 : 21} fontWeight={800} fill={INK}>{guess}</text>
        {guessWrong && (
          <g>
            <circle cx={0} cy={-10} r={22} fill="#E63946" stroke={INK} strokeWidth={4} />
            <line x1={-8} y1={-18} x2={8} y2={-2} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
            <line x1={8} y1={-18} x2={-8} y2={-2} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        <text x={0} y={70} textAnchor="middle" fontFamily={SANS} fontSize={18} fontWeight={800} fill="#9CA3AF">coba lagi...</text>
        <WifiIcon x={0} y={100} s={0.7} color="#9CA3AF" />
      </g>
    )}
    {screen === "list" && (
      <g>
        <text x={0} y={-104} textAnchor="middle" fontFamily={SANS} fontSize={19} fontWeight={800} fill={INK}>Pilih WiFi</text>
        {/* jaringan tetangga — terkunci, abu-abu */}
        <rect x={-62} y={-84} width={124} height={52} rx={10} fill="#E5E7EB" stroke={INK} strokeWidth={3} />
        <WifiIcon x={-44} y={-48} s={0.45} color="#9CA3AF" />
        <text x={-22} y={-52} fontFamily={SANS} fontSize={13} fontWeight={800} fill="#6B7280">Tetangga</text>
        <rect x={44} y={-66} width={12} height={11} rx={3} fill="#9CA3AF" stroke={INK} strokeWidth={2} />
        {/* jaringan warung — terpilih, hijau */}
        <rect x={-62} y={-18} width={124} height={76} rx={10} fill="#D1FAE5" stroke="#2A9D8F" strokeWidth={4} />
        <WifiIcon x={-44} y={6} s={0.45} color="#2A9D8F" />
        <text x={-22} y={8} fontFamily={SANS} fontSize={13} fontWeight={800} fill={INK}>Warung Kopi</text>
        <text x={-22} y={28} fontFamily={SANS} fontSize={13} fontWeight={800} fill={INK}>Bu Siti</text>
        <circle cx={48} cy={42} r={10} fill="#2A9D8F" stroke={INK} strokeWidth={3} />
        <path d="M 43 42 L 47 47 L 54 36" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        <text x={0} y={98} textAnchor="middle" fontFamily={SANS} fontSize={19} fontWeight={800} fill="#2A9D8F">Nyambung!</text>
      </g>
    )}
    {screen === "video" && (
      <g>
        <circle cx={0} cy={-30} r={44} fill="#E63946" stroke={INK} strokeWidth={4} />
        <path d="M -14 -52 L 20 -30 L -14 -8 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <rect x={-60} y={40} width={120} height={12} rx={6} fill="#E5E7EB" stroke={INK} strokeWidth={2} />
        <rect x={-60} y={40} width={84} height={12} rx={6} fill="#E63946" />
        <WifiIcon x={0} y={100} s={0.7} color="#2A9D8F" />
      </g>
    )}
  </g>
);

/* Kucing oren tetangga — duduk di teras (prop latar, bukan tokoh baru). */
const Cat: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={52} ry={38} fill="#F59E0B" stroke={INK} strokeWidth={4} />
    <path d="M 46 -6 Q 78 -14 84 -46" fill="none" stroke="#F59E0B" strokeWidth={12} strokeLinecap="round" />
    <path d="M 46 -6 Q 78 -14 84 -46" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.4} />
    <circle cx={-34} cy={-44} r={30} fill="#F59E0B" stroke={INK} strokeWidth={4} />
    <path d="M -58 -62 L -52 -84 L -36 -66 Z" fill="#F59E0B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -20 -68 L -10 -86 L 0 -64 Z" fill="#F59E0B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <ellipse cx={-44} cy={-44} rx={4} ry={6} fill={INK} />
    <ellipse cx={-24} cy={-44} rx={4} ry={6} fill={INK} />
    <path d="M -40 -30 Q -34 -26 -28 -30" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    <path d="M -58 -36 L -72 -34 M -58 -28 L -72 -24 M -10 -36 L 4 -34 M -10 -28 L 4 -24" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
    <ellipse cx={-30} cy={30} rx={12} ry={8} fill="#F59E0B" stroke={INK} strokeWidth={3} />
    <ellipse cx={30} cy={30} rx={12} ry={8} fill="#F59E0B" stroke={INK} strokeWidth={3} />
  </g>
);

/* Bangku teras tempat Bedul duduk. */
const Bench: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-96} y={-190} width={16} height={190} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={-96} y={-190} width={16} height={60} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-110} y={0} width={220} height={20} rx={8} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <rect x={-92} y={20} width={14} height={280} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
    <rect x={78} y={20} width={14} height={280} fill="#8A5A2E" stroke="#6B4423" strokeWidth={3} />
  </g>
);

/* Latar teras rumah — langit + dinding + pintu + jendela. */
const TerraceBg: React.FC<{ skyTop: string; skyBottom: string; sunX?: number; sunY?: number; frame: number }> = ({
  skyTop, skyBottom, sunX = 880, sunY = 260, frame,
}) => (
  <>
    <defs>
      <linearGradient id="terSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={skyTop} />
        <stop offset="100%" stopColor={skyBottom} />
      </linearGradient>
    </defs>
    <rect width={1080} height={620} fill="url(#terSky)" />
    <Sun x={sunX} y={sunY} r={72} frame={frame} />
    <g fill="#FFFFFF" opacity={0.85}>
      <ellipse cx={240} cy={180} rx={100} ry={24} />
      <ellipse cx={300} cy={160} rx={70} ry={22} />
    </g>
    {/* dinding rumah */}
    <rect x={0} y={560} width={1080} height={740} fill="#F5E6C8" stroke="#D9C08A" strokeWidth={4} />
    {/* pintu */}
    <rect x={80} y={760} width={200} height={540} rx={10} fill="#8A5A2E" stroke="#6B4423" strokeWidth={5} />
    <rect x={96} y={776} width={168} height={508} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
    <circle cx={252} cy={1040} r={9} fill="#FFD98A" stroke={INK} strokeWidth={3} />
    {/* jendela */}
    <rect x={800} y={720} width={220} height={280} rx={10} fill="#BFE3F0" stroke="#8A5A2E" strokeWidth={5} />
    <rect x={812} y={732} width={196} height={256} fill="#8FC7DE" />
    <line x1={910} y1={720} x2={910} y2={1000} stroke="#8A5A2E" strokeWidth={4} />
    <line x1={800} y1={860} x2={1020} y2={860} stroke="#8A5A2E" strokeWidth={4} />
    {/* tanaman pot di kanan */}
    <g transform="translate(940 1230)">
      <path d="M -40 0 L 40 0 L 30 70 L -30 70 Z" fill="#E63946" stroke={INK} strokeWidth={4} />
      <path d="M 0 0 Q -30 -60 -60 -50 Q -30 -30 0 -10" fill="#57CC99" stroke={INK} strokeWidth={3} />
      <path d="M 0 0 Q 30 -70 60 -55 Q 30 -30 0 -10" fill="#57CC99" stroke={INK} strokeWidth={3} />
      <path d="M 0 0 Q 0 -80 0 -95" fill="#57CC99" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-100} r={12} fill="#E76F9B" stroke={INK} strokeWidth={3} />
    </g>
    <TerraceFloor />
  </>
);

/* Bedul DUDUK di bangku, kedua tangan MEMEGANG HP di depan dada.
   HP digambar SETELAH lengan, tangan (lingkaran kecil) digambar SETELAH
   HP supaya terlihat menggenggam tepi HP. */
const BedulSittingPhone: React.FC<{
  f: number;
  phoneX: number;
  phoneY: number;
  phoneTilt?: number;
  screen: "wifi" | "wrong" | "guess" | "list" | "video";
  guess?: string;
  guessWrong?: boolean;
  expr: Expr;
  tilt?: number;
  tap?: boolean;
  relax?: boolean;
}> = ({ f, phoneX, phoneY, phoneTilt = -8, screen, guess, guessWrong, expr, tilt = 0, tap = false, relax = false }) => {
  const blink = (f >= 60 && f <= 64) || (f >= 130 && f <= 134);
  const tapY = tap ? Math.sin(f / 4) * 8 : 0;
  const handL = { x: phoneX - 78, y: phoneY - 8 };
  const handR = { x: phoneX - 74, y: phoneY + 62 + tapY };
  return (
    <>
      <Bench x={540} y={1180} />
      {/* badan + kaki duduk menekuk ke lantai y 1470 */}
      <Limb x1={540} y1={1010} x2={540} y2={1180} />
      {relax ? (
        <>
          <Limb x1={540} y1={1180} x2={700} y2={1400} x3={770} y3={1470} />
          <Limb x1={540} y1={1180} x2={660} y2={1410} x3={720} y3={1470} />
        </>
      ) : (
        <>
          <Limb x1={540} y1={1180} x2={600} y2={1300} x3={600} y3={1470} />
          <Limb x1={540} y1={1180} x2={480} y2={1300} x3={480} y3={1470} />
        </>
      )}
      {/* lengan ke HP — tangan MENYENTUH tepi HP */}
      <Limb x1={540} y1={1030} x2={600} y2={1050} x3={handL.x} y3={handL.y} />
      <Limb x1={540} y1={1030} x2={610} y2={1100} x3={handR.x} y3={handR.y} />
      <Scarf x={540} y={1016} />
      <BedulHead x={540} y={926} tilt={tilt} blink={blink} expr={expr} />
      <Phone x={phoneX} y={phoneY} tilt={phoneTilt} screen={screen} guess={guess} guessWrong={guessWrong} />
      {/* tangan menggenggam tepi HP */}
      <circle cx={handL.x} cy={handL.y} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      <circle cx={handR.x} cy={handR.y} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
    </>
  );
};

/* ------------------------------ s1: nebeng WiFi, senyum puas ------------------------------ */
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  /* busur WiFi di atas HP berdenyut pelan */
  const pulse = 1 + Math.sin(f / 12) * 0.12;
  return (
    <Stage>
      <TerraceBg skyTop="#BFE3F0" skyBottom="#FFE3B3" frame={f} />
      <Halo x={540} y={1000} r={380} color="#FFD98A" opacity={0.28} id="w1halo" />
      <BedulSittingPhone f={f} phoneX={720} phoneY={1060} screen="wifi" expr="happy" />
      <g transform={`translate(720 830) scale(${pulse})`}>
        <WifiIcon x={0} y={0} s={1.1} color="#2A9D8F" />
      </g>
    </Stage>
  );
};

/* ------------------------------ s2: password diganti, panik ------------------------------ */
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  /* Bedul mencondongkan badan ke depan makin panik f 30–90 */
  const lean = smooth((f - 30) / 60);
  const tilt = 4 + 8 * lean;
  /* layar HP bergetar saat ditekan berkali-kali */
  const shake = f < 120 ? Math.sin(f / 2.5) * 3 : 0;
  return (
    <Stage>
      <TerraceBg skyTop="#FFD9A8" skyBottom="#FFE3B3" frame={f} />
      <Halo x={540} y={1000} r={360} color="#FFB703" opacity={0.2} id="w2halo" />
      <g transform={`translate(${shake} 0)`}>
        <BedulSittingPhone f={f} phoneX={720} phoneY={1060} screen="wrong" expr="panic" tilt={tilt} tap />
      </g>
      {/* tanda seru panik di atas kepala */}
      <g opacity={smooth((f - 40) / 20)}>
        <text x={660} y={760} fontFamily={SANS} fontSize={64} fontWeight={800} fill="#E63946" stroke={INK} strokeWidth={1}>!</text>
        <text x={700} y={740} fontFamily={SANS} fontSize={44} fontWeight={800} fill="#E63946">!</text>
      </g>
    </Stage>
  );
};

/* ------------------------------ s3: nebak password satu-satu ------------------------------ */
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  /* tebakan berganti: Mochi (0–55), 12-05-1990 (55–125), Mantan (125–akhir);
     X merah muncul ~40f setelah tiap tebakan */
  const guesses = ["Mochi", "12-05-1990", "Mantan"];
  const gi = f < 55 ? 0 : f < 125 ? 1 : 2;
  const since = f < 55 ? f : f < 125 ? f - 55 : f - 125;
  const wrong = since > 40;
  /* kucing oren duduk di kanan — nama kucing jadi tebakan pertama */
  const catTail = Math.sin(f / 18) * 6;
  return (
    <Stage>
      <TerraceBg skyTop="#BFE3F0" skyBottom="#FFE3B3" frame={f} />
      <Halo x={540} y={1000} r={380} color="#FFD98A" opacity={0.26} id="w3halo" />
      <g transform={`translate(0 ${catTail})`}>
        <Cat x={880} y={1400} />
      </g>
      <BedulSittingPhone f={f} phoneX={720} phoneY={1060} screen="guess" guess={guesses[gi]} guessWrong={wrong} expr={gi === 2 ? "determined" : "thinking"} />
    </Stage>
  );
};

/* ------------------------------ s4: yang kena WiFi warung sebelah ------------------------------ */
const Scene4: React.FC<{ f: number }> = ({ f }) => {
  /* kaget f 0–70, lalu senyum lebar */
  const shocked = f < 70;
  const expr: Expr = shocked ? "shocked" : "happy";
  const tilt = shocked ? -6 : 2;
  /* busur WiFi dari arah warung (kanan) muncul setelah f 60 */
  const arcsIn = smooth((f - 60) / 25);
  return (
    <Stage>
      <TerraceBg skyTop="#BFE3F0" skyBottom="#FFE3B3" frame={f} />
      {/* atap warung kopi di kanan atas — petunjuk warung sebelah */}
      <path d="M 700 560 L 890 480 L 1080 560 L 1080 610 L 700 610 Z" fill="#2A9D8F" stroke={INK} strokeWidth={4} />
      <rect x={700} y={610} width={380} height={14} rx={7} fill="#21867A" stroke={INK} strokeWidth={3} />
      <Halo x={540} y={1000} r={380} color="#FFD98A" opacity={0.28} id="w4halo" />
      <g opacity={arcsIn}>
        <WifiIcon x={920} y={700} s={1.2} color="#2A9D8F" />
        <WifiIcon x={820} y={760} s={0.9} color="#2A9D8F" />
      </g>
      <BedulSittingPhone f={f} phoneX={720} phoneY={1060} screen="list" expr={expr} tilt={tilt} />
    </Stage>
  );
};

/* ------------------------------ s5: duduk santai, nonton video ------------------------------ */
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  return (
    <Stage>
      <TerraceBg skyTop="#FFE3B3" skyBottom="#FF9E6B" sunX={880} sunY={330} frame={f} />
      <Halo x={540} y={1050} r={420} color="#FFE9A8" opacity={0.4} id="w5halo" />
      <BedulSittingPhone f={f} phoneX={700} phoneY={1180} phoneTilt={12} screen="video" expr="relieved" relax />
    </Stage>
  );
};

/* ------------------------------ caption word-by-word ------------------------------ */
type CaptionPart = { voStart: number; voEnd: number; chunks: string[][] };
const CAPTION_PARTS: CaptionPart[] = [
  {
    voStart: 0,
    voEnd: 161,
    chunks: [
      ["Bedul", "nebeng", "WiFi"],
      ["tetangga."],
      ["Gratis,", "kencang,", "dan"],
      ["dia", "nggak", "pernah"],
      ["bayar."],
    ],
  },
  {
    voStart: 176,
    voEnd: 377,
    chunks: [
      ["Suatu", "hari,"],
      ["passwordnya", "diganti."],
      ["Bedul", "langsung", "panik,"],
      ["kuota", "tinggal", "100"],
      ["MB."],
    ],
  },
  {
    voStart: 392,
    voEnd: 584,
    chunks: [
      ["Dia", "nebak", "semua"],
      ["password:"],
      ["nama", "kucing,"],
      ["tanggal", "lahir", "tetangga,"],
      ["sampai", "nama", "mantan."],
    ],
  },
  {
    voStart: 599,
    voEnd: 762,
    chunks: [
      ["Yang", "kena", "malah"],
      ["WiFi", "warung", "sebelah."],
      ["Bedul", "senyum,"],
      ["'yang", "penting", "nyambung.'"],
    ],
  },
  {
    voStart: 777,
    voEnd: 929,
    chunks: [
      ["Kadang,", "WiFi", "gratis"],
      ["itu", "bukan", "soal"],
      ["sinyal."],
      ["Tapi", "soal", "nekat."],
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
export const StickmanBedulWifi: React.FC = () => {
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
      <Scene frame={frame} start={0} zoom={1.05} duration={176} fadeIn={false}>
        <Scene1 f={frame} />
      </Scene>
      <Scene frame={frame} start={176} zoom={1} duration={216}>
        <Scene2 f={frame - 176} />
      </Scene>
      <Scene frame={frame} start={392} zoom={1.05} duration={207}>
        <Scene3 f={frame - 392} />
      </Scene>
      <Scene frame={frame} start={599} zoom={1.06} duration={178}>
        <Scene4 f={frame - 599} />
      </Scene>
      <Scene frame={frame} start={777} zoom={1.05} duration={167}>
        <Scene5 f={frame - 777} />
      </Scene>
      <Caption frame={frame} />
      <Audio src={staticFile("audio/stickman-bedul-wifi/vo.mp3")} />
      <Audio src={staticFile("audio/gorengan/bgm.mp3")} volume={0.25} endAt={944} />
    </div>
  );
};
