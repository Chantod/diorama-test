import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";

/**
 * =====================================================================
 * BUDI DAN RICE COOKER — stickman story short (33,5 dtk, 1005f, 30fps)
 * Format skill stickman-story-short. Remotion 2D murni (SVG/div),
 * tanpa Three.js, tanpa fal.ai / Veo / biaya apa pun ($0).
 *
 * VO: public/audio/stickman/vo.mp3 (suara D, 32,44 dtk) — span per part:
 *   p0 0–175f | p1 190–366f | p2 381–641f | p3 656–767f | p4 782–973f
 * BGM: public/audio/gorengan/bgm.mp3, volume 0,25, endAt 1005f.
 * Shot: s1 0–191 | s2 192–383 | s3 384–659 | s4 660–797 | s5 798–1004.
 * Transisi: crossfade HANYA fade-in (12f) di atas scene lama — scene lama
 * tidak di-fade-out, jadi tidak pernah ada frame hitam.
 * Caption: max 3 kata, kata aktif kuning, timing proporsional panjang kata
 * di dalam span VO tiap part (faster-whisper tidak terinstall).
 * Detail desain + beat table: src/stickman-story/README.md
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

/* ------------------------------ prop: rice cooker ------------------------------ */
/* SELALU sama di semua shot — komponen ini dipakai ulang apa adanya. */
const RiceCooker: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* kabel + colokan menggantung */}
    <path d="M 60 28 C 92 50, 66 82, 92 104" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <rect x={84} y={98} width={18} height={26} rx={5} fill={INK} />
    <line x1={89} y1={124} x2={89} y2={136} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <line x1={97} y1={124} x2={97} y2={136} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    {/* badan putih */}
    <rect x={-72} y={-38} width={144} height={92} rx={20} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    {/* panel + tombol */}
    <rect x={-48} y={16} width={96} height={24} rx={11} fill="#F1F1F1" stroke="#E0E0E0" strokeWidth={2} />
    <line x1={-38} y1={28} x2={8} y2={28} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <circle cx={30} cy={28} r={7} fill="#E63946" />
    {/* tutup logam silver mengkilap + gagang hitam */}
    <ellipse cx={0} cy={-40} rx={76} ry={20} fill="#D9D9DE" stroke={INK} strokeWidth={4.5} />
    <ellipse cx={-16} cy={-46} rx={38} ry={5} fill="#FFFFFF" opacity={0.8} />
    <rect x={-14} y={-66} width={28} height={14} rx={7} fill={INK} />
    <rect x={70} y={-16} width={16} height={38} rx={8} fill={INK} />
  </g>
);

/* ------------------------------ latar: elemen bersama ------------------------------ */
const Palm: React.FC<{ x: number; baseY: number; topY: number; sway?: number; scale?: number; dark?: boolean }> = ({
  x, baseY, topY, sway = 0, scale = 1, dark = false,
}) => (
  <g transform={`translate(${x} 0) scale(${scale})`}>
    <path
      d={`M 0 ${baseY} Q -18 ${(baseY + topY) / 2} 6 ${topY}`}
      fill="none"
      stroke="#8B5E3C"
      strokeWidth={20}
      strokeLinecap="round"
    />
    <g transform={`translate(6 ${topY}) rotate(${sway})`}>
      {[
        "M 0 0 Q -70 -30 -140 10",
        "M 0 0 Q -60 -60 -120 -70",
        "M 0 0 Q 0 -80 10 -140",
        "M 0 0 Q 60 -60 120 -70",
        "M 0 0 Q 70 -30 140 10",
        "M 0 0 Q -30 -70 -40 -130",
      ].map((d, i) => (
        <path key={i} d={d} fill="none" stroke={dark ? "#1E5B2A" : "#2E7D32"} strokeWidth={11} strokeLinecap="round" />
      ))}
      <circle cx={-14} cy={10} r={10} fill="#6D4C41" />
      <circle cx={12} cy={14} r={10} fill="#6D4C41" />
    </g>
  </g>
);

