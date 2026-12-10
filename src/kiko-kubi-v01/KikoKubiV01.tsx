import React from "react";
import { Audio, Img, staticFile, useCurrentFrame } from "remotion";

/**
 * =====================================================================
 * KIKO & KUBI KIDS — Video 1: "Ke Mana Perginya Bola Merah Kiko?"
 * (60,0 dtk, 1800f @30fps, 1080x1920). Remotion 2D murni (SVG/div),
 * tanpa Three.js, tanpa AI video generator, $0.
 *
 * KARAKTER (dikunci, konsisten di semua shot):
 *   Kiko = bola kuning glossy, ceria, penasaran. Kubi = kubus biru
 *   muda rounded, lembut, teliti. Dunia: ruang mainan cerah Kotak
 *   Mainan Ajaib — lantai kayu, balok pastel, tanpa teks di frame.
 *   Watermark logo kecil pojok kanan atas (tidak menutupi aksi).
 *
 * Naskah (user, 11 Des 2026 02.41 WIB — jangan diubah):
 *   s1 0–10 dtk   "Eh, bola merah Kiko menggelinding ke mana ya?!"
 *   s2 10–25 dtk  "Kok nggak masuk? Wah, bola Kiko kan bulat,
 *                   kotaknya bersudut!"
 *   s3 25–45 dtk  "Nah, kalau lubang lingkaran, pas banget! Cring!"
 *   s4 45–60 dtk  "Bola bulat, kotak bersudut. Sampai jumpa di
 *                   teka-teki Kiko dan Kubi berikutnya!"
 * VO: public/audio/kiko-kubi-v01/vo.mp3 (suara D, vg_id_m44, speed 92,
 *   loudnorm -16, 60,0 dtk) — span: p0 30–133f | p1 330–479f |
 *   p2 780–887f | p3 1380–1546f. SFX boing 54/165/438f, cring 1035f
 *   sudah tercampur di vo.mp3. BGM music-box ceria (kode numpy):
 *   public/audio/kiko-kubi-v01/bgm.mp3, volume 0,22.
 * Shot: s1 0–300 | s2 300–750 | s3 750–1350 | s4 1350–1800.
 * Transisi: fade-in 12f di atas scene lama + push-in pelan.
 * =====================================================================
 */

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const SANS = "'Arial Rounded MT Bold', 'Helvetica Rounded', Arial, sans-serif";

