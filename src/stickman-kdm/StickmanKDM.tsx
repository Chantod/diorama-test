/**
 * StickmanKDM — model stickman reusable, direplikasi dari referensi user
 * (workspace/user/media_library/image/958132278_18166354891567123_2261768777639653674_n.jpg).
 *
 * Ciri kunci (bukan proporsi manusia normal):
 * - Kepala BESAR krem #FFF6E6, lingkaran r~200, outline hitam TEBAL.
 * - Rambut hitam menutupi setengah atas kepala, tepi bawah BERGERIGI / zigzag,
 *   tidak simetris sempurna.
 * - Badan kapsul/oval putih vertikal, outline hitam tebal, 4 kancing kecil
 *   di tengah vertikal.
 * - Lengan garis tipis abu-abu, tangan titik hitam bulat. Kaki 2 garis hitam tipis.
 * - Chibi: kepala hampir selebar badan, badan pendek gemuk, lengan/kaki kurus.
 *
 * Koordinat lokal: kepala pusat (0,-350), badan y -160..260, kaki sampai y 560.
 * Origin (0,0) = leher / pertemuan kepala-badan. Panggil dengan <g transform>.
 */
import React from "react";

export type KDMExpr = "angry" | "neutral" | "surprised" | "smile";

export type StickmanKDMProps = {
  expr?: KDMExpr;
  /** 0..1 — makin marah: alis makin miring ke dalam, mata makin menyipit */
  anger?: number;
  /** 1 = mata terbuka, 0.12 = berkedip */
  blink?: number;
  /** derajat, + = menunduk */
  headTilt?: number;
  /** goyang lengan kecil (radian) */
  armSwing?: number;
};

const HEAD_C = "#FFF6E6";
const OUTLINE = "#0A0A0A";
const HAIR = "#050505";

export const StickmanKDM: React.FC<StickmanKDMProps> = ({
  expr = "angry",
  anger = 0.6,
  blink = 1,
  headTilt = 0,
  armSwing = 0,
}) => {
  const a = Math.max(0, Math.min(1, anger));
  // Mata: marah = setengah tertutup (ry kecil), netral = penuh, kaget = besar
  const eyeRyBase = expr === "angry" ? 20 : expr === "neutral" ? 28 : expr === "surprised" ? 34 : 10;
  const eyeRy = eyeRyBase * (expr === "angry" ? 1 - a * 0.35 : 1) * blink;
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

      {/* ===== badan: kapsul putih vertikal, outline tebal ===== */}
      <rect x={-148} y={-165} width={296} height={430} rx={148} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={11} />
      {/* 4 kancing lingkaran kecil vertikal di tengah */}
      {[-72, 8, 88, 168].map((cy) => (
        <circle key={cy} cx={0} cy={cy} r={11} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3.5} />
      ))}

      {/* ===== kepala ===== */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        <circle cx={0} cy={-350} r={202} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />
        {/* rambut hitam: topi di atas kepala, tepi bawah zigzag di DAHI
            (y -445..-395) — mata & alis di BAWAH rambut, di area krem, seperti
            referensi. Jangan turunkan zigzag ke -300: itu menutupi mata. */}
        <path
          d="M -202 -350 A 202 202 0 0 1 202 -350
             L 160 -410 L 120 -440 L 75 -405 L 25 -445 L -25 -405 L -75 -445 L -120 -408 L -165 -440 L -202 -400 Z"
          fill={HAIR}
        />
        {/* kilau tipis rambut (biar tidak hitam datar total) */}
        <path d="M -120 -500 Q -40 -535 60 -520 Q -20 -500 -120 -500 Z" fill="#2A2A2A" opacity={0.9} />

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
            // mata marah referensi: gumpalan hitam setengah lingkaran menggantung
            // di bawah alis — atas datar, bawah membulat.
            return (
              <path
                key={cx}
                d={`M ${cx - 36} -352 Q ${cx} ${-352 + eyeRy * 2.2} ${cx + 36} -352 Z`}
                fill={OUTLINE}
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