const Waves: React.FC<{ frame: number; y: number; color?: string }> = ({ frame, y, color = "#FFFFFF" }) => {
  const off = (frame * 1.5) % 180;
  return (
    <g opacity={0.35} fill={color}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={90 + i * 180 - off} cy={y} rx={62} ry={9} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={`b${i}`} cx={180 + i * 180 - off} cy={y + 44} rx={62} ry={9} />
      ))}
    </g>
  );
};

const Glint: React.FC<{ x: number; y: number; opacity: number; scale?: number }> = ({ x, y, opacity, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
    <circle r={34} fill="#FFFFFF" opacity={0.35} />
    <polygon points="0,-30 7,-7 30,0 7,7 0,30 -7,7 -30,0 -7,-7" fill="#FFFFFF" />
  </g>
);

const Rain: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {Array.from({ length: 36 }, (_, i) => {
      const x = (i * 137) % 1080;
      const y = (frame * 16 + i * 173) % 1150;
      return (
        <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="rgba(255,255,255,0.55)" strokeWidth={3} strokeLinecap="round" />
      );
    })}
  </g>
);

const Crab: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={26} ry={18} fill="#E76F51" stroke={INK} strokeWidth={3} />
    <circle cx={-30} cy={-6} r={9} fill="#E76F51" stroke={INK} strokeWidth={3} />
    <circle cx={30} cy={-6} r={9} fill="#E76F51" stroke={INK} strokeWidth={3} />
    <line x1={-10} y1={-16} x2={-12} y2={-28} stroke={INK} strokeWidth={3} strokeLinecap="round" />
    <line x1={10} y1={-16} x2={12} y2={-28} stroke={INK} strokeWidth={3} strokeLinecap="round" />
    <circle cx={-12} cy={-30} r={4} fill={INK} />
    <circle cx={12} cy={-30} r={4} fill={INK} />
    {[-1, 0, 1].map((s) => (
      <line
        key={s}
        x1={s * 14}
        y1={10}
        x2={s * 22}
        y2={22 + Math.sin(frame / 5 + s * 2) * 3}
        stroke={INK}
        strokeWidth={3}
        strokeLinecap="round"
      />
    ))}
  </g>
);

