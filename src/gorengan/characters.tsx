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
  frame?: number; // untuk kedip + napas mikro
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
  frame,
}) => {
  const step = walkPhase !== undefined ? Math.sin(walkPhase) * 14 : 0;
  const step2 = walkPhase !== undefined ? -Math.sin(walkPhase) * 14 : 0;
  const bob = walkPhase !== undefined ? Math.abs(Math.cos(walkPhase)) * 4 : 0;
  // napas mikro: bahu naik-turun pelan (~1,2% skala, ~0,7 dtk per tarikan)
  const breath = frame !== undefined ? Math.sin(frame * 0.09) * 0.012 : 0;
  // kedip: 6 frame tertutup tiap ~110 frame — hanya saat mata terbuka/berbinar
  const blink =
    frame !== undefined && eyes !== "closed" && (frame % 110) >= 104;
  // mulut: HARUS di bawah hidung (hidung berakhir y~60, dagu y~86).
  // Sebelumnya mulut di y~34 — tepat di level mata, jadi terbaca seperti
  // alis galak / cemberut. Sekarang endpoints y~66, busur ke bawah saat senyum.
  const mouthD = `M -22 ${66 - smile * 2} Q 0 ${66 + smile * 18} 22 ${66 - smile * 2}`;
  // alis LEMBUT: makin senyum makin naik + lengkungnya melandai,
  // supaya tidak kelihatan galak/menukik saat senyum penuh
  const browY = 26 - smile * 5;
  const browCtrl = 22 - smile * 4;
  const tearOp = Math.max(0, Math.min(1, (smile - 0.6) * 2.5));
  return (
    <g
      transform={`translate(${x} ${y - bob}) scale(${flip ? -scale : scale} ${scale * (1 + breath)})`}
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
      {/* lengan kiri — jari tangan: 3 ruas kecil di bawah telapak */}
      <g transform={`rotate(${armL} -48 112)`}>
        <rect x={-62} y={106} width={26} height={96} rx={13} fill={shirt} />
        <circle cx={-49} cy={206} r={14} fill={SKIN} />
        <circle cx={-55} cy={216} r={4} fill={SKIN} />
        <circle cx={-49} cy={218} r={4} fill={SKIN} />
        <circle cx={-43} cy={216} r={4} fill={SKIN} />
      </g>
      {/* lengan kanan — jari tangan */}
      <g transform={`rotate(${armR} 48 112)`}>
        <rect x={36} y={106} width={26} height={96} rx={13} fill={shirt} />
        <circle cx={49} cy={206} r={14} fill={SKIN} />
        <circle cx={43} cy={216} r={4} fill={SKIN} />
        <circle cx={49} cy={218} r={4} fill={SKIN} />
        <circle cx={55} cy={216} r={4} fill={SKIN} />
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
        {/* mata — kedip menimpa mata terbuka/berbinar sesaat */}
        {blink ? (
          <>
            <path d="M -28 38 Q -20 42 -12 38" stroke="#222" strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d="M 12 38 Q 20 42 28 38" stroke="#222" strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        ) : eyes === "closed" ? (
          <>
            <path d="M -28 38 Q -20 44 -12 38" stroke="#222" strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d="M 12 38 Q 20 44 28 38" stroke="#222" strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        ) : eyes === "sparkle" ? (
          <>
            <circle cx={-20} cy={38} r={6.5} fill="#222" />
            <circle cx={20} cy={38} r={6.5} fill="#222" />
            <circle cx={-18} cy={36} r={2.6} fill="#FFF" />
            <circle cx={22} cy={36} r={2.6} fill="#FFF" />
            <circle cx={-17} cy={40} r={1.2} fill="#FFF" opacity={0.8} />
            <circle cx={23} cy={40} r={1.2} fill="#FFF" opacity={0.8} />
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
        {/* alis LEMBUT — naik + melandai saat senyum, tidak menukik */}
        <path d={`M -28 ${browY} Q -20 ${browCtrl} -12 ${browY}`} stroke="#5A5A5A" strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d={`M 12 ${browY} Q 20 ${browCtrl} 28 ${browY}`} stroke="#5A5A5A" strokeWidth={3} fill="none" strokeLinecap="round" />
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
        {/* air mata haru di klimaks — dua tetes + kilau, mulai dari smile 0.6 */}
        {tearOp > 0 && (
          <>
            <circle cx={-26} cy={52} r={4.5} fill="#BFE3FF" opacity={tearOp} />
            <circle cx={-25} cy={50} r={1.5} fill="#FFF" opacity={tearOp} />
            <circle cx={26} cy={52} r={3.5} fill="#BFE3FF" opacity={tearOp * 0.8} />
            <path d="M -30 56 Q -26 62 -22 56" stroke="#BFE3FF" strokeWidth={2} fill="none" opacity={tearOp * 0.7} strokeLinecap="round" />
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
  eyes?: Eyes;
  walkPhase?: number;
  holding?: boolean; // memegang gorengan
  frame?: number; // kedip + napas mikro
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
}) => {
  const step = walkPhase !== undefined ? Math.sin(walkPhase) * 18 : 0;
  const step2 = walkPhase !== undefined ? -Math.sin(walkPhase) * 18 : 0;
  const bob = walkPhase !== undefined ? Math.abs(Math.cos(walkPhase)) * 5 : 0;
  const breath = frame !== undefined ? Math.sin(frame * 0.11 + 1) * 0.014 : 0;
  const blink =
    frame !== undefined && eyes !== "closed" && (frame % 100) >= 94;
  // mulut: di bawah mata (mata y~28, dagu y~64) — sebelumnya di y~24,
  // tepat di level mata, jadi terbaca seperti alis galak.
  const mouthD = `M -14 ${50 - smile * 2} Q 0 ${50 + smile * 13} 14 ${50 - smile * 2}`;
  const browY = 18 - smile * 4;
  const browCtrl = 14 - smile * 3;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -scale : scale} ${scale * (1 + breath)})`}>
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
      {/* lengan — jari tangan kecil */}
      <g transform={`rotate(${armL} -34 84)`}>
        <rect x={-44} y={80} width={18} height={66} rx={9} fill="#FFFFFF" />
        <circle cx={-35} cy={150} r={10} fill={SKIN} />
        <circle cx={-39} cy={157} r={3} fill={SKIN} />
        <circle cx={-35} cy={159} r={3} fill={SKIN} />
        <circle cx={-31} cy={157} r={3} fill={SKIN} />
      </g>
      <g transform={`rotate(${armR} 34 84)`}>
        <rect x={26} y={80} width={18} height={66} rx={9} fill="#FFFFFF" />
        <circle cx={35} cy={150} r={10} fill={SKIN} />
        <circle cx={31} cy={157} r={3} fill={SKIN} />
        <circle cx={35} cy={159} r={3} fill={SKIN} />
        <circle cx={39} cy={157} r={3} fill={SKIN} />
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
      {blink ? (
        <>
          <path d="M -20 28 Q -14 32 -8 28" stroke="#222" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <path d="M 8 28 Q 14 32 20 28" stroke="#222" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </>
      ) : eyes === "closed" ? (
        <>
          <path d="M -20 28 Q -14 33 -8 28" stroke="#222" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <path d="M 8 28 Q 14 33 20 28" stroke="#222" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </>
      ) : eyes === "sparkle" ? (
        <>
          {/* mata MEMBESAR + berbinar saat senyum penuh */}
          <circle cx={-14} cy={28} r={6 + smile * 1.5} fill="#222" />
          <circle cx={14} cy={28} r={6 + smile * 1.5} fill="#222" />
          <circle cx={-12} cy={26} r={2.4} fill="#FFF" />
          <circle cx={16} cy={26} r={2.4} fill="#FFF" />
          <circle cx={-11} cy={30} r={1.2} fill="#FFF" opacity={0.9} />
          <circle cx={17} cy={30} r={1.2} fill="#FFF" opacity={0.9} />
          <path d="M -24 18 L -21 15 M 24 18 L 21 15" stroke="#E8B95A" strokeWidth={2.5} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={-14} cy={28} r={4.5} fill="#222" />
          <circle cx={14} cy={28} r={4.5} fill="#222" />
        </>
      )}
      {/* alis lembut anak — naik saat senyum, tidak datar */}
      <path d={`M -22 ${browY} Q -14 ${browCtrl} -6 ${browY}`} stroke="#2A1A12" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <path d={`M 6 ${browY} Q 14 ${browCtrl} 22 ${browY}`} stroke="#2A1A12" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <path d={mouthD} stroke="#7A3A2A" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* pipi merona + naik saat senyum lebar */}
      <circle cx={-24} cy={40 - smile * 2} r={6 + smile * 2} fill="#F5A08A" opacity={0.35 + smile * 0.5} />
      <circle cx={24} cy={40 - smile * 2} r={6 + smile * 2} fill="#F5A08A" opacity={0.35 + smile * 0.5} />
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
    {/* badan wajan dari samping — bukan piring top-view: dinding + gagang */}
    <path d="M -210 -6 L -196 34 Q 0 58 196 34 L 210 -6 Q 0 14 -210 -6 Z" fill="#333338" />
    <path d="M -210 -6 L -196 34 Q 0 58 196 34 L 210 -6" stroke="#1A1A1E" strokeWidth={3} fill="none" />
    <rect x={196} y={-14} width={110} height={16} rx={8} fill="#222" transform="rotate(8 196 -6)" />
    <circle cx={292} cy={-2} r={7} fill="#444" />
    {/* permukaan minyak — elips dangkal di dalam dinding */}
    <ellipse cx={0} cy={-8} rx={190} ry={30} fill="#C98A1B" />
    <ellipse cx={0} cy={-10} rx={190} ry={26} fill="#E8A82B" opacity={0.6} />
    {/* gelembung lebih banyak + lebih besar */}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
      const cyc = (((frame * 0.7 + i * 53) % 90) + 90) % 90 / 90;
      const bx = -150 + i * 38 + Math.sin((frame + i * 31) * 0.05) * 8;
      return (
        <circle
          key={i}
          cx={bx}
          cy={-12 - cyc * 6}
          r={5 + cyc * 8}
          fill="#FFF3C4"
          opacity={0.85 * (1 - cyc)}
        />
      );
    })}
    {/* gorengan di minyak — setengah terendam, bintik adonan */}
    <ellipse cx={-70} cy={-12} rx={42} ry={16} fill="#D98A2B" />
    <circle cx={-84} cy={-16} r={3} fill="#B86A1B" />
    <circle cx={-62} cy={-10} r={2.5} fill="#F0C060" />
    <circle cx={-72} cy={-6} r={2} fill="#B86A1B" />
    <ellipse cx={40} cy={-14} rx={42} ry={16} fill="#E8A82B" />
    <circle cx={26} cy={-18} r={3} fill="#B86A1B" />
    <circle cx={52} cy={-10} r={2.5} fill="#F0C060" />
    <ellipse cx={120} cy={-10} rx={36} ry={14} fill="#C97A1B" />
    <circle cx={110} cy={-14} r={2.5} fill="#8A4A10" />
    <circle cx={130} cy={-8} r={2} fill="#F0C060" />
  </g>
);

/** Uap naik — 5 gumpalan, lebih kelihatan tapi tetap halus. */
export const Steam: React.FC<{ x: number; y: number; frame: number; phase?: number }> = ({
  x,
  y,
  frame,
  phase = 0,
}) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2, 3, 4].map((i) => {
      const cyc = (((frame * 0.8 + phase + i * 24) % 120) + 120) % 120 / 120;
      return (
        <ellipse
          key={i}
          cx={Math.sin((frame + i * 37) * 0.05) * 16}
          cy={-cyc * 140}
          rx={18 + cyc * 20}
          ry={11 + cyc * 14}
          fill="#FFFFFF"
          opacity={0.45 * Math.min(1, cyc / 0.15) * (1 - Math.max(0, (cyc - 0.55) / 0.45))}
        />
      );
    })}
  </g>
);

/** Hujan — 48 tetes + cipratan di jalan, loop. */
export const Rain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.75 }) => (
  <g opacity={opacity}>
    {Array.from({ length: 48 }).map((_, i) => {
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
    {/* cipratan: busur kecil yang muncul-hilang di permukaan jalan (y ~1420) */}
    {Array.from({ length: 8 }).map((_, i) => {
      const cyc = (((frame * 1.2 + i * 47) % 60) + 60) % 60 / 60;
      const sx = 120 + i * 120 + Math.sin(i * 7) * 30;
      return (
        <ellipse
          key={`s${i}`}
          cx={sx}
          cy={1420}
          rx={10 + cyc * 18}
          ry={4 + cyc * 5}
          fill="none"
          stroke="#D8E8F8"
          strokeWidth={2.5}
          opacity={0.8 * (1 - cyc)}
        />
      );
    })}
    {/* riak genangan: lingkaran membesar di genangan */}
    {Array.from({ length: 4 }).map((_, i) => {
      const cyc = (((frame * 0.6 + i * 30) % 90) + 90) % 90 / 90;
      return (
        <ellipse
          key={`r${i}`}
          cx={300 + i * 180}
          cy={1450}
          rx={20 + cyc * 50}
          ry={6 + cyc * 10}
          fill="none"
          stroke="#BFD8F0"
          strokeWidth={2}
          opacity={0.5 * (1 - cyc)}
        />
      );
    })}
  </g>
);
