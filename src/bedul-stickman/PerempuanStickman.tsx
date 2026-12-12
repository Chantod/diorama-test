/**
 * SintaStickman — karakter perempuan BARU, gaya stickman yang SAMA dengan Bedul.
 * Kepala besar krem #FFF6E6, outline hitam tebal, proporsi chibi.
 * Rambut panjang hitam sampai bahu (kekinian Indo, poni menyamping),
 * mata stickman (bulat hitam + highlight kecil saat senyum/netral),
 * senyum ramah, kemeja krem + rok panjang cokelat muda, sepatu cokelat.
 * Koordinat lokal sama seperti Bedul: kepala pusat (0,-350),
 * badan y -160..~420, kaki s.d. y ~560.
 */
import React from "react";

export type SintaExpr = "neutral" | "surprised" | "smile" | "shy";

export type SintaStickmanProps = {
  expr?: SintaExpr;
  /** 1 = mata terbuka, 0.12 = berkedip */
  blink?: number;
  /** derajat, + = menunduk */
  headTilt?: number;
  /** 0..1 — pipi merona */
  blush?: number;
  /** pose lengan: walk | carry (pegang buku di depan dada) | reach (satu lengan ke bawah-depan) | hands (tangan di depan dada, menerima buku) */
  armPose?: "walk" | "carry" | "reach" | "hands";
  /** ayun lengan saat jalan */
  armSwing?: number;
  /** goyang rambut tipis (px) */
  hairSway?: number;
};

const HEAD_C = "#FFF6E6";
const OUTLINE = "#0A0A0A";
const HAIR = "#0B0B0B";
const HAIR_LINE = "#2E2E2E";
const BLOUSE = "#F7EBC8";
const SKIRT = "#C9A86A";
const SKIN = "#F2C79B";