const Ship: React.FC<{ x: number; y: number; scale?: number; rot?: number }> = ({ x, y, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-110} y={-58} width={46} height={58} fill="#E63946" stroke={INK} strokeWidth={3} />
    <rect x={-60} y={-58} width={46} height={58} fill="#2A9D8F" stroke={INK} strokeWidth={3} />
    <rect x={-10} y={-58} width={46} height={58} fill="#F4A261" stroke={INK} strokeWidth={3} />
    <rect x={40} y={-58} width={46} height={58} fill="#457B9D" stroke={INK} strokeWidth={3} />
    <rect x={-30} y={-102} width={40} height={44} fill="#E63946" stroke={INK} strokeWidth={3} />
    <rect x={-30} y={-102} width={40} height={12} fill={INK} />
    <rect x={92} y={-88} width={52} height={30} fill="#ECEFF1" stroke={INK} strokeWidth={3} />
    <path d="M -150 0 L 150 0 L 122 44 L -122 44 Z" fill="#37474F" stroke={INK} strokeWidth={3} />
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

/* ------------------------------ s1: sunset, terdampar ------------------------------ */
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const lookX = f < 55 ? -16 : f < 115 ? 16 : 0;
  const lookY = f >= 115 ? 12 : 0;
  const tilt = f < 55 ? -5 : f < 115 ? 5 : 8;
  const blink = (f >= 40 && f <= 44) || (f >= 150 && f <= 154);
  const expr: Expr = f < 115 ? "stunned" : "sad";
  const sway = Math.sin(f / 55) * 3;
  return (
    <Stage>
      <defs>
        <linearGradient id="s1Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD98A" />
          <stop offset="55%" stopColor="#FF9E57" />
          <stop offset="100%" stopColor="#FF7E5F" />
        </linearGradient>
        <linearGradient id="s1Sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8734A" />
          <stop offset="100%" stopColor="#B4502F" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1050} fill="url(#s1Sky)" />
      <circle cx={540} cy={880} r={190} fill="#FFF3B0" opacity={0.35} />
      <circle cx={540} cy={880} r={130} fill="#FFF3B0" />
      <ellipse cx={200} cy={300} rx={130} ry={26} fill="#FFFFFF" opacity={0.35} />
      <ellipse cx={860} cy={220} rx={160} ry={30} fill="#FFFFFF" opacity={0.3} />
      <path d="M 300 420 Q 320 400 340 420 Q 360 400 380 420" fill="none" stroke="#7A4A21" strokeWidth={5} strokeLinecap="round" />
      <path d="M 700 380 Q 720 360 740 380 Q 760 360 780 380" fill="none" stroke="#7A4A21" strokeWidth={5} strokeLinecap="round" />
      <rect y={950} width={1080} height={970} fill="url(#s1Sea)" />
      <Waves frame={f} y={1000} />
      <Waves frame={f} y={1080} />
      <Waves frame={f} y={1180} />
      {/* papan kayu mengapung */}
      <g transform={`translate(180 ${1120 + Math.sin(f / 30) * 6}) rotate(${-4 + Math.sin(f / 40) * 2})`}>
        <rect x={-70} y={-12} width={140} height={24} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
        <line x1={-70} y1={0} x2={70} y2={0} stroke="#6B4423" strokeWidth={3} />
      </g>
      <g transform={`translate(920 ${1160 + Math.sin(f / 26 + 2) * 6}) rotate(${5 + Math.sin(f / 36) * 2})`}>
        <rect x={-55} y={-10} width={110} height={20} rx={6} fill="#A9713F" stroke="#6B4423" strokeWidth={3} />
      </g>
      {/* pulau pasir */}
      <ellipse cx={540} cy={1360} rx={520} ry={150} fill="#F2D8A0" />
      <ellipse cx={540} cy={1400} rx={460} ry={110} fill="#EBCB8B" />
      <Palm x={800} baseY={1300} topY={700} sway={sway} />
      {/* Budi duduk memeluk rice cooker — lutut ke luar, kaki terlipat ke dalam */}
      <Limb x1={540} y1={956} x2={540} y2={1112} />
      <Limb x1={540} y1={1112} x2={448} y2={1230} x3={502} y3={1290} />
      <Limb x1={540} y1={1112} x2={632} y2={1230} x3={578} y3={1290} />
      <RiceCooker x={540} y={1108} />
      <Limb x1={540} y1={988} x2={478} y2={1052} x3={506} y3={1092} />
      <Limb x1={540} y1={988} x2={602} y2={1052} x3={574} y3={1092} />
      <Scarf x={540} y={962} />
      <BudiHead x={540} y={872} tilt={tilt} lookX={lookX} lookY={lookY} blink={blink} expr={expr} />
    </Stage>
  );
};

