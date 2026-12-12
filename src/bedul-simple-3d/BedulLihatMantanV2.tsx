/**
 * BedulLihatMantanV2 — REVISI SKALA (v1 orang kegedean dari bangunan), 10,0 detik (300 frame @ 30fps, 1080x1920).
 * Bedul jalan DI TROTOAR pinggir rumah (kiri, dekat pagar rumah) — BUKAN
 * di tengah jalan. Ia melihat mantannya di jalanan bersama laki-laki lain.
 * Bedul: komponen locked BedulSimple (desainnya), tapi wajah dibuat
 * parametrik di sini (senyum -> kaget -> sedih) karena BedulSimple hanya
 * punya wajah senyum. Mantan + laki-laki lain: karakter baru gaya
 * stickman simple yang sama. Background 3D kampung reuse World3D dari
 * BedulSimple3D.tsx. Tanpa VO, tanpa audio, tanpa KDM/ZEUS.
 * Subtitle akhir: "Bedul melihat mantannya..." (mantannya = kuning).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { World3D } from "./BedulSimple3D";

const W = 1080;
const H = 1920;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smootherstep = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const seg = (frame: number, a: number, b: number) => smootherstep((frame - a) / (b - a));

const HEAD_C = "#FFF6E6";
const OUTLINE = "#0A0A0A";
const HAIR = "#0B0B0B";

/* ---------- BEDUL simple, wajah parametrik (senyum / kaget / sedih) ---------- */

export type BedulExpr = "smile" | "shock" | "sad";

type BedulExprProps = {
  expr?: BedulExpr;
  blink?: number;
  headTilt?: number;
  armSwing?: number;
  hairSway?: number;
  /** rotasi kaki kiri/kanan (derajat) untuk walk-cycle */
  legSwing?: number;
  /** 0..1 — senyum melebar */
  smile?: number;
};

