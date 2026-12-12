/**
 * BedulStickman — model stickman reusable.
 * v7: RAMBUT PENDEK RAPI (crop pendek kekinian Indo, samping/back pendek,
 * tidak ada helai menjuntai sampai rahang/leher) + EKSPRESI STICKMAN
 * (mata hitam polos setengah tertutup, alis tebal miring, mulut cemberut,
 * tanpa hidung manusia — seperti referensi awal). Topi cap hitam logo B
 * (v5) dipertahankan. Baju: hoodie hitam oversized aksen teal #0CEDB7
 * (v6, garis teal dada yang melayang dihapus, sneakers diperjelas).
 * Koordinat lokal: kepala pusat (0,-350), badan y -160..260, kaki s.d. y 560.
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
  /** arah lirik pupil: -1 kiri, 0 tengah, 1 kanan */
  lookX?: number;
  /** arah lirik pupil: -1 atas, 0 tengah, 1 bawah */
  lookY?: number;
  /** v5: pakai topi cap hitam logo B (menutupi rambut atas yang berantakan) */
  cap?: boolean;
};

const HEAD_C = "#FFF6E6";
const OUTLINE = "#0A0A0A";
const HAIR = "#0B0B0B";
const HAIR_LINE = "#2E2E2E";
const TEAL = "#0CEDB7";
const HOODIE = "#141414";