/* ------------------------------ s2: siang, nggak ada colokan ------------------------------ */
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const slump = smooth((f - 150) / 20);
  const headY = 828 + 14 * slump;
  const expr: Expr = f < 150 ? "confused" : "sad";
  // colok 2x: jendela poke 55–75 dan 105–125
  const poke =
    Math.max(
      smooth((f - 55) / 8) - smooth((f - 75) / 8),
      smooth((f - 105) / 8) - smooth((f - 125) / 8),
    );
  const handX = 540 + (598 - 540) * poke;
  const handY = 1064 + (972 - 1064) * poke;
  const elbowX = 505 + 40 * poke;
  const elbowY = 1010 - 20 * poke;
  const spark = (f >= 63 && f <= 75) || (f >= 113 && f <= 125);
  const crabX = 80 + (f / 191) * 920;
  return (
    <Stage>
      <defs>
        <linearGradient id="s2Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8FD0F5" />
          <stop offset="100%" stopColor="#E8F7FF" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1050} fill="url(#s2Sky)" />
      <circle cx={880} cy={220} r={90} fill="#FFF9C4" />
      <circle cx={880} cy={220} r={130} fill="#FFF9C4" opacity={0.4} />
      <ellipse cx={220} cy={280} rx={140} ry={28} fill="#FFFFFF" opacity={0.85} />
      <ellipse cx={700} cy={420} rx={110} ry={22} fill="#FFFFFF" opacity={0.7} />
      <rect y={950} width={1080} height={970} fill="#3FA7D6" />
      <Waves frame={f} y={1000} />
      <Waves frame={f} y={1080} />
      <Waves frame={f} y={1180} />
      <ellipse cx={540} cy={1360} rx={520} ry={150} fill="#F6DEA8" />
      <ellipse cx={540} cy={1400} rx={460} ry={110} fill="#EFD194" />
      <Palm x={640} baseY={1300} topY={690} sway={Math.sin(f / 55) * 3} />
      {/* rice cooker di pasir, di samping Budi */}
      <RiceCooker x={770} y={1252} scale={0.9} />
      {/* Budi berdiri di depan batang palem */}
      <Limb x1={470} y1={912} x2={470} y2={1102} />
      <Limb x1={470} y1={1102} x2={418} y2={1294} />
      <Limb x1={470} y1={1102} x2={522} y2={1294} />
      {/* lengan kanan: colok plug ke batang (2x), lalu terkulai */}
      {slump < 0.5 ? (
        <Limb x1={470} y1={948} x2={elbowX} y2={elbowY} x3={handX} y3={handY} />
      ) : (
        <Limb x1={470} y1={948} x2={432} y2={1030} x3={440} y3={1112} />
      )}
      {/* lengan kiri: di pinggang, lalu terkulai */}
      {slump < 0.5 ? (
        <Limb x1={470} y1={948} x2={415} y2={1010} x3={445} y3={1078} />
      ) : (
        <Limb x1={470} y1={948} x2={508} y2={1030} x3={500} y3={1112} />
      )}
      {/* plug di tangan saat menjangkau batang */}
      {poke > 0.5 && (
        <g transform={`translate(${handX} ${handY})`}>
          <rect x={-4} y={-10} width={22} height={20} rx={5} fill={INK} />
          <line x1={18} y1={-5} x2={30} y2={-5} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <line x1={18} y1={5} x2={30} y2={5} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      {spark && <Glint x={628} y={972} opacity={0.9} scale={0.6} />}
      <Scarf x={470} y={918 + 14 * slump} />
      <BudiHead x={470} y={headY} tilt={slump * 7} expr={expr} />
      <Crab x={crabX} y={1405} frame={f} />
    </Stage>
  );
};

