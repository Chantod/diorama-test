/**
 * StickmanSmile — varian DESAIN ASLI (seperti gambar referensi awal),
 * tapi WAJAH SENYUM.
 *
 * Desain asli: kepala bulat besar krem #FFF6E6 outline hitam tebal,
 * rambut hitam menutupi setengah atas kepala dengan tepi bawah zigzag
 * tidak beraturan, badan kapsul putih polos dengan 4 kancing lingkaran
 * kecil vertikal, lengan garis tipis abu-abu + tangan titik hitam,
 * kaki 2 garis hitam tipis. TANPA topi, TANPA hoodie.
 * Wajah senyum: mata bahagia melengkung ke atas (^ ^), alis rileks
 * terangkat, mulut senyum lebar melengkung ke atas + pipi merona.
 * Koordinat lokal: kepala pusat (0,-350), badan y -170..270, kaki s.d. y 560.
 */
import React from "react";

export type StickmanSmileProps = {
  /** 0..1 — senyum melebar: mulut makin lebar + mata makin menyipit bahagia */
  smile?: number;
  /** 1 = mata terbuka penuh, 0.55 = senyum menyipit bahagia (bukan kedip) */
  blink?: number;
  /** derajat, + = menunduk, - = miring senang */
  headTilt?: number;
  /** goyang lengan kecil (radian) */
  armSwing?: number;
  /** goyang rambut tipis (px) */
  hairSway?: number;
};

const HEAD_C = "#FFF6E6";
const OUTLINE = "#0A0A0A";
const HAIR = "#0B0B0B";
const HAIR_LINE = "#2E2E2E";

export const StickmanSmile: React.FC<StickmanSmileProps> = ({
  smile = 1,
  blink = 1,
  headTilt = 0,
  armSwing = 0,
  hairSway = 0,
}) => {
  const s = Math.max(0, Math.min(1, smile));
  const eyeCx = [-88, 88];
  // Mulut senyum melebar bersama smile: setengah lebar 58 -> 80, lekuk makin dalam
  const mouthHalf = 58 + s * 22;
  const mouthCtrlY = -185 - s * 22;

  return (
    <g>
      {/* kaki: 2 garis hitam tipis vertikal (desain asli, tanpa sepatu) */}
      <line x1={-72} y1={250} x2={-72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
      <line x1={72} y1={250} x2={72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />

      {/* lengan: garis tipis abu-abu + tangan titik hitam */}
      <g transform={`rotate(${armSwing * 8} -140 -60)`}>
        <line x1={-140} y1={-70} x2={-196} y2={225} stroke="#A8A8A8" strokeWidth={20} strokeLinecap="round" />
        <circle cx={-200} cy={232} r={19} fill={OUTLINE} />
      </g>
      <g transform={`rotate(${-armSwing * 8} 140 -60)`}>
        <line x1={140} y1={-70} x2={192} y2={215} stroke="#A8A8A8" strokeWidth={20} strokeLinecap="round" />
        <circle cx={196} cy={222} r={19} fill={OUTLINE} />
      </g>

      {/* badan: kapsul putih polos, outline hitam tebal */}
      <rect x={-158} y={-170} width={316} height={440} rx={118} fill="#F7F7F7" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      {/* shading lembut sisi kanan */}
      <path d="M 70 -168 Q 152 -158 156 -60 Q 150 40 118 62 Q 138 -60 96 -150 Z" fill="#000000" opacity={0.08} strokeLinejoin="round" />
      {/* 4 kancing lingkaran kecil vertikal di tengah */}
      {[-60, 40, 140, 240].map((cy) => (
        <circle key={cy} cx={0} cy={cy} r={13} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
      ))}

      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        <circle cx={0} cy={-350} r={202} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />

        {/* rambut hitam: menutupi setengah atas kepala, tepi bawah ZIGZAG
            tidak beraturan (V dalam di kiri-tengah, lebih dangkal di kanan),
            seperti gambar referensi. Ujung zigzag di y -292..-360, di atas mata. */}
        <g transform={`translate(${hairSway} 0)`}>
          <path
            d="M -202 -360
               A 202 202 0 0 1 202 -360
               L 168 -322 L 128 -352 L 92 -318 L 52 -350 L 12 -316 L -28 -350
               L -68 -314 L -108 -348 L -148 -318 L -178 -346 L -202 -360 Z"
            fill={HAIR}
            stroke={HAIR}
            strokeWidth={5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* garis tekstur helai rambut */}
          <path d="M -140 -440 Q -90 -462 -30 -466" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M -60 -452 Q 10 -466 80 -450" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 40 -444 Q 100 -452 150 -428" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* highlight tipis volume atas */}
          <path d="M -110 -452 Q -30 -472 70 -458 Q -20 -444 -110 -452 Z" fill="#333333" opacity={0.85} strokeLinejoin="round" />
        </g>

        {/* alis SENYUM: rileks, sedikit terangkat, tidak miring marah */}
        <path d="M -152 -412 Q -95 -430 -38 -414" stroke={OUTLINE} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M 38 -414 Q 95 -430 152 -412" stroke={OUTLINE} strokeWidth={10} fill="none" strokeLinecap="round" />

        {/* mata SENYUM: melengkung ke atas (^ ^), tebal, jelas bahagia.
            blink = squint bahagia sesaat (scale vertikal halus). */}
        {eyeCx.map((cx) => (
          <g
            key={cx}
            transform={`translate(${cx} -338) scale(1 ${Math.max(0.3, blink)}) translate(${-cx} 338)`}
          >
            <path
              d={`M ${cx - 38} -318 Q ${cx} -362 ${cx + 38} -318`}
              stroke={OUTLINE}
              strokeWidth={13}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* pipi merona tipis */}
        <ellipse cx={-142} cy={-262} rx={22} ry={14} fill="#F2A0A0" opacity={0.65} />
        <ellipse cx={142} cy={-262} rx={22} ry={14} fill="#F2A0A0" opacity={0.65} />

        {/* mulut SENYUM lebar: melengkung ke atas (U), melebar bersama smile */}
        <path
          d={`M ${-mouthHalf} -255 Q 0 ${mouthCtrlY} ${mouthHalf} -255`}
          stroke={OUTLINE}
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
        />
        {/* lesung pipi kecil di ujung senyum */}
        <path d={`M ${-mouthHalf - 6} -258 Q ${-mouthHalf - 14} -246 ${-mouthHalf - 4} -238`} stroke={OUTLINE} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M ${mouthHalf + 6} -258 Q ${mouthHalf + 14} -246 ${mouthHalf + 4} -238`} stroke={OUTLINE} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