const BedulExpr: React.FC<BedulExprProps> = ({
  expr = "smile",
  blink = 1,
  headTilt = 0,
  armSwing = 0,
  hairSway = 0,
  legSwing = 0,
  smile = 1,
}) => {
  const s = Math.max(0, Math.min(1, smile));
  const mouthHalf = 58 + s * 22;
  const mouthDip = 52 + s * 24;
  return (
    <g>
      {/* kaki: 2 garis hitam tipis, berputar di pinggul (walk-cycle) */}
      <g transform={`rotate(${legSwing} -72 250)`}>
        <line x1={-72} y1={250} x2={-72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${-legSwing} 72 250)`}>
        <line x1={72} y1={250} x2={72} y2={560} stroke={OUTLINE} strokeWidth={15} strokeLinecap="round" />
      </g>
      {/* lengan: garis tipis abu-abu + tangan titik hitam KECIL */}
      <g transform={`rotate(${armSwing * 8} -140 -60)`}>
        <line x1={-140} y1={-70} x2={-192} y2={220} stroke="#A8A8A8" strokeWidth={18} strokeLinecap="round" />
        <circle cx={-195} cy={227} r={12} fill={OUTLINE} />
      </g>
      <g transform={`rotate(${-armSwing * 8} 140 -60)`}>
        <line x1={140} y1={-70} x2={190} y2={212} stroke="#A8A8A8" strokeWidth={18} strokeLinecap="round" />
        <circle cx={193} cy={219} r={12} fill={OUTLINE} />
      </g>
      {/* badan: kapsul putih polos, 4 kancing */}
      <rect x={-155} y={-165} width={310} height={435} rx={115} fill="#F7F7F7" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 70 -163 Q 148 -154 152 -60 Q 146 40 116 60 Q 136 -60 96 -148 Z" fill="#000000" opacity={0.07} strokeLinejoin="round" />
      {[-55, 45, 145, 240].map((cy) => (
        <circle key={cy} cx={0} cy={cy} r={13} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
      ))}
      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        <circle cx={0} cy={-350} r={200} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />
        {/* rambut hitam, zigzag tidak beraturan */}
        <g transform={`translate(${hairSway} 0)`}>
          <path
            d="M -200 -400 A 200 200 0 0 1 200 -400 L 168 -378 L 132 -408 L 96 -376 L 58 -410 L 18 -368 L -22 -414 L -62 -374 L -102 -410 L -142 -380 L -176 -406 L -200 -400 Z"
            fill={HAIR}
            stroke={HAIR}
            strokeWidth={5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path d="M -140 -448 Q -90 -468 -30 -472" stroke="#2E2E2E" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M -60 -458 Q 10 -472 80 -456" stroke="#2E2E2E" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
        {/* alis */}
        {expr === "smile" && (
          <>
            <path d="M -150 -338 Q -95 -354 -40 -340" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M 40 -340 Q 95 -354 150 -338" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
          </>
        )}
        {expr === "shock" && (
          <>
            <path d="M -150 -352 Q -95 -368 -40 -352" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M 40 -352 Q 95 -368 150 -352" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
          </>
        )}
        {expr === "sad" && (
          <>
            <path d="M -150 -344 Q -95 -330 -40 -342" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M 40 -342 Q 95 -330 150 -344" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
          </>
        )}
        {/* mata */}
        {expr === "smile" &&
          [-88, 88].map((cx) => (
            <g key={cx} transform={`translate(${cx} -302) scale(1 ${Math.max(0.3, blink)}) translate(${-cx} 302)`}>
              <path d={`M ${cx - 42} -282 Q ${cx} -324 ${cx + 42} -282`} stroke={OUTLINE} strokeWidth={13} fill="none" strokeLinecap="round" />
            </g>
          ))}
        {expr === "shock" &&
          [-88, 88].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy={-322} rx={26} ry={34} fill={OUTLINE} />
              <circle cx={cx + 9} cy={-334} r={8} fill="#FFFFFF" />
            </g>
          ))}
        {expr === "sad" &&
          [-88, 88].map((cx) => (
            <g key={cx} transform={`translate(${cx} -302) scale(1 ${Math.max(0.3, blink)}) translate(${-cx} 302)`}>
              <path d={`M ${cx - 36} -306 Q ${cx} -282 ${cx + 36} -306`} stroke={OUTLINE} strokeWidth={12} fill="none" strokeLinecap="round" />
            </g>
          ))}
        {/* pipi merona (senyum saja) */}
        {expr === "smile" && (
          <>
            <ellipse cx={-142} cy={-252} rx={22} ry={14} fill="#F2A0A0" opacity={0.65} />
            <ellipse cx={142} cy={-252} rx={22} ry={14} fill="#F2A0A0" opacity={0.65} />
          </>
        )}
        {/* mulut */}
        {expr === "smile" && (
          <path d={`M ${-mouthHalf} -242 Q 0 ${-242 + mouthDip} ${mouthHalf} -242`} stroke={OUTLINE} strokeWidth={12} fill="none" strokeLinecap="round" />
        )}
        {expr === "shock" && <ellipse cx={0} cy={-232} rx={24} ry={32} fill={OUTLINE} />}
        {expr === "sad" && (
          <path d="M -52 -218 Q 0 -248 52 -218" stroke={OUTLINE} strokeWidth={12} fill="none" strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};

/* ---------- MANTAN: perempuan stickman, kemeja pink muda + rok ---------- */

type MantanProps = {
  expr?: "smile" | "neutral" | "surprised";
  blink?: number;
  headTilt?: number;
  legSwing?: number;
  armSwing?: number;
  hairSway?: number;
};

const Mantan: React.FC<MantanProps> = ({
  expr = "smile",
  blink = 1,
  headTilt = 0,
  legSwing = 0,
  armSwing = 0,
  hairSway = 0,
}) => {
  const BLOUSE = "#F7C8D8";
  const SKIRT = "#D89AA8";
  const SKIN = "#F2C79B";
  return (
    <g>
      {/* kaki + sepatu (di bawah rok) */}
      <g transform={`rotate(${legSwing} -60 400)`}>
        <line x1={-60} y1={400} x2={-60} y2={545} stroke="#3A2A1A" strokeWidth={14} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${-legSwing} 60 400)`}>
        <line x1={60} y1={400} x2={60} y2={545} stroke="#3A2A1A" strokeWidth={14} strokeLinecap="round" />
      </g>
      <ellipse cx={-62} cy={552} rx={30} ry={13} fill="#8A5A33" stroke={OUTLINE} strokeWidth={5} />
      <ellipse cx={62} cy={552} rx={30} ry={13} fill="#8A5A33" stroke={OUTLINE} strokeWidth={5} />
      {/* rok pink */}
      <path d="M -150 120 Q -160 260 -176 410 L 176 410 Q 160 260 150 120 Q 0 100 -150 120 Z" fill={SKIRT} stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      {/* kemeja pink muda */}
      <rect x={-150} y={-170} width={300} height={300} rx={110} fill={BLOUSE} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -42 -168 L 0 -128 L 42 -168" stroke={OUTLINE} strokeWidth={7} fill="none" strokeLinejoin="round" />
      {[-80, -20, 40].map((y) => (
        <circle key={y} cx={0} cy={y} r={7} fill="none" stroke={OUTLINE} strokeWidth={4} />
      ))}
      {/* lengan: kiri ayun jalan, kanan menjulur ke laki-laki (bergandengan) */}
      <g transform={`rotate(${armSwing * 10} -135 -60)`}>
        <line x1={-132} y1={-70} x2={-186} y2={210} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
        <circle cx={-190} cy={218} r={17} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
      </g>
      {/* lengan kanan menjulur ke bawah, bergandengan dengan laki-laki */}
      <g>
        <line x1={132} y1={-70} x2={152} y2={140} stroke={BLOUSE} strokeWidth={24} strokeLinecap="round" />
        <line x1={152} y1={140} x2={160} y2={200} stroke={SKIN} strokeWidth={20} strokeLinecap="round" />
        <circle cx={160} cy={208} r={16} fill={SKIN} stroke={OUTLINE} strokeWidth={4} />
      </g>
      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        {/* rambut panjang belakang sampai bahu */}
        <path d="M -205 -330 Q -235 -180 -215 -60 Q -200 -30 -185 -70 Q -195 -200 -180 -320 Z" fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        <path d="M 205 -330 Q 235 -180 215 -60 Q 200 -30 185 -70 Q 195 -200 180 -320 Z" fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={0} cy={-350} r={202} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />
        {/* poni menyamping — tepi bawah bergerigi (poni), bukan band datar */}
        <g transform={`translate(${hairSway} 0)`}>
          <path
            d="M -202 -352 Q -180 -445 -90 -465 Q 0 -478 100 -455 Q 175 -440 202 -375
               L 168 -372 L 138 -402 L 108 -368 L 72 -400 L 38 -366 L 0 -398
               L -38 -368 L -78 -402 L -118 -372 L -158 -400 L -202 -352 Z"
            fill={HAIR} stroke={HAIR} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
          />
        </g>
        <path d="M -200 -340 Q -212 -300 -202 -268 Q -194 -258 -190 -282 Q -188 -312 -184 -334 Z" fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        <path d="M 200 -340 Q 212 -300 202 -268 Q 194 -258 190 -282 Q 188 -312 184 -334 Z" fill={HAIR} stroke={HAIR} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        {/* alis tipis */}
        {([-1, 1] as const).map((s) => (
          <path key={s} d={`M ${s * 128} -392 Q ${s * 88} -404 ${s * 48} -392`} stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
        ))}
        {/* mata */}
        {expr === "smile" &&
          [-88, 88].map((cx) => (
            <path key={cx} d={`M ${cx - 32} -330 Q ${cx} -362 ${cx + 32} -330`} stroke={OUTLINE} strokeWidth={11} fill="none" strokeLinecap="round" />
          ))}
        {expr !== "smile" &&
          [-88, 88].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy={-338} rx={30} ry={34 * Math.max(0.08, blink)} fill={OUTLINE} />
              <circle cx={cx + 10} cy={-350} r={8} fill="#FFFFFF" opacity={blink > 0.5 ? 0.9 : 0} />
            </g>
          ))}
        <ellipse cx={-138} cy={-278} rx={26} ry={15} fill="#F2A0A0" opacity={expr === "smile" ? 0.7 : 0} />
        <ellipse cx={138} cy={-278} rx={26} ry={15} fill="#F2A0A0" opacity={expr === "smile" ? 0.7 : 0} />
        {expr === "surprised" && <ellipse cx={0} cy={-238} rx={24} ry={32} fill={OUTLINE} />}
        {expr === "neutral" && (
          <path d="M -30 -252 Q 0 -242 30 -252" stroke={OUTLINE} strokeWidth={10} fill="none" strokeLinecap="round" />
        )}
        {expr === "smile" && (
          <path d="M -58 -264 Q 0 -204 58 -264" stroke={OUTLINE} strokeWidth={11} fill="none" strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};

/* ---------- LAKI-LAKI LAIN: lebih tinggi, kaos gelap, rambut pendek rapi ---------- */

type MaleProps = {
  expr?: "smile" | "neutral";
  blink?: number;
  headTilt?: number;
  legSwing?: number;
  armSwing?: number;
};

const MaleOther: React.FC<MaleProps> = ({
  expr = "smile",
  blink = 1,
  headTilt = 0,
  legSwing = 0,
  armSwing = 0,
}) => {
  const SHIRT = "#2E3A55";
  return (
    <g>
      {/* kaki celana gelap */}
      <g transform={`rotate(${legSwing} -72 250)`}>
        <line x1={-72} y1={250} x2={-72} y2={560} stroke="#1E2436" strokeWidth={22} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${-legSwing} 72 250)`}>
        <line x1={72} y1={250} x2={72} y2={560} stroke="#1E2436" strokeWidth={22} strokeLinecap="round" />
      </g>
      <ellipse cx={-72} cy={560} rx={30} ry={13} fill="#111111" stroke={OUTLINE} strokeWidth={4} />
      <ellipse cx={72} cy={560} rx={30} ry={13} fill="#111111" stroke={OUTLINE} strokeWidth={4} />
      {/* lengan: kanan ayun jalan, kiri menjulur ke mantan (bergandengan) */}
      <g transform={`rotate(${-armSwing * 8} 140 -60)`}>
        <line x1={140} y1={-70} x2={190} y2={212} stroke={SHIRT} strokeWidth={24} strokeLinecap="round" />
        <circle cx={193} cy={219} r={14} fill="#F2C79B" stroke={OUTLINE} strokeWidth={4} />
      </g>
      <g>
        <line x1={-140} y1={-70} x2={-152} y2={140} stroke={SHIRT} strokeWidth={24} strokeLinecap="round" />
        <line x1={-152} y1={140} x2={-160} y2={200} stroke="#F2C79B" strokeWidth={20} strokeLinecap="round" />
        <circle cx={-160} cy={208} r={15} fill="#F2C79B" stroke={OUTLINE} strokeWidth={4} />
      </g>
      {/* badan: kapsul kaos gelap */}
      <rect x={-155} y={-165} width={310} height={435} rx={115} fill={SHIRT} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -155 40 L 155 40" stroke="#46587A" strokeWidth={5} opacity={0.8} />
      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -350)`}>
        <circle cx={0} cy={-350} r={200} fill={HEAD_C} stroke={OUTLINE} strokeWidth={13} />
        {/* rambut pendek rapi: topi rambut tipis, tepi lurus */}
        <path
          d="M -200 -400 A 200 200 0 0 1 200 -400 L 200 -420 L 170 -440 L 120 -452 L 40 -458 L -60 -456 L -140 -442 L -196 -420 Z"
          fill={HAIR}
          stroke={HAIR}
          strokeWidth={5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d="M -200 -398 L -168 -392 L -120 -398 L -60 -390 L 0 -396 L 70 -390 L 130 -398 L 200 -398" stroke={HAIR} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* alis */}
        <path d="M -150 -338 Q -95 -350 -40 -338" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M 40 -338 Q 95 -350 150 -338" stroke={OUTLINE} strokeWidth={9} fill="none" strokeLinecap="round" />
        {/* mata bulat */}
        {[-88, 88].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={-322} rx={28} ry={32 * Math.max(0.08, blink)} fill={OUTLINE} />
            <circle cx={cx + 10} cy={-334} r={8} fill="#FFFFFF" opacity={blink > 0.5 ? 0.9 : 0} />
          </g>
        ))}
        {/* mulut */}
        {expr === "smile" && (
          <path d="M -58 -258 Q 0 -206 58 -258" stroke={OUTLINE} strokeWidth={11} fill="none" strokeLinecap="round" />
        )}
        {expr === "neutral" && (
          <path d="M -30 -248 Q 0 -240 30 -248" stroke={OUTLINE} strokeWidth={10} fill="none" strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};

/* ---------- KOMPOSISI UTAMA ---------- */

export const BedulLihatMantanV2: React.FC = () => {
  const frame = useCurrentFrame();
  const blinkB = (() => {
    const centers = [45, 150, 255];
    let b = 1;
    for (const c of centers) {
      const d = frame - c;
      if (d >= -4 && d < 4) {
        b = Math.min(b, d < 0 ? lerp(1, 0.12, smootherstep((d + 4) / 4)) : lerp(0.12, 1, smootherstep(d / 4)));
      }
    }
    return b;
  })();

  /* ----- posisi X ----- */
  // Bedul: TROTOAR KIRI dekat rumah (bukan tengah jalan), 180 -> 260,
  // lalu BERHENTI di 260. Skala 0.62, kaki menapak ~y 1330 (strip trotoar).
  const bedulX = frame < 75 ? lerp(180, 260, seg(frame, 0, 75)) : 260;
  const bedulBaseY = 1310; // kaki ~1500 (trotoar bawah), skala dikecilkan
  const bedulScale = 0.34; // v1 0.62 -> orang ~690px, LEBIH TINGGI dari rumah. v2 ~380px
  // Pasangan: TROTOAR SEBERANG (kanan), dari jauh dekat horizon menuju
  // kamera — masuk dari kanan (frame 60), lewat di depan pandangan Bedul,
  // lalu MENJAUH + MENGECIL dan keluar kanan (frame 300). TIDAK PERNAH
  // menyentuh x Bedul dan tidak parkir besar di pojok frame.
  // titik tengah pasangan: 1150 -> 640 (60-150) -> 790 (150-220) -> 1150 (220-300)
  const coupleMid =
    frame < 60
      ? 1150
      : frame < 150
        ? lerp(1150, 640, seg(frame, 60, 150))
        : frame < 220
          ? lerp(640, 790, seg(frame, 150, 220))
          : lerp(790, 1150, seg(frame, 220, 300));
  // makin dekat kamera makin besar (0.45 -> 0.8), lalu menjauh mengecil (0.8 -> 0.5)
  const coupleScale =
    frame < 220 ? lerp(0.25, 0.46, seg(frame, 60, 220)) : lerp(0.46, 0.28, seg(frame, 220, 300));
  const coupleBaseY = lerp(1020, 1300, seg(frame, 60, 300)); // kaki pasangan ~1160-1430

  /* ----- fase ----- */
  const bedulWalking = frame < 78;
  const noticing = frame >= 75 && frame < 120;
  const shocked = frame >= 120 && frame < 150;
  const sad = frame >= 150;

  /* ----- walk-cycle ----- */
  const walkPhaseB = frame * 0.32;
  const walkPhaseC = (frame - 60) * 0.32;
  const legB = bedulWalking ? Math.sin(walkPhaseB) * 14 : 0;
  const legC = frame >= 60 ? Math.sin(walkPhaseC) * 14 : 0;
  const bobB = bedulWalking ? Math.abs(Math.sin(walkPhaseB)) * -9 : 0;
  const bobC = frame >= 60 ? Math.abs(Math.sin(walkPhaseC)) * -9 : 0;

  /* ----- ekspresi Bedul ----- */
  const bedulExpr: BedulExpr = shocked ? "shock" : sad ? "sad" : "smile";
  // Bedul menoleh mengikuti pasangan ke kanan-bawah (tidak flip badan)
  const bedulHeadTilt = noticing ? 4 : shocked ? -4 : sad ? 13 : -2;
  const bedulSmile = sad ? 0.15 : shocked ? 0.3 : lerp(0.7, 1, seg(frame, 0, 60));
  const bedulScaleY = sad ? 0.97 : 1;

  /* ----- hati pecah di atas Bedul (180-215, pelan) ----- */
  const heartIn = seg(frame, 180, 192);
  const heartOut = seg(frame, 200, 215);
  const heartOp = heartIn * (1 - heartOut);
  const heartSplit = seg(frame, 196, 212) * 16;

  /* ----- kamera 2D: push-in akhir ke wajah Bedul (kiri) ----- */
  const camT = seg(frame, 240, 300);
  const camScale = lerp(1.0, 1.12, camT);
  const camCX = lerp(540, 260, camT);
  const camCY = lerp(1050, 1150, camT); // kepala Bedul v2 di y~1190
  const subOp = seg(frame, 240, 258);

  return (
    <AbsoluteFill style={{ background: "#F2A96B" }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <World3D frame={frame} houseScale={1.5} fov={42} camZ0={11} camZ1={7} camY={1.6} fogFar={45} />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(60,20,0,0.18) 100%)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <g transform={`translate(${camCX} ${camCY}) scale(${camScale}) translate(${-camCX} ${-camCY})`}>
            {/* bayangan Bedul di trotoar kiri */}
            <ellipse cx={bedulX} cy={1502} rx={70} ry={10} fill="#000000" opacity={0.22} />
            {/* ===== BEDUL (trotoar kiri, dekat rumah) ===== */}
            <g transform={`translate(${bedulX} ${bedulBaseY + bobB}) scale(${bedulScale} ${bedulScale * bedulScaleY})`}>
              <BedulExpr
                expr={bedulExpr}
                blink={blinkB}
                headTilt={bedulHeadTilt}
                armSwing={bedulWalking ? Math.sin(walkPhaseB) * 0.14 : 0.05}
                hairSway={Math.sin(frame * 0.06) * 2}
                legSwing={legB}
                smile={bedulSmile}
              />
            </g>

            {/* ===== PASANGAN (mantan + laki-laki lain, bergandengan, trotoar seberang) ===== */}
            <g transform={`translate(${coupleMid} ${coupleBaseY + bobC}) scale(${coupleScale})`} opacity={frame < 60 ? 0 : 1}>
              {/* bayangan pasangan */}
              <ellipse cx={0} cy={470} rx={260} ry={22} fill="#000000" opacity={0.18} />
              <g transform="translate(-165 0)">
                <Mantan
                  expr={frame < 150 ? "smile" : "neutral"}
                  blink={blinkB}
                  headTilt={-2}
                  legSwing={legC}
                  armSwing={Math.sin(walkPhaseC) * 0.12}
                  hairSway={Math.sin(frame * 0.06 + 1) * 2}
                />
              </g>
              <g transform="translate(165 0)">
                <MaleOther
                  expr="smile"
                  blink={blinkB}
                  headTilt={-2}
                  legSwing={legC}
                  armSwing={Math.sin(walkPhaseC + 1.4) * 0.12}
                />
              </g>
              {/* tangan bergandengan di tengah pasangan */}
              <circle cx={0} cy={218} r={20} fill="#F2C79B" stroke={OUTLINE} strokeWidth={5} />
              <circle cx={0} cy={218} r={20} fill="none" stroke="#E87A6B" strokeWidth={3} opacity={0.6} />
            </g>

            {/* hati pecah di atas Bedul */}
            {heartOp > 0 && (
              <g opacity={heartOp} transform={`translate(260 ${950 - (frame - 180) * 0.4})`}>
                <g transform={`translate(${-heartSplit} 0)`}>
                  <path d="M 0 26 C -34 -6 -58 -22 -34 -44 C -18 -56 0 -44 0 -32 L 0 26 Z" fill="#E87A6B" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
                </g>
                <g transform={`translate(${heartSplit} 0)`}>
                  <path d="M 0 26 C 34 -6 58 -22 34 -44 C 18 -56 0 -44 0 -32 L 0 26 Z" fill="#E87A6B" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
                </g>
                <path d="M 0 -32 L -8 -10 L 4 4 L -4 20" stroke={OUTLINE} strokeWidth={4} fill="none" strokeLinecap="round" opacity={heartSplit > 2 ? 1 : 0} />
              </g>
            )}

            {/* subtitle akhir */}
            <g opacity={subOp}>
              <text x={540} y={1780} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontSize={44} fontWeight={900} fill="#FFFFFF" stroke="#111111" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
                <tspan>Bedul melihat </tspan>
                <tspan fill="#FFD93B">mantannya</tspan>
                <tspan>...</tspan>
              </text>
            </g>
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