/* ------------------------------ s3: hujan, panci + tutup ------------------------------ */
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  const glintOn = f % 48 < 14;
  const lidTilt = -18 + Math.sin(f / 25) * 7;
  return (
    <Stage>
      <defs>
        <linearGradient id="s3Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4A5568" />
          <stop offset="100%" stopColor="#2D3748" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1050} fill="url(#s3Sky)" />
      <ellipse cx={220} cy={180} rx={220} ry={60} fill="#1F2937" />
      <ellipse cx={700} cy={120} rx={260} ry={66} fill="#1F2937" />
      <ellipse cx={950} cy={260} rx={180} ry={50} fill="#374151" />
      <Rain frame={f} />
      <rect y={950} width={1080} height={970} fill="#2C4A5E" />
      <Waves frame={f} y={1000} color="#B9CBD6" />
      <Waves frame={f} y={1080} color="#B9CBD6" />
      <Waves frame={f} y={1180} color="#B9CBD6" />
      <ellipse cx={540} cy={1360} rx={520} ry={150} fill="#D9C08A" />
      <ellipse cx={540} cy={1400} rx={460} ry={110} fill="#C9AE72" />
      <Palm x={170} baseY={1300} topY={760} sway={Math.sin(f / 45) * 4} scale={0.85} dark />
      {/* panci logam terbuka menampung air hujan */}
      <path d="M 300 1180 L 420 1180 L 405 1300 L 315 1300 Z" fill="#C9CDD3" stroke={INK} strokeWidth={4} />
      <ellipse cx={360} cy={1180} rx={60} ry={14} fill="#7FB3D5" stroke={INK} strokeWidth={4} />
      {[0, 1].map((i) => {
        const cyc = ((f + i * 25) % 50) / 50;
        return (
          <ellipse
            key={i}
            cx={360}
            cy={1180}
            rx={14 + cyc * 38}
            ry={5 + cyc * 8}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
            opacity={0.55 * (1 - cyc)}
          />
        );
      })}
      <path d="M 340 1150 Q 348 1138 356 1150" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <path d="M 372 1156 Q 380 1144 388 1156" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      {/* Budi berdiri, mengangkat tutup seperti cermin — tutup JELAS di atas kepala */}
      <Limb x1={700} y1={912} x2={700} y2={1102} />
      <Limb x1={700} y1={1102} x2={648} y2={1294} />
      <Limb x1={700} y1={1102} x2={752} y2={1294} />
      <Limb x1={700} y1={948} x2={648} y2={810} x3={668} y3={700} />
      <Limb x1={700} y1={948} x2={752} y2={810} x3={732} y3={700} />
      <g transform={`translate(700 668) rotate(${lidTilt})`}>
        <ellipse rx={88} ry={22} fill="#D9D9DE" stroke={INK} strokeWidth={4.5} />
        <ellipse cx={-20} cy={-6} rx={44} ry={5} fill="#FFFFFF" opacity={0.85} />
      </g>
      <Glint x={770} y={632} opacity={glintOn ? 1 : 0.12} scale={1.2} />
      {glintOn && (
        <g stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8}>
          <line x1={792} y1={598} x2={832} y2={558} />
          <line x1={802} y1={638} x2={852} y2={628} />
          <line x1={788} y1={678} x2={828} y2={708} />
        </g>
      )}
      <Scarf x={700} y={918} />
      <BudiHead x={700} y={828} tilt={-3} expr="determined" />
    </Stage>
  );
};

