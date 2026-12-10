import React from "react";

/*
 * Karakter 2D proporsi manusia normal (SVG, digambar di kode).
 * Pak Darno (55): rambut beruban, kaos coklat, celemek hijau.
 * Anak (10, SD): seragam putih-merah, ransel merah, kuncir.
 * Semua pose digerakkan lewat props angka (0..1 / derajat) supaya
 * ekspresi berubah BERTAHAP, bukan snap.
 */

export const SKIN = "#E8B98A";
export const SKIN_DARK = "#D9A06E";

type Eyes = "open" | "closed" | "sparkle";

export const PakDarno: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  /** sudut lengan (derajat, 0 = lurus ke bawah). + = ke depan */
  armL?: number;
  armR?: number;
  /** 0 = datar/lelah, 1 = senyum penuh */
  smile?: number;
  eyes?: Eyes;
  headTilt?: number;
  walkPhase?: number; // undefined = diam; angka = fase langkah
  apron?: boolean;
  shirt?: string;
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
  shirt = "#7A5A3A",
}) => {
  const step = walkPhase !== undefined ? Math.sin(walkPhase) * 14 : 0;
  const step2 = walkPhase !== undefined ? -Math.sin(walkPhase) * 14 : 0;
  const bob = walkPhase !== undefined ? Math.abs(Math.cos(walkPhase)) * 4 : 0;
  // mulut: dari garis datar (lelah) ke busur senyum — diinterpolasi
  const mouthD = `M -22 ${34 - smile * 4} Q 0 ${34 + smile * 22} 22 ${34 - smile * 4}`;
  return (
    <g
      transform={`translate(${x} ${y - bob}) scale(${flip ? -scale : scale} ${scale})`}
    >
      {/* kaki */}
      <g transform={`rotate(${step} 0 0)`}>
        <rect x={-26} y={196} width={22} height={86} rx={10} fill="#3A3A3A" />
      </g>
      <g transform={`rotate(${step2} 0 0)`}>
        <rect x={4} y={196} width={22} height={86} rx={10} fill="#333333" />
      </g>
      {/* sepatu */}
      <ellipse cx={-14} cy={286} rx={20} ry={9} fill="#222" />
      <ellipse cx={16} cy={286} rx={20} ry={9} fill="#222" />
      {/* badan */}
      <path d="M -52 96 Q 0 82 52 96 L 58 210 Q 0 224 -58 210 Z" fill={shirt} />
      {apron && (
        <path
          d="M -40 108 L 40 108 L 46 214 L -46 214 Z"
          fill="#2E7D5B"
          opacity={0.95}
        />
      )}
      <path d="M -40 108 L 40 108 L 40 126 L -40 126 Z" fill="#2E7D5B" />
      {/* lengan kiri */}
      <g transform={`rotate(${armL} -48 112)`}>
        <rect x={-62} y={106} width={26} height={96} rx={13} fill={shirt} />
        <circle cx={-49} cy={206} r={14} fill={SKIN} />
      </g>
      {/* lengan kanan */}
      <g transform={`rotate(${armR} 48 112)`}>
        <rect x={36} y={106} width={26} height={96} rx={13} fill={shirt} />
        <circle cx={49} cy={206} r={14} fill={SKIN} />
      </g>
      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 40)`}>
        <circle cx={0} cy={40} r={46} fill={SKIN} />
        {/* rambut beruban */}
        <path
          d="M -46 34 Q -44 -12 0 -12 Q 44 -12 46 34 Q 30 8 0 10 Q -30 8 -46 34 Z"
          fill="#5A5A5A"
        />
        <path
          d="M -44 22 Q -40 -6 0 -6 Q 40 -6 44 22 Q 20 2 0 4 Q -20 2 -44 22 Z"
          fill="#8A8A8A"
          opacity={0.7}
        />
        {/* mata */}
        {eyes === "closed" ? (
          <>
            <path d="M -28 38 Q -20 44 -12 38" stroke="#222" strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d="M 12 38 Q 20 44 28 38" stroke="#222" strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        ) : eyes === "sparkle" ? (
          <>
            <circle cx={-20} cy={38} r={6} fill="#222" />
            <circle cx={20} cy={38} r={6} fill="#222" />
            <circle cx={-18} cy={36} r={2} fill="#FFF" />
            <circle cx={22} cy={36} r={2} fill="#FFF" />
            <path d="M -32 26 L -28 22 M 32 26 L 28 22" stroke="#E8B95A" strokeWidth={3} strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx={-20} cy={38} r={5} fill="#222" />
            <circle cx={20} cy={38} r={5} fill="#222" />
            <circle cx={-18} cy={36} r={1.8} fill="#FFF" />
            <circle cx={22} cy={36} r={1.8} fill="#FFF" />
          </>
        )}
        {/* alis */}
        <path d="M -28 26 Q -20 22 -12 26" stroke="#5A5A5A" strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d="M 12 26 Q 20 22 28 26" stroke="#5A5A5A" strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* hidung */}
        <path d="M 0 40 L -4 56 Q 0 60 5 56" stroke={SKIN_DARK} strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* mulut — garis datar -> senyum */}
        <path d={mouthD} stroke="#7A3A2A" strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* kerut lelah di dahi, memudar saat senyum */}
        <path
          d="M -18 12 Q 0 10 18 12"
          stroke="#B98A5E"
          strokeWidth={2}
          fill="none"
          opacity={0.8 - smile * 0.7}
        />
        {/* air mata haru di klimaks */}
        {smile > 0.75 && (
          <circle cx={-26} cy={52} r={4} fill="#BFE3FF" opacity={(smile - 0.75) * 3} />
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
  eyes?: Eyes;
  walkPhase?: number;
  holding?: boolean; // memegang gorengan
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
}) => {
  const step = walkPhase !== undefined ? Math.sin(walkPhase) * 18 : 0;
  const step2 = walkPhase !== undefined ? -Math.sin(walkPhase) * 18 : 0;
  const bob = walkPhase !== undefined ? Math.abs(Math.cos(walkPhase)) * 5 : 0;
  const mouthD = `M -14 ${24 - smile * 3} Q 0 ${24 + smile * 16} 14 ${24 - smile * 3}`;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* kaki */}
      <g transform={`rotate(${step} 0 0)`}>
        <rect x={-18} y={150} width={15} height={62} rx={7} fill="#FFF" />
      </g>
      <g transform={`rotate(${step2} 0 0)`}>
        <rect x={3} y={150} width={15} height={62} rx={7} fill="#FFF" />
      </g>
      <ellipse cx={-10} cy={214} rx={14} ry={7} fill="#C0392B" />
      <ellipse cx={12} cy={214} rx={14} ry={7} fill="#C0392B" />
      {/* rok merah */}
      <path d="M -34 118 L 34 118 L 44 158 L -44 158 Z" fill="#C0392B" />
      {/* badan putih */}
      <path d="M -36 74 Q 0 64 36 74 L 38 122 Q 0 130 -38 122 Z" fill="#FFFFFF" />
      {/* ransel merah di punggung */}
      <rect x={-52} y={78} width={22} height={52} rx={10} fill="#D43D2A" />
      {/* lengan */}
      <g transform={`rotate(${armL} -34 84)`}>
        <rect x={-44} y={80} width={18} height={66} rx={9} fill="#FFFFFF" />
        <circle cx={-35} cy={150} r={10} fill={SKIN} />
      </g>
      <g transform={`rotate(${armR} 34 84)`}>
        <rect x={26} y={80} width={18} height={66} rx={9} fill="#FFFFFF" />
        <circle cx={35} cy={150} r={10} fill={SKIN} />
        {holding && (
          <ellipse cx={35} cy={158} rx={14} ry={9} fill="#D98A2B" />
        )}
      </g>
      {/* kepala */}
      <circle cx={0} cy={30} r={34} fill={SKIN} />
      {/* rambut + kuncir */}
      <path
        d="M -34 26 Q -34 -10 0 -10 Q 34 -10 34 26 Q 20 2 0 4 Q -20 2 -34 26 Z"
        fill="#2A1A12"
      />
      <circle cx={-36} cy={-2} r={10} fill="#2A1A12" />
      <path d="M -36 -8 Q -48 8 -38 22" stroke="#2A1A12" strokeWidth={6} fill="none" strokeLinecap="round" />
      {eyes === "closed" ? (
        <>
          <path d="M -20 28 Q -14 33 -8 28" stroke="#222" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <path d="M 8 28 Q 14 33 20 28" stroke="#222" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </>
      ) : eyes === "sparkle" ? (
        <>
          <circle cx={-14} cy={28} r={5} fill="#222" />
          <circle cx={14} cy={28} r={5} fill="#222" />
          <circle cx={-12} cy={26} r={1.8} fill="#FFF" />
          <circle cx={16} cy={26} r={1.8} fill="#FFF" />
          <path d="M -24 18 L -21 15 M 24 18 L 21 15" stroke="#E8B95A" strokeWidth={2.5} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={-14} cy={28} r={4.5} fill="#222" />
          <circle cx={14} cy={28} r={4.5} fill="#222" />
        </>
      )}
      <path d={mouthD} stroke="#7A3A2A" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* pipi merona saat senyum */}
      <circle cx={-24} cy={40} r={6} fill="#F5A08A" opacity={smile * 0.7} />
      <circle cx={24} cy={40} r={6} fill="#F5A08A" opacity={smile * 0.7} />
    </g>
  );
};

/** Wajan + minyak berdesis (gelembung naik berulang, seeded). */
export const Wajan: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x,
  y,
  scale = 1,
  frame,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={0} rx={210} ry={46} fill="#2A2A2E" />
    <ellipse cx={0} cy={-8} rx={190} ry={38} fill="#C98A1B" />
    <ellipse cx={0} cy={-8} rx={190} ry={38} fill="#E8A82B" opacity={0.55} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const cyc = (((frame * 0.7 + i * 53) % 90) + 90) % 90 / 90;
      const bx = -140 + i * 56 + Math.sin((frame + i * 31) * 0.05) * 8;
      return (
        <circle
          key={i}
          cx={bx}
          cy={-10 - cyc * 6}
          r={4 + cyc * 7}
          fill="#FFF3C4"
          opacity={0.75 * (1 - cyc)}
        />
      );
    })}
    {/* gorengan di minyak */}
    <ellipse cx={-70} cy={-12} rx={42} ry={14} fill="#D98A2B" />
    <ellipse cx={40} cy={-14} rx={42} ry={14} fill="#E8A82B" />
    <ellipse cx={120} cy={-10} rx={36} ry={12} fill="#C97A1B" />
  </g>
);

/** Uap naik — 3 gumpalan, loop mulus. */
export const Steam: React.FC<{ x: number; y: number; frame: number; phase?: number }> = ({
  x,
  y,
  frame,
  phase = 0,
}) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2].map((i) => {
      const cyc = (((frame * 0.8 + phase + i * 40) % 120) + 120) % 120 / 120;
      return (
        <ellipse
          key={i}
          cx={Math.sin((frame + i * 37) * 0.05) * 14}
          cy={-cyc * 130}
          rx={16 + cyc * 16}
          ry={10 + cyc * 12}
          fill="#FFFFFF"
          opacity={0.28 * Math.min(1, cyc / 0.15) * (1 - Math.max(0, (cyc - 0.55) / 0.45))}
        />
      );
    })}
  </g>
);

/** Hujan — garis-garis jatuh, loop. */
export const Rain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.5 }) => (
  <g opacity={opacity}>
    {Array.from({ length: 26 }).map((_, i) => {
      const x = (i * 173) % 1080;
      const y = ((frame * 14 + i * 211) % 1250) - 150;
      return (
        <line
          key={i}
          x1={x}
          y1={y}
          x2={x - 12}
          y2={y + 52}
          stroke="#BFD8F0"
          strokeWidth={3}
          strokeLinecap="round"
        />
      );
    })}
  </g>
);