export const BedulStickman: React.FC<BedulStickmanProps> = ({
  expr = "neutral",
  anger = 0,
  blink = 1,
  headTilt = 0,
  armSwing = 0,
  hairSway = 0,
  lookX = 0,
  lookY = 0,
  cap = false,
}) => {
  const a = Math.max(0, Math.min(1, anger));
  const eyeCx = [-88, 88];
  // v7: lookX/lookY tidak dipakai — mata stickman hitam polos tanpa pupil.

  const brow = (side: -1 | 1) => {
    const outerX = side * 152;
    const innerX = side * 42;
    if (expr === "angry") {
      return { x1: outerX, y1: -392 - a * 4, x2: innerX, y2: -362 + a * 10 };
    }
    if (expr === "surprised") {
      return { x1: outerX, y1: -412, x2: innerX, y2: -402 };
    }
    if (expr === "smile") {
      return { x1: outerX, y1: -388, x2: innerX, y2: -384 };
    }
    // neutral: alis normal, hampir datar, sedikit melengkung
    return { x1: outerX, y1: -394, x2: innerX, y2: -390 };
  };

  /** v7: MATA STICKMAN — hitam polos setengah tertutup seperti referensi,
      tanpa putih mata / iris / pupil / highlight realistis. Bentuk
      setengah cakram di bawah garis y=-352; makin marah (a) makin
      menyipit. Kedip = scale vertikal halus di sekitar garis atas. */
  const stickmanEye = (cx: number) => {
    const eyeRy = 30 * (1 - a * 0.3) * Math.max(0.08, blink);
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
  };

  return (
    <g>
      {/* kaki (celana hitam) + sneakers putih aksen teal */}
      <line x1={-72} y1={250} x2={-72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
      <line x1={72} y1={250} x2={72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
      <g>
        {/* sneakers putih aksen teal — v7: tali + sol diperjelas */}
        <path d="M -112 540 Q -118 574 -84 578 L -28 578 Q -18 578 -22 552 Q -40 538 -112 540 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -104 556 L -30 556" stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
        <path d="M -96 544 L -92 554 M -82 542 L -78 552 M -68 542 L -64 552" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
        <path d="M -112 572 Q -70 580 -22 574" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M 28 540 Q 22 574 56 578 L 112 578 Q 118 578 112 552 Q 94 538 28 540 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 36 556 L 104 556" stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
        <path d="M 64 544 L 68 554 M 78 542 L 82 552 M 92 542 L 96 552" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
        <path d="M 28 574 Q 70 580 112 572" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>

      {/* lengan hoodie hitam + manset teal */}
      <g transform={`rotate(${armSwing * 8} -140 -60)`}>
        <line x1={-138} y1={-70} x2={-196} y2={225} stroke={HOODIE} strokeWidth={26} strokeLinecap="round" />
        <line x1={-188} y1={200} x2={-196} y2={225} stroke={TEAL} strokeWidth={26} strokeLinecap="round" />
        <circle cx={-200} cy={232} r={19} fill={OUTLINE} />
      </g>
      <g transform={`rotate(${-armSwing * 8} 140 -60)`}>
        <line x1={138} y1={-70} x2={192} y2={215} stroke={HOODIE} strokeWidth={26} strokeLinecap="round" />
        <line x1={184} y1={192} x2={192} y2={215} stroke={TEAL} strokeWidth={26} strokeLinecap="round" />
        <circle cx={196} cy={222} r={19} fill={OUTLINE} />
      </g>

      {/* ===== v6: HOODIE HITAM oversized, aksen teal ===== */}
      {/* tudung (hood) di belakang leher, tepi dalam teal */}
      <path d="M -128 -150 Q -158 -252 -40 -268 Q 0 -274 40 -268 Q 158 -252 128 -150 Q 60 -186 0 -186 Q -60 -186 -128 -150 Z" fill={HOODIE} stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -96 -168 Q -110 -226 -40 -238 Q 0 -244 40 -238 Q 110 -226 96 -168 Q 50 -196 0 -196 Q -50 -196 -96 -168 Z" fill="#000000" stroke={TEAL} strokeWidth={4} strokeLinejoin="round" />
      {/* badan hoodie */}
      <rect x={-158} y={-170} width={316} height={440} rx={118} fill={HOODIE} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      {/* shading bahu kanan */}
      <path d="M 60 -168 Q 150 -160 156 -60 Q 150 40 120 60 Q 138 -60 96 -150 Z" fill="#000000" opacity={0.55} strokeLinejoin="round" />
      {/* tali hoodie teal + ujung putih */}
      <line x1={-28} y1={-148} x2={-34} y2={-58} stroke={TEAL} strokeWidth={9} strokeLinecap="round" />
      <line x1={28} y1={-148} x2={34} y2={-58} stroke={TEAL} strokeWidth={9} strokeLinecap="round" />
      <circle cx={-35} cy={-52} r={8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
      <circle cx={35} cy={-52} r={8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
      {/* logo B kecil di dada kiri (teal) */}
      <text x={-96} y={-6} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontSize={46} fontWeight={900} fill={TEAL}>B</text>
      {/* v7: garis teal horizontal di dada (cacat v6, terlihat melayang) DIHAPUS */}
      {/* kantong kanguru: trapesium + jahitan teal diagonal */}
      <path d="M -118 108 L 118 108 L 132 248 L -132 248 Z" fill="#1E1E1E" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -118 108 L -82 200 M 118 108 L 82 200" stroke={TEAL} strokeWidth={5} strokeLinecap="round" />
      <path d="M -118 108 L 118 108" stroke={TEAL} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      {/* hem bawah ribbed teal */}
      <path d="M -132 248 Q 0 268 132 248" stroke={TEAL} strokeWidth={7} fill="none" strokeLinecap="round" />

      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        {/* ===== RAMBUT PENDEK (v7) — samping/back PENDEK, tidak ada lagi
            helai panjang menjuntai sampai rahang/leher seperti v6.
            Yang tersisa: cambang pendek rapi di samping kepala, ujung
            di y ~-300 (di atas mata), dan rambut belakang pendek di
            balik leher (ujung y ~-240). ===== */}
        {/* Cambang pendek kiri */}
        <path
          d="M -196 -330 Q -214 -300 -206 -272 Q -202 -262 -196 -276 Q -192 -302 -186 -322 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />
        {/* Cambang pendek kanan */}
        <path
          d="M 196 -330 Q 214 -300 206 -272 Q 202 -262 196 -276 Q 192 -302 186 -322 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />
        {/* Rambut belakang pendek (di balik leher, ujung rata y ~-240) */}
        <path
          d="M -70 -220 Q -84 -240 -76 -258 Q -62 -244 -56 -222 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />
        <path
          d="M 70 -220 Q 84 -240 76 -258 Q 62 -244 56 -222 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />

        {/* ===== KUBAH ATAS bertekstur — digambar SETELAH lingkaran kepala
            supaya volumenya kelihatan (bukan ketutup jadi pita + antena).
            Batas bawah kubah di y ~-430, di atas alis, jadi tidak menutupi mata. ===== */}
        <circle cx={0} cy={-350} r={202} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />
        <path
          d="M -202 -358 A 202 202 0 0 1 202 -358
             Q 160 -428 90 -448 Q 0 -464 -90 -448 Q -160 -428 -202 -358 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
        />
        {/* v7: helai atas menonjol DIHAPUS — di v7 pertama mereka mencuat
            dari balik topi seperti tanduk kecil. Kubah di bawah topi
            tidak perlu helai penonjol. */}
        {/* Garis tekstur helai atas (terpisah rapi, bukan acak liar) */}
        <path d="M -140 -438 Q -90 -462 -30 -466" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M -60 -452 Q 10 -466 80 -450" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 40 -444 Q 100 -452 150 -428" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* Highlight tipis volume atas */}
        <path d="M -110 -452 Q -30 -472 70 -458 Q -20 -444 -110 -452 Z" fill="#333333" opacity={0.85} strokeLinejoin="round" />

        {/* ===== PONI COMMA menyamping (bukan poni lurus) ===== */}
        {/* Lekukan comma utama: menyapu dari kiri ke kanan, ujung melengkung
            ke bawah di sisi kanan dahi — satu lekukan jelas, helai terpisah rapi. */}
        {/* ===== PONI PENDEK RAPI (v7, tanpa topi) — crop pendek kekinian:
            satu pita poni pendek menyamping, tepi bawah lurus di y ~-400
            (di atas alis), TIDAK ada helai jatuh ke dahi, TIDAK ada
            garis vertikal di tengah dahi. ===== */}
        <g transform={`translate(${hairSway} 0)`}>
          <path
            d="M -202 -352
               Q -180 -430 -110 -452 Q -20 -470 70 -452 Q 150 -438 196 -380
               Q 202 -362 188 -358 Q 170 -388 140 -396
               Q 60 -406 -40 -404 Q -120 -400 -160 -388
               Q -185 -380 -202 -352 Z"
            fill={HAIR} stroke={HAIR} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
          />
          {/* Garis tekstur poni pendek (2 garis, tidak ada yang vertikal) */}
          <path d="M -90 -430 Q -40 -414 20 -414" stroke={HAIR_LINE} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 40 -428 Q 90 -420 130 -406" stroke={HAIR_LINE} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>

        {/* ===== v5: TOPI cap baseball hitam + logo B putih besar =====
            Digambar SETELAH rambut atas, jadi menutupi kubah/poni comma
            yang berantakan. Brim di y ~-432..-402, di ATAS alis (-394)
            dan mata (-338) — topi TIDAK menutupi mata. Logo B di tengah
            depan topi, putih bersih di atas hitam, ukuran besar. */}
        {cap && (
          <g transform={`translate(${hairSway * 0.6} 0)`}>
            {/* kubah topi: bulat rapi, sedikit lebih besar dari kepala */}
            <path
              d="M -208 -352 A 208 208 0 0 1 208 -352
                 Q 176 -452 96 -500 Q 0 -524 -96 -500 Q -176 -452 -208 -352 Z"
              fill="#111111" stroke="#000000" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"
            />
            {/* jahitan panel topi — v7: dipendekkan, berakhir di atas
                lidah topi (y -442), JANGAN turun ke dahi seperti v6 */}
            <path d="M -96 -500 Q -80 -470 -60 -442" stroke="#333333" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 96 -500 Q 80 -470 60 -442" stroke="#333333" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 0 -524 Q 0 -470 0 -442" stroke="#333333" strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* highlight volume kubah */}
            <path d="M -130 -470 Q -40 -508 60 -492 Q -30 -478 -130 -470 Z" fill="#2E2E2E" opacity={0.9} strokeLinejoin="round" />
            {/* kancing atas topi */}
            <circle cx={0} cy={-522} r={14} fill="#111111" stroke="#000000" strokeWidth={5} />
            {/* LOGO B — besar, putih, tengah depan topi */}
            <text
              x={0}
              y={-428}
              textAnchor="middle"
              fontFamily="Arial Black, Arial, sans-serif"
              fontSize={102}
              fontWeight={900}
              fill="#FFFFFF"
            >
              B
            </text>
            {/* lidah topi (brim): pendek, di atas dahi, tidak menutupi mata */}
            <path
              d="M -222 -430 Q 0 -456 222 -430 Q 222 -404 0 -414 Q -222 -404 -222 -430 Z"
              fill="#111111" stroke="#000000" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"
            />
            <path d="M -200 -424 Q 0 -444 200 -424" stroke="#333333" strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )}
        {/* ===== v7: RAMBUT PENDEK RAPI di bawah topi =====
            Crop pendek: poni pendek menyamping di bawah lidah topi
            (tepi bawah lurus, tidak ada helai jatuh vertikal di tengah
            dahi), cambang pendek rapi di samping (ujung y ~-300, tidak
            menjuntai sampai rahang), belakang pendek (ujung y ~-240). */}
        {cap && (
          <g transform={`translate(${hairSway} 0)`}>
            {/* poni pendek rapi di bawah lidah topi: menyamping ke kanan */}
            <path
              d="M -168 -404 Q -120 -418 -40 -414 Q 40 -410 118 -398 Q 140 -394 128 -386 Q 60 -398 -20 -398 Q -100 -398 -168 -404 Z"
              fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
            />
            {/* cambang pendek kiri: ujung di y ~-300 */}
            <path
              d="M -194 -340 Q -206 -312 -200 -292 Q -196 -282 -190 -296 Q -186 -318 -180 -336 Z"
              fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
            />
            {/* cambang pendek kanan: sama dengan kiri */}
            <path
              d="M 194 -340 Q 206 -312 200 -292 Q 196 -282 190 -296 Q 186 -318 180 -336 Z"
              fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
            />
            {/* v7: helai "belakang" di grup topi DIHAPUS — di render pertama
                mereka kegambar DI ATAS wajah sebagai dua tetes hitam di pipi,
                karena grup ini digambar setelah lingkaran kepala. Rambut
                belakang pendek sudah ada di belakang kepala (sebelum lingkaran). */}
          </g>
        )}

        {/* alis stickman: tebal, miring ke dalam saat marah */}
        {([-1, 1] as const).map((s) => {
          const b = brow(s);
          return (
            <line key={s} x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke={OUTLINE} strokeWidth={expr === "angry" ? 16 : 13} strokeLinecap="round" />
          );
        })}

        {/* mata stickman — hitam polos, tanpa iris/highlight */}
        {expr === "smile" &&
          eyeCx.map((cx) => (
            <path key={cx} d={`M ${cx - 32} -330 Q ${cx} -360 ${cx + 32} -330`} stroke={OUTLINE} strokeWidth={11} fill="none" strokeLinecap="round" />
          ))}
        {(expr === "angry" || expr === "neutral") && eyeCx.map((cx) => stickmanEye(cx))}
        {expr === "surprised" &&
          eyeCx.map((cx) => (
            <g key={cx} transform={`translate(${cx} -338) scale(1 ${Math.max(0.08, blink)}) translate(${-cx} 338)`}>
              <circle cx={cx} cy={-338} r={32} fill={OUTLINE} />
            </g>
          ))}

        {/* mulut stickman: cemberut tebal saat marah */}
        {expr === "angry" && (
          <path d="M -48 -238 Q 0 -282 48 -238" stroke={OUTLINE} strokeWidth={14} fill="none" strokeLinecap="round" />
        )}
        {expr === "neutral" && (
          <path d="M -30 -252 Q 0 -242 30 -252" stroke={OUTLINE} strokeWidth={10} fill="none" strokeLinecap="round" />
        )}
        {expr === "surprised" && <ellipse cx={0} cy={-238} rx={24} ry={32} fill={OUTLINE} />}
        {expr === "smile" && (
          <path d="M -58 -262 Q 0 -205 58 -262" stroke={OUTLINE} strokeWidth={11} fill="none" strokeLinecap="round" />
        )}
        {/* v7: HIDUNG DIHAPUS — stickman referensi tidak punya hidung detail */}
      </g>
    </g>
  );
};
