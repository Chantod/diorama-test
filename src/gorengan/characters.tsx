import React from "react";

/*
 * =====================================================================
 * KARAKTER CARTOON DRAWING — v4 RESET TOTAL (10 Des 2026)
 * Ditulis ulang dari nol. BUKAN patch v3: tidak ada satu pun angka
 * posisi/skala/timing yang disalin dari v2/v3.
 *
 * SISTEM BARU — satu wajah untuk semua tokoh:
 *   <Face> adalah satu-satunya tempat wajah digambar. Geometrinya
 *   dikunci di dalam komponen itu, jadi MULUT TIDAK MUNGKIN naik ke
 *   level mata: mata di cy=-0.20r, hidung di cy=+0.12r, mulut di
 *   cy=+0.48r (selalu di bawah hidung, apapun smile-nya).
 *   Pak Darno dan Anak hanya memanggil <Face> dengan r/rambut berbeda.
 *
 * Token gaya (sama untuk SEMUA bentuk, tokoh maupun objek):
 *   outline hitam #1A1A1A, tebal utama 6, menengah 4, detail 3;
 *   warna flat cerah + SATU bidang cel shading datar di sisi kanan;
 *   mata besar (putih + pupil + highlight ganda + sparkle kuning);
 *   alis tebal yang naik saat senyum; pipi merona; air mata tetes
 *   besar ber-outline; squash & stretch ringan.
 *
 * Koordinat lokal tokoh: origin (0,0) = TENGAH ATAS kepala.
 *   Pak Darno tinggi total ~300 unit, Anak ~228 unit.
 *   Pemanggil menaruh kaki tepat di tanah dengan helper di
 *   GorenganHaru60.tsx: y = feetY - HEIGHT * scale.
 * =====================================================================
 */

export const OUTLINE = "#1A1A1A";
export const OW_MAIN = 6;
export const OW_MID = 4;
export const OW_FINE = 3;
export const SKIN = "#FFC98A";
export const SKIN_DARK = "#E8A05E";

/* ------------------------------------------------------------------ */
/* WAJAH — satu-satunya definisi wajah. Geometri terkunci di sini.     */
/*   mata cy = -0.20r | hidung cy = +0.12r | mulut cy = +0.48r         */
/* ------------------------------------------------------------------ */
export type EyeMode = "open" | "closed" | "sparkle";

