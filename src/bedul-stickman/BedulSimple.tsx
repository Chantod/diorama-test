/**
 * BedulSimple — DESAIN UTAMA YANG DIKUNCI (stickman simple asli).
 *
 * Kembali ke desain referensi user, tanpa topi / hoodie / aksesoris:
 * - Kepala: lingkaran besar krem #FFF6E6, outline hitam tebal.
 * - Rambut: hitam menutupi setengah atas kepala, tepi bawah zigzag
 *   TIDAK BERATURAN (V dalam di kiri-tengah, lebih dangkal di kanan).
 *   Garis bawah rambut berakhir di y ≈ -368..-414 — JAUH di atas alis
 *   dan mata, supaya wajah tidak ketutup rambut (cacat v8).
 * - Wajah SENYUM: alis tipis TERLIHAT di area krem (y ≈ -340),
 *   mata bahagia melengkung ke atas (^ ^) berukuran besar dengan jarak
 *   jelas dari rambut, mulut senyum lebar + pipi merona.
 * - Badan: kapsul putih polos, 4 kancing lingkaran kecil vertikal.
 * - Lengan: garis tipis abu-abu + tangan titik hitam KECIL proporsional
 *   (r=12, bukan jendol/bengkak).
 * - Kaki: 2 garis hitam tipis vertikal.
 * Semua garis round join / round cap. Koordinat lokal sama seperti v8:
 * kepala pusat (0,-350), badan y -165..270, kaki s.d. y 560.
 */
import React from "react";

export type BedulSimpleProps = {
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

export const BedulSimple: React.FC<BedulSimpleProps> = ({
  smile = 1,
  blink = 1,
  headTilt = 0,
  armSwing = 0,
  hairSway = 0,
}) => {
  const s = Math.max(0, Math.min(1, smile));
  const eyeCx = [-88, 88];
  const mouthHalf = 58 + s * 22;
  const mouthDip = 52 + s * 24;

  return (
    <g>
      {/* kaki: 2 garis hitam tipis vertikal */}
      <line x1={-72} y1={250} x2={-72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
      <line x1={72} y1={250} x2={72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />

      {/* lengan: garis tipis abu-abu + tangan titik hitam KECIL */}
      <g transform={`rotate(${armSwing * 8} -140 -60)`}>
        <line x1={-140} y1={-70} x2={-192} y2={220} stroke="#A8A8A8" strokeWidth={18} strokeLinecap="round" />
        <circle cx={-195} cy={227} r={12} fill={OUTLINE} />
      </g>
      <g transform={`rotate(${-armSwing * 8} 140 -60)`}>
        <line x1={140} y1={-70} x2={190} y2={212} stroke="#A8A8A8" strokeWidth={18} strokeLinecap="round" />
        <circle cx={193} cy={219} r={12} fill={OUTLINE} />
      </g>

      {/* badan: kapsul putih polos, outline hitam tebal */}
      <rect x={-155} y={-165} width={310} height={435} rx={115} fill="#F7F7F7" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      {/* shading lembut sisi kanan */}
      <path d="M 70 -163 Q 148 -154 152 -60 Q 146 40 116 60 Q 136 -60 96 -148 Z" fill="#000000" opacity={0.07} strokeLinejoin="round" />
      {/* 4 kancing lingkaran kecil vertikal di tengah */}
      {[-55, 45, 145, 240].map((cy) => (
        <circle key={cy} cx={0} cy={cy} r={13} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
      ))}

      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        <circle cx={0} cy={-350} r={200} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />

        {/* Rambut hitam: tepi bawah zigzag TIDAK BERATURAN.
            V terdalam di kiri-tengah (x=18, y=-368), lebih dangkal di kanan
            (x=168, y=-378) dan kiri (x=-176, y=-406). Ujung terbawah -368,
            masih ~28px di atas alis (-340) — wajah tidak ketutup rambut. */}
        <g transform={`translate(${hairSway} 0)`}>
          <path
            d="M -200 -400
               A 200 200 0 0 1 200 -400
               L 168 -378 L 132 -408 L 96 -376 L 58 -410 L 18 -368
               L -22 -414 L -62 -374 L -102 -410 L -142 -380 L -176 -406
               L -200 -400 Z"
            fill={HAIR}
            stroke={HAIR}
            strokeWidth={5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* garis tekstur helai rambut (di dalam area rambut, jauh dari wajah) */}
          <path d="M -140 -448 Q -90 -468 -30 -472" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M -60 -458 Q 10 -472 80 -456" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M 40 -450 Q 100 -458 150 -434" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* highlight tipis volume atas */}
          <path d="M -110 -458 Q -30 -478 70 -464 Q -20 -450 -110 -458 Z" fill="#333333" opacity={0.85} strokeLinejoin="round" />
        </g>

        {/* Alis SENYUM — di area KREM, di bawah garis rambut (y ≈ -340),
            rileks, sedikit terangkat. Hitam di atas krem = TERLIHAT. */}
        <path d="M -150 -338 Q -95 -354 -40 -340" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M 40 -340 Q 95 -354 150 -338" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />

        {/* Mata SENYUM — besar, melengkung ke atas (^ ^).
            Pusat y -300, puncak busur -322, ujung -282: jarak jelas dari
            gigi rambut terbawah (-368) dan dari alis (-340). Tidak ada "x"
            dengan rambut. blink = squint bahagia sesaat (scale vertikal). */}
        {eyeCx.map((cx) => (
          <g
            key={cx}
            transform={`translate(${cx} -302) scale(1 ${Math.max(0.3, blink)}) translate(${-cx} 302)`}
          >
            <path
              d={`M ${cx - 42} -282 Q ${cx} -324 ${cx + 42} -282`}
              stroke={OUTLINE}
              strokeWidth={13}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* pipi merona tipis */}
        <ellipse cx={-142} cy={-252} rx={22} ry={14} fill="#F2A0A0" opacity={0.65} />
        <ellipse cx={142} cy={-252} rx={22} ry={14} fill="#F2A0A0" opacity={0.65} />

        {/* mulut SENYUM lebar: melengkung ke atas (U), melebar bersama smile */}
        <path
          d={`M ${-mouthHalf} -242 Q 0 ${-242 + mouthDip} ${mouthHalf} -242`}
          stroke={OUTLINE}
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
        />
        {/* lesung pipi kecil di ujung senyum */}
        <path d={`M ${-mouthHalf - 6} -245 Q ${-mouthHalf - 14} -233 ${-mouthHalf - 4} -225`} stroke={OUTLINE} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M ${mouthHalf + 6} -245 Q ${mouthHalf + 14} -233 ${mouthHalf + 4} -225`} stroke={OUTLINE} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