/* ------------------------------ latar ruang mainan ------------------------------ */
const PlayroomBg: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <defs>
      <linearGradient id="kkSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF6D8" />
        <stop offset="55%" stopColor="#FFF9E8" />
        <stop offset="100%" stopColor="#DFF3FF" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1320} fill="url(#kkSky)" />
    {/* matahari kiri atas */}
    <g transform={`translate(150 210) rotate(${frame / 60})`}>
      <circle r={86} fill="#FFD98A" opacity={0.4} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <line key={i} x1={Math.cos(a) * 62} y1={Math.sin(a) * 62} x2={Math.cos(a) * 92} y2={Math.sin(a) * 92}
            stroke="#FFB703" strokeWidth={9} strokeLinecap="round" />
        );
      })}
      <circle r={58} fill="#FFC93C" stroke="#E8A100" strokeWidth={4} />
      <circle cx={-16} cy={-14} r={10} fill="#FFE066" opacity={0.8} />
    </g>
    {/* awan melayang pelan */}
    <g fill="#FFFFFF" opacity={0.9} transform={`translate(${Math.sin(frame / 120) * 14} 0)`}>
      <ellipse cx={760} cy={180} rx={110} ry={26} />
      <ellipse cx={820} cy={160} rx={70} ry={22} />
      <ellipse cx={420} cy={330} rx={80} ry={20} />
      <ellipse cx={470} cy={315} rx={50} ry={18} />
    </g>
    {/* bendera bunting */}
    <path d="M 0 120 Q 540 220 1080 120" fill="none" stroke="#8A6D3B" strokeWidth={4} />
    {([
      [90, "#FF8A80"], [210, "#FFD54F"], [330, "#64B5F6"], [450, "#81C784"],
      [570, "#FF8A80"], [690, "#FFD54F"], [810, "#64B5F6"], [930, "#81C784"],
    ] as [number, string][]).map(([x, c], i) => {
      const y = 128 + 52 * Math.sin((x / 1080) * Math.PI);
      return <path key={i} d={`M ${x - 34} ${y} L ${x + 34} ${y} L ${x} ${y + 72} Z`} fill={c} stroke="#00000022" strokeWidth={2} />;
    })}
    {/* jendela kanan atas */}
    <g transform="translate(880 420)">
      <rect x={-90} y={-110} width={180} height={220} rx={14} fill="#FFFFFF" stroke="#D9A05B" strokeWidth={6} />
      <rect x={-76} y={-96} width={152} height={192} rx={8} fill="#BFE3F0" />
      <circle cx={30} cy={-50} r={26} fill="#FFC93C" />
      <ellipse cx={-30} cy={40} rx={52} ry={14} fill="#FFFFFF" opacity={0.9} />
      <ellipse cx={20} cy={60} rx={40} ry={12} fill="#FFFFFF" opacity={0.8} />
      <line x1={0} y1={-96} x2={0} y2={96} stroke="#D9A05B" strokeWidth={5} />
      <line x1={-76} y1={0} x2={76} y2={0} stroke="#D9A05B" strokeWidth={5} />
    </g>
    {/* rak mainan kiri */}
    <g transform="translate(120 900)">
      <rect x={-95} y={-260} width={190} height={560} rx={10} fill="#E8C08A" stroke="#C08A4A" strokeWidth={5} />
      <rect x={-80} y={-90} width={160} height={12} fill="#C08A4A" />
      <rect x={-80} y={80} width={160} height={12} fill="#C08A4A" />
      <circle cx={-40} cy={-170} r={38} fill="#E63946" stroke="#B91C1C" strokeWidth={4} />
      <rect x={10} y={-210} width={64} height={64} rx={10} fill="#64B5F6" stroke="#2E86C1" strokeWidth={4} />
      <rect x={-70} y={-60} width={60} height={60} rx={8} fill="#FFD54F" stroke="#E8A100" strokeWidth={4} />
      <rect x={0} y={-70} width={70} height={70} rx={8} fill="#81C784" stroke="#43A047" strokeWidth={4} />
      <circle cx={-30} cy={170} r={46} fill="#FF9E6B" stroke="#D96B2B" strokeWidth={4} />
      <rect x={20} y={120} width={56} height={100} rx={8} fill="#CE93D8" stroke="#8E24AA" strokeWidth={4} />
    </g>
    {/* gambar bentuk di dinding: lingkaran + kotak (petunjuk pelajaran) */}
    <g transform="translate(540 640)">
      <rect x={-190} y={-70} width={170} height={140} rx={16} fill="#FFFFFF" stroke="#D9A05B" strokeWidth={5} />
      <circle cx={-105} cy={0} r={42} fill="#E63946" stroke="#B91C1C" strokeWidth={4} />
      <rect x={40} y={-70} width={170} height={140} rx={16} fill="#FFFFFF" stroke="#D9A05B" strokeWidth={5} />
      <rect x={82} y={-42} width={84} height={84} rx={12} fill="#64B5F6" stroke="#2E86C1" strokeWidth={4} />
    </g>
    {/* lantai kayu */}
    <rect y={1300} width={1080} height={620} fill="#D9A05B" />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={0} y1={1330 + i * 190} x2={1080} y2={1330 + i * 190} stroke="#A9713F" strokeWidth={4} />
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <line key={i} x1={90 + i * 180} y1={1300} x2={90 + i * 180} y2={1920} stroke="#A9713F" strokeWidth={3} opacity={0.7} />
    ))}
    {/* karpet bulat */}
    <ellipse cx={540} cy={1620} rx={430} ry={150} fill="#FFE3B3" stroke="#F0B429" strokeWidth={5} />
    <ellipse cx={540} cy={1620} rx={330} ry={110} fill="#FFF3D6" stroke="#F0B429" strokeWidth={3} />
    {/* balok kecil berserakan di lantai */}
    <rect x={120} y={1420} width={90} height={90} rx={12} fill="#FF8A80" stroke="#D32F2F" strokeWidth={4} transform="rotate(8 165 1465)" />
    <path d="M 950 1500 L 1010 1420 L 1070 1500 Z" fill="#81C784" stroke="#43A047" strokeWidth={4} />
    <circle cx={180} cy={1750} r={34} fill="#64B5F6" stroke="#2E86C1" strokeWidth={4} />
    <rect x={880} y={1700} width={80} height={80} rx={12} fill="#FFD54F" stroke="#E8A100" strokeWidth={4} transform="rotate(-10 920 1740)" />
  </g>
);

/* ------------------------------ Kiko: bola kuning ------------------------------ */
type Expr = "happy" | "surprised" | "puzzled" | "joy" | "thinking";

