/**
 * BedulStickman — model stickman reusable, direplikasi dari referensi user
 * (workspace/user/media_library/image/958132278_18166354891567123_2261768777639653674_n.jpg).
 *
 * Ciri kunci (bukan proporsi manusia normal):
 * - Kepala BESAR krem #FFF6E6, lingkaran r~200, outline hitam TEBAL.
 * - Rambut BEDUL GONDRONG: hitam, panjang sampai leher/bahu, agak berantakan
 *   gaul — kubah di atas kepala, poni depan tidak beraturan, helai panjang
 *   menjuntai di samping kepala dan belakang.
 * - Badan kapsul/oval putih vertikal, outline hitam tebal, 4 kancing kecil
 *   di tengah vertikal.
 * - Lengan garis tipis abu-abu, tangan titik hitam bulat. Kaki 2 garis hitam tipis.
 * - Chibi: kepala hampir selebar badan, badan pendek gemuk, lengan/kaki kurus.
 *
 * Koordinat lokal: kepala pusat (0,-350), badan y -160..260, kaki sampai y 560.
 * Origin (0,0) = leher / pertemuan kepala-badan. Panggil dengan <g transform>.
 */
import React from "react";

export type BedulExpr = "angry" | "neutral" | "surprised" | "smile";

export type BedulStickmanProps = {
  expr?: BedulExpr;
  /** 0..1 — makin marah: alis makin miring ke dalam, mata makin menyipit */
  anger?: number;
  /** 1 = mata terbuka, 0.12 = berkedip */
  blink?: number;
  /** derajat, + = menunduk */
  headTilt?: number;
  /** goyang lengan kecil (radian) */
  armSwing?: number;
  /** goyang rambut tipis (px, mengikuti kepala) */
  hairSway?: number;
};

const HEAD_C = "#FFF6E6";
const OUTLINE = "#0A0A0A";
const HAIR = "#050505";