/* ------------------------------ s4: sunrise, kapal melihat kilauan ------------------------------ */
const Scene4: React.FC<{ f: number }> = ({ f }) => {
  const cyc = (f % 44) / 44;
  const jump = 4 * cyc * (1 - cyc) * 58;
  const shipP = smooth(f / 137);
  const shipX = 880 - shipP * 200;
  const shipRot = -9 + shipP * 9;
  const glintOp = 0.4 + 0.6 * Math.max(0, Math.sin(f / 8));
  const feetLift = jump * 0.3;
  return (
    <Stage>
      <defs>
        <linearGradient id="s4Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE3C2" />
          <stop offset="55%" stopColor="#FFB08A" />
          <stop offset="100%" stopColor="#FF8E7A" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1050} fill="url(#s4Sky)" />
      <circle cx={540} cy={930} r={110} fill="#FFF7AE" />
      <circle cx={540} cy={930} r={160} fill="#FFF7AE" opacity={0.35} />
      <ellipse cx={200} cy={320} rx={140} ry={26} fill="#FFFFFF" opacity={0.5} />
      <rect y={950} width={1080} height={970} fill="#E07856" />
      <Waves frame={f} y={1000} />
      <Waves frame={f} y={1080} />
      <Waves frame={f} y={1180} />
      {/* kapal kargo di cakrawala — berbelok mendekat */}
      <Ship x={shipX} y={880} scale={0.55} rot={shipRot} />
      {[0, 1, 2].map((i) => {
        const sc = ((f * 0.9 + i * 22) % 66) / 66;
        return (
          <circle
            key={i}
            cx={shipX - 6 + sc * 30}
            cy={880 - 38 - sc * 90}
            r={8 + sc * 16}
            fill="#FFFFFF"
            opacity={0.5 * (1 - sc)}
          />
        );
      })}
      <ellipse cx={540} cy={1360} rx={520} ry={150} fill="#F2D8A0" />
      <ellipse cx={540} cy={1400} rx={460} ry={110} fill="#EBCB8B" />
      <Palm x={140} baseY={1300} topY={780} sway={Math.sin(f / 50) * 3} scale={0.8} />
      {/* Budi lompat-lompat sambil melambaikan tutup */}
      <g transform={`translate(0 ${-jump})`}>
        <Limb x1={540} y1={904} x2={540} y2={1094} />
        <Limb x1={540} y1={1094} x2={490} y2={1294 - feetLift} />
        <Limb x1={540} y1={1094} x2={590} y2={1294 - feetLift} />
        <Limb x1={540} y1={940} x2={610} y2={800} x3={640} y3={660} />
        <Limb x1={540} y1={940} x2={470} y2={880} x3={500} y3={800} />
        <g transform={`translate(648 622) rotate(${15 + Math.sin(f / 12) * 10})`}>
          <ellipse rx={72} ry={18} fill="#D9D9DE" stroke={INK} strokeWidth={4.5} />
          <ellipse cx={-14} cy={-5} rx={34} ry={4} fill="#FFFFFF" opacity={0.85} />
        </g>
        <Glint x={706} y={588} opacity={glintOp} scale={1.4} />
        <Scarf x={540} y={910} />
        <BudiHead x={540} y={820} tilt={-4} expr="happy" />
      </g>
    </Stage>
  );
};

/* ------------------------------ s5: dek kapal, selamat ------------------------------ */
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const rock = Math.sin(f / 60) * 0.7;
  const drift = smooth(f / 206);
  const pat = Math.sin(f / 16) * 7;
  return (
    <Stage>
      <g transform={`rotate(${rock} 540 1920)`}>
        <defs>
          <linearGradient id="s5Sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFD9A0" />
            <stop offset="60%" stopColor="#FF9E7D" />
            <stop offset="100%" stopColor="#F08080" />
          </linearGradient>
        </defs>
        {/* latar dilebihkan ke kiri/kanan supaya rotasi kapal tidak membuka celah */}
        <rect x={-60} y={0} width={1200} height={1000} fill="url(#s5Sky)" />
        <circle cx={860} cy={760} r={100} fill="#FFF3B0" />
        <circle cx={860} cy={760} r={150} fill="#FFF3B0" opacity={0.35} />
        <rect x={-60} y={700} width={1200} height={480} fill="#E07856" />
        <Waves frame={f} y={760} />
        <Waves frame={f} y={840} />
        {/* pulau jauh di belakang — menjauh */}
        <g transform={`translate(${230 - drift * 130} 950) scale(${1.15 - drift * 0.18})`}>
          <ellipse rx={110} ry={26} fill="#F2D8A0" />
          <path d="M 0 0 Q -10 -50 6 -92" fill="none" stroke="#8B5E3C" strokeWidth={10} strokeLinecap="round" />
          <path d="M 6 -92 Q -26 -110 -58 -92 M 6 -92 Q 38 -110 62 -88 M 6 -92 Q 0 -122 10 -134" fill="none" stroke="#2E7D32" strokeWidth={8} strokeLinecap="round" />
        </g>
        {/* dek kapal + pagar */}
        <rect x={-60} y={1180} width={1200} height={740} fill="#A9713F" />
        {[1270, 1360, 1450, 1540, 1630, 1720, 1810].map((y) => (
          <line key={y} x1={-60} y1={y} x2={1140} y2={y} stroke="#8A5A2E" strokeWidth={3} />
        ))}
        {[80, 300, 540, 780, 1000].map((x) => (
          <rect key={x} x={x - 7} y={1010} width={14} height={170} fill="#6B4423" />
        ))}
        <rect x={-60} y={1000} width={1200} height={16} fill="#6B4423" />
        <rect x={-60} y={1090} width={1200} height={10} fill="#6B4423" />
        {/* Budi duduk berselimut — selimut membulat menutupi bahu sampai ke leher */}
        <path
          d="M 420 1330 L 420 1140 Q 420 1040 540 1040 Q 660 1040 660 1140 L 660 1330 Z"
          fill="#9AA0A6"
          stroke="#6B7280"
          strokeWidth={4}
        />
        <line x1={470} y1={1080} x2={460} y2={1300} stroke="#6B7280" strokeWidth={3} />
        <line x1={610} y1={1080} x2={620} y2={1300} stroke="#6B7280" strokeWidth={3} />
        <RiceCooker x={540} y={1130} scale={0.95} />
        <Limb x1={540} y1={1050} x2={478} y2={1080} x3={506} y3={1120} />
        <Limb x1={540} y1={1050} x2={602} y2={1080} x3={574} y3={1120 + pat} />
        <Scarf x={540} y={1002} />
        <BudiHead x={540} y={918} expr="happy" />
      </g>
    </Stage>
  );
};

