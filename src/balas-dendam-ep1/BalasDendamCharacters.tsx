/**
 * BALAS DENDAM MANTAN TUNANGAN — Sistem karakter "Cinematic C-drama"
 * (BARU 12 Des 2026, khusus seri ini — JANGAN pakai sistem visual Drama Otak:
 *  kartun flat outline tebal + wajah simpel. Sistem ini beda total.)
 * -------------------------------------------------------------------------------
 * Proporsi REALISTIS (bukan chibi/bean): kepala oval + rahang, mata detail
 * (iris + pupil + highlight + lipatan kelopak), alis berbentuk, hidung ada
 * shading, bibir dua warna, shading pipi/rahang/leher, rambut berlapis
 * (massa + strand + kilau). Outline tipis (2.5-3.5px), bukan 5px.
 * viewBox 0 0 360 640, waist-up. Kepala: cy ~150, mata cy ~158, mulut y ~222.
 * -------------------------------------------------------------------------------
 * RANI  — rambut hitam panjang bergelombang sebahu, blouse kuning mustard
 *         elegan (#D9A441), kulit sawo matang (#C98A5B).
 * DIMAS — setelan JAS charcoal (#2B2B30) + kemeja putih + dasi burgundy,
 *         rambut hitam pendek rapi belah samping.
 * MAYA  — bob hitam bervolume, kacamata frame tipis, blouse hijau mint.
 * LARAS — rambut hitam panjang bergelombang, dress merah marun (#8E2F3C),
 *         kalung emas tipis.
 * -------------------------------------------------------------------------------
 * EKSPRESI: satu baris parameter di EXPR_PARAMS (seperti Drama Otak, tapi
 * ditala ulang untuk geometri wajah ini). Morph antar emosi: exprFrom +
 * exprMix (0..1, ~18 frame, ease Premium) — bukan ganti mendadak.
 * Ekspresi: neutral | listen | sad | concern | plead | firm | resigned
 *          | doubt | shock | smug | cold.
 * `speaking` = mulut animasi buka-tutup. `tear` = air mata (dua tetes).
 */
import React from "react";

export type BDWho = "rani" | "dimas" | "maya" | "laras";
export type BDExpr =
  | "sad"
  | "concern"
  | "plead"
  | "neutral"
  | "firm"
  | "listen"
  | "resigned"
  | "doubt"
  | "shock"
  | "smug"
  | "cold";

export const BD_DESIGN: Record<
  BDWho,
  { skin: string; hair: string; top: string; note: string }
> = {
  rani: {
    skin: "#C98A5B",
    hair: "#221C18",
    top: "#D9A441",
    note: "Rambut hitam panjang bergelombang, blouse kuning mustard elegan.",
  },
  dimas: {
    skin: "#C98A5B",
    hair: "#221C18",
    top: "#2B2B30",
    note: "Setelan jas charcoal + kemeja putih + dasi burgundy, rambut pendek rapi.",
  },
  maya: {
    skin: "#C98A5B",
    hair: "#221C18",
    top: "#7FC8A9",
    note: "Bob hitam bervolume, kacamata frame tipis, blouse hijau mint.",
  },
  laras: {
    skin: "#C98A5B",
    hair: "#221C18",
    top: "#8E2F3C",
    note: "Rambut hitam panjang bergelombang, dress merah marun, kalung emas.",
  },
};

const INK = "#26211C";
const SKIN = "#C98A5B";
const SKIN_SHADOW = "rgba(120,70,40,0.16)";
const IRIS = "#4A3226";

type Brow = [number, number, number, number]; // [outerX, outerY, innerX, innerY]
type MouthParams = { y: number; curve: number; open: number; w: number };
type EyeParams = { rx: number; ry: number; dy: number; lidBulge: number; shine: number };
type ExprParams = {
  browL: Brow;
  browR: Brow;
  eye: EyeParams;
  mouth: MouthParams;
  tilt: number;
  headDrop: number;
  slump: number;
  blush: number;
};