export const SintaStickman: React.FC<SintaStickmanProps> = ({
  expr = "neutral",
  blink = 1,
  headTilt = 0,
  blush = 0,
  armPose = "walk",
  armSwing = 0,
  hairSway = 0,
}) => {
  const eyeCx = [-88, 88];
  const eyeRy = 34 * Math.max(0.08, blink);

  return (
    <g>
      {/* kaki + sepatu cokelat (di bawah rok panjang) */}
      <line x1={-60} y1={400} x2={-60} y2={545} stroke="#3A2A1A" strokeWidth={14} strokeLinecap="round" />
      <line x1={60} y1={400} x2={60} y2={545} stroke="#3A2A1A" strokeWidth={14} strokeLinecap="round" />
      <ellipse cx={-62} cy={552} rx={30} ry={13} fill="#8A5A33" stroke={OUTLINE} strokeWidth={5} />
      <ellipse cx={62} cy={552} rx={30} ry={13} fill="#8A5A33" stroke={OUTLINE} strokeWidth={5} />

      {/* rok panjang cokelat muda */}
      <path
        d="M -150 120 Q -160 260 -176 410 L 176 410 Q 160 260 150 120 Q 0 100 -150 120 Z"
        fill={SKIRT}
        stroke={OUTLINE}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <path d="M -150 120 Q 0 100 150 120" stroke={OUTLINE} strokeWidth={5} fill="none" />
      <path d="M -60 140 L -72 400 M 0 132 L 0 408 M 60 140 L 72 400" stroke="#A8874F" strokeWidth={4} fill="none" opacity={0.7} />

      {/* kemeja krem */}
      <rect x={-150} y={-170} width={300} height={300} rx={110} fill={BLOUSE} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      {/* kerah + kancing */}
      <path d="M -42 -168 L 0 -128 L 42 -168" stroke={OUTLINE} strokeWidth={7} fill="none" strokeLinejoin="round" />
      {[ -80, -20, 40 ].map((y) => (
        <circle key={y} cx={0} cy={y} r={7} fill="none" stroke={OUTLINE} strokeWidth={4} />
      ))}
      {/* pita kecil di dada */}
      <path d="M -18 -60 L 18 -60 L 0 -34 Z" fill="#E87A6B" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />

      {/* lengan — pose berbeda */}
      {armPose === "walk" && (
        <>
          <g transform={`rotate(${armSwing * 10} -135 -60)`}>
            <line x1={-132} y1={-70} x2={-186} y2={210} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
            <circle cx={-190} cy={218} r={17} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
          </g>
          <g transform={`rotate(${-armSwing * 10} 135 -60)`}>
            <line x1={132} y1={-70} x2={184} y2={200} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
            <circle cx={188} cy={208} r={17} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
          </g>
        </>
      )}
      {armPose === "carry" && (
        <>
          {/* kedua lengan menekuk ke depan, memegang buku di dada */}
          <g>
            <line x1={-132} y1={-70} x2={-70} y2={60} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
            <line x1={-70} y1={60} x2={-18} y2={30} stroke={SKIN} strokeWidth={20} strokeLinecap="round" />
            <circle cx={-14} cy={28} r={15} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
          </g>
          <g>
            <line x1={132} y1={-70} x2={70} y2={60} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
            <line x1={70} y1={60} x2={18} y2={30} stroke={SKIN} strokeWidth={20} strokeLinecap="round" />
            <circle cx={14} cy={28} r={15} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
          </g>
          {/* 2 buku di depan dada */}
          <g transform="rotate(-6 0 10)">
            <rect x={-95} y={-28} width={95} height={72} rx={6} fill="#2E7D6B" stroke={OUTLINE} strokeWidth={5} />
            <rect x={-95} y={-28} width={18} height={72} fill="#1E5A4C" />
            <line x1={-62} y1={-10} x2={-20} y2={-10} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
            <line x1={-62} y1={8} x2={-30} y2={8} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
          </g>
          <g transform="rotate(8 10 22)">
            <rect x={-6} y={-16} width={95} height={72} rx={6} fill="#D94F3D" stroke={OUTLINE} strokeWidth={5} />
            <rect x={-6} y={-16} width={18} height={72} fill="#A83224" />
            <line x1={26} y1={2} x2={68} y2={2} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
            <line x1={26} y1={20} x2={58} y2={20} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
          </g>
        </>
      )}
      {armPose === "reach" && (
        <>
          <g transform="rotate(28 -135 -60)">
            <line x1={-132} y1={-70} x2={-186} y2={210} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
            <circle cx={-190} cy={218} r={17} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
          </g>
          {/* lengan kanan menjangkau ke bawah-depan */}
          <g transform="rotate(-42 135 -60)">
            <line x1={132} y1={-70} x2={196} y2={150} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
            <line x1={196} y1={150} x2={216} y2={260} stroke={SKIN} strokeWidth={20} strokeLinecap="round" />
            <circle cx={218} cy={268} r={16} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
          </g>
        </>
      )}
      {armPose === "hands" && (
        <>
          {/* kedua tangan di depan dada, menerima buku */}
          <g>
            <line x1={-132} y1={-70} x2={-60} y2={40} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
            <line x1={-60} y1={40} x2={-8} y2={10} stroke={SKIN} strokeWidth={20} strokeLinecap="round" />
            <circle cx={-4} cy={8} r={15} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
          </g>
          <g>
            <line x1={132} y1={-70} x2={60} y2={40} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
            <line x1={60} y1={40} x2={8} y2={10} stroke={SKIN} strokeWidth={20} strokeLinecap="round" />
            <circle cx={4} cy={8} r={15} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
          </g>
        </>
      )}

      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        {/* rambut panjang belakang (di balik kepala, sampai bahu) */}
        <path
          d="M -205 -330 Q -235 -180 -215 -60 Q -200 -30 -185 -70 Q -195 -200 -180 -320 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />
        <path
          d="M 205 -330 Q 235 -180 215 -60 Q 200 -30 185 -70 Q 195 -200 180 -320 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />
        <circle cx={0} cy={-350} r={202} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />
        {/* poni menyamping kekinian: menyapu kiri -> kanan, ujung di dahi kanan */}
        <g transform={`translate(${hairSway} 0)`}>
          <path
            d="M -202 -352 Q -180 -440 -100 -462 Q 0 -478 110 -452 Q 180 -436 202 -372
               Q 196 -356 178 -360 Q 140 -392 60 -398 Q -40 -404 -120 -392 Q -170 -384 -202 -352 Z"
            fill={HAIR} stroke={HAIR} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
          />
          <path d="M -100 -442 Q -30 -424 50 -428" stroke={HAIR_LINE} strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* jepit rambut kecil teal di poni kiri */}
          <circle cx={-128} cy={-414} r={10} fill="#0CEDB7" stroke={OUTLINE} strokeWidth={3} />
        </g>
        {/* helai samping pipi (pendek, sampai rahang) */}
        <path d="M -200 -340 Q -212 -300 -202 -268 Q -194 -258 -190 -282 Q -188 -312 -184 -334 Z" fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        <path d="M 200 -340 Q 212 -300 202 -268 Q 194 -258 190 -282 Q 188 -312 184 -334 Z" fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />

        {/* alis tipis */}
        {([-1, 1] as const).map((s) => (
          <path
            key={s}
            d={`M ${s * 128} -392 Q ${s * 88} -404 ${s * 48} -392`}
            stroke={OUTLINE}
            strokeWidth={9}
            fill="none"
            strokeLinecap="round"
          />
        ))}

        {/* mata stickman: bulat hitam + highlight kecil */}
        {expr !== "smile" &&
          eyeCx.map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy={-338} rx={30} ry={eyeRy} fill={OUTLINE} />
              <circle cx={cx + 10} cy={-350} r={8} fill="#FFFFFF" opacity={blink > 0.5 ? 0.9 : 0} />
            </g>
          ))}
        {expr === "smile" &&
          eyeCx.map((cx) => (
            <path key={cx} d={`M ${cx - 32} -330 Q ${cx} -362 ${cx + 32} -330`} stroke={OUTLINE} strokeWidth={11} fill="none" strokeLinecap="round" />
          ))}

        {/* pipi merona */}
        <ellipse cx={-138} cy={-278} rx={26} ry={15} fill="#F2A0A0" opacity={blush * 0.85} />
        <ellipse cx={138} cy={-278} rx={26} ry={15} fill="#F2A0A0" opacity={blush * 0.85} />

        {/* mulut */}
        {expr === "surprised" && <ellipse cx={0} cy={-238} rx={24} ry={32} fill={OUTLINE} />}
        {expr === "neutral" && (
          <path d="M -30 -252 Q 0 -242 30 -252" stroke={OUTLINE} strokeWidth={10} fill="none" strokeLinecap="round" />
        )}
        {(expr === "smile" || expr === "shy") && (
          <path d="M -58 -264 Q 0 -204 58 -264" stroke={OUTLINE} strokeWidth={11} fill="none" strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};