export const Face: React.FC<{
  r: number;
  smile?: number; // 0 datar/lelah .. 1 senyum penuh
  eyes?: EyeMode;
  frame?: number;
  blinkEvery?: number;
  tear?: number; // 0..1, opacity air mata
  blush?: number; // 0..1, kekuatan pipi merona
  hair: React.ReactNode;
  skin?: string;
}> = ({
  r,
  smile = 0,
  eyes = "open",
  frame,
  blinkEvery = 110,
  tear = 0,
  blush = 0.5,
  hair,
  skin = SKIN,
}) => {
  const blink =
    frame !== undefined && eyes !== "closed" && frame % blinkEvery >= blinkEvery - 6;
  const eyeY = -0.2 * r;
  const eyeRX = 0.24 * r;
  const eyeRY = 0.27 * r;
  const eyeDX = 0.44 * r;
  const noseY = 0.12 * r;
  const mouthY = 0.48 * r;
  const browY = -0.52 * r - smile * 0.1 * r;
  const browCtrl = -0.6 * r - smile * 0.08 * r;
  const mouthOpen = smile > 0.6;
  const mouthW = 0.5 * r;
  const mouthH = 0.42 * r;
  return (
    <g>
      {/* kepala + cel shading satu bidang di sisi kanan */}
      <circle cx={0} cy={0} r={r} fill={skin} stroke={OUTLINE} strokeWidth={OW_MAIN} />
      <path
        d={`M ${0.34 * r} ${-0.78 * r} Q ${0.92 * r} ${-0.3 * r} ${0.94 * r} ${0.1 * r} Q ${0.9 * r} ${0.72 * r} ${0.5 * r} ${0.88 * r} Q ${0.82 * r} ${0.3 * r} ${0.76 * r} ${-0.4 * r} Z`}
        fill={SKIN_DARK}
        opacity={0.4}
      />
      {hair}
      {/* mata BESAR kartun */}
      {blink || eyes === "closed" ? (
        <>
          <path d={`M ${-eyeDX - eyeRX * 0.7} ${eyeY} Q ${-eyeDX} ${eyeY + 0.16 * r} ${-eyeDX + eyeRX * 0.7} ${eyeY}`} stroke={OUTLINE} strokeWidth={OW_FINE + 1} fill="none" strokeLinecap="round" />
          <path d={`M ${eyeDX - eyeRX * 0.7} ${eyeY} Q ${eyeDX} ${eyeY + 0.16 * r} ${eyeDX + eyeRX * 0.7} ${eyeY}`} stroke={OUTLINE} strokeWidth={OW_FINE + 1} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={-eyeDX} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_FINE} />
          <ellipse cx={eyeDX} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_FINE} />
          <circle cx={-eyeDX} cy={eyeY + 0.02 * r} r={0.13 * r + smile * 0.03 * r} fill={OUTLINE} />
          <circle cx={eyeDX} cy={eyeY + 0.02 * r} r={0.13 * r + smile * 0.03 * r} fill={OUTLINE} />
          <circle cx={-eyeDX + 0.05 * r} cy={eyeY - 0.06 * r} r={0.06 * r} fill="#FFF" />
          <circle cx={eyeDX + 0.05 * r} cy={eyeY - 0.06 * r} r={0.06 * r} fill="#FFF" />
          <circle cx={-eyeDX - 0.04 * r} cy={eyeY + 0.08 * r} r={0.03 * r} fill="#FFF" opacity={0.9} />
          <circle cx={eyeDX - 0.04 * r} cy={eyeY + 0.08 * r} r={0.03 * r} fill="#FFF" opacity={0.9} />
          {eyes === "sparkle" && (
            <g stroke="#FFC93C" strokeWidth={0.07 * r} strokeLinecap="round">
              <path d={`M ${-eyeDX - eyeRX - 0.12 * r} ${eyeY - 0.3 * r} L ${-eyeDX - eyeRX - 0.05 * r} ${eyeY - 0.42 * r}`} />
              <path d={`M ${-eyeDX + eyeRX + 0.05 * r} ${eyeY - 0.3 * r} L ${-eyeDX + eyeRX + 0.12 * r} ${eyeY - 0.42 * r}`} />
              <path d={`M ${eyeDX - eyeRX - 0.12 * r} ${eyeY - 0.3 * r} L ${eyeDX - eyeRX - 0.05 * r} ${eyeY - 0.42 * r}`} />
              <path d={`M ${eyeDX + eyeRX + 0.05 * r} ${eyeY - 0.3 * r} L ${eyeDX + eyeRX + 0.12 * r} ${eyeY - 0.42 * r}`} />
            </g>
          )}
        </>
      )}
      {/* alis TEBAL — naik + melandai saat senyum */}
      <path d={`M ${-eyeDX - eyeRX * 0.8} ${browY} Q ${-eyeDX} ${browCtrl} ${-eyeDX + eyeRX * 0.8} ${browY}`} stroke={OUTLINE} strokeWidth={0.12 * r} fill="none" strokeLinecap="round" />
      <path d={`M ${eyeDX - eyeRX * 0.8} ${browY} Q ${eyeDX} ${browCtrl} ${eyeDX + eyeRX * 0.8} ${browY}`} stroke={OUTLINE} strokeWidth={0.12 * r} fill="none" strokeLinecap="round" />
      {/* hidung bulat kartun */}
      <circle cx={0.04 * r} cy={noseY} r={0.13 * r} fill={SKIN_DARK} stroke={OUTLINE} strokeWidth={2.5} />
      {/* mulut — SELALU di bawah hidung (cy = +0.48r) */}
      {mouthOpen ? (
        <g>
          <path
            d={`M ${-mouthW} ${mouthY - 0.04 * r} Q 0 ${mouthY - 0.1 * r} ${mouthW} ${mouthY - 0.04 * r} Q ${mouthW * 0.8} ${mouthY + mouthH} 0 ${mouthY + mouthH} Q ${-mouthW * 0.8} ${mouthY + mouthH} ${-mouthW} ${mouthY - 0.04 * r} Z`}
            fill="#7A2A1A"
            stroke={OUTLINE}
            strokeWidth={OW_FINE}
          />
          <ellipse cx={0} cy={mouthY + mouthH * 0.72} rx={0.22 * r} ry={0.1 * r} fill="#FF7A6B" />
        </g>
      ) : (
        <path
          d={`M ${-mouthW * 0.8} ${mouthY - smile * 0.04 * r} Q 0 ${mouthY + smile * 0.34 * r} ${mouthW * 0.8} ${mouthY - smile * 0.04 * r}`}
          stroke="#7A2A1A"
          strokeWidth={0.09 * r}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {/* pipi merona */}
      <circle cx={-0.66 * r} cy={0.3 * r - smile * 0.04 * r} r={0.16 * r + smile * 0.06 * r} fill="#FF8A6B" opacity={0.3 + blush * 0.45} />
      <circle cx={0.66 * r} cy={0.3 * r - smile * 0.04 * r} r={0.16 * r + smile * 0.06 * r} fill="#FF8A6B" opacity={0.3 + blush * 0.45} />
      {/* air mata kartun — tetes besar ber-outline */}
      {tear > 0 && (
        <g opacity={tear}>
          <path d={`M ${-eyeDX - 0.1 * r} ${eyeY + 0.2 * r} Q ${-eyeDX - 0.3 * r} ${eyeY + 0.5 * r} ${-eyeDX - 0.1 * r} ${eyeY + 0.62 * r} Q ${-eyeDX + 0.1 * r} ${eyeY + 0.5 * r} ${-eyeDX - 0.1 * r} ${eyeY + 0.2 * r} Z`} fill="#7AC8F0" stroke={OUTLINE} strokeWidth={2.5} />
          <circle cx={-eyeDX - 0.12 * r} cy={eyeY + 0.32 * r} r={0.04 * r} fill="#FFF" />
          <path d={`M ${eyeDX + 0.1 * r} ${eyeY + 0.22 * r} Q ${eyeDX - 0.06 * r} ${eyeY + 0.44 * r} ${eyeDX + 0.1 * r} ${eyeY + 0.54 * r} Q ${eyeDX + 0.26 * r} ${eyeY + 0.44 * r} ${eyeDX + 0.1 * r} ${eyeY + 0.22 * r} Z`} fill="#7AC8F0" stroke={OUTLINE} strokeWidth={2.5} opacity={0.85} />
        </g>
      )}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Rambut Pak Darno (beruban) & Anak (kuncir + pita)                   */
/* ------------------------------------------------------------------ */
const HairPak: React.FC<{ r: number }> = ({ r }) => (
  <g>
    <path
      d={`M ${-r} ${-0.1 * r} Q ${-r} ${-1.05 * r} 0 ${-1.05 * r} Q ${r} ${-1.05 * r} ${r} ${-0.1 * r} Q ${0.6 * r} ${-0.72 * r} 0 ${-0.7 * r} Q ${-0.6 * r} ${-0.72 * r} ${-r} ${-0.1 * r} Z`}
      fill="#8A8A8A"
      stroke={OUTLINE}
      strokeWidth={OW_MAIN}
      strokeLinejoin="round"
    />
    <path d={`M ${-0.85 * r} ${-0.4 * r} Q ${-0.5 * r} ${-0.88 * r} 0 ${-0.86 * r} Q ${0.5 * r} ${-0.88 * r} ${0.85 * r} ${-0.4 * r} Q ${0.4 * r} ${-0.6 * r} 0 ${-0.58 * r} Q ${-0.4 * r} ${-0.6 * r} ${-0.85 * r} ${-0.4 * r} Z`} fill="#BDBDBD" opacity={0.85} />
  </g>
);

const HairAnak: React.FC<{ r: number }> = ({ r }) => (
  <g>
    <path
      d={`M ${-r} ${-0.05 * r} Q ${-r} ${-1.02 * r} 0 ${-1.02 * r} Q ${r} ${-1.02 * r} ${r} ${-0.05 * r} Q ${0.55 * r} ${-0.68 * r} 0 ${-0.66 * r} Q ${-0.55 * r} ${-0.68 * r} ${-r} ${-0.05 * r} Z`}
      fill="#2A1A12"
      stroke={OUTLINE}
      strokeWidth={OW_MAIN}
      strokeLinejoin="round"
    />
    {/* kuncir samping + pita merah */}
    <circle cx={-r * 0.98} cy={-0.5 * r} r={0.28 * r} fill="#2A1A12" stroke={OUTLINE} strokeWidth={OW_FINE} />
    <path d={`M ${-r * 0.98} ${-0.62 * r} Q ${-1.35 * r} ${-0.3 * r} ${-1.15 * r} ${0.05 * r}`} stroke="#2A1A12" strokeWidth={0.16 * r} fill="none" strokeLinecap="round" />
    <path d={`M ${-r * 0.98} ${-0.62 * r} Q ${-1.35 * r} ${-0.3 * r} ${-1.15 * r} ${0.05 * r}`} stroke="#FF5A7A" strokeWidth={0.07 * r} fill="none" strokeLinecap="round" opacity={0.9} />
  </g>
);

/* ------------------------------------------------------------------ */
/* Tangan kartun — telapak + 3 jari                                    */
/* ------------------------------------------------------------------ */
const Hand: React.FC<{ cx: number; cy: number; r?: number }> = ({ cx, cy, r = 15 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={SKIN} stroke={OUTLINE} strokeWidth={OW_FINE} />
    <circle cx={cx - r * 0.4} cy={cy + r * 0.75} r={r * 0.3} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
    <circle cx={cx} cy={cy + r * 0.85} r={r * 0.3} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
    <circle cx={cx + r * 0.4} cy={cy + r * 0.75} r={r * 0.3} fill={SKIN} stroke={OUTLINE} strokeWidth={2} />
  </g>
);

/* ------------------------------------------------------------------ */
/* PAK DARNO (55) — tinggi lokal 300. Kepala r=54 di (0, 54).          */
/* ------------------------------------------------------------------ */
export const PAK_H = 300;

export const PakDarno: React.FC<{
  x: number; y: number; // origin = tengah atas kepala
  scale?: number; flip?: boolean;
  armL?: number; armR?: number; // derajat rotasi lengan dari bahu
  smile?: number; eyes?: EyeMode; headTilt?: number;
  walkPhase?: number; apron?: boolean; shirt?: string;
  frame?: number; squash?: number;
}> = ({
  x, y, scale = 1, flip = false, armL = 8, armR = -8,
  smile = 0, eyes = "open", headTilt = 0, walkPhase,
  apron = true, shirt = "#B06A2E", frame, squash = 0,
}) => {
  const step = walkPhase !== undefined ? Math.sin(walkPhase) * 14 : 0;
  const step2 = walkPhase !== undefined ? -Math.sin(walkPhase) * 14 : 0;
  const bob = walkPhase !== undefined ? Math.abs(Math.cos(walkPhase)) * 4 : 0;
  const breath = frame !== undefined ? Math.sin(frame * 0.09) * 0.012 : 0;
  const tear = Math.max(0, Math.min(1, (smile - 0.55) * 2.5));
  const sx = 1 - squash * 0.5;
  const sy = 1 + squash;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -scale * sx : scale * sx} ${scale * sy * (1 + breath)})`}>
      {/* kaki + sandal kuning */}
      <g transform={`rotate(${step} 0 0)`}>
        <rect x={-28} y={200} width={24} height={82} rx={11} fill="#3A3A3A" stroke={OUTLINE} strokeWidth={OW_MAIN} />
      </g>
      <g transform={`rotate(${step2} 0 0)`}>
        <rect x={4} y={200} width={24} height={82} rx={11} fill="#333333" stroke={OUTLINE} strokeWidth={OW_MAIN} />
      </g>
      <ellipse cx={-14} cy={288} rx={22} ry={10} fill="#FFD76A" stroke={OUTLINE} strokeWidth={OW_MAIN} />
      <ellipse cx={16} cy={288} rx={22} ry={10} fill="#FFD76A" stroke={OUTLINE} strokeWidth={OW_MAIN} />
      {/* badan: kaos + cel shading */}
      <path d="M -54 100 Q 0 84 54 100 L 60 212 Q 0 228 -60 212 Z" fill={shirt} stroke={OUTLINE} strokeWidth={OW_MAIN} strokeLinejoin="round" />
      <path d="M 18 96 Q 52 100 56 132 L 58 212 Q 40 220 22 218 L 24 104 Z" fill="#8A4A1E" opacity={0.55} />
      {apron && (
        <>
          <path d="M -42 112 L 42 112 L 48 216 L -48 216 Z" fill="#2E9E6B" stroke={OUTLINE} strokeWidth={OW_MAIN} strokeLinejoin="round" />
          <path d="M 20 116 L 40 116 L 44 212 L 24 212 Z" fill="#1E7A4E" opacity={0.6} />
          <path d="M -42 112 L 42 112 L 42 132 L -42 132 Z" fill="#2E9E6B" stroke={OUTLINE} strokeWidth={OW_FINE} />
        </>
      )}
      {/* lengan */}
      <g transform={`rotate(${armL} -48 116)`}>
        <rect x={-64} y={110} width={28} height={92} rx={14} fill={shirt} stroke={OUTLINE} strokeWidth={OW_MAIN} />
        <Hand cx={-50} cy={208} />
      </g>
      <g transform={`rotate(${armR} 48 116)`}>
        <rect x={36} y={110} width={28} height={92} rx={14} fill={shirt} stroke={OUTLINE} strokeWidth={OW_MAIN} />
        <Hand cx={50} cy={208} />
      </g>
      {/* kepala — wajah dari sistem <Face> */}
      <g transform={`rotate(${headTilt} 0 54) translate(0 54)`}>
        <Face r={54} smile={smile} eyes={eyes} frame={frame} tear={tear} blush={0.5 + smile * 0.4} hair={<HairPak r={54} />} />
        {/* kerut lelah di dahi, memudar saat senyum */}
        <path d="M -18 -34 Q 0 -36 18 -34" stroke="#C98A5E" strokeWidth={2.5} fill="none" opacity={0.8 - smile * 0.7} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* ANAK (10, SD) — tinggi lokal 228. Kepala r=42 di (0, 40).            */
/* ------------------------------------------------------------------ */
export const ANAK_H = 228;

export const Anak: React.FC<{
  x: number; y: number;
  scale?: number; flip?: boolean;
  armL?: number; armR?: number;
  smile?: number; eyes?: EyeMode;
  walkPhase?: number; holding?: boolean;
  frame?: number; squash?: number;
}> = ({
  x, y, scale = 1, flip = false, armL = 8, armR = -8,
  smile = 0.6, eyes = "open", walkPhase, holding = false,
  frame, squash = 0,
}) => {
  const step = walkPhase !== undefined ? Math.sin(walkPhase) * 18 : 0;
  const step2 = walkPhase !== undefined ? -Math.sin(walkPhase) * 18 : 0;
  const bob = walkPhase !== undefined ? Math.abs(Math.cos(walkPhase)) * 5 : 0;
  const breath = frame !== undefined ? Math.sin(frame * 0.11 + 1) * 0.014 : 0;
  const sx = 1 - squash * 0.5;
  const sy = 1 + squash;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -scale * sx : scale * sx} ${scale * sy * (1 + breath)})`}>
      {/* kaki putih + sepatu merah */}
      <g transform={`rotate(${step} 0 0)`}>
        <rect x={-19} y={152} width={16} height={58} rx={8} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_FINE} />
      </g>
      <g transform={`rotate(${step2} 0 0)`}>
        <rect x={3} y={152} width={16} height={58} rx={8} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_FINE} />
      </g>
      <ellipse cx={-10} cy={216} rx={15} ry={8} fill="#E84A3A" stroke={OUTLINE} strokeWidth={OW_FINE} />
      <ellipse cx={12} cy={216} rx={15} ry={8} fill="#E84A3A" stroke={OUTLINE} strokeWidth={OW_FINE} />
      {/* rok merah + baju putih + cel shading */}
      <path d="M -36 118 L 36 118 L 46 158 L -46 158 Z" fill="#E84A3A" stroke={OUTLINE} strokeWidth={OW_MAIN} strokeLinejoin="round" />
      <path d="M -38 76 Q 0 66 38 76 L 40 124 Q 0 134 -40 124 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={OW_MAIN} strokeLinejoin="round" />
      <path d="M 16 72 L 36 76 L 38 124 Q 28 130 18 128 L 20 74 Z" fill="#E8E8E8" opacity={0.8} />
      {/* ransel merah di punggung kiri */}
      <rect x={-54} y={80} width={24} height={54} rx={11} fill="#E84A3A" stroke={OUTLINE} strokeWidth={OW_FINE} />
      {/* lengan */}
      <g transform={`rotate(${armL} -34 86)`}>
        <rect x={-46} y={82} width={20} height={62} rx={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={OW_FINE} />
        <Hand cx={-36} cy={150} r={11} />
      </g>
      <g transform={`rotate(${armR} 34 86)`}>
        <rect x={26} y={82} width={20} height={62} rx={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={OW_FINE} />
        <Hand cx={36} cy={150} r={11} />
        {holding && <ellipse cx={36} cy={162} rx={15} ry={10} fill="#E8A82B" stroke={OUTLINE} strokeWidth={OW_FINE} />}
      </g>
      {/* kepala */}
      <g transform="translate(0 40)">
        <Face r={42} smile={smile} eyes={eyes} frame={frame} blinkEvery={100} tear={0} blush={0.6 + smile * 0.4} hair={<HairAnak r={42} />} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* GEROBAK — SATU komponen untuk S3 dan S5 (konsisten, tak terpotong).  */
/* Lebar lokal 540, tinggi 470. Pemanggil: scale = lebarMau / 540.      */
/* ------------------------------------------------------------------ */
export const GerobakCart: React.FC<{ x: number; y: number; w: number; sign?: string }> = ({
  x, y, w, sign = "GORENGAN Rp1.000",
}) => {
  const s = w / 540;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* atap */}
      <rect x={0} y={0} width={540} height={54} rx={10} fill="#2E7D5B" stroke={OUTLINE} strokeWidth={OW_MAIN} />
      <rect x={0} y={0} width={540} height={20} rx={10} fill="#3AA87A" />
      {/* badan biru */}
      <rect x={28} y={54} width={484} height={290} rx={8} fill="#22385E" stroke={OUTLINE} strokeWidth={OW_MAIN} />
      <path d="M 440 60 L 500 60 L 500 338 L 440 338 Z" fill="#1A2C4C" opacity={0.6} />
      {/* papan nama */}
      <rect x={58} y={92} width={424} height={66} rx={6} fill="#F3E6C8" stroke={OUTLINE} strokeWidth={OW_FINE} />
      <text x={270} y={136} textAnchor="middle" fontSize={34} fontWeight={800} fill="#22385E" fontFamily="Arial, sans-serif">{sign}</text>
      {/* nampan + sisa gorengan berbintik */}
      <rect x={58} y={186} width={424} height={120} rx={12} fill="#C8A878" stroke={OUTLINE} strokeWidth={OW_FINE} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${92 + i * 82} 236)`}>
          <ellipse rx={36} ry={25} fill="#D98A2B" stroke={OUTLINE} strokeWidth={OW_FINE} />
          <circle cx={-10} cy={-6} r={4} fill="#B86A1B" />
          <circle cx={12} cy={6} r={3.5} fill="#F0C060" />
        </g>
      ))}
      {/* roda */}
      <circle cx={110} cy={400} r={56} fill="#222222" stroke="#8A8A8A" strokeWidth={14} />
      <circle cx={110} cy={400} r={14} fill="#8A8A8A" />
      <circle cx={430} cy={400} r={56} fill="#222222" stroke="#8A8A8A" strokeWidth={14} />
      <circle cx={430} cy={400} r={14} fill="#8A8A8A" />
      {/* kaki penyangga */}
      <rect x={240} y={344} width={60} height={112} fill="#5B3A29" stroke={OUTLINE} strokeWidth={OW_FINE} />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* WAJAN SIDE-VIEW MURNI — mangkuk dalam dari samping, bukan piring.   */
/* Dinding setinggi 64 unit, permukaan minyak elips sempit (ry 22).    */
/* ------------------------------------------------------------------ */
export const WajanSide: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x, y, scale = 1, frame,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* badan wajan dari samping: dinding dalam yang kelihatan */}
    <path d="M -210 -8 L -188 62 Q 0 88 188 62 L 210 -8 Q 120 -26 0 -26 Q -120 -26 -210 -8 Z" fill="#3A3A40" stroke={OUTLINE} strokeWidth={OW_MAIN} strokeLinejoin="round" />
    <path d="M -188 62 Q 0 88 188 62 L 188 40 Q 0 64 -188 40 Z" fill="#222226" opacity={0.7} />
    {/* gagang kanan */}
    <rect x={196} y={-16} width={112} height={16} rx={8} fill="#222222" stroke={OUTLINE} strokeWidth={OW_FINE} transform="rotate(8 196 -8)" />
    <circle cx={296} cy={-2} r={7} fill="#FFD76A" stroke={OUTLINE} strokeWidth={OW_FINE} />
    {/* permukaan minyak — elips SEMPIT, di dalam mangkuk */}
    <ellipse cx={0} cy={-10} rx={188} ry={22} fill="#E8A82B" stroke={OUTLINE} strokeWidth={OW_FINE} />
    <ellipse cx={0} cy={-12} rx={188} ry={18} fill="#FFC93C" opacity={0.7} />
    {/* gelembung BESAR ber-outline */}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
      const cyc = (((frame * 0.7 + i * 53) % 90) + 90) % 90 / 90;
      const bx = -150 + i * 38 + Math.sin((frame + i * 31) * 0.05) * 8;
      const r = 8 + cyc * 12;
      return (
        <g key={i} opacity={0.95 * (1 - cyc)}>
          <circle cx={bx} cy={-14 - cyc * 6} r={r} fill="#FFF3C4" stroke={OUTLINE} strokeWidth={2} />
          <circle cx={bx - r * 0.3} cy={-16 - cyc * 6} r={r * 0.3} fill="#FFF" />
        </g>
      );
    })}
    {/* 3 gorengan setengah terendam — menonjol DI ATAS garis minyak */}
    <ellipse cx={-70} cy={-18} rx={46} ry={20} fill="#E8A82B" stroke={OUTLINE} strokeWidth={OW_FINE} />
    <circle cx={-84} cy={-24} r={4} fill="#B86A1B" />
    <circle cx={-60} cy={-16} r={3.5} fill="#FFF3C4" />
    <ellipse cx={40} cy={-20} rx={46} ry={20} fill="#FFC93C" stroke={OUTLINE} strokeWidth={OW_FINE} />
    <circle cx={26} cy={-26} r={4} fill="#B86A1B" />
    <circle cx={54} cy={-16} r={3.5} fill="#FFF3C4" />
    <ellipse cx={125} cy={-16} rx={40} ry={18} fill="#D98A2B" stroke={OUTLINE} strokeWidth={OW_FINE} />
    <circle cx={112} cy={-20} r={3.5} fill="#8A4A10" />
  </g>
);

/* ------------------------------------------------------------------ */
/* UAP — puffy, LEBIH TEBAL dari v3: 6 gumpalan, opacity puncak 0.8.   */
/* ------------------------------------------------------------------ */
export const SteamPuff: React.FC<{ x: number; y: number; frame: number; phase?: number }> = ({
  x, y, frame, phase = 0,
}) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const cyc = (((frame * 0.8 + phase + i * 22) % 120) + 120) % 120 / 120;
      const cx = Math.sin((frame + i * 37) * 0.05) * 16;
      const cy = -cyc * 150;
      const s = 0.8 + cyc * 0.7;
      const op = 0.8 * Math.min(1, cyc / 0.12) * (1 - Math.max(0, (cyc - 0.5) / 0.5));
      return (
        <g key={i} opacity={op} transform={`translate(${cx} ${cy}) scale(${s})`}>
          <circle cx={-18} cy={8} r={18} fill="#FFF" stroke={OUTLINE} strokeWidth={3} />
          <circle cx={0} cy={-10} r={23} fill="#FFF" stroke={OUTLINE} strokeWidth={3} />
          <circle cx={18} cy={8} r={18} fill="#FFF" stroke={OUTLINE} strokeWidth={3} />
        </g>
      );
    })}
  </g>
);

/* ------------------------------------------------------------------ */
/* HUJAN — mengembalikan <g>. WAJIB ditaruh di dalam <svg> pemanggil,  */
/* jangan pernah langsung di <div> (bug v1: <g>/<line> tak ter-render). */
/* ------------------------------------------------------------------ */
export const RainDrops: React.FC<{ frame: number; groundY?: number; opacity?: number }> = ({
  frame, groundY = 1420, opacity = 0.9,
}) => (
  <g opacity={opacity}>
    {Array.from({ length: 44 }).map((_, i) => {
      const x = (i * 173 + 40) % 1080;
      const y = ((frame * 15 + i * 211) % 1250) - 150;
      return (
        <path
          key={i}
          d={`M ${x} ${y - 28} Q ${x + 13} ${y} ${x} ${y + 24} Q ${x - 13} ${y} ${x} ${y - 28} Z`}
          fill="#7AC8F0"
          stroke={OUTLINE}
          strokeWidth={2}
        />
      );
    })}
    {/* cipratan di tanah — LEBIH BESAR dari v3 supaya kebaca di still */}
    {Array.from({ length: 10 }).map((_, i) => {
      const cyc = (((frame * 1.4 + i * 47) % 60) + 60) % 60 / 60;
      const sx = 100 + i * 100 + Math.sin(i * 7) * 30;
      return (
        <ellipse key={`s${i}`} cx={sx} cy={groundY} rx={12 + cyc * 24} ry={5 + cyc * 7} fill="none" stroke="#D8E8F8" strokeWidth={3.5} opacity={0.95 * (1 - cyc)} />
      );
    })}
    {Array.from({ length: 5 }).map((_, i) => {
      const cyc = (((frame * 0.7 + i * 30) % 90) + 90) % 90 / 90;
      return (
        <ellipse key={`r${i}`} cx={260 + i * 170} cy={groundY + 34} rx={24 + cyc * 56} ry={7 + cyc * 12} fill="none" stroke="#BFD8F0" strokeWidth={3} opacity={0.65 * (1 - cyc)} />
      );
    })}
  </g>
);

/* Awan kartun puffy + matahari kartun bersinar. */
export const CloudPuff: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle cx={-36} cy={10} r={32} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_MAIN} />
    <circle cx={0} cy={-16} r={40} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_MAIN} />
    <circle cx={36} cy={10} r={32} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_MAIN} />
    <rect x={-62} y={2} width={124} height={30} rx={15} fill="#FFF" stroke={OUTLINE} strokeWidth={OW_MAIN} />
  </g>
);

export const SunCartoon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 100 }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <rect key={a} x={-7} y={-r - 62} width={14} height={56} rx={7} fill="#FFC93C" stroke={OUTLINE} strokeWidth={OW_FINE} transform={`rotate(${a})`} />
    ))}
    <circle r={r} fill="#FFD76A" stroke={OUTLINE} strokeWidth={OW_MAIN} />
    <circle cx={-0.3 * r} cy={-0.15 * r} r={0.09 * r} fill={OUTLINE} />
    <circle cx={0.3 * r} cy={-0.15 * r} r={0.09 * r} fill={OUTLINE} />
    <path d={`M ${-0.35 * r} ${0.2 * r} Q 0 ${0.45 * r} ${0.35 * r} ${0.2 * r}`} stroke={OUTLINE} strokeWidth={0.07 * r} fill="none" strokeLinecap="round" />
  </g>
);