/** Geometri wajah baru: mata cy 158 (kiri cx 143, kanan cx 217), mulut y 222.
 *  Alis: [outer, inner] — inner = dekat hidung (x 164 kiri / 196 kanan). */
const EXPR_PARAMS: Record<BDExpr, ExprParams> = {
  neutral: {
    browL: [122, 128, 164, 124], browR: [196, 124, 238, 128],
    eye: { rx: 7.5, ry: 11, dy: 0, lidBulge: -2, shine: 2.2 },
    mouth: { y: 222, curve: 3, open: 0, w: 22 },
    tilt: 0, headDrop: 0, slump: 0, blush: 0,
  },
  listen: {
    browL: [122, 128, 164, 124], browR: [196, 124, 238, 128],
    eye: { rx: 7.5, ry: 11, dy: 0, lidBulge: -2, shine: 2.2 },
    mouth: { y: 222, curve: 2, open: 0, w: 20 },
    tilt: 1.5, headDrop: 0, slump: 0, blush: 0,
  },
  sad: {
    browL: [122, 130, 164, 116], browR: [196, 116, 238, 130],
    eye: { rx: 7, ry: 10, dy: 1, lidBulge: 2, shine: 3 },
    mouth: { y: 224, curve: -14, open: 0, w: 26 },
    tilt: -3, headDrop: 4, slump: 4, blush: 0.3,
  },
  concern: {
    browL: [122, 130, 164, 120], browR: [196, 120, 238, 130],
    eye: { rx: 7.5, ry: 11, dy: 0, lidBulge: -1, shine: 2.2 },
    mouth: { y: 221, curve: -3, open: 0, w: 18 },
    tilt: 2, headDrop: 0, slump: 0, blush: 0,
  },
  plead: {
    browL: [122, 118, 164, 110], browR: [196, 110, 238, 118],
    eye: { rx: 8.5, ry: 13, dy: 0, lidBulge: -5, shine: 3.5 },
    mouth: { y: 222, curve: 2, open: 7, w: 18 },
    tilt: 2, headDrop: -1, slump: 0, blush: 0.25,
  },
  firm: {
    browL: [122, 126, 164, 134], browR: [196, 134, 238, 126],
    eye: { rx: 7.5, ry: 8, dy: 0, lidBulge: 3, shine: 2.2 },
    mouth: { y: 220, curve: -4, open: 0, w: 22 },
    tilt: 0, headDrop: -2, slump: 0, blush: 0,
  },
  resigned: {
    browL: [122, 130, 164, 122], browR: [196, 122, 238, 130],
    eye: { rx: 7, ry: 8, dy: 2, lidBulge: 6, shine: 2.2 },
    mouth: { y: 222, curve: -6, open: 0, w: 15 },
    tilt: -5, headDrop: 7, slump: 6, blush: 0.1,
  },
  doubt: {
    browL: [122, 130, 164, 116], browR: [196, 126, 238, 128],
    eye: { rx: 7.5, ry: 10, dy: 0, lidBulge: 1, shine: 2.2 },
    mouth: { y: 221, curve: -3, open: 0, w: 17 },
    tilt: -2, headDrop: 3, slump: 2, blush: 0,
  },
  shock: {
    browL: [122, 116, 164, 108], browR: [196, 108, 238, 116],
    eye: { rx: 8.5, ry: 13, dy: 0, lidBulge: -5, shine: 3.5 },
    mouth: { y: 222, curve: 0, open: 10, w: 20 },
    tilt: 0, headDrop: -2, slump: 0, blush: 0.12,
  },
  smug: {
    browL: [122, 120, 164, 116], browR: [196, 126, 238, 124],
    eye: { rx: 7.5, ry: 9, dy: 0, lidBulge: 2, shine: 2.2 },
    mouth: { y: 222, curve: 7, open: 0, w: 24 },
    tilt: 2, headDrop: -1, slump: 0, blush: 0,
  },
  cold: {
    browL: [122, 126, 164, 124], browR: [196, 124, 238, 126],
    eye: { rx: 7.5, ry: 10, dy: 0, lidBulge: 1, shine: 2.2 },
    mouth: { y: 222, curve: 4, open: 0, w: 16 },
    tilt: 1, headDrop: 0, slump: 0, blush: 0,
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpBrow = (a: Brow, b: Brow, t: number): Brow => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
  lerp(a[3], b[3], t),
];
const mixParams = (from: ExprParams, to: ExprParams, t: number): ExprParams => ({
  browL: lerpBrow(from.browL, to.browL, t),
  browR: lerpBrow(from.browR, to.browR, t),
  eye: {
    rx: lerp(from.eye.rx, to.eye.rx, t),
    ry: lerp(from.eye.ry, to.eye.ry, t),
    dy: lerp(from.eye.dy, to.eye.dy, t),
    lidBulge: lerp(from.eye.lidBulge, to.eye.lidBulge, t),
    shine: lerp(from.eye.shine, to.eye.shine, t),
  },
  mouth: {
    y: lerp(from.mouth.y, to.mouth.y, t),
    curve: lerp(from.mouth.curve, to.mouth.curve, t),
    open: lerp(from.mouth.open, to.mouth.open, t),
    w: lerp(from.mouth.w, to.mouth.w, t),
  },
  tilt: lerp(from.tilt, to.tilt, t),
  headDrop: lerp(from.headDrop, to.headDrop, t),
  slump: lerp(from.slump, to.slump, t),
  blush: lerp(from.blush, to.blush, t),
});

/** Bibir dua warna: garis bibir atas + isi bibir bawah. Saat bicara, mulut
 *  membuka (elips). Saat sedih, bibir bergetar halus. */
const Mouth: React.FC<{
  m: MouthParams;
  speaking: boolean;
  frame: number;
  tremble: boolean;
}> = ({ m, speaking, frame, tremble }) => {
  if (speaking) {
    const ry = 3.5 + 7 * Math.abs(Math.sin(frame * 0.5));
    return (
      <ellipse cx={180} cy={m.y} rx={11} ry={ry} fill="#6E2F26" stroke={INK} strokeWidth={2.5} />
    );
  }
  const curve = tremble ? m.curve + Math.sin(frame * 0.9) * 1.4 : m.curve;
  if (m.open > 0.6) {
    return (
      <ellipse cx={180} cy={m.y} rx={m.w / 2} ry={m.open} fill="#6E2F26" stroke={INK} strokeWidth={2.5} />
    );
  }
  return (
    <g>
      {/* isi bibir bawah */}
      <path
        d={`M${180 - m.w / 2},${m.y} Q180,${m.y + curve + 9} ${180 + m.w / 2},${m.y} Q180,${m.y + curve + 1} ${180 - m.w / 2},${m.y}`}
        fill="#C97B63"
        stroke={INK}
        strokeWidth={2}
      />
      {/* garis bibir atas */}
      <path
        d={`M${180 - m.w / 2},${m.y} Q180,${m.y + curve} ${180 + m.w / 2},${m.y}`}
        fill="none"
        stroke="#8A3B32"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </g>
  );
};

/** RAMBUT BELAKANG — satu massa padat per tokoh (tanpa celah). PUNCAK DI
 *  ATAS dahi (y~52, di atas puncak wajah y66) supaya tidak ada "kubah
 *  kulit" di atas rambut. Sisi sedikit lebih lebar dari wajah. */
const HairBack: React.FC<{ who: BDWho }> = ({ who }) => {
  const H = "#221C18";
  if (who === "rani") {
    return <path d="M88,640 C84,300 92,110 180,58 C268,110 276,300 272,640 Z" fill={H} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  }
  if (who === "dimas") {
    return <path d="M96,210 Q92,70 180,58 Q268,70 264,210 Q240,120 180,118 Q120,120 96,210 Z" fill={H} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  }
  if (who === "laras") {
    return <path d="M80,640 C72,360 84,105 180,58 C276,105 288,360 280,640 Q264,624 250,640 Q236,624 222,640 L138,640 Q124,624 110,640 Q96,624 80,640 Z" fill={H} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  }
  /* maya — bob bervolume sampai rahang */
  return (
    <path d="M84,344 C78,150 92,105 180,58 C268,105 282,150 276,344 Q276,352 264,352 L96,352 Q84,352 84,344 Z" fill={H} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  );
};

/** RAMBUT DEPAN — topi (cap) + jambul samping, BUKAN bingkai "U".
 *  Cap: tepi bawah = garis rambut, y~112 di tengah (tepat di atas alis
 *  y124) dan y~158 di pelipis — dahi tetap kelihatan, tidak menutupi mata.
 *  Jambul samping: helaian sempit menempel di sisi wajah. Kilau tipis di
 *  atas. TIDAK ada garis helaian panjang vertikal (kelihatan seperti kawat). */
const HairFront: React.FC<{ who: BDWho }> = ({ who }) => {
  const H = "#221C18";
  const cap = (
    <path
      d="M102,158 Q96,70 180,60 Q264,70 258,158 Q236,118 180,112 Q124,118 102,158 Z"
      fill={H}
      stroke={INK}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  );
  const shine = (
    <path d="M150,78 Q180,66 215,76" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={5} strokeLinecap="round" />
  );
  if (who === "dimas") {
    return (
      <g>
        <path
          d="M100,170 Q94,72 180,58 Q266,72 260,170 Q240,122 180,118 Q120,122 100,170 Z"
          fill={H}
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* belah samping + tekstur */}
        <path d="M150,84 Q180,76 220,82" fill="none" stroke="#3A2F28" strokeWidth={2.5} strokeLinecap="round" />
        <path d="M130,104 Q150,88 175,84" fill="none" stroke="#3A2F28" strokeWidth={2} strokeLinecap="round" />
        <path d="M200,86 Q220,92 232,104" fill="none" stroke="#3A2F28" strokeWidth={2} strokeLinecap="round" />
        <path d="M150,74 Q180,64 212,72" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={4} strokeLinecap="round" />
        {/* jambang tipis */}
        <path d="M100,170 Q98,190 102,208" fill="none" stroke={H} strokeWidth={5} strokeLinecap="round" />
        <path d="M260,170 Q262,190 258,208" fill="none" stroke={H} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }
  if (who === "laras") {
    return (
      <g>
        {cap}
        <path d="M104,150 Q94,300 104,540 Q106,556 120,556 Q130,546 128,520 Q118,320 126,160 Z" fill={H} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M256,150 Q266,300 256,540 Q254,556 240,556 Q230,546 232,520 Q242,320 234,160 Z" fill={H} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        {shine}
      </g>
    );
  }
  if (who === "maya") {
    return (
      <g>
        {cap}
        <path d="M104,150 Q96,240 100,330 Q102,344 116,344 Q126,336 124,318 Q116,240 126,160 Z" fill={H} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M256,150 Q264,240 260,330 Q258,344 244,344 Q234,336 236,318 Q244,240 234,160 Z" fill={H} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        {shine}
      </g>
    );
  }
  /* rani — jambul panjang sampai dada */
  return (
    <g>
      {cap}
      <path d="M104,150 Q96,280 102,460 Q104,480 118,480 Q128,470 126,440 Q118,300 126,160 Z" fill={H} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M256,150 Q264,280 258,460 Q256,480 242,480 Q232,470 234,440 Q242,300 234,160 Z" fill={H} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {shine}
    </g>
  );
};

/** TORSO — bahu + busana elegan per tokoh. */
const Torso: React.FC<{ who: BDWho; frame: number; slump: number }> = ({
  who,
  frame,
  slump,
}) => {
  const top = BD_DESIGN[who].top;
  const sway = Math.sin(frame / 23) * 1.5;
  return (
    <g transform={`translate(${sway} ${slump})`}>
      {/* leher + bayangan bawah dagu */}
      <rect x={164} y={248} width={32} height={58} fill={SKIN} stroke={INK} strokeWidth={2.5} />
      <ellipse cx={180} cy={252} rx={26} ry={8} fill={SKIN_SHADOW} />
      {/* badan */}
      <path d="M58,640 L68,400 Q72,320 140,305 L220,305 Q288,320 292,400 L302,640 Z" fill={top} stroke={INK} strokeWidth={3} />
      {who === "dimas" ? (
        <>
          {/* kemeja putih + dasi burgundy di balik jas */}
          <path d="M152,308 L208,308 L180,420 Z" fill="#F5F2EA" stroke={INK} strokeWidth={2.5} />
          <path d="M172,312 L188,312 L184,352 L180,420 L176,352 Z" fill="#7A2E3A" stroke={INK} strokeWidth={2} />
          <path d="M176,312 L184,312 L182,326 L178,326 Z" fill="#7A2E3A" stroke={INK} strokeWidth={1.5} />
          {/* kerah jas */}
          <path d="M140,305 L168,340 L152,308 Z" fill="#1E1E24" stroke={INK} strokeWidth={2} />
          <path d="M220,305 L192,340 L208,308 Z" fill="#1E1E24" stroke={INK} strokeWidth={2} />
          {/* saku + saputangan terlipat (bukan kotak putih polos) */}
          <path d="M222,378 L256,378 L256,392 L222,392 Z" fill="#2B2B30" stroke={INK} strokeWidth={2} />
          <path d="M228,378 L240,366 L252,378 Z" fill="#F5F2EA" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        </>
      ) : who === "laras" ? (
        <>
          {/* dress: kerah V + kalung emas */}
          <path d="M148,308 L180,360 L212,308" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
          <path d="M156,312 Q180,344 204,312" fill="none" stroke="#D9A441" strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={180} cy={342} r={5} fill="#D9A441" stroke={INK} strokeWidth={1.5} />
          {/* lipatan dress */}
          <path d="M120,420 Q140,520 132,640" fill="none" stroke="rgba(38,33,28,0.25)" strokeWidth={2} />
          <path d="M240,420 Q220,520 228,640" fill="none" stroke="rgba(38,33,28,0.25)" strokeWidth={2} />
        </>
      ) : (
        <>
          {/* blouse: kerah + kancing */}
          <path d="M160,305 L180,326 L200,305" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
          <line x1={180} y1={326} x2={180} y2={420} stroke="rgba(38,33,28,0.35)" strokeWidth={2} />
          <circle cx={180} cy={360} r={3.5} fill={INK} />
          <circle cx={180} cy={392} r={3.5} fill={INK} />
        </>
      )}
      {/* lengan */}
      <rect x={50} y={330} width={36} height={310} rx={18} fill={top} stroke={INK} strokeWidth={3} transform="rotate(6 68 330)" />
      <rect x={274} y={330} width={36} height={310} rx={18} fill={top} stroke={INK} strokeWidth={3} transform="rotate(-6 292 330)" />
    </g>
  );
};

export const BDCharacter: React.FC<{
  who: BDWho;
  expr: BDExpr;
  speaking?: boolean;
  frame: number;
  tear?: boolean;
  blinkPhase?: number;
  exprFrom?: BDExpr;
  exprMix?: number;
}> = ({
  who,
  expr,
  speaking = false,
  frame,
  tear = false,
  blinkPhase = 0,
  exprFrom,
  exprMix = 1,
}) => {
  const p = mixParams(EXPR_PARAMS[exprFrom ?? expr], EXPR_PARAMS[expr], exprMix);
  /* Nafas halus + goyang — adegan harus TERUS bergerak (pixel-diff >2). */
  const breathe = Math.sin(frame / 19) * 3;
  const swayX = Math.sin(frame / 23) * 1.5;
  const talkBob = speaking ? Math.sin(frame / 6) * 1.2 : 0;
  /* Air mata: satu tetes jatuh (mata kiri) + satu butir menggantung (kanan). */
  const tearCycle = expr === "resigned" ? 150 : 75;
  const tearT = (frame % tearCycle) / tearCycle;
  const tearT2 = ((frame + Math.floor(tearCycle / 2)) % tearCycle) / tearCycle;
  /* Kedip: tiap ~4 dtk, mata menutup 6 frame. */
  const bf = (frame + blinkPhase) % 120;
  const blink = bf < 6 ? (bf < 3 ? 1 - (bf / 3) * 0.9 : 0.1 + ((bf - 3) / 3) * 0.9) : 1;
  const headT = `rotate(${p.tilt} 180 260) translate(0 ${p.headDrop})`;
  const eyeCy = 158 + p.eye.dy;
  return (
    <svg
      viewBox="0 0 360 640"
      width={360}
      height={640}
      style={{ display: "block", transform: `translate(${swayX}px, ${breathe + talkBob}px)` }}
    >
      <g transform={headT}>
        <HairBack who={who} />
      </g>
      <Torso who={who} frame={frame} slump={p.slump} />
      <g transform={headT}>
        {/* telinga */}
        <circle cx={102} cy={168} r={11} fill={SKIN} stroke={INK} strokeWidth={2.5} />
        <path d="M102,162 Q108,168 102,174" fill="none" stroke="#8A5A34" strokeWidth={2} strokeLinecap="round" />
        <circle cx={258} cy={168} r={11} fill={SKIN} stroke={INK} strokeWidth={2.5} />
        <path d="M258,162 Q252,168 258,174" fill="none" stroke="#8A5A34" strokeWidth={2} strokeLinecap="round" />
        {/* wajah — oval + rahang, outline tipis */}
        <path
          d="M180,66 C232,66 258,104 258,150 C258,196 240,232 212,248 C196,257 164,257 148,248 C120,232 102,196 102,150 C102,104 128,66 180,66 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={3}
        />
        {/* shading pipi + rahang */}
        <ellipse cx={126} cy={196} rx={13} ry={7} fill={SKIN_SHADOW} />
        <ellipse cx={234} cy={196} rx={13} ry={7} fill={SKIN_SHADOW} />
        <path d="M150,244 Q180,254 210,244" fill="none" stroke={SKIN_SHADOW} strokeWidth={3} strokeLinecap="round" />
        {/* rambut depan */}
        <HairFront who={who} />
        {/* alis — garis tebal ujung runcing */}
        <line x1={p.browL[0]} y1={p.browL[1]} x2={p.browL[2]} y2={p.browL[3]} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        <line x1={p.browR[0]} y1={p.browR[1]} x2={p.browR[2]} y2={p.browR[3]} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        {/* mata — almond putih + iris + pupil + highlight (berkedip) */}
        <g transform={`translate(180 ${eyeCy}) scale(1 ${blink}) translate(-180 ${-eyeCy})`}>
          {[143, 217].map((cx) => (
            <g key={cx}>
              <path
                d={`M${cx - 15},${eyeCy} Q${cx},${eyeCy - p.eye.ry - 2} ${cx + 15},${eyeCy} Q${cx},${eyeCy + p.eye.ry - 2} ${cx - 15},${eyeCy}`}
                fill="#FFF6E9"
                stroke={INK}
                strokeWidth={2.5}
              />
              <circle cx={cx} cy={eyeCy} r={p.eye.rx - 0.5} fill={IRIS} />
              <circle cx={cx} cy={eyeCy} r={3.5} fill={INK} />
              <circle cx={cx + 2.5} cy={eyeCy - 3} r={p.eye.shine} fill="#FFF6E9" />
              {/* bulu mata atas */}
              <path d={`M${cx - 15},${eyeCy - 2} Q${cx},${eyeCy - p.eye.ry - 4} ${cx + 15},${eyeCy - 2}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            </g>
          ))}
        </g>
        {/* lipatan kelopak */}
        {[143, 217].map((cx) => (
          <path
            key={cx}
            d={`M${cx - 13},${eyeCy - p.eye.ry - 1} Q${cx},${eyeCy - p.eye.ry - 1 + p.eye.lidBulge} ${cx + 13},${eyeCy - p.eye.ry - 1}`}
            fill="none"
            stroke={INK}
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.7}
          />
        ))}
        {/* kacamata Maya — frame tipis */}
        {who === "maya" && (
          <>
            <circle cx={143} cy={eyeCy} r={20} fill="rgba(255,255,255,0.10)" stroke={INK} strokeWidth={2.5} />
            <circle cx={217} cy={eyeCy} r={20} fill="rgba(255,255,255,0.10)" stroke={INK} strokeWidth={2.5} />
            <line x1={163} y1={eyeCy} x2={197} y2={eyeCy} stroke={INK} strokeWidth={2.5} />
            <line x1={123} y1={eyeCy} x2={104} y2={160} stroke={INK} strokeWidth={2.5} />
            <line x1={237} y1={eyeCy} x2={256} y2={160} stroke={INK} strokeWidth={2.5} />
          </>
        )}
        {/* hidung — bayangan bridge pendek + lubang hidung */}
        <path d="M180,170 Q177,182 174,190" fill="none" stroke="#A66A42" strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
        <path d="M172,194 Q180,199 188,194" fill="none" stroke="#8A5A34" strokeWidth={2.5} strokeLinecap="round" />
        {/* pipi merona saat sedih / memohon / pasrah */}
        {p.blush > 0.01 && (
          <>
            <ellipse cx={124} cy={192} rx={13} ry={7} fill={`rgba(227,62,43,${p.blush})`} />
            <ellipse cx={236} cy={192} rx={13} ry={7} fill={`rgba(227,62,43,${p.blush})`} />
          </>
        )}
        {/* mulut */}
        <Mouth m={p.mouth} speaking={speaking} frame={frame} tremble={expr === "sad"} />
        {/* air mata */}
        {tear && (
          <>
            <g transform={`translate(0 ${tearT * 55})`} opacity={1 - tearT}>
              <path d="M138,168 C131,179 131,188 138,192 C145,188 145,179 138,168 Z" fill="#7FC8E8" stroke="#4A90B8" strokeWidth={2} />
            </g>
            <g transform={`translate(0 ${tearT2 * 30})`} opacity={0.9 * (1 - tearT2)}>
              <path d="M220,170 C215,178 215,185 220,188 C225,185 225,178 220,170 Z" fill="#7FC8E8" stroke="#4A90B8" strokeWidth={2} />
            </g>
          </>
        )}
      </g>
    </svg>
  );
};

/** Posisi karakter di layar (x, y, scale). Dipakai komponen episode. */
export const BDCharOnStage: React.FC<{
  who: BDWho;
  expr: BDExpr;
  speaking?: boolean;
  frame: number;
  tear?: boolean;
  x: number;
  y: number;
  scale: number;
  flip?: boolean;
  dim?: boolean;
  opacity?: number;
  exprFrom?: BDExpr;
  exprMix?: number;
}> = ({ who, expr, speaking = false, frame, tear, x, y, scale, flip, dim, opacity = 1, exprFrom, exprMix }) => {
  const blinkPhase = who === "rani" ? 0 : who === "maya" ? 45 : who === "dimas" ? 80 : 60;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 360 * scale,
        height: 640 * scale,
        transform: flip ? "scaleX(-1)" : undefined,
        opacity: (dim ? 0.82 : 1) * opacity,
        transition: "none",
      }}
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <BDCharacter
          who={who}
          expr={expr}
          speaking={speaking}
          frame={frame}
          tear={tear}
          blinkPhase={blinkPhase}
          exprFrom={exprFrom}
          exprMix={exprMix}
        />
      </div>
    </div>
  );
};
