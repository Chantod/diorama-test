/**
 * BedulStickman — model stickman reusable.
 * v9: PAKAIAN BIASA / POLOS (default) — kaos polos lengan pendek warna
 * solid (biru muda), celana panjang gelap polos, sepatu biasa simpel.
 * Hoodie hitam oversized aksen teal v6/v7 DIHAPUS dari default; hoodie
 * hanya tersisa sebagai opsi lama lewat prop outfit="hoodie".
 * v7 dipertahankan: RAMBUT PENDEK RAPI + EKSPRESI STICKMAN (mata hitam
 * polos setengah tertutup, alis tebal, mulut — tanpa hidung manusia).
 * Topi cap hitam logo B (v5) dipertahankan.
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
  /** ARTLINE: 0..1 — tangan kanan terangkat melambai (0 = turun, 1 = ke atas) */
  wave?: number;
  /** ARTLINE v2: fase langkah jalan (radian) — kaki bergantian maju */
  walkPhase?: number;
  /** ARTLINE v2: amplitudo ayun kaki (derajat) — 0 = tidak melangkah */
  walkAmp?: number;
  /** v9: "plain" (default) = kaos polos biasa; "hoodie" = opsi lama v6/v7 */
  outfit?: "plain" | "hoodie";
};

const HEAD_C = "#FFF6E6";
const OUTLINE = "#0A0A0A";
const HAIR = "#0B0B0B";
const HAIR_LINE = "#2E2E2E";
const TEAL = "#0CEDB7";
const HOODIE = "#141414";
/* v9 — baju biasa: kaos polos biru muda, celana dongker, sepatu gelap polos */
const SHIRT = "#A8C2D4";
const SHIRT_DARK = "#7E9AB0";
const PANTS = "#22303F";
const SHOE = "#2B2B2B";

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
  outfit = "plain",
  wave = 0,
  walkPhase = 0,
  walkAmp = 0,
}) => {
  const a = Math.max(0, Math.min(1, anger));
  /* ARTLINE v2 — WALK CYCLE: kaki bergantian maju/mundur (derajat, di
     sekitar pinggul), lengan berayun berlawanan dengan kaki. Kalau
     walkAmp = 0, semua 0 dan perilaku lama dipertahankan. */
  const legSwing = walkAmp > 0 ? Math.sin(walkPhase) * walkAmp : 0;
  const armWalk = walkAmp > 0 ? Math.sin(walkPhase) * 9 : 0;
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
      {/* ===== v9: CELANA PANJANG biasa (dongker polos) + SEPATU biasa ===== */}
      {outfit === "plain" ? (
        <>
          {/* ARTLINE v2: kaki MELANGKAH — tiap kaki berputar di sekitar
              pinggul (y=250), bergantian maju/mundur, sepatu ikut kaki. */}
          <g transform={`rotate(${legSwing} -72 250)`}>
            <line x1={-72} y1={250} x2={-72} y2={556} stroke={PANTS} strokeWidth={30} strokeLinecap="round" />
            <path d="M -112 540 Q -118 574 -84 578 L -28 578 Q -18 578 -22 552 Q -40 538 -112 540 Z" fill={SHOE} stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
            <path d="M -112 572 Q -70 580 -22 574" stroke="#E8E8E8" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
          <g transform={`rotate(${-legSwing} 72 250)`}>
            <line x1={72} y1={250} x2={72} y2={556} stroke={PANTS} strokeWidth={30} strokeLinecap="round" />
            <path d="M 28 540 Q 22 574 56 578 L 112 578 Q 118 578 112 552 Q 94 538 28 540 Z" fill={SHOE} stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
            <path d="M 28 574 Q 70 580 112 572" stroke="#E8E8E8" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        </>
      ) : (
        <>
          {/* kaki (celana hitam) + sneakers putih aksen teal — opsi lama v6/v7 */}
          <g transform={`rotate(${legSwing} -72 250)`}>
            <line x1={-72} y1={250} x2={-72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
          </g>
          <g transform={`rotate(${-legSwing} 72 250)`}>
            <line x1={72} y1={250} x2={72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
          </g>
          <g>
            <path d="M -112 540 Q -118 574 -84 578 L -28 578 Q -18 578 -22 552 Q -40 538 -112 540 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
            <path d="M -104 556 L -30 556" stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
            <path d="M -96 544 L -92 554 M -82 542 L -78 552 M -68 542 L -64 552" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
            <path d="M -112 572 Q -70 580 -22 574" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 28 540 Q 22 574 56 578 L 112 578 Q 118 578 112 552 Q 94 538 28 540 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
            <path d="M 36 556 L 104 556" stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
            <path d="M 64 544 L 68 554 M 78 542 L 82 552 M 92 542 L 96 552" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
            <path d="M 28 574 Q 70 580 112 572" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        </>
      )}

      {/* ===== LENGAN ===== */}
      {outfit === "plain" ? (
        <>
          {/* kaos lengan pendek: lengan sewarna kaos.
              ARTLINE v2 — TANGAN BIASA SAJA: lingkaran kecil r=12, sama
              lebar dengan lengan (24), tepat di ujung lengan, tidak
              membesar / menonjol seperti benjol. Lengan kiri berayun
              berlawanan dengan kaki; tangan kanan melambai: terangkat
              ~72° (bukan 128° lurus ke samping) + goyang dari wave. */}
          <g transform={`rotate(${armSwing * 8 - armWalk} -140 -60)`}>
            <line x1={-138} y1={-70} x2={-196} y2={225} stroke={SHIRT} strokeWidth={24} strokeLinecap="round" />
            <circle cx={-196} cy={225} r={12} fill={OUTLINE} />
          </g>
          <g transform={`rotate(${-armSwing * 8 + (wave > 0 ? -wave * 115 : armWalk)} 140 -60)`}>
            <line x1={138} y1={-70} x2={192} y2={215} stroke={SHIRT} strokeWidth={24} strokeLinecap="round" />
            <circle cx={192} cy={215} r={12} fill={OUTLINE} />
          </g>
        </>
      ) : (
        <>
          {/* lengan hoodie hitam + manset teal — opsi lama v6/v7.
              ARTLINE v2: tangan r=12, sama lebar dengan lengan. */}
          <g transform={`rotate(${armSwing * 8 - armWalk} -140 -60)`}>
            <line x1={-138} y1={-70} x2={-196} y2={225} stroke={HOODIE} strokeWidth={26} strokeLinecap="round" />
            <line x1={-188} y1={200} x2={-196} y2={225} stroke={TEAL} strokeWidth={26} strokeLinecap="round" />
            <circle cx={-196} cy={225} r={12} fill={OUTLINE} />
          </g>
          <g transform={`rotate(${-armSwing * 8 + armWalk} 140 -60)`}>
            <line x1={138} y1={-70} x2={192} y2={215} stroke={HOODIE} strokeWidth={26} strokeLinecap="round" />
            <line x1={184} y1={192} x2={192} y2={215} stroke={TEAL} strokeWidth={26} strokeLinecap="round" />
            <circle cx={192} cy={215} r={12} fill={OUTLINE} />
          </g>
        </>
      )}

      {/* ===== v9: KAOS POLOS (default) — tanpa tudung, kantong, tali, logo, aksen ===== */}
      {outfit === "plain" ? (
        <>
          {/* lengan pendek: penutup bahu sewarna kaos */}
          <rect x={-178} y={-168} width={58} height={104} rx={24} fill={SHIRT} stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
          <rect x={120} y={-168} width={58} height={104} rx={24} fill={SHIRT} stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
          {/* badan kaos polos */}
          <rect x={-158} y={-170} width={316} height={440} rx={118} fill={SHIRT} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
          {/* hem bawah kaos: satu garis tipis, tanpa kantong/logo */}
          <path d="M -128 232 Q 0 248 128 232" stroke={SHIRT_DARK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
        </>
      ) : (
        <>
          {/* ===== v6: HOODIE HITAM oversized, aksen teal (opsi lama) ===== */}
          <path d="M -128 -150 Q -158 -252 -40 -268 Q 0 -274 40 -268 Q 158 -252 128 -150 Q 60 -186 0 -186 Q -60 -186 -128 -150 Z" fill={HOODIE} stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -96 -168 Q -110 -226 -40 -238 Q 0 -244 40 -238 Q 110 -226 96 -168 Q 50 -196 0 -196 Q -50 -196 -96 -168 Z" fill="#000000" stroke={TEAL} strokeWidth={4} strokeLinejoin="round" />
          <rect x={-158} y={-170} width={316} height={440} rx={118} fill={HOODIE} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
          <path d="M 60 -168 Q 150 -160 156 -60 Q 150 40 120 60 Q 138 -60 96 -150 Z" fill="#000000" opacity={0.55} strokeLinejoin="round" />
          <line x1={-28} y1={-148} x2={-34} y2={-58} stroke={TEAL} strokeWidth={9} strokeLinecap="round" />
          <line x1={28} y1={-148} x2={34} y2={-58} stroke={TEAL} strokeWidth={9} strokeLinecap="round" />
          <circle cx={-35} cy={-52} r={8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
          <circle cx={35} cy={-52} r={8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
          <text x={-96} y={-6} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontSize={46} fontWeight={900} fill={TEAL}>B</text>
          <path d="M -118 108 L 118 108 L 132 248 L -132 248 Z" fill="#1E1E1E" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -118 108 L -82 200 M 118 108 L 82 200" stroke={TEAL} strokeWidth={5} strokeLinecap="round" />
          <path d="M -118 108 L 118 108" stroke={TEAL} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          <path d="M -132 248 Q 0 268 132 248" stroke={TEAL} strokeWidth={7} fill="none" strokeLinecap="round" />
        </>
      )}

      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        {/* ===== RAMBUT PENDEK (v7) — samping/back PENDEK, tidak ada lagi
            helai panjang menjuntai sampai rahang/leher seperti v6. ===== */}
        <path
          d="M -196 -330 Q -214 -300 -206 -272 Q -202 -262 -196 -276 Q -192 -302 -186 -322 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />
        <path
          d="M 196 -330 Q 214 -300 206 -272 Q 202 -262 196 -276 Q 192 -302 186 -322 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />
        <path
          d="M -70 -220 Q -84 -240 -76 -258 Q -62 -244 -56 -222 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />
        <path
          d="M 70 -220 Q 84 -240 76 -258 Q 62 -244 56 -222 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round"
        />

        <circle cx={0} cy={-350} r={202} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />
        <path
          d="M -202 -358 A 202 202 0 0 1 202 -358
             Q 160 -428 90 -448 Q 0 -464 -90 -448 Q -160 -428 -202 -358 Z"
          fill={HAIR} stroke={HAIR} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
        />
        <path d="M -140 -438 Q -90 -462 -30 -466" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M -60 -452 Q 10 -466 80 -450" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 40 -444 Q 100 -452 150 -428" stroke={HAIR_LINE} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M -110 -452 Q -30 -472 70 -458 Q -20 -444 -110 -452 Z" fill="#333333" opacity={0.85} strokeLinejoin="round" />

        {/* PONI PENDEK RAPI (v7) */}
        <g transform={`translate(${hairSway} 0)`}>
          <path
            d="M -202 -352
               Q -180 -430 -110 -452 Q -20 -470 70 -452 Q 150 -438 196 -380
               Q 202 -362 188 -358 Q 170 -388 140 -396
               Q 60 -406 -40 -404 Q -120 -400 -160 -388
               Q -185 -380 -202 -352 Z"
            fill={HAIR} stroke={HAIR} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
          />
          <path d="M -90 -430 Q -40 -414 20 -414" stroke={HAIR_LINE} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 40 -428 Q 90 -420 130 -406" stroke={HAIR_LINE} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>

        {/* ===== v5: TOPI cap baseball hitam + logo B putih besar ===== */}
        {cap && (
          <g transform={`translate(${hairSway * 0.6} 0)`}>
            <path
              d="M -208 -352 A 208 208 0 0 1 208 -352
                 Q 176 -452 96 -500 Q 0 -524 -96 -500 Q -176 -452 -208 -352 Z"
              fill="#111111" stroke="#000000" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"
            />
            <path d="M -96 -500 Q -80 -470 -60 -442" stroke="#333333" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 96 -500 Q 80 -470 60 -442" stroke="#333333" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 0 -524 Q 0 -470 0 -442" stroke="#333333" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M -130 -470 Q -40 -508 60 -492 Q -30 -478 -130 -470 Z" fill="#2E2E2E" opacity={0.9} strokeLinejoin="round" />
            <circle cx={0} cy={-522} r={14} fill="#111111" stroke="#000000" strokeWidth={5} />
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
            <path
              d="M -222 -430 Q 0 -456 222 -430 Q 222 -404 0 -414 Q -222 -404 -222 -430 Z"
              fill="#111111" stroke="#000000" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"
            />
            <path d="M -200 -424 Q 0 -444 200 -424" stroke="#333333" strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )}
        {/* ===== v7: RAMBUT PENDEK RAPI di bawah topi ===== */}
        {cap && (
          <g transform={`translate(${hairSway} 0)`}>
            <path
              d="M -168 -404 Q -120 -418 -40 -414 Q 40 -410 118 -398 Q 140 -394 128 -386 Q 60 -398 -20 -398 Q -100 -398 -168 -404 Z"
              fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
            />
            <path
              d="M -194 -340 Q -206 -312 -200 -292 Q -196 -282 -190 -296 Q -186 -318 -180 -336 Z"
              fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
            />
            <path
              d="M 194 -340 Q 206 -312 200 -292 Q 196 -282 190 -296 Q 186 -318 180 -336 Z"
              fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
            />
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

        {/* mulut stickman */}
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
      </g>
    </g>
  );
};