const Kiko: React.FC<{
  x: number; y: number; r?: number; expr?: Expr; blink?: boolean;
  lookX?: number; tilt?: number; squashX?: number; squashY?: number;
  arm?: "down" | "wave" | "point" | "push" | "catch" | "scratch";
}> = ({ x, y, r = 150, expr = "happy", blink = false, lookX = 0, tilt = 0, squashX = 1, squashY = 1, arm = "down" }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${squashX} ${squashY})`}>
    {/* bayangan */}
    <ellipse cx={0} cy={r + 18} rx={r * 0.85} ry={16} fill="#000000" opacity={0.12} />
    {/* lengan */}
    {arm === "wave" ? (
      <path d="M 130 -40 Q 200 -140 215 -200" fill="none" stroke="#F0B429" strokeWidth={20} strokeLinecap="round" />
    ) : arm === "point" ? (
      <path d="M 132 -20 L 215 -45" fill="none" stroke="#F0B429" strokeWidth={20} strokeLinecap="round" />
    ) : arm === "push" ? (
      <path d="M 132 -10 L 210 -5" fill="none" stroke="#F0B429" strokeWidth={20} strokeLinecap="round" />
    ) : arm === "catch" ? (
      <>
        <path d="M -132 -30 Q -190 -110 -200 -160" fill="none" stroke="#F0B429" strokeWidth={20} strokeLinecap="round" />
        <path d="M 132 -30 Q 190 -110 200 -160" fill="none" stroke="#F0B429" strokeWidth={20} strokeLinecap="round" />
      </>
    ) : arm === "scratch" ? (
      <path d="M -132 -40 Q -185 -120 -170 -185" fill="none" stroke="#F0B429" strokeWidth={20} strokeLinecap="round" />
    ) : (
      <>
        <path d="M -138 -10 Q -195 30 -185 80" fill="none" stroke="#F0B429" strokeWidth={20} strokeLinecap="round" />
        <path d="M 138 -10 Q 195 30 185 80" fill="none" stroke="#F0B429" strokeWidth={20} strokeLinecap="round" />
      </>
    )}
    {arm === "wave" && <circle cx={215} cy={-205} r={17} fill="#FFC93C" stroke="#E8A100" strokeWidth={4} />}
    {arm === "point" && <circle cx={218} cy={-46} r={16} fill="#FFC93C" stroke="#E8A100" strokeWidth={4} />}
    {arm === "push" && <circle cx={212} cy={-5} r={16} fill="#FFC93C" stroke="#E8A100" strokeWidth={4} />}
    {arm === "catch" && (
      <>
        <circle cx={-200} cy={-165} r={16} fill="#FFC93C" stroke="#E8A100" strokeWidth={4} />
        <circle cx={200} cy={-165} r={16} fill="#FFC93C" stroke="#E8A100" strokeWidth={4} />
      </>
    )}
    {arm === "scratch" && <circle cx={-170} cy={-188} r={16} fill="#FFC93C" stroke="#E8A100" strokeWidth={4} />}
    {/* badan bola */}
    <circle r={r} fill="#FFC93C" stroke="#E8A100" strokeWidth={6} />
    <ellipse cx={-52} cy={-68} rx={42} ry={26} fill="#FFFFFF" opacity={0.55} transform="rotate(-24 -52 -68)" />
    <ellipse cx={52} cy={66} rx={30} ry={16} fill="#FFB703" opacity={0.35} transform="rotate(-24 52 66)" />
    {/* mata */}
    <g transform={`translate(${lookX} 0)`}>
      <ellipse cx={-52} cy={-28} rx={27} ry={blink ? 3 : expr === "surprised" ? 34 : 30} fill="#FFFFFF" stroke="#8A6D00" strokeWidth={3} />
      <ellipse cx={52} cy={-28} rx={27} ry={blink ? 3 : expr === "surprised" ? 34 : 30} fill="#FFFFFF" stroke="#8A6D00" strokeWidth={3} />
      {!blink && (
        <>
          <circle cx={-48} cy={-24} r={13} fill="#5D4037" />
          <circle cx={56} cy={-24} r={13} fill="#5D4037" />
          <circle cx={-43} cy={-30} r={5} fill="#FFFFFF" />
          <circle cx={61} cy={-30} r={5} fill="#FFFFFF" />
        </>
      )}
    </g>
    {/* alis */}
    {expr === "surprised" ? (
      <>
        <path d="M -82 -78 Q -52 -92 -22 -78" fill="none" stroke="#8A6D00" strokeWidth={7} strokeLinecap="round" />
        <path d="M 22 -78 Q 52 -92 82 -78" fill="none" stroke="#8A6D00" strokeWidth={7} strokeLinecap="round" />
      </>
    ) : expr === "puzzled" ? (
      <>
        <path d="M -80 -72 L -24 -60" fill="none" stroke="#8A6D00" strokeWidth={7} strokeLinecap="round" />
        <path d="M 24 -60 Q 52 -72 80 -64" fill="none" stroke="#8A6D00" strokeWidth={7} strokeLinecap="round" />
      </>
    ) : (
      <>
        <path d="M -80 -70 Q -52 -78 -24 -70" fill="none" stroke="#8A6D00" strokeWidth={7} strokeLinecap="round" />
        <path d="M 24 -70 Q 52 -78 80 -70" fill="none" stroke="#8A6D00" strokeWidth={7} strokeLinecap="round" />
      </>
    )}
    {/* pipi */}
    <ellipse cx={-102} cy={28} rx={24} ry={14} fill="#FF9E8A" opacity={0.75} />
    <ellipse cx={102} cy={28} rx={24} ry={14} fill="#FF9E8A" opacity={0.75} />
    {/* mulut */}
    {expr === "surprised" ? (
      <ellipse cx={0} cy={58} rx={20} ry={26} fill="#7B2D26" stroke="#5D4037" strokeWidth={4} />
    ) : expr === "puzzled" ? (
      <path d="M -18 62 Q -6 54 4 62 Q 14 70 24 60" fill="none" stroke="#5D4037" strokeWidth={7} strokeLinecap="round" />
    ) : expr === "joy" ? (
      <>
        <path d="M -48 44 Q 0 108 48 44 Q 0 66 -48 44 Z" fill="#7B2D26" stroke="#5D4037" strokeWidth={4} />
        <ellipse cx={0} cy={76} rx={16} ry={8} fill="#FF8A80" />
      </>
    ) : (
      <path d="M -34 46 Q 0 84 34 46" fill="none" stroke="#5D4037" strokeWidth={8} strokeLinecap="round" />
    )}
  </g>
);

/* ------------------------------ Kubi: kubus biru rounded ------------------------------ */
const Kubi: React.FC<{
  x: number; y: number; s?: number; expr?: Expr; blink?: boolean;
  lookX?: number; tilt?: number; squashX?: number; squashY?: number;
  arm?: "down" | "wave" | "point" | "hold" | "think";
}> = ({ x, y, s = 300, expr = "happy", blink = false, lookX = 0, tilt = 0, squashX = 1, squashY = 1, arm = "down" }) => {
  const h = s / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${squashX} ${squashY})`}>
      <ellipse cx={0} cy={h + 18} rx={h * 0.9} ry={16} fill="#000000" opacity={0.12} />
      {arm === "wave" ? (
        <path d="M 140 -60 Q 205 -150 220 -205" fill="none" stroke="#4AA8DE" strokeWidth={20} strokeLinecap="round" />
      ) : arm === "point" ? (
        <path d="M 142 -30 L 222 -55" fill="none" stroke="#4AA8DE" strokeWidth={20} strokeLinecap="round" />
      ) : arm === "hold" ? (
        <>
          <path d="M -142 -20 L -205 -10" fill="none" stroke="#4AA8DE" strokeWidth={20} strokeLinecap="round" />
          <path d="M 142 -20 L 205 -10" fill="none" stroke="#4AA8DE" strokeWidth={20} strokeLinecap="round" />
        </>
      ) : arm === "think" ? (
        <path d="M 142 -40 Q 195 -110 175 -165" fill="none" stroke="#4AA8DE" strokeWidth={20} strokeLinecap="round" />
      ) : (
        <>
          <path d="M -142 0 Q -195 40 -185 90" fill="none" stroke="#4AA8DE" strokeWidth={20} strokeLinecap="round" />
          <path d="M 142 0 Q 195 40 185 90" fill="none" stroke="#4AA8DE" strokeWidth={20} strokeLinecap="round" />
        </>
      )}
      {arm === "wave" && <circle cx={220} cy={-210} r={17} fill="#7ED0F2" stroke="#2E86C1" strokeWidth={4} />}
      {arm === "point" && <circle cx={224} cy={-56} r={16} fill="#7ED0F2" stroke="#2E86C1" strokeWidth={4} />}
      {arm === "hold" && (
        <>
          <circle cx={-208} cy={-10} r={16} fill="#7ED0F2" stroke="#2E86C1" strokeWidth={4} />
          <circle cx={208} cy={-10} r={16} fill="#7ED0F2" stroke="#2E86C1" strokeWidth={4} />
        </>
      )}
      {arm === "think" && <circle cx={175} cy={-168} r={16} fill="#7ED0F2" stroke="#2E86C1" strokeWidth={4} />}
      {/* badan kubus */}
      <rect x={-h} y={-h} width={s} height={s} rx={64} fill="#7ED0F2" stroke="#2E86C1" strokeWidth={6} />
      <rect x={-h + 18} y={-h + 18} width={s - 36} height={90} rx={40} fill="#A8E0F7" opacity={0.7} />
      <ellipse cx={-58} cy={-92} rx={34} ry={18} fill="#FFFFFF" opacity={0.5} transform="rotate(-18 -58 -92)" />
      {/* mata */}
      <g transform={`translate(${lookX} 0)`}>
        <ellipse cx={-55} cy={-30} rx={26} ry={blink ? 3 : expr === "surprised" ? 32 : 29} fill="#FFFFFF" stroke="#1B5E7A" strokeWidth={3} />
        <ellipse cx={55} cy={-30} rx={26} ry={blink ? 3 : expr === "surprised" ? 32 : 29} fill="#FFFFFF" stroke="#1B5E7A" strokeWidth={3} />
        {!blink && (
          <>
            <circle cx={-51} cy={-26} r={13} fill="#1B3A4B" />
            <circle cx={59} cy={-26} r={13} fill="#1B3A4B" />
            <circle cx={-46} cy={-32} r={5} fill="#FFFFFF" />
            <circle cx={64} cy={-32} r={5} fill="#FFFFFF" />
          </>
        )}
      </g>
      {expr === "surprised" ? (
        <>
          <path d="M -84 -80 Q -55 -94 -26 -80" fill="none" stroke="#1B5E7A" strokeWidth={7} strokeLinecap="round" />
          <path d="M 26 -80 Q 55 -94 84 -80" fill="none" stroke="#1B5E7A" strokeWidth={7} strokeLinecap="round" />
        </>
      ) : expr === "puzzled" || expr === "thinking" ? (
        <>
          <path d="M -82 -74 L -26 -62" fill="none" stroke="#1B5E7A" strokeWidth={7} strokeLinecap="round" />
          <path d="M 26 -62 Q 55 -74 82 -66" fill="none" stroke="#1B5E7A" strokeWidth={7} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M -82 -72 Q -55 -80 -28 -72" fill="none" stroke="#1B5E7A" strokeWidth={7} strokeLinecap="round" />
          <path d="M 28 -72 Q 55 -80 82 -72" fill="none" stroke="#1B5E7A" strokeWidth={7} strokeLinecap="round" />
        </>
      )}
      <ellipse cx={-104} cy={26} rx={22} ry={13} fill="#FF9E8A" opacity={0.7} />
      <ellipse cx={104} cy={26} rx={22} ry={13} fill="#FF9E8A" opacity={0.7} />
      {expr === "surprised" ? (
        <ellipse cx={0} cy={56} rx={18} ry={24} fill="#1B3A4B" stroke="#0F2A38" strokeWidth={4} />
      ) : expr === "puzzled" || expr === "thinking" ? (
        <path d="M -16 60 Q -4 52 6 60 Q 16 68 26 58" fill="none" stroke="#1B3A4B" strokeWidth={7} strokeLinecap="round" />
      ) : expr === "joy" ? (
        <>
          <path d="M -46 42 Q 0 104 46 42 Q 0 62 -46 42 Z" fill="#1B3A4B" stroke="#0F2A38" strokeWidth={4} />
          <ellipse cx={0} cy={72} rx={15} ry={8} fill="#FF8A80" />
        </>
      ) : (
        <path d="M -32 44 Q 0 80 32 44" fill="none" stroke="#1B3A4B" strokeWidth={8} strokeLinecap="round" />
      )}
    </g>
  );
};

