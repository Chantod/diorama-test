/**
 * AnimeTest5s — TRIAL 5 DETIK anime 2D pakai KODE (Remotion SVG), BUKAN AI video.
 * Scene: dapur pagi Indonesia. Bima (10 thn, gaya anime) mengintip magic com
 * yang tutupnya terbuka dan cahaya emas keluar. Ibu di belakang tersenyum.
 * 150 frames @ 30fps, 1080x1920, tanpa teks, tanpa audio, tanpa watermark.
 * Semua gerakan pakai smootherstep (turunan nol di ujung) — tanpa lompatan.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const W = 1080;
const H = 1920;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smootherstep = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
// segmen halus frame a -> b, hasil 0..1
const seg = (frame: number, a: number, b: number) => smootherstep((frame - a) / (b - a));

/* ---------- Bima: anak anime, wajah lengkap ---------- */
const Bima: React.FC<{
  eyeScale: number;
  blink: number; // 1 = mata terbuka, 0.12 = berkedip
  browLift: number; // px alis naik
  headTilt: number; // derajat
  mouthOpen: number; // 0..1 mulut "o" kagum
  smile: number; // 0..1 senyum lebar
  lookY: number;
}> = ({ eyeScale, blink, browLift, headTilt, mouthOpen, smile, lookY }) => {
  const eyeRy = 58 * eyeScale * blink;
  const openOp = mouthOpen * (1 - smile);
  const closedOp = Math.max(0, 1 - openOp - smile);
  return (
    <g>
      {/* badan: kaos kuning + lengan menjangkau ke magic com */}
      <path
        d="M -185 -330 Q -195 -140 -175 60 L 175 60 Q 195 -140 185 -330 Q 100 -385 0 -385 Q -100 -385 -185 -330 Z"
        fill="#FFC93C"
        stroke="#7A4A12"
        strokeWidth={5}
      />
      {/* cel-shading 2 tone: sisi kiri baju lebih gelap */}
      <path d="M -185 -330 Q -195 -140 -175 60 L -95 60 Q -115 -150 -100 -360 Z" fill="#000" opacity={0.09} />
      {/* kerah */}
      <path d="M -52 -382 Q 0 -348 52 -382 L 38 -348 Q 0 -322 -38 -348 Z" fill="#FFF7E8" opacity={0.95} />
      {/* lengan kanan terulur ke magic com */}
      <g transform="rotate(-38 175 -300)">
        <rect x={150} y={-310} width={52} height={210} rx={26} fill="#FFC93C" stroke="#7A4A12" strokeWidth={5} />
        <circle cx={176} cy={-88} r={30} fill="#FFD9A8" stroke="#7A4A12" strokeWidth={4} />
      </g>
      {/* lengan kiri di meja */}
      <g transform="rotate(18 -175 -300)">
        <rect x={-202} y={-310} width={52} height={190} rx={26} fill="#FFC93C" stroke="#7A4A12" strokeWidth={5} />
        <circle cx={-176} cy={-108} r={30} fill="#FFD9A8" stroke="#7A4A12" strokeWidth={4} />
      </g>

      {/* kepala */}
      <g transform={`rotate(${headTilt} 0 -520)`}>
        {/* leher */}
        <rect x={-38} y={-420} width={76} height={70} rx={18} fill="#FFD9A8" />
        <path d="M -38 -400 L 38 -400 L 38 -372 Q 0 -352 -38 -372 Z" fill="#E8A86B" opacity={0.55} />
        {/* wajah: bulat dengan dagu agak runcing ala anime */}
        <path
          d="M -158 -560 Q -165 -420 -110 -340 Q -40 -290 0 -288 Q 40 -290 110 -340 Q 165 -420 158 -560 Q 120 -660 0 -665 Q -120 -660 -158 -560 Z"
          fill="#FFD9A8"
          stroke="#7A4A12"
          strokeWidth={5}
        />
        {/* shading pipi kanan */}
        <path d="M 110 -340 Q 165 -420 158 -560 Q 140 -600 110 -610 Q 150 -480 118 -360 Z" fill="#F2B878" opacity={0.5} />
        {/* telinga */}
        <ellipse cx={-160} cy={-470} rx={20} ry={32} fill="#FFD9A8" stroke="#7A4A12" strokeWidth={4} />
        <ellipse cx={160} cy={-470} rx={20} ry={32} fill="#FFD9A8" stroke="#7A4A12" strokeWidth={4} />

        {/* rambut spiky ber-layer: belakang + poni depan */}
        <path
          d="M -172 -540 L -196 -640 L -150 -600 L -138 -690 L -92 -622 L -58 -700 L -18 -628 L 22 -702 L 58 -630 L 104 -696 L 128 -618 L 178 -668 L 188 -580 L 168 -540 Q 120 -640 0 -645 Q -120 -640 -172 -540 Z"
          fill="#1E130C"
        />
        {/* poni: 5 helai terpisah (bukan pita solid) — kulit dahi terlihat di antaranya */}
        {[
          "M -158 -560 Q -150 -500 -118 -566 Q -104 -520 -96 -562",
          "M -104 -580 Q -88 -505 -52 -572 Q -40 -525 -30 -570",
          "M -38 -585 Q -18 -498 18 -578 Q 30 -528 44 -574",
          "M 36 -580 Q 58 -502 92 -570 Q 104 -522 116 -566",
          "M 108 -572 Q 128 -505 158 -556 Q 162 -520 160 -545",
        ].map((d, i) => (
          <path key={i} d={d} fill="#2E1D12" />
        ))}
        {/* highlight rambut */}
        <path d="M -120 -640 Q -60 -672 10 -668 Q -50 -640 -120 -640 Z" fill="#5A4030" opacity={0.8} />

        {/* alis */}
        <path
          d={`M -128 ${-588 - browLift} Q -92 ${-602 - browLift} -52 ${-590 - browLift}`}
          stroke="#1E130C"
          strokeWidth={9}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M 52 ${-590 - browLift} Q 92 ${-602 - browLift} 128 ${-588 - browLift}`}
          stroke="#1E130C"
          strokeWidth={9}
          fill="none"
          strokeLinecap="round"
        />

        {/* mata anime besar: putih + iris coklat gelap + highlight + bulu mata atas */}
        {[-90, 90].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={-505 + lookY} rx={42} ry={eyeRy} fill="#FFFFFF" stroke="#7A4A12" strokeWidth={3} />
            {blink > 0.5 && (
              <>
                <ellipse cx={cx} cy={-498 + lookY} rx={26} ry={34 * eyeScale} fill="#3B2314" />
                <ellipse cx={cx} cy={-488 + lookY} rx={12} ry={16 * eyeScale} fill="#6B4226" />
                <circle cx={cx - 10} cy={-518 + lookY} r={11} fill="#FFFFFF" />
                <circle cx={cx + 12} cy={-488 + lookY} r={5} fill="#FFFFFF" opacity={0.9} />
              </>
            )}
            {/* bulu mata atas tebal */}
            <path
              d={`M ${cx - 42} ${-556 + lookY} Q ${cx} ${-572 + lookY} ${cx + 42} ${-556 + lookY}`}
              stroke="#1E130C"
              strokeWidth={10}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* hidung kecil */}
        <path d="M 0 -490 Q 10 -462 -4 -452" stroke="#C98A52" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* pipi merona */}
        <ellipse cx={-118} cy={-428} rx={26} ry={15} fill="#F28B7A" opacity={0.55} />
        <ellipse cx={118} cy={-428} rx={26} ry={15} fill="#F28B7A" opacity={0.55} />

        {/* mulut: 3 lapis di-blend opacity (tutup / "o" kagum / senyum lebar) */}
        <g opacity={closedOp}>
          <path d="M -28 -402 Q 0 -388 28 -402" stroke="#7A2E1D" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
        <g opacity={openOp}>
          <ellipse cx={0} cy={-392} rx={24} ry={34 * Math.max(0.3, mouthOpen)} fill="#7A2E1D" />
          <ellipse cx={0} cy={-378} rx={13} ry={10} fill="#E87A6B" opacity={0.9} />
        </g>
        <g opacity={smile}>
          <path d="M -62 -408 Q 0 -348 62 -408 Q 0 -372 -62 -408 Z" fill="#7A2E1D" />
          <path d="M -62 -408 Q 0 -348 62 -408 Q 0 -392 -62 -408 Z" fill="#FFFFFF" />
          <ellipse cx={0} cy={-366} rx={26} ry={12} fill="#E87A6B" />
        </g>
      </g>
    </g>
  );
};

/* ---------- Ibu: di belakang, senyum lembut ---------- */
const Ibu: React.FC = () => (
  <g>
    <path
      d="M -120 -210 Q -128 -80 -115 360 L 115 360 Q 128 -80 120 -210 Q 60 -245 0 -245 Q -60 -245 -120 -210 Z"
      fill="#FFF3DC"
      stroke="#7A5A30"
      strokeWidth={4}
    />
    <path d="M -120 -210 Q -128 -80 -115 360 L -60 360 Q -72 -100 -60 -200 Z" fill="#000" opacity={0.07} />
    {/* selendang batik hijau */}
    <path d="M -120 -180 L 120 -180 L 120 -130 L -120 -130 Z" fill="#3E7A4E" opacity={0.9} />
    <circle cx={-60} cy={-155} r={10} fill="#FFD66B" opacity={0.9} />
    <circle cx={0} cy={-155} r={10} fill="#FFD66B" opacity={0.9} />
    <circle cx={60} cy={-155} r={10} fill="#FFD66B" opacity={0.9} />
    <g transform="rotate(4 0 -330)">
      <circle cx={0} cy={-330} r={92} fill="#FFD9A8" stroke="#7A5A30" strokeWidth={4} />
      {/* rambut sanggul */}
      <path d="M -92 -340 Q -95 -420 0 -422 Q 95 -420 92 -340 Q 60 -382 0 -384 Q -60 -382 -92 -340 Z" fill="#1E130C" />
      <circle cx={0} cy={-428} r={26} fill="#1E130C" />
      <path d="M -92 -350 L -84 -392 L -52 -362 L -20 -396 L 12 -366 L 48 -394 L 80 -360 L 92 -384 L 88 -338 Q 40 -372 0 -374 Q -40 -372 -92 -350 Z" fill="#2E1D12" />
      {/* alis + mata senyum (busur) */}
      <path d="M -58 -352 Q -42 -360 -26 -352" stroke="#1E130C" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M 26 -352 Q 42 -360 58 -352" stroke="#1E130C" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M -58 -332 Q -42 -320 -26 -332" stroke="#1E130C" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M 26 -332 Q 42 -320 58 -332" stroke="#1E130C" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M 0 -318 Q 6 -304 -2 -300" stroke="#C98A52" strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={-62} cy={-292} rx={14} ry={8} fill="#F28B7A" opacity={0.5} />
      <ellipse cx={62} cy={-292} rx={14} ry={8} fill="#F28B7A" opacity={0.5} />
      <path d="M -22 -282 Q 0 -266 22 -282" stroke="#7A2E1D" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

/* ---------- Magic com ---------- */
const MagicCom: React.FC<{ lidLift: number; glow: number }> = ({ lidLift, glow }) => (
  <g>
    {/* bayangan di meja */}
    <ellipse cx={720} cy={1312} rx={190} ry={18} fill="#000" opacity={0.14} />
    {/* cahaya emas dari dalam (di bawah tutup) */}
    <ellipse cx={720} cy={1120} rx={150} ry={52} fill="#FFC93C" opacity={0.55 * glow} />
    <ellipse cx={720} cy={1108} rx={95} ry={34} fill="#FFE9A8" opacity={0.8 * glow} />
    {/* badan magic com putih */}
    <path
      d="M 560 1130 L 560 1240 Q 560 1300 630 1300 L 810 1300 Q 880 1300 880 1240 L 880 1130 Q 720 1090 560 1130 Z"
      fill="#F7F3E8"
      stroke="#8A7A5A"
      strokeWidth={5}
    />
    <path d="M 560 1130 L 560 1240 Q 560 1300 630 1300 L 700 1300 Q 660 1200 660 1130 Z" fill="#000" opacity={0.06} />
    {/* garis tutup */}
    <path d="M 566 1132 Q 720 1096 874 1132" stroke="#8A7A5A" strokeWidth={4} fill="none" />
    {/* tuas merah Cook */}
    <g>
      <rect x={838} y={1170} width={34} height={64} rx={10} fill="#D94F3D" stroke="#7A1E12" strokeWidth={4} />
      <circle cx={855} cy={1190} r={7} fill="#FFD66B" />
    </g>
    {/* lampu indikator */}
    <circle cx={600} cy={1200} r={10} fill="#E8B93C" stroke="#7A5A30" strokeWidth={3} />
    {/* tutup kaca (kubah): DIANGKAT ke atas + miring ke belakang saat terbuka,
        bukan diputar di engsel — putaran engsel membuat tutup terlihat seperti
        tali yang melintang/menggantung di badan magic com. */}
    <g transform={`translate(${lidLift * 46} ${-lidLift * 200}) rotate(${-lidLift * 28} 710 1080) scale(${1 - lidLift * 0.08})`}>
      <path
        d="M 560 1130 Q 700 990 860 1130 L 860 1152 Q 700 1022 560 1152 Z"
        fill="#CFE8F2"
        stroke="#8A7A5A"
        strokeWidth={5}
        opacity={0.97}
      />
      <path d="M 600 1120 Q 710 1030 830 1120" stroke="#FFFFFF" strokeWidth={7} fill="none" opacity={0.8} />
      <circle cx={710} cy={1052} r={17} fill="#8A5A33" stroke="#5A3D22" strokeWidth={3} />
    </g>
    {/* engsel */}
    <circle cx={860} cy={1115} r={12} fill="#8A5A33" stroke="#5A3D22" strokeWidth={3} />
  </g>
);

/* ---------- komposisi utama ---------- */
export const AnimeTest5s: React.FC = () => {
  const frame = useCurrentFrame();

  // --- kamera: slow push-in 1.00 -> 1.14 selama 0-1.5 dtk, lalu hold.
  // Pusat di (540,1000) supaya lantai kosong bawah terpotong dan tokoh lebih besar. ---
  const camScale = lerp(1.0, 1.14, seg(frame, 0, 45));
  // --- Bima mendekat / menunduk penasaran 0-1.5 dtk ---
  const leanX = lerp(0, 34, seg(frame, 0, 45)) + lerp(0, 14, seg(frame, 45, 105));
  const headTilt = lerp(5, 15, seg(frame, 0, 45)) + lerp(0, -5, seg(frame, 45, 105)) + lerp(0, -3, seg(frame, 105, 135));
  // --- mata membesar: 1.00 -> 1.12 (fase A) -> 1.35 (fase B) -> 1.22 (senyum) ---
  const eyeScale =
    lerp(1.0, 1.12, seg(frame, 0, 45)) +
    lerp(0, 0.23, seg(frame, 45, 90)) +
    lerp(0, -0.13, seg(frame, 105, 135));
  const browLift = lerp(0, 6, seg(frame, 0, 45)) + lerp(0, 12, seg(frame, 45, 90));
  // --- tutup terangkat + cahaya: 1.5-3.5 dtk ---
  const lidLift = seg(frame, 45, 105);
  const glow = lerp(0.12, 1, seg(frame, 45, 105));
  // --- mulut kagum lalu senyum lebar 3.5-5 dtk ---
  const mouthOpen = seg(frame, 50, 85) * (1 - seg(frame, 105, 130));
  const smile = seg(frame, 105, 132);
  // --- kedip normal tiap ~2.7 dtk (80 frame): frame 28-31 dan 108-111 ---
  const inBlink = frame % 80 >= 28 && frame % 80 < 32;
  const blink = inBlink ? 0.12 : 1;
  // --- napas halus + cahaya pagi berdenyut pelan ---
  const breathe = 1 + 0.006 * Math.sin(frame * 0.09);
  const glowPulse = 0.92 + 0.08 * Math.sin(frame * 0.11);

  return (
    <AbsoluteFill style={{ background: "#FFF3D9" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF6DE" />
            <stop offset="100%" stopColor="#FFE3B3" />
          </linearGradient>
          <linearGradient id="sunGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE9A8" />
            <stop offset="100%" stopColor="#FFD66B" />
          </linearGradient>
          <radialGradient id="goldGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFE9A8" stopOpacity={0.95 * glow * glowPulse} />
            <stop offset="55%" stopColor="#FFC93C" stopOpacity={0.55 * glow * glowPulse} />
            <stop offset="100%" stopColor="#FFC93C" stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(540 1000) scale(${camScale}) translate(-540 -1000)`}>
          {/* dinding + lantai */}
          <rect x={-80} y={-60} width={1240} height={1520} fill="url(#wallGrad)" />
          <rect x={-80} y={1460} width={1240} height={520} fill="#E8C49A" />
          <rect x={-80} y={1460} width={1240} height={14} fill="#C9A86A" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-80} y1={1560 + i * 110} x2={1160} y2={1560 + i * 110} stroke="#C9A86A" strokeWidth={3} opacity={0.6} />
          ))}

          {/* jendela kayu kiri atas + cahaya pagi */}
          <g>
            <rect x={56} y={110} width={360} height={380} rx={10} fill="#8A5A33" stroke="#5A3D22" strokeWidth={6} />
            <rect x={76} y={130} width={320} height={340} rx={6} fill="url(#sunGrad)" />
            <circle cx={300} cy={230} r={62} fill="#FFF3C4" opacity={0.95} />
            <circle cx={300} cy={230} r={86} fill="#FFF3C4" opacity={0.3} />
            <ellipse cx={140} cy={200} rx={52} ry={18} fill="#FFFFFF" opacity={0.9} />
            <ellipse cx={330} cy={330} rx={64} ry={20} fill="#FFFFFF" opacity={0.85} />
            <line x1={236} y1={130} x2={236} y2={470} stroke="#8A5A33" strokeWidth={10} />
            <line x1={76} y1={300} x2={396} y2={300} stroke="#8A5A33" strokeWidth={10} />
            {/* berkas cahaya pagi miring */}
            <polygon points="420,150 520,150 760,560 620,560" fill="#FFE9A8" opacity={0.28} />
            <polygon points="420,240 470,240 700,560 620,560" fill="#FFE9A8" opacity={0.2} />
          </g>

          {/* rak piring kanan atas */}
          <g>
            <rect x={700} y={180} width={320} height={18} rx={8} fill="#8A5A33" />
            <rect x={700} y={330} width={320} height={18} rx={8} fill="#8A5A33" />
            {[740, 800, 860].map((x) => (
              <circle key={x} cx={x} cy={148} r={34} fill="#FFF7E8" stroke="#C9A86A" strokeWidth={4} />
            ))}
            {[740, 800, 860, 920].map((x) => (
              <circle key={x} cx={x} cy={298} r={30} fill="#BFE3F2" stroke="#7FA8B8" strokeWidth={4} />
            ))}
            <rect x={950} y={120} width={46} height={62} rx={8} fill="#9AD18A" stroke="#2E5E4E" strokeWidth={3} />
          </g>

          {/* cahaya emas dari magic com — digambar SEBELUM Ibu supaya Ibu tidak
              tercuci cahaya */}
          <ellipse cx={700} cy={1060} rx={195 * glow} ry={215 * glow} fill="url(#goldGlow)" />

          {/* Ibu di belakang kanan, tersenyum */}
          <g transform="translate(880 1080) scale(0.62)">
            <Ibu />
          </g>

          {/* meja/counter kayu — diperpanjang sampai bawah frame supaya tidak
              ada lantai kosong sepertiga bawah */}
          <rect x={-40} y={1300} width={1160} height={640} fill="#A97A4A" stroke="#6B4A2B" strokeWidth={5} />
          <rect x={-40} y={1300} width={1160} height={22} fill="#C9A86A" />
          {/* laci dapur di muka counter — isi bidang cokelat kosong bawah */}
          {[
            { x: 48, y: 1420 }, { x: 48, y: 1660 },
            { x: 592, y: 1420 }, { x: 592, y: 1660 },
          ].map((d, i) => (
            <g key={i}>
              <rect x={d.x} y={d.y} width={440} height={200} rx={14} fill="#B98A56" stroke="#6B4A2B" strokeWidth={4} />
              <rect x={d.x + 18} y={d.y + 18} width={404} height={164} rx={10} fill="none" stroke="#8A5A33" strokeWidth={3} opacity={0.6} />
              <circle cx={d.x + 220} cy={d.y + 100} r={16} fill="#6B4A2B" stroke="#4A3220" strokeWidth={3} />
              <circle cx={d.x + 220} cy={d.y + 100} r={6} fill="#FFD66B" />
            </g>
          ))}

          {/* Bima — kiri, menunduk mengintip */}
          <g transform={`translate(${330 + leanX} 1420) scale(${1.02 * breathe})`}>
            <Bima
              eyeScale={eyeScale}
              blink={blink}
              browLift={browLift}
              headTilt={headTilt}
              mouthOpen={mouthOpen}
              smile={smile}
              lookY={8}
            />
          </g>

          {/* magic com di meja, kanan */}
          <MagicCom lidLift={lidLift} glow={glow} />

          {/* uap naik berputar dari magic com (blur lembut, bukan gelembung) */}
          <filter id="steamBlur" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <g filter="url(#steamBlur)">
            {[0, 1, 2, 3].map((i) => {
              const cycle = ((frame * 0.9 + i * 42) % 150) / 150; // 0..1 naik
              const uy = 1080 - cycle * 260;
              const ux = 710 + Math.sin(cycle * 5 + i * 1.7) * (12 + cycle * 26);
              const op = glow * (cycle < 0.15 ? cycle / 0.15 : 1 - (cycle - 0.15) / 0.85) * 0.5;
              return (
                <ellipse key={i} cx={ux} cy={uy} rx={18 + cycle * 24} ry={12 + cycle * 20} fill="#FFFFFF" opacity={Math.max(0, op)} />
              );
            })}
          </g>

          {/* vignette hangat tipis di tepi (bukan watermark/teks) */}
          <rect x={0} y={0} width={W} height={H} fill="none" stroke="#E8A86B" strokeWidth={18} opacity={0.18} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