export const BedulStickman: React.FC<BedulStickmanProps> = ({
  expr = "angry",
  anger = 0.6,
  blink = 1,
  headTilt = 0,
  armSwing = 0,
  hairSway = 0,
}) => {
  const a = Math.max(0, Math.min(1, anger));
  // Mata marah DITEBELIN (v3): tinggi dasar 28 (dari 20), menyipit hanya
  // 22% saat anger=1 (dari 35%) — di referensi mata setengah tertutupnya
  // tebal/terbuka, bukan sabit tipis. Ujung membulat via stroke round.
  const eyeRyBase = expr === "angry" ? 26 : expr === "neutral" ? 28 : expr === "surprised" ? 34 : 10;
  const eyeRy = eyeRyBase * (expr === "angry" ? 1 - a * 0.25 : 1) * blink;
  const eyeCx = [-88, 88];

  // Alis: marah = miring ke dalam (ujung dalam turun), netral = datar, kaget = naik
  const brow = (side: -1 | 1) => {
    const outerX = side * 152;
    const innerX = side * 42;
    if (expr === "angry") {
      // ujung luar tinggi, ujung dalam turun — makin marah makin miring
      return { x1: outerX, y1: -392 - a * 4, x2: innerX, y2: -362 + a * 10 };
    }
    if (expr === "surprised") {
      return { x1: outerX, y1: -410, x2: innerX, y2: -400 };
    }
    if (expr === "smile") {
      return { x1: outerX, y1: -388, x2: innerX, y2: -384 };
    }
    return { x1: outerX, y1: -392, x2: innerX, y2: -388 };
  };

  return (
    <g>
      {/* ===== kaki: 2 garis hitam tipis vertikal (digambar dulu, di bawah badan) ===== */}
      <line x1={-72} y1={250} x2={-72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
      <line x1={72} y1={250} x2={72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />

      {/* ===== lengan: garis tipis abu-abu + tangan titik hitam ===== */}
      <g transform={`rotate(${armSwing * 8} -140 -60)`}>
        <line x1={-138} y1={-70} x2={-196} y2={225} stroke="#9A9A9A" strokeWidth={15} strokeLinecap="round" />
        <circle cx={-200} cy={232} r={19} fill={OUTLINE} />
      </g>
      <g transform={`rotate(${-armSwing * 8} 140 -60)`}>
        <line x1={138} y1={-70} x2={192} y2={215} stroke="#9A9A9A" strokeWidth={15} strokeLinecap="round" />
        <circle cx={196} cy={222} r={19} fill={OUTLINE} />
      </g>

      {/* ===== badan: kapsul putih vertikal, outline tebal, sudut membulat ===== */}
      <rect x={-148} y={-165} width={296} height={430} rx={148} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={11} strokeLinejoin="round" />
      {/* 4 kancing lingkaran kecil vertikal di tengah */}
      {[-72, 8, 88, 168].map((cy) => (
        <circle key={cy} cx={0} cy={cy} r={11} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3.5} />
      ))}

      {/* ===== kepala ===== */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        {/* rambut GONDRONG — massa belakang (digambar SEBELUM lingkaran kepala):
            kubah di atas kepala + dua jambul panjang turun sampai leher/bahu
            (y ~-110) di samping badan. Bentuk seperti tudung: sisi luar
            membulat, sisi dalam melengkung ke atas — tengahnya diisi kepala. */}
        <path
          d="M -232 -280
             C -240 -420 -160 -555 0 -555
             C 160 -555 240 -420 232 -280
             C 228 -200 222 -150 210 -115
             Q 196 -95 182 -112
             C 172 -180 168 -260 172 -340
             C 120 -420 60 -450 0 -450
             C -60 -450 -120 -420 -172 -340
             C -168 -260 -172 -180 -182 -112
             Q -196 -95 -210 -115
             C -222 -150 -228 -200 -232 -280 Z"
          fill={HAIR}
          stroke={HAIR}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* garis helai di jambul belakang (tekstur berantakan gaul) */}
        <path d="M -215 -300 Q -205 -200 -198 -130" stroke="#2A2A2A" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 215 -300 Q 205 -200 198 -130" stroke="#2A2A2A" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={-350} r={202} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />
        {/* poni depan TIDAK BERATURAN — satu V dalam di kiri-tengah,
            lebih dangkal di kanan, gigi tidak sama besar. Semua tepi pakai
            kurva Q halus, bukan segitiga kaku. hairSway menggeser rambut
            tipis mengikuti kepala. */}
        <g transform={`translate(${hairSway} 0)`}>
          <path
            d="M -202 -350 A 202 202 0 0 1 202 -350
               L 188 -402 Q 158 -428 128 -404 Q 104 -442 72 -412 Q 44 -456 8 -420 Q -22 -468 -58 -424 Q -88 -452 -118 -414 Q -148 -446 -172 -412 Q -192 -432 -202 -400 Z"
            fill={HAIR}
            stroke={HAIR}
            strokeWidth={6}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* kilau tipis rambut (biar tidak hitam datar total) */}
          <path d="M -120 -500 Q -40 -535 60 -520 Q -20 -500 -120 -500 Z" fill="#2A2A2A" opacity={0.9} strokeLinejoin="round" />
          {/* helai gondrong depan: menjuntai di samping pipi sampai rahang */}
          <path
            d="M -176 -392 Q -202 -300 -192 -208 Q -186 -172 -170 -196 Q -166 -282 -156 -372 Z"
            fill={HAIR}
            stroke={HAIR}
            strokeWidth={5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M 176 -392 Q 202 -300 192 -208 Q 186 -172 170 -196 Q 166 -282 156 -372 Z"
            fill={HAIR}
            stroke={HAIR}
            strokeWidth={5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>

        {/* alis tebal */}
        {([-1, 1] as const).map((s) => {
          const b = brow(s);
          return (
            <line
              key={s}
              x1={b.x1}
              y1={b.y1}
              x2={b.x2}
              y2={b.y2}
              stroke={OUTLINE}
              strokeWidth={15}
              strokeLinecap="round"
            />
          );
        })}

        {/* mata */}
        {eyeCx.map((cx) => {
          if (expr === "smile") {
            // mata senyum: busur tertutup menghadap atas
            return (
              <path
                key={cx}
                d={`M ${cx - 32} -330 Q ${cx} -360 ${cx + 32} -330`}
                stroke={OUTLINE}
                strokeWidth={11}
                fill="none"
                strokeLinecap="round"
              />
            );
          }
          if (expr === "angry") {
            // mata marah referensi (v3, ditebelin ~30-40%): gumpalan hitam
            // setengah lingkaran menggantung di bawah alis — atas datar,
            // bawah membulat, ujung membulat (stroke round).
            return (
              <path
                key={cx}
                d={`M ${cx - 38} -352 Q ${cx} ${-352 + eyeRy * 2.0} ${cx + 38} -352 Z`}
                fill={OUTLINE}
                stroke={OUTLINE}
                strokeWidth={4}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            );
          }
          if (expr === "surprised") {
            return (
              <g key={cx}>
                <circle cx={cx} cy={-340} r={32} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
                <circle cx={cx} cy={-336} r={15} fill={OUTLINE} />
                <circle cx={cx - 5} cy={-344} r={5} fill="#FFFFFF" />
              </g>
            );
          }
          // netral: elips penuh
          return <ellipse key={cx} cx={cx} cy={-340} rx={30} ry={Math.max(3, eyeRy)} fill={OUTLINE} />;
        })}

        {/* mulut per ekspresi */}
        {expr === "angry" && (
          <path d="M -48 -238 Q 0 -282 48 -238" stroke={OUTLINE} strokeWidth={12} fill="none" strokeLinecap="round" />
        )}
        {expr === "neutral" && (
          <line x1={-32} y1={-252} x2={32} y2={-252} stroke={OUTLINE} strokeWidth={11} strokeLinecap="round" />
        )}
        {expr === "surprised" && (
          <ellipse cx={0} cy={-238} rx={24} ry={32} fill={OUTLINE} />
        )}
        {expr === "smile" && (
          <path d="M -58 -262 Q 0 -205 58 -262" stroke={OUTLINE} strokeWidth={11} fill="none" strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};