/* ------------------------------ bola merah ------------------------------ */
const RedBall: React.FC<{ x: number; y: number; r?: number; rot?: number; squashX?: number; squashY?: number; opacity?: number }> = ({
  x, y, r = 70, rot = 0, squashX = 1, squashY = 1, opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${squashX} ${squashY})`} opacity={opacity}>
    <circle r={r} fill="#E63946" stroke="#B91C1C" strokeWidth={5} />
    <ellipse cx={-24} cy={-30} rx={20} ry={12} fill="#FFFFFF" opacity={0.6} transform="rotate(-28 -24 -30)" />
    <path d="M -46 30 Q 0 52 46 30" fill="none" stroke="#FF8A80" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
  </g>
);

/* ------------------------------ balok kubus biru ------------------------------ */
const BlueBlock: React.FC<{ x: number; y: number; s?: number; color?: string; stroke?: string; tilt?: number }> = ({
  x, y, s = 190, color = "#8FD0F5", stroke = "#4AA8DE", tilt = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <rect x={-s / 2} y={-s} width={s} height={s} rx={26} fill={color} stroke={stroke} strokeWidth={5} />
    <rect x={-s / 2 + 14} y={-s + 14} width={s - 28} height={44} rx={20} fill="#FFFFFF" opacity={0.35} />
    <circle cx={-s / 4} cy={-s / 2} r={10} fill="#FFFFFF" opacity={0.4} />
    <circle cx={s / 4} cy={-s / 2} r={10} fill="#FFFFFF" opacity={0.4} />
  </g>
);

/* ------------------------------ scene wrapper ------------------------------ */
const Scene: React.FC<{ frame: number; start: number; zoom: number; duration: number; fadeIn?: boolean; children: React.ReactNode }> = ({
  frame, start, zoom, duration, fadeIn = true, children,
}) => {
  const local = frame - start;
  const opacity = fadeIn ? clamp01(local / 12) : 1;
  const scale = 1 + (zoom - 1) * smooth(local / Math.max(1, duration));
  return (
    <div style={{ position: "absolute", inset: 0, opacity, transform: `scale(${scale})`, transformOrigin: "50% 62%" }}>
      {children}
    </div>
  );
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>{children}</svg>
);

const blinkAt = (f: number) => (f % 110) < 5;

/* ------------------------------ s1: hook, bola menggelinding ------------------------------ */
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  // bola: pantul di dekat Kiko (0-90), lalu menggelinding ke kanan (90-210),
  // lalu hilang di balik balok (210-300)
  let bx = 470;
  let by = 1230;
  let bRot = 0;
  let bOp = 1;
  if (f < 90) {
    bx = 470 + f * 1.1;
    by = 1230 - Math.abs(Math.sin(f * 0.32)) * 130;
    bRot = f * 4;
  } else if (f < 210) {
    const t = (f - 90) / 120;
    bx = 569 + t * 300;
    by = 1230 - Math.abs(Math.sin(f * 0.5)) * 22 * (1 - t);
    bRot = 360 + f * 6;
  } else {
    const t = (f - 210) / 90;
    bx = 869 + t * 90;
    by = 1230;
    bRot = 1080 + f * 6;
    bOp = 1 - smooth((f - 250) / 40);
  }
  const kikoHop = f < 80 ? -Math.abs(Math.sin((f / 80) * Math.PI)) * 46 : 0;
  const shocked = f >= 230;
  const lookX = clamp01((bx - 380) / 500) * 14;
  return (
    <Stage>
      <PlayroomBg frame={f} />
      {/* bola digambar SEBELUM balok supaya tertutup balok saat menggelinding ke baliknya */}
      <RedBall x={bx} y={by} rot={bRot} opacity={bOp} />
      <BlueBlock x={800} y={1300} s={190} color="#8FD0F5" />
      <BlueBlock x={985} y={1300} s={170} color="#A8E0F7" tilt={3} />
      <BlueBlock x={892} y={1115} s={150} color="#64B5F6" stroke="#2E86C1" tilt={-2} />
      <Kiko x={380} y={1150 + kikoHop} expr={shocked ? "surprised" : "happy"} blink={blinkAt(f)}
        lookX={lookX} tilt={shocked ? -6 : 0} arm={shocked ? "down" : "push"}
        squashY={f < 80 ? 1 - Math.abs(Math.sin((f / 80) * Math.PI)) * 0.08 : 1} />
      {/* tanda tanya saat Kiko kaget */}
      <g opacity={smooth((f - 235) / 15)}>
        <text x={600} y={820} fontFamily={SANS} fontSize={96} fontWeight={800} fill="#E63946" stroke="#FFFFFF" strokeWidth={6} paintOrder="stroke">?</text>
      </g>
    </Stage>
  );
};

/* ------------------------------ s2: kotak bersudut, bola mental ------------------------------ */
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const kubiIn = easeOut((f - 0) / 60);
  const kubiX = 1150 - kubiIn * 320;
  // bola: dari Kiko ke kotak (60-180), menekan lubang kotak (180-260), mental balik (260-340), diam (340+)
  let bx = 330;
  let sqX = 1;
  let sqY = 1;
  let bRot = 0;
  if (f < 60) {
    bx = 330;
  } else if (f < 180) {
    const t = smooth((f - 60) / 120);
    bx = 330 + t * 140;
    bRot = t * 540;
  } else if (f < 260) {
    bx = 470 + smooth((f - 180) / 80) * 26;
    sqX = 1 - smooth((f - 180) / 80) * 0.18;
    sqY = 1 + smooth((f - 180) / 80) * 0.12;
    bRot = 540;
  } else if (f < 340) {
    const t = easeOut((f - 260) / 80);
    bx = 496 - t * 296; // mental jauh ke kiri, melompat melewati kepala Kiko
    bRot = 540 + t * 620;
  } else {
    bx = 200; // berhenti di kiri Kiko, wajah Kiko tetap kelihatan
    bRot = 1160;
  }
  const by = 1230 - (f >= 260 && f < 340 ? Math.sin(((f - 260) / 80) * Math.PI) * 220 : 0);
  const kikoLean = f >= 60 && f < 260 ? 6 : 0;
  return (
    <Stage>
      <PlayroomBg frame={f} />
      <Kiko x={300} y={1150} expr={f >= 340 ? "puzzled" : f >= 180 ? "happy" : "happy"}
        blink={blinkAt(f)} lookX={f >= 340 ? -10 : 10} tilt={kikoLean}
        arm={f >= 340 ? "scratch" : f >= 60 && f < 260 ? "push" : "down"} />
      {/* kotak merah kubus yang dipegang Kubi — lubang KOTAK di depannya */}
      <g transform={`translate(600 1150)`}>
        <rect x={-115} y={-230} width={230} height={230} rx={28} fill="#E63946" stroke="#B91C1C" strokeWidth={6} />
        <rect x={-97} y={-212} width={194} height={46} rx={20} fill="#FF8A80" opacity={0.6} />
        {/* lubang kotak: bola bulat tidak muat */}
        <rect x={-62} y={-168} width={124} height={124} rx={10} fill="#7B1F1A" stroke="#5D4037" strokeWidth={5} />
        <rect x={-62} y={-168} width={124} height={124} rx={10} fill="none" stroke="#FFD54F" strokeWidth={4} strokeDasharray="12 8" opacity={0.9} />
      </g>
      <RedBall x={bx} y={by} rot={bRot} squashX={sqX} squashY={sqY} />
      <Kubi x={kubiX} y={1150} expr={f >= 340 ? "thinking" : "happy"} blink={blinkAt(f + 40)}
        lookX={-8} tilt={f >= 340 ? 5 : 0} arm="hold" />
      {/* X kecil saat bola mental */}
      <g opacity={f >= 270 && f < 340 ? 1 : 0}>
        <text x={480} y={880} fontFamily={SANS} fontSize={72} fontWeight={800} fill="#E63946" stroke="#FFFFFF" strokeWidth={6} paintOrder="stroke">✕</text>
      </g>
    </Stage>
  );
};

/* ------------------------------ s3: lubang lingkaran, bola masuk pas ------------------------------ */
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  const glowPulse = 0.55 + Math.sin(f / 14) * 0.18;
  const flash = f >= 285 && f < 310 ? (1 - (f - 285) / 25) * 0.8 : 0;
  // bola: ke lubang (90-210), masuk + mengecil (210-285), keluar balik (310-430), ke Kiko (430+)
  let bx = 330;
  let by = 1230;
  let bScale = 1;
  let bOp = 1;
  if (f < 90) {
    bx = 330;
  } else if (f < 210) {
    const t = smooth((f - 90) / 120);
    bx = 330 + t * 150;
    by = 1230 - Math.abs(Math.sin(f * 0.45)) * 18 * (1 - t);
  } else if (f < 285) {
    const t = smooth((f - 210) / 75);
    bx = 480 + t * 60;
    by = 1230 - t * 100;
    bScale = 1 - t * 0.45;
    bOp = 1 - smooth((f - 260) / 25);
  } else if (f < 310) {
    bx = 540; by = 1130; bScale = 0.55; bOp = 0;
  } else if (f < 430) {
    const t = easeOut((f - 310) / 120);
    bx = 540 - t * 160;
    by = 1130 + t * 100;
    bScale = 0.55 + t * 0.45;
    bOp = smooth((f - 310) / 20);
  } else {
    bx = 380; by = 1230; bScale = 1; bOp = 1;
  }
  const caught = f >= 430;
  return (
    <Stage>
      <PlayroomBg frame={f} />
      {/* dinding mainan dengan lubang LINGKARAN bercahaya */}
      <g>
        <rect x={380} y={920} width={320} height={380} rx={48} fill="#BFE8D2" stroke="#57AB7A" strokeWidth={6} />
        <rect x={400} y={940} width={280} height={60} rx={28} fill="#D8F3E3" opacity={0.8} />
        <circle cx={540} cy={1130} r={118} fill="#FFD54F" opacity={glowPulse} />
        <circle cx={540} cy={1130} r={100} fill="#FFF3D6" stroke="#F0B429" strokeWidth={6} />
        <circle cx={540} cy={1130} r={82} fill="#3A2E2E" />
        <circle cx={540} cy={1130} r={82} fill="none" stroke="#FFD54F" strokeWidth={5} strokeDasharray="10 8" opacity={0.9} />
        {/* kilau saat bola masuk */}
        <circle cx={540} cy={1130} r={118 + (f >= 285 && f < 310 ? (f - 285) * 3 : 0)} fill="#FFFFFF" opacity={flash} />
        {/* bintang kecil di sekitar lubang */}
        <g fill="#FFD54F" opacity={0.9}>
          <path d="M 420 990 l 10 24 24 10 -24 10 -10 24 -10 -24 -24 -10 24 -10 Z" />
          <path d="M 660 990 l 10 24 24 10 -24 10 -10 24 -10 -24 -24 -10 24 -10 Z" />
        </g>
      </g>
      <RedBall x={bx} y={by} rot={f * 5} squashX={bScale} squashY={bScale} opacity={bOp} />
      <Kiko x={300} y={1150} expr={caught ? "joy" : f >= 210 ? "happy" : "happy"} blink={blinkAt(f)}
        lookX={12} arm={caught ? "catch" : f >= 90 ? "wave" : "down"} />
      <Kubi x={820} y={1150} expr={caught ? "joy" : "happy"} blink={blinkAt(f + 40)}
        lookX={-12} arm={f >= 60 ? "point" : "down"} />
    </Stage>
  );
};

/* ------------------------------ s4: lompat gembira + confetti ------------------------------ */
const Scene4: React.FC<{ f: number }> = ({ f }) => {
  const jump = -Math.abs(Math.sin((f / 7.5) * Math.PI)) * 0; // dihitung per tokoh di bawah
  const kikoJump = -Math.abs(Math.sin((f / 9) * Math.PI)) * 74;
  const kubiJump = -Math.abs(Math.sin(((f + 4) / 9) * Math.PI)) * 66;
  const ballBounce = 1230 - Math.abs(Math.sin((f / 9) * Math.PI)) * 90;
  const confetti = Array.from({ length: 44 }, (_, i) => {
    const seed = i * 137.5;
    const x = (seed * 7.3) % 1080;
    const y = ((f * 5 + i * 173) % 2000) - 60;
    const sway = Math.sin((f + i * 31) / 22) * 26;
    const colors = ["#FF8A80", "#FFD54F", "#64B5F6", "#81C784", "#CE93D8", "#FF9E6B"];
    return { x: x + sway, y, c: colors[i % 6], r: (i % 3) * 14 };
  });
  void jump;
  return (
    <Stage>
      <PlayroomBg frame={f} />
      {/* halo hangat */}
      <circle cx={540} cy={1080} r={420} fill="#FFD98A" opacity={0.22 + Math.sin(f / 20) * 0.05} />
      {/* confetti */}
      {confetti.map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={18} height={12} rx={4} fill={p.c} transform={`rotate(${p.r + f * 2} ${p.x} ${p.y})`} opacity={0.95} />
      ))}
      <Kiko x={390} y={1150 + kikoJump} expr="joy" blink={blinkAt(f)} arm="wave"
        squashY={1 - Math.abs(Math.sin((f / 9) * Math.PI)) * 0.06} squashX={1 + Math.abs(Math.sin((f / 9) * Math.PI)) * 0.05} />
      <Kubi x={700} y={1150 + kubiJump} expr="joy" blink={blinkAt(f + 40)} arm="wave"
        squashY={1 - Math.abs(Math.sin(((f + 4) / 9) * Math.PI)) * 0.06} />
      {/* bola merah di DEPAN kedua tokoh supaya kelihatan di penutup */}
      <RedBall x={540} y={ballBounce + 40} rot={f * 4} />
      {/* bintang-bintang kecil */}
      <g fill="#FFD54F">
        <path d="M 180 700 l 12 28 28 12 -28 12 -12 28 -12 -28 -28 -12 28 -12 Z" opacity={0.9} />
        <path d="M 900 700 l 12 28 28 12 -28 12 -12 28 -12 -28 -28 -12 28 -12 Z" opacity={0.9} />
        <path d="M 540 480 l 12 28 28 12 -28 12 -12 28 -12 -28 -28 -12 28 -12 Z" opacity={0.9} />
      </g>
    </Stage>
  );
};

/* ------------------------------ komposisi utama ------------------------------ */
export const KikoKubiV01: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", backgroundColor: "#FFF6D8" }}>
      <Scene frame={frame} start={0} zoom={1.04} duration={300} fadeIn={false}>
        <Scene1 f={frame} />
      </Scene>
      <Scene frame={frame} start={300} zoom={1.03} duration={450}>
        <Scene2 f={frame - 300} />
      </Scene>
      <Scene frame={frame} start={750} zoom={1.04} duration={600}>
        <Scene3 f={frame - 750} />
      </Scene>
      <Scene frame={frame} start={1350} zoom={1.03} duration={450}>
        <Scene4 f={frame - 1350} />
      </Scene>
      {/* watermark logo pojok kanan atas */}
      <div style={{
        position: "absolute", top: 36, right: 36, width: 112, height: 112,
        borderRadius: "50%", overflow: "hidden", opacity: 0.94,
        boxShadow: "0 4px 16px rgba(0,0,0,0.25)", backgroundColor: "#FFFFFF",
      }}>
        <Img src={staticFile("kiko-kubi-logo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <Audio src={staticFile("audio/kiko-kubi-v01/vo.mp3")} />
      <Audio src={staticFile("audio/kiko-kubi-v01/bgm.mp3")} volume={0.22} />
    </div>
  );
};
