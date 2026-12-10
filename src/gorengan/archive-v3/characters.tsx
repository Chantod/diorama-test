import React from "react";

/*
 * Karakter CARTOON DRAWING (hand-drawn) — v3, menggantikan gaya 2D v2.
 * Ciri gaya: outline hitam tebal & tegas di semua bentuk, warna flat cerah
 * dengan cel shading sederhana (satu bidang gelap datar), mata besar
 * dilebih-lebihkan, alis tebal, senyum lebar, garis sedikit goyang
 * (wobble deterministik dari frame — "boil" halus ala hand-drawn).
 * Mulut HARUS di bawah hidung — jangan pernah di level mata.
 * Pak Darno (55): rambut beruban, kaos coklat, celemek hijau.
 * Anak (10, SD): seragam putih-merah, ransel merah, kuncir.
 * Semua pose digerakkan lewat props angka (0..1 / derajat) supaya
 * ekspresi berubah BERTAHAP, bukan snap.
 */

export const SKIN = "#FFC98A";
export const SKIN_DARK = "#E8A05E";
export const OUTLINE = "#1A1A1A";
/** outline sedang untuk bentuk besar, tipis untuk detail wajah */
export const OW = 5;
export const OW_THIN = 3.5;

export const PakDarno: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  armL?: number;
  armR?: number;
  /** 0 = datar/lelah, 1 = senyum penuh */
  smile?: number;
  eyes?: "open" | "closed" | "sparkle";
  headTilt?: number;
  walkPhase?: number;
  apron?: boolean;
  shirt?: string;
  frame?: number;
  /** squash & stretch kartun: + = gepeng (lebar), - = memanjang */
  squash?: number;
}> = ({
  x,
  y,
  scale = 1,
  flip = false,
  armL = 8,
  armR = -8,
  smile = 0,
  eyes = "open",
  headTilt = 0,
  walkPhase,
  apron = true,
  shirt = "#B06A2E",
  frame,
  squash = 0,
}) => {
  const step = walkPhase !== undefined ? Math.sin(walkPhase) * 14 : 0;
  const step2 = walkPhase !== undefined ? -Math.sin(walkPhase) * 14 : 0;
  const bob = walkPhase !== undefined ? Math.abs(Math.cos(walkPhase)) * 4 : 0;
  const breath = frame !== undefined ? Math.sin(frame * 0.09) * 0.012 : 0;
  const blink =
    frame !== undefined && eyes !== "closed" && frame % 110 >= 104;
  // mulut BESAR kartun, di bawah hidung (hidung berakhir y~62, dagu y~96).
  // Saat senyum penuh: mulut terbuka (isi gelap + lidah).
  const mouthOpen = smile > 0.55;
  const mouthD = `M -26 ${70 - smile * 2} Q 0 ${70 + smile * 20} 26 ${70 - smile * 2}`;
  const browY = 24 - smile * 6;
  const browCtrl = 18 - smile * 5;
  const tearOp = Math.max(0, Math.min(1, (smile - 0.55) * 2.5));
  const sx = 1 - squash * 0.5;
  const sy = 1 + squash;
  return (
    <g
      transform={`translate(${x} ${y - bob}) scale(${flip ? -scale * sx : scale * sx} ${scale * sy * (1 + breath)})`}
    >
      {/* kaki — outline tebal */}
      <g transform={`rotate(${step} 0 0)`}>
        <rect x={-28} y={196} width={24} height={86} rx={11} fill="#3A3A3A" stroke={OUTLINE} strokeWidth={OW} />
      </g>
      <g transform={`rotate(${step2} 0 0)`}>
        <rect x={4} y={196} width={24} height={86} rx={11} fill="#333333" stroke={OUTLINE} strokeWidth={OW} />
      </g>
      <ellipse cx={-14} cy={286} rx={22} ry={10} fill="#FFD76A" stroke={OUTLINE} strokeWidth={OW} />
      <ellipse cx={16} cy={286} rx={22} ry={10} fill="#FFD76A" stroke={OUTLINE} strokeWidth={OW} />
      {/* badan — flat cerah + cel shading (bidang gelap di sisi kanan) */}
      <path d="M -54 96 Q 0 80 54 96 L 60 210 Q 0 226 -60 210 Z" fill={shirt} stroke={OUTLINE} strokeWidth={OW} strokeLinejoin="round" />
      <path d="M 18 92 Q 52 96 56 130 L 58 210 Q 40 218 22 216 L 24 100 Z" fill="#8A4A1E" opacity={0.55} />
      {apron && (
        <>
          <path d="M -42 108 L 42 108 L 48 214 L -48 214 Z" fill="#2E9E6B" stroke={OUTLINE} strokeWidth={OW} strokeLinejoin="round" />
          <path d="M 20 112 L 40 112 L 44 210 L 24 210 Z" fill="#1E7A4E" opacity={0.6} />
        </>
      )}
      <path d="M -42 108 L 42 108 L 42 128 L -42 128 Z" fill="#2E9E6B" stroke={OUTLINE} strokeWidth={OW_THIN} />
      {/* lengan — outline + jari 3 ruas */}
      <g transform={`rotate(${armL} -48 112)`}>
        <rect x={-64} y={106} width={28} height={96} rx={14} fill={shirt} stroke={OUTLINE} strokeWidth={OW} />
        <circle cx={-50} cy={208} r={15} fill={SKIN} stroke={OUTLINE} strokeWidth={OW_THIN} />
        <circle cx={-56} cy={219} r={4.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        <circle cx={-50} cy={221} r={4.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        <circle cx={-44} cy={219} r={4.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
      </g>
      <g transform={`rotate(${armR} 48 112)`}>
        <rect x={36} y={106} width={28} height={96} rx={14} fill={shirt} stroke={OUTLINE} strokeWidth={OW} />
        <circle cx={50} cy={208} r={15} fill={SKIN} stroke={OUTLINE} strokeWidth={OW_THIN} />
        <circle cx={44} cy={219} r={4.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        <circle cx={50} cy={221} r={4.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        <circle cx={56} cy={219} r={4.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
      </g>
      {/* kepala — LEBIH BESAR ala kartun */}
      <g transform={`rotate(${headTilt} 0 40)`}>
        <circle cx={0} cy={42} r={52} fill={SKIN} stroke={OUTLINE} strokeWidth={OW} />
        {/* cel shading wajah: bidang gelap di sisi kanan */}
        <path d="M 18 4 Q 48 18 50 44 Q 50 78 28 92 Q 44 60 40 30 Z" fill={SKIN_DARK} opacity={0.45} />
        {/* rambut beruban — outline tebal, bentuk kartun */}
        <path
          d="M -52 36 Q -52 -16 0 -16 Q 52 -16 52 36 Q 34 6 0 8 Q -34 6 -52 36 Z"
          fill="#7A7A7A"
          stroke={OUTLINE}
          strokeWidth={OW}
          strokeLinejoin="round"
        />
        <path d="M -48 24 Q -42 -8 0 -8 Q 42 -8 48 24 Q 22 2 0 4 Q -22 2 -48 24 Z" fill="#A8A8A8" opacity={0.8} />
        {/* garis goyang hand-drawn di rambut */}
        <path d="M -30 -2 Q -14 -6 0 -4" stroke={OUTLINE} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.5} />
        {/* mata BESAR kartun: bola mata putih + pupil + highlight ganda */}
        {blink ? (
          <>
            <path d="M -32 40 Q -22 46 -12 40" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 12 40 Q 22 46 32 40" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        ) : eyes === "closed" ? (
          <>
            <path d="M -32 40 Q -22 48 -12 40" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 12 40 Q 22 48 32 40" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={-22} cy={40} rx={12} ry={13} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_THIN} />
            <ellipse cx={22} cy={40} rx={12} ry={13} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_THIN} />
            <circle cx={-22} cy={41} r={6.5} fill="#1A1A1A" />
            <circle cx={22} cy={41} r={6.5} fill="#1A1A1A" />
            <circle cx={-20} cy={38} r={3} fill="#FFF" />
            <circle cx={24} cy={38} r={3} fill="#FFF" />
            <circle cx={-19} cy={44} r={1.5} fill="#FFF" opacity={0.9} />
            <circle cx={25} cy={44} r={1.5} fill="#FFF" opacity={0.9} />
            {eyes === "sparkle" && (
              <>
                <path d="M -38 26 L -34 20 M -8 26 L -12 20 M 38 26 L 34 20 M 8 26 L 12 20" stroke="#FFC93C" strokeWidth={3.5} strokeLinecap="round" />
                <path d="M -46 36 L -40 36 M 46 36 L 40 36" stroke="#FFC93C" strokeWidth={3} strokeLinecap="round" />
              </>
            )}
          </>
        )}
        {/* alis TEBAL kartun — naik + melandai saat senyum */}
        <path d={`M -34 ${browY} Q -22 ${browCtrl} -10 ${browY}`} stroke={OUTLINE} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M 10 ${browY} Q 22 ${browCtrl} 34 ${browY}`} stroke={OUTLINE} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* hidung kartun — bulat */}
        <circle cx={2} cy={58} r={7} fill={SKIN_DARK} stroke={OUTLINE} strokeWidth={2.5} />
        {/* mulut — DI BAWAH HIDUNG, senyum lebar; terbuka saat senyum penuh */}
        {mouthOpen ? (
          <g>
            <path d="M -24 68 Q 0 66 24 68 Q 20 92 0 94 Q -20 92 -24 68 Z" fill="#7A2A1A" stroke={OUTLINE} strokeWidth={OW_THIN} />
            <ellipse cx={0} cy={86} rx={12} ry={6} fill="#FF7A6B" />
          </g>
        ) : (
          <path d={mouthD} stroke="#7A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />
        )}
        {/* pipi merona kartun */}
        <circle cx={-34} cy={62} r={8} fill="#FF9A7A" opacity={0.35 + smile * 0.45} />
        <circle cx={34} cy={62} r={8} fill="#FF9A7A" opacity={0.35 + smile * 0.45} />
        {/* kerut lelah, memudar saat senyum */}
        <path d="M -18 10 Q 0 8 18 10" stroke="#C98A5E" strokeWidth={2.5} fill="none" opacity={0.8 - smile * 0.7} />
        {/* air mata kartun — TETES BESAR yang jelas, outline */}
        {tearOp > 0 && (
          <>
            <path d="M -30 50 Q -38 62 -30 68 Q -22 62 -30 50 Z" fill="#7AC8F0" stroke={OUTLINE} strokeWidth={2.5} opacity={tearOp} />
            <circle cx={-31} cy={56} r={2} fill="#FFF" opacity={tearOp} />
            <path d="M 30 50 Q 24 60 30 65 Q 36 60 30 50 Z" fill="#7AC8F0" stroke={OUTLINE} strokeWidth={2.5} opacity={tearOp * 0.8} />
          </>
        )}
      </g>
    </g>
  );
};

export const Anak: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  armL?: number;
  armR?: number;
  smile?: number;
  eyes?: "open" | "closed" | "sparkle";
  walkPhase?: number;
  holding?: boolean;
  frame?: number;
  squash?: number;
}> = ({
  x,
  y,
  scale = 1,
  flip = false,
  armL = 8,
  armR = -8,
  smile = 0.6,
  eyes = "open",
  walkPhase,
  holding = false,
  frame,
  squash = 0,
}) => {
  const step = walkPhase !== undefined ? Math.sin(walkPhase) * 18 : 0;
  const step2 = walkPhase !== undefined ? -Math.sin(walkPhase) * 18 : 0;
  const bob = walkPhase !== undefined ? Math.abs(Math.cos(walkPhase)) * 5 : 0;
  const breath = frame !== undefined ? Math.sin(frame * 0.11 + 1) * 0.014 : 0;
  const blink = frame !== undefined && eyes !== "closed" && frame % 100 >= 94;
  const mouthOpen = smile > 0.6;
  const mouthD = `M -16 ${52 - smile * 2} Q 0 ${52 + smile * 14} 16 ${52 - smile * 2}`;
  const browY = 16 - smile * 4;
  const browCtrl = 12 - smile * 3;
  const sx = 1 - squash * 0.5;
  const sy = 1 + squash;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -scale * sx : scale * sx} ${scale * sy * (1 + breath)})`}>
      <g transform={`rotate(${step} 0 0)`}>
        <rect x={-19} y={150} width={16} height={62} rx={8} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_THIN} />
      </g>
      <g transform={`rotate(${step2} 0 0)`}>
        <rect x={3} y={150} width={16} height={62} rx={8} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_THIN} />
      </g>
      <ellipse cx={-10} cy={214} rx={15} ry={8} fill="#E84A3A" stroke={OUTLINE} strokeWidth={OW_THIN} />
      <ellipse cx={12} cy={214} rx={15} ry={8} fill="#E84A3A" stroke={OUTLINE} strokeWidth={OW_THIN} />
      <path d="M -36 118 L 36 118 L 46 158 L -46 158 Z" fill="#E84A3A" stroke={OUTLINE} strokeWidth={OW} strokeLinejoin="round" />
      <path d="M -38 74 Q 0 64 38 74 L 40 122 Q 0 132 -40 122 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={OW} strokeLinejoin="round" />
      <path d="M 16 70 L 36 74 L 38 122 Q 28 128 18 126 L 20 72 Z" fill="#E8E8E8" opacity={0.8} />
      <rect x={-54} y={78} width={24} height={54} rx={11} fill="#E84A3A" stroke={OUTLINE} strokeWidth={OW_THIN} />
      <g transform={`rotate(${armL} -34 84)`}>
        <rect x={-46} y={80} width={20} height={66} rx={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={OW_THIN} />
        <circle cx={-36} cy={150} r={11} fill={SKIN} stroke={OUTLINE} strokeWidth={OW_THIN} />
        <circle cx={-40} cy={158} r={3.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        <circle cx={-36} cy={160} r={3.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        <circle cx={-32} cy={158} r={3.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
      </g>
      <g transform={`rotate(${armR} 34 84)`}>
        <rect x={26} y={80} width={20} height={66} rx={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={OW_THIN} />
        <circle cx={36} cy={150} r={11} fill={SKIN} stroke={OUTLINE} strokeWidth={OW_THIN} />
        <circle cx={32} cy={158} r={3.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        <circle cx={36} cy={160} r={3.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        <circle cx={40} cy={158} r={3.5} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
        {holding && <ellipse cx={36} cy={160} rx={15} ry={10} fill="#E8A82B" stroke={OUTLINE} strokeWidth={OW_THIN} />}
      </g>
      {/* kepala BESAR kartun */}
      <circle cx={0} cy={30} r={40} fill={SKIN} stroke={OUTLINE} strokeWidth={OW} />
      <path d="M 14 2 Q 36 14 38 32 Q 38 62 24 70 Q 34 42 30 20 Z" fill={SKIN_DARK} opacity={0.4} />
      <path d="M -40 26 Q -40 -12 0 -12 Q 40 -12 40 26 Q 22 0 0 2 Q -22 0 -40 26 Z" fill="#2A1A12" stroke={OUTLINE} strokeWidth={OW} strokeLinejoin="round" />
      <circle cx={-42} cy={-2} r={11} fill="#2A1A12" stroke={OUTLINE} strokeWidth={OW_THIN} />
      <path d="M -42 -8 Q -56 8 -44 24" stroke="#2A1A12" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M -42 -8 Q -56 8 -44 24" stroke="#FF5A7A" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
      {blink ? (
        <>
          <path d="M -24 30 Q -16 34 -8 30" stroke={OUTLINE} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d="M 8 30 Q 16 34 24 30" stroke={OUTLINE} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </>
      ) : eyes === "closed" ? (
        <>
          <path d="M -24 30 Q -16 35 -8 30" stroke={OUTLINE} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d="M 8 30 Q 16 35 24 30" stroke={OUTLINE} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* mata BESAR anak: bola mata putih besar + pupil besar */}
          <ellipse cx={-15} cy={30} rx={11} ry={12} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_THIN} />
          <ellipse cx={15} cy={30} rx={11} ry={12} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_THIN} />
          <circle cx={-15} cy={31} r={6 + smile * 1.5} fill="#1A1A1A" />
          <circle cx={15} cy={31} r={6 + smile * 1.5} fill="#1A1A1A" />
          <circle cx={-13} cy={28} r={2.8} fill="#FFF" />
          <circle cx={17} cy={28} r={2.8} fill="#FFF" />
          <circle cx={-12} cy={33} r={1.4} fill="#FFF" opacity={0.9} />
          <circle cx={18} cy={33} r={1.4} fill="#FFF" opacity={0.9} />
          {eyes === "sparkle" && (
            <path d="M -28 18 L -24 13 M -2 18 L -6 13 M 28 18 L 24 13 M 2 18 L 6 13" stroke="#FFC93C" strokeWidth={3} strokeLinecap="round" />
          )}
        </>
      )}
      <path d={`M -26 ${browY} Q -16 ${browCtrl} -6 ${browY}`} stroke={OUTLINE} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M 6 ${browY} Q 16 ${browCtrl} 26 ${browY}`} stroke={OUTLINE} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* hidung kecil */}
      <circle cx={0} cy={44} r={4} fill={SKIN_DARK} stroke={OUTLINE} strokeWidth={2} />
      {/* mulut — DI BAWAH HIDUNG; terbuka lebar saat senyum penuh */}
      {mouthOpen ? (
        <g>
          <path d="M -16 50 Q 0 48 16 50 Q 13 68 0 70 Q -13 68 -16 50 Z" fill="#7A2A1A" stroke={OUTLINE} strokeWidth={OW_THIN} />
          <ellipse cx={0} cy={64} rx={8} ry={4.5} fill="#FF7A6B" />
        </g>
      ) : (
        <path d={mouthD} stroke="#7A2A1A" strokeWidth={4.5} fill="none" strokeLinecap="round" />
      )}
      {/* pipi merona BESAR kartun */}
      <circle cx={-28} cy={44 - smile * 2} r={8 + smile * 3} fill="#FF8A6B" opacity={0.45 + smile * 0.5} />
      <circle cx={28} cy={44 - smile * 2} r={8 + smile * 3} fill="#FF8A6B" opacity={0.45 + smile * 0.5} />
    </g>
  );
};

/** Wajan kartun — outline tebal, gelembung BESAR, gorengan berbintik tegas. */
export const Wajan: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x,
  y,
  scale = 1,
  frame,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M -210 -6 L -196 34 Q 0 58 196 34 L 210 -6 Q 0 14 -210 -6 Z" fill="#3A3A40" stroke={OUTLINE} strokeWidth={OW} strokeLinejoin="round" />
    <rect x={196} y={-14} width={110} height={16} rx={8} fill="#222" stroke={OUTLINE} strokeWidth={OW_THIN} transform="rotate(8 196 -6)" />
    <circle cx={292} cy={-2} r={7} fill="#FFD76A" stroke={OUTLINE} strokeWidth={OW_THIN} />
    <ellipse cx={0} cy={-8} rx={190} ry={30} fill="#E8A82B" stroke={OUTLINE} strokeWidth={OW_THIN} />
    <ellipse cx={0} cy={-10} rx={190} ry={26} fill="#FFC93C" opacity={0.7} />
    {/* gelembung BESAR kartun — outline + highlight */}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
      const cyc = (((frame * 0.7 + i * 53) % 90) + 90) % 90 / 90;
      const bx = -150 + i * 38 + Math.sin((frame + i * 31) * 0.05) * 8;
      const r = 7 + cyc * 11;
      return (
        <g key={i} opacity={0.9 * (1 - cyc)}>
          <circle cx={bx} cy={-12 - cyc * 6} r={r} fill="#FFF3C4" stroke={OUTLINE} strokeWidth={2} />
          <circle cx={bx - r * 0.3} cy={-14 - cyc * 6} r={r * 0.3} fill="#FFF" />
        </g>
      );
    })}
    <ellipse cx={-70} cy={-12} rx={44} ry={17} fill="#E8A82B" stroke={OUTLINE} strokeWidth={OW_THIN} />
    <circle cx={-84} cy={-16} r={4} fill="#B86A1B" />
    <circle cx={-62} cy={-10} r={3.5} fill="#FFF3C4" />
    <circle cx={-72} cy={-6} r={3} fill="#B86A1B" />
    <ellipse cx={40} cy={-14} rx={44} ry={17} fill="#FFC93C" stroke={OUTLINE} strokeWidth={OW_THIN} />
    <circle cx={26} cy={-18} r={4} fill="#B86A1B" />
    <circle cx={52} cy={-10} r={3.5} fill="#FFF3C4" />
    <ellipse cx={120} cy={-10} rx={38} ry={15} fill="#D98A2B" stroke={OUTLINE} strokeWidth={OW_THIN} />
    <circle cx={110} cy={-14} r={3.5} fill="#8A4A10" />
    <circle cx={130} cy={-8} r={3} fill="#FFF3C4" />
  </g>
);

/** Uap kartun — awan puffy: 3 lingkaran ber-outline per gumpalan. */
export const Steam: React.FC<{ x: number; y: number; frame: number; phase?: number }> = ({
  x,
  y,
  frame,
  phase = 0,
}) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2, 3, 4].map((i) => {
      const cyc = (((frame * 0.8 + phase + i * 24) % 120) + 120) % 120 / 120;
      const cx = Math.sin((frame + i * 37) * 0.05) * 16;
      const cy = -cyc * 140;
      const s = 0.7 + cyc * 0.6;
      const op = 0.55 * Math.min(1, cyc / 0.15) * (1 - Math.max(0, (cyc - 0.55) / 0.45));
      return (
        <g key={i} opacity={op} transform={`translate(${cx} ${cy}) scale(${s})`}>
          <circle cx={-16} cy={6} r={16} fill="#FFF" stroke={OUTLINE} strokeWidth={2.5} />
          <circle cx={0} cy={-8} r={20} fill="#FFF" stroke={OUTLINE} strokeWidth={2.5} />
          <circle cx={16} cy={6} r={16} fill="#FFF" stroke={OUTLINE} strokeWidth={2.5} />
        </g>
      );
    })}
  </g>
);

/** Hujan kartun — tetes BESAR bentuk air mata + cipratan + riak. */
export const Rain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.85 }) => (
  <g opacity={opacity}>
    {Array.from({ length: 48 }).map((_, i) => {
      const x = (i * 173) % 1080;
      const y = ((frame * 14 + i * 211) % 1250) - 150;
      return (
        <path
          key={i}
          d={`M ${x} ${y - 26} Q ${x + 12} ${y} ${x} ${y + 22} Q ${x - 12} ${y} ${x} ${y - 26} Z`}
          fill="#7AC8F0"
          stroke={OUTLINE}
          strokeWidth={2}
        />
      );
    })}
    {Array.from({ length: 8 }).map((_, i) => {
      const cyc = (((frame * 1.2 + i * 47) % 60) + 60) % 60 / 60;
      const sx = 120 + i * 120 + Math.sin(i * 7) * 30;
      return (
        <ellipse key={`s${i}`} cx={sx} cy={1420} rx={10 + cyc * 18} ry={4 + cyc * 5} fill="none" stroke="#D8E8F8" strokeWidth={3} opacity={0.9 * (1 - cyc)} />
      );
    })}
    {Array.from({ length: 4 }).map((_, i) => {
      const cyc = (((frame * 0.6 + i * 30) % 90) + 90) % 90 / 90;
      return (
        <ellipse key={`r${i}`} cx={300 + i * 180} cy={1450} rx={20 + cyc * 50} ry={6 + cyc * 10} fill="none" stroke="#BFD8F0" strokeWidth={2.5} opacity={0.6 * (1 - cyc)} />
      );
    })}
  </g>
);

/** Awan kartun puffy (untuk background S2/S5) + matahari kartun. */
export const CartoonCloud: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle cx={-34} cy={8} r={30} fill="#FFF" stroke={OUTLINE} strokeWidth={OW} />
    <circle cx={0} cy={-14} r={38} fill="#FFF" stroke={OUTLINE} strokeWidth={OW} />
    <circle cx={34} cy={8} r={30} fill="#FFF" stroke={OUTLINE} strokeWidth={OW} />
    <rect x={-58} y={0} width={116} height={28} rx={14} fill="#FFF" stroke={OUTLINE} strokeWidth={OW} />
  </g>
);