/* ------------------------------ caption word-by-word ------------------------------ */
type CaptionPart = { voStart: number; voEnd: number; chunks: string[][] };
const CAPTION_PARTS: CaptionPart[] = [
  {
    voStart: 0,
    voEnd: 175,
    chunks: [
      ["Budi", "terdampar", "di"],
      ["pulau", "kosong."],
      ["Barang", "yang", "selamat"],
      ["cuma", "satu:", "rice"],
      ["cooker."],
    ],
  },
  {
    voStart: 190,
    voEnd: 366,
    chunks: [
      ["Hari", "pertama,"],
      ["dia", "sadar", "satu"],
      ["masalah."],
      ["Di", "pulau", "ini,"],
      ["nggak", "ada", "colokan."],
    ],
  },
  {
    voStart: 381,
    voEnd: 641,
    chunks: [
      ["Hari", "ketiga,"],
      ["dia", "mulai", "kreatif."],
      ["Pancinya", "dipakai", "nampung"],
      ["air", "hujan."],
      ["Tutupnya", "yang", "mengkilap,"],
      ["buat", "kirim", "sinyal"],
      ["ke", "kapal."],
    ],
  },
  {
    voStart: 656,
    voEnd: 767,
    chunks: [
      ["Hari", "ketujuh,"],
      ["sebuah", "kapal", "melihat"],
      ["kilauan", "itu."],
    ],
  },
  {
    voStart: 782,
    voEnd: 973,
    chunks: [
      ["Budi", "selamat."],
      ["Kadang", "yang", "nyelamatin"],
      ["kamu", "bukan", "barangnya,"],
      ["tapi", "cara", "kamu"],
      ["memakainya."],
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
export const StickmanStory30: React.FC = () => {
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
      <Scene frame={frame} start={0} zoom={1.06} duration={192} fadeIn={false}>
        <Scene1 f={frame} />
      </Scene>
      <Scene frame={frame} start={192} zoom={1} duration={192}>
        <Scene2 f={frame - 192} />
      </Scene>
      <Scene frame={frame} start={384} zoom={1.06} duration={276}>
        <Scene3 f={frame - 384} />
      </Scene>
      <Scene frame={frame} start={660} zoom={1.05} duration={138}>
        <Scene4 f={frame - 660} />
      </Scene>
      <Scene frame={frame} start={798} zoom={1.06} duration={207}>
        <Scene5 f={frame - 798} />
      </Scene>
      <Caption frame={frame} />
      <Audio src={staticFile("audio/stickman/vo.mp3")} />
      <Audio src={staticFile("audio/gorengan/bgm.mp3")} volume={0.25} endAt={1005} />
    </div>
  );
};
