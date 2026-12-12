/**
 * PocongTrial — TRIAL 5 detik desain Pocong untuk "Kain Kafan yang Basah"
 * (Misteri Dalam Cerita). BUKAN full video — user menilai desainnya dulu.
 *
 * Gaya: motion comic 2D digital-painted ala @kelamaksara, SVG 2D MURNI
 * (bukan Three.js/WebGL/3D). Beda dari v1 KainKafanBasah yang kartun-flat:
 * kain kafan putih kotor bertekstur (lipatan, noda tanah, ikatan tali),
 * wajah tengkorak (rongga mata hitam dalam, gigi, kulit kering di tepi),
 * tangan tulang, chiaroscuro lilin amber vs bulan biru-abu, grain halus.
 *
 * 1080x1920, 30fps, 150 frame (5,0 dtk). VO: kalimat pertama v1 (S1.mp3,
 * suara G, 3,05 dtk). Audio: public/audio/kain-kafan-basah/pocong-trial-mix.mp3
 * (drone buatan sendiri + tetes air CC0 Openverse, master -15 LUFS).
 *
 * Aksi: slow push-in -> mata hitam bolong terbuka pelan (0-2 dtk) ->
 * setetes air jatuh dari kain (2-3,5 dtk) -> mulut gelap terbuka sedikit
 * + lilin berkedip (3,5-5 dtk).
 */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const W = 1080;
const H = 1920;

const SERIF = "Georgia, 'Times New Roman', serif";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoother = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- lilin (kiri bawah) ---------- */
const Candle: React.FC<{ frame: number }> = ({ frame }) => {
  const flick = 0.86 + 0.14 * Math.sin(frame * 0.31) * Math.sin(frame * 0.13 + 1.2);
  const sway = 2.5 * Math.sin(frame * 0.21);
  return (
    <g>
      {/* halo cahaya lilin */}
      <ellipse cx={168} cy={1560} rx={300} ry={330} fill="url(#candleGlow)" opacity={0.5 * flick + 0.2} />
      {/* badan lilin */}
      <rect x={146} y={1620} width={44} height={150} rx={10} fill="#E8D9B0" />
      <rect x={146} y={1620} width={44} height={150} rx={10} fill="url(#waxShade)" />
      <path d="M146 1660 Q168 1652 190 1660 L190 1640 Q168 1632 146 1640 Z" fill="#C9B586" opacity={0.8} />
      {/* sumbu + api */}
      <rect x={165} y={1604} width={6} height={18} fill="#2A2018" />
      <g transform={`translate(${168 + sway} 1578) scale(${flick})`}>
        <path
          d="M0 -42 C 16 -18, 20 4, 0 22 C -20 4, -16 -18, 0 -42 Z"
          fill="url(#flameGrad)"
        />
        <path d="M0 -18 C 7 -6, 8 6, 0 14 C -8 6, -7 -6, 0 -18 Z" fill="#FFF3C4" />
      </g>
      {/* tetesan lilin */}
      <path d="M152 1630 q-4 26 2 40 q6 -14 0 -40" fill="#EFE3C0" opacity={0.9} />
    </g>
  );
};

/* ---------- tangan tulang (keluar dari lipatan kain, kanan bawah) ---------- */
const BoneHand: React.FC<{ frame: number }> = ({ frame }) => {
  // jari menekuk sangat pelan seiring mata terbuka (0-60f), lalu diam
  const curl = smoother(frame / 70);
  const rot = lerp(0, 7, curl);
  return (
    <g transform={`translate(760 1500) rotate(${rot} 0 0)`}>
      {/* pergelangan dari balik kain */}
      <path d="M-30 -30 L30 -30 L26 30 L-26 30 Z" fill="#CFC2A8" />
      <path d="M-30 -30 L30 -30 L26 30 L-26 30 Z" fill="url(#boneShade)" />
      {/* telapak */}
      <ellipse cx={0} cy={52} rx={34} ry={30} fill="#E4D9BE" />
      <ellipse cx={0} cy={52} rx={34} ry={30} fill="url(#boneShade)" />
      {/* 4 jari tulang: ruas-ruas */}
      {[-24, -8, 8, 24].map((x, i) => {
        const len = [86, 104, 100, 76][i];
        const bend = [6, 2, -2, -8][i] + rot * 0.4;
        return (
          <g key={i} transform={`translate(${x} 74) rotate(${bend})`}>
            <rect x={-7} y={0} width={14} height={len * 0.55} rx={7} fill="#E4D9BE" />
            <rect x={-7} y={0} width={14} height={len * 0.55} rx={7} fill="url(#boneShade)" />
            <circle cx={0} cy={len * 0.55} r={8} fill="#D8C9A8" />
            <rect x={-6} y={len * 0.55} width={12} height={len * 0.45} rx={6} fill="#E4D9BE" />
            <rect x={-6} y={len * 0.55} width={12} height={len * 0.45} rx={6} fill="url(#boneShade)" />
            <path d={`M-6 ${len} q6 10 12 0 q-2 8 -6 10 q-4 -2 -6 -10`} fill="#3A3128" />
          </g>
        );
      })}
      {/* ibu jari */}
      <g transform="translate(-34 60) rotate(-38)">
        <rect x={-6} y={0} width={12} height={52} rx={6} fill="#E4D9BE" />
        <circle cx={0} cy={56} r={7} fill="#D8C9A8" />
      </g>
      {/* kuku gelap */}
      {[-24, -8, 8, 24].map((x, i) => (
        <ellipse key={i} cx={x + [6, 2, -2, -8][i] * 0.9} cy={74 + [86, 104, 100, 76][i] + 4} rx={5} ry={7} fill="#2E2620" />
      ))}
    </g>
  );
};

/* ---------- Pocong (kepala + bahu, close-up) ---------- */
const Pocong: React.FC<{ frame: number }> = ({ frame }) => {
  // mata terbuka pelan 0-60 frame
  const eyeOpen = smoother(frame / 60);
  // mulut terbuka sedikit 105-150 frame
  const mouthOpen = smoother((frame - 105) / 45);
  // napas kain sangat pelan (naik-turun 2px)
  const breathe = 2 * Math.sin(frame * 0.12);
  return (
    <g transform={`translate(0 ${breathe})`}>
      {/* --- badan / bahu kafan --- */}
      <path
        d="M540 900 C 300 900, 170 1080, 150 1350 L 130 1920 L 950 1920 L 930 1350 C 910 1080, 780 900, 540 900 Z"
        fill="url(#kafanBody)"
      />
      {/* lipatan vertikal badan */}
      <path d="M330 1150 Q 300 1450 320 1900" stroke="#6E5F49" strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
      <path d="M540 1180 Q 540 1500 540 1900" stroke="#6E5F49" strokeWidth={8} fill="none" opacity={0.28} strokeLinecap="round" />
      <path d="M750 1150 Q 780 1450 760 1900" stroke="#6E5F49" strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
      {/* noda tanah di badan */}
      <ellipse cx={330} cy={1420} rx={70} ry={46} fill="#7A6A4E" opacity={0.35} />
      <ellipse cx={720} cy={1620} rx={90} ry={54} fill="#6B5B42" opacity={0.3} />
      <ellipse cx={470} cy={1750} rx={60} ry={36} fill="#7A6A4E" opacity={0.28} />

      {/* --- kepala kafan (bungkus) --- */}
      <path
        d="M540 330 C 380 330, 300 480, 300 660 C 300 830, 400 950, 540 950 C 680 950, 780 830, 780 660 C 780 480, 700 330, 540 330 Z"
        fill="url(#kafanHead)"
      />
      {/* lipatan kain di kepala */}
      <path d="M340 560 Q 380 660 360 800" stroke="#6E5F49" strokeWidth={9} fill="none" opacity={0.4} strokeLinecap="round" />
      <path d="M740 560 Q 700 660 720 800" stroke="#6E5F49" strokeWidth={9} fill="none" opacity={0.4} strokeLinecap="round" />
      <path d="M430 360 Q 470 420 450 470" stroke="#8A7B60" strokeWidth={7} fill="none" opacity={0.4} strokeLinecap="round" />
      <path d="M650 360 Q 610 420 630 470" stroke="#8A7B60" strokeWidth={7} fill="none" opacity={0.4} strokeLinecap="round" />
      {/* noda tanah di kepala */}
      <ellipse cx={360} cy={420} rx={46} ry={30} fill="#7A6A4E" opacity={0.35} />
      <ellipse cx={700} cy={880} rx={40} ry={24} fill="#6B5B42" opacity={0.3} />

      {/* ikatan tali di puncak kepala */}
      <g transform="translate(540 348)">
        <path d="M-58 -8 Q 0 -26 58 -8 L 52 14 Q 0 -2 -52 14 Z" fill="#8A6F4D" />
        <path d="M-58 -8 Q 0 -26 58 -8 L 52 14 Q 0 -2 -52 14 Z" fill="url(#ropeShade)" />
        <path d="M-14 -12 Q -26 -2 -20 10 M 14 -12 Q 26 -2 20 10" stroke="#6B543A" strokeWidth={6} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={2} rx={16} ry={12} fill="#6B543A" />
      </g>
      {/* ikatan tali di leher */}
      <path d="M392 918 Q 540 962 688 918 L 680 948 Q 540 990 400 948 Z" fill="#8A6F4D" />
      <path d="M392 918 Q 540 962 688 918 L 680 948 Q 540 990 400 948 Z" fill="url(#ropeShade)" />
      <ellipse cx={540} cy={946} rx={14} ry={11} fill="#6B543A" />

      {/* --- wajah tengkorak (lubang di kain) --- */}
      <g>
        {/* bayangan dalam lubang */}
        <path
          d="M540 470 C 440 470, 390 560, 390 660 C 390 790, 460 880, 540 880 C 620 880, 690 790, 690 660 C 690 560, 640 470, 540 470 Z"
          fill="#171009"
        />
        {/* tengkorak */}
        <path
          d="M540 486 C 462 486, 414 556, 414 650 C 414 724, 448 776, 492 800 L 492 842 C 492 862, 588 862, 588 842 L 588 800 C 632 776, 666 724, 666 650 C 666 556, 618 486, 540 486 Z"
          fill="url(#skullGrad)"
        />
        {/* shading tulang: pipi + dahi */}
        <path d="M440 620 Q 470 700 450 770" stroke="#B9A888" strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" />
        <path d="M640 620 Q 610 700 630 770" stroke="#B9A888" strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" />
        <path d="M470 520 Q 540 500 610 520" stroke="#CFC2A4" strokeWidth={8} fill="none" opacity={0.45} strokeLinecap="round" />
        {/* retak di dahi */}
        <path d="M600 520 L 578 556 L 596 580 L 570 606" stroke="#8F8168" strokeWidth={4} fill="none" opacity={0.7} />
        {/* kulit kering menempel di tepi wajah */}
        <path d="M414 640 Q 400 700 424 760 Q 436 720 430 660 Z" fill="#A89878" opacity={0.55} />
        <path d="M666 640 Q 680 700 656 760 Q 644 720 650 660 Z" fill="#A89878" opacity={0.55} />
        <path d="M500 868 Q 540 880 580 868 Q 560 894 540 894 Q 520 894 500 868" fill="#A89878" opacity={0.5} />

        {/* rongga mata — hitam dalam, terbuka pelan (bentuk tak beraturan, bukan oval sempurna) */}
        <g transform={`translate(478 640) rotate(-8) scale(1 ${Math.max(0.12, eyeOpen)})`}>
          <path d="M-40 -8 C -34 -28, 10 -34, 34 -16 C 44 2, 30 26, 0 28 C -30 26, -46 12, -40 -8 Z" fill="#050303" />
          <path d="M-40 -8 C -34 -28, 10 -34, 34 -16 C 44 2, 30 26, 0 28 C -30 26, -46 12, -40 -8 Z" fill="url(#socketShade)" />
        </g>
        <g transform={`translate(602 640) rotate(8) scale(1 ${Math.max(0.12, eyeOpen)})`}>
          <path d="M-34 -16 C -10 -34, 34 -28, 40 -8 C 46 12, 30 26, 0 28 C -30 26, -44 2, -34 -16 Z" fill="#050303" />
          <path d="M-34 -16 C -10 -34, 34 -28, 40 -8 C 46 12, 30 26, 0 28 C -30 26, -44 2, -34 -16 Z" fill="url(#socketShade)" />
        </g>
        {/* kilau kecil saat mata terbuka penuh */}
        {eyeOpen > 0.9 && (
          <g opacity={(eyeOpen - 0.9) * 5}>
            <circle cx={486} cy={632} r={4} fill="#E8E0CC" opacity={0.7} />
            <circle cx={610} cy={632} r={4} fill="#E8E0CC" opacity={0.7} />
          </g>
        )}
        {/* rongga hidung */}
        <path d="M540 690 L 522 736 Q 540 748 558 736 Z" fill="#0A0705" />
        {/* gigi atas */}
        <g fill="#D9CBA6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={498 + i * 14} y={786} width={11} height={20 + (i % 2) * 4} rx={3} />
          ))}
        </g>
        <g stroke="#8F8168" strokeWidth={2} opacity={0.7}>
          {[1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={498 + i * 14} y1={786} x2={498 + i * 14} y2={808} />
          ))}
        </g>
        {/* mulut gelap — terbuka sedikit 3,5-5 dtk */}
        <path
          d={`M492 806 Q 540 ${806 + 26 * (0.4 + 0.6 * mouthOpen)} 588 806 Q 540 ${806 + 34 * (0.4 + 0.6 * mouthOpen)} 492 806 Z`}
          fill="#080504"
        />
        {/* gigi bawah saat mulut membuka */}
        {mouthOpen > 0.15 && (
          <g fill="#CFC2A4" opacity={mouthOpen}>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={508 + i * 14} y={816} width={10} height={12} rx={3} />
            ))}
          </g>
        )}
        {/* tulang pipi */}
        <ellipse cx={452} cy={722} rx={22} ry={12} fill="#EFE4C8" opacity={0.55} />
        <ellipse cx={628} cy={722} rx={22} ry={12} fill="#EFE4C8" opacity={0.55} />
      </g>
    </g>
  );
};

/* ---------- tetes air dari kain ---------- */
const WaterDrop: React.FC<{ frame: number }> = ({ frame }) => {
  // jatuh 60-105 frame (2-3,5 dtk), cipratan 105-120
  const fall = smoother((frame - 60) / 45);
  const y = lerp(1180, 1450, fall);
  const splash = smoother((frame - 105) / 15);
  const dropOpacity = frame < 60 ? 0 : frame < 105 ? 1 : Math.max(0, 1 - (frame - 105) / 8);
  return (
    <g>
      {dropOpacity > 0 && (
        <g opacity={dropOpacity}>
          <path d={`M700 ${y - 26} C 712 ${y - 4}, 712 ${y + 10}, 700 ${y + 14} C 688 ${y + 10}, 688 ${y - 4}, 700 ${y - 26} Z`} fill="#BFD4DE" />
          <circle cx={696} cy={y - 4} r={3.5} fill="#EAF4F8" />
        </g>
      )}
      {frame >= 105 && frame < 125 && (
        <g opacity={1 - splash}>
          <ellipse cx={700} cy={1452} rx={10 + 46 * splash} ry={4 + 10 * splash} fill="none" stroke="#BFD4DE" strokeWidth={3} />
          <ellipse cx={700} cy={1452} rx={6 + 26 * splash} ry={2 + 6 * splash} fill="none" stroke="#EAF4F8" strokeWidth={2} />
        </g>
      )}
      {/* noda basah di kain, muncul setelah tetes jatuh */}
      {frame >= 60 && (
        <ellipse cx={700} cy={1176} rx={26} ry={18} fill="#5E5140" opacity={0.35 + 0.25 * fall} />
      )}
    </g>
  );
};

export const PocongTrial: React.FC = () => {
  const frame = useCurrentFrame();
  // slow push-in 1.00 -> 1.06 ke wajah (540, 700)
  const zoom = lerp(1, 1.06, smoother(frame / 150));
  // subtitle masuk 0,3 dtk
  const subIn = smoother((frame - 9) / 18);
  // cahaya lilin berdenyut halus
  const glowPulse = 0.9 + 0.1 * Math.sin(frame * 0.1);

  return (
    <AbsoluteFill style={{ background: "#0B0908" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="roomGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#171310" />
            <stop offset="55%" stopColor="#0F0C0A" />
            <stop offset="100%" stopColor="#080706" />
          </linearGradient>
          <linearGradient id="kafanHead" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B7A98C" />
            <stop offset="22%" stopColor="#D9CDB2" />
            <stop offset="55%" stopColor="#EDE3CC" />
            <stop offset="82%" stopColor="#C9BBA0" />
            <stop offset="100%" stopColor="#8A7A60" />
          </linearGradient>
          <linearGradient id="kafanBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9C8D70" />
            <stop offset="25%" stopColor="#CFC2A4" />
            <stop offset="55%" stopColor="#E6DBC0" />
            <stop offset="80%" stopColor="#B7A98C" />
            <stop offset="100%" stopColor="#6E6049" />
          </linearGradient>
          <linearGradient id="skullGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F2EAD2" />
            <stop offset="55%" stopColor="#E2D5B4" />
            <stop offset="100%" stopColor="#B3A37E" />
          </linearGradient>
          <radialGradient id="socketShade" cx="0.5" cy="0.4" r="0.7">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.9" />
          </radialGradient>
          <linearGradient id="boneShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#5E5140" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="ropeShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#3A2E20" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="waxShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#8A744E" stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id="candleGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFB347" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#E8862A" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#E8862A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="flameGrad" cx="0.5" cy="0.7" r="0.6">
            <stop offset="0%" stopColor="#FFF3C4" />
            <stop offset="45%" stopColor="#FFB347" />
            <stop offset="100%" stopColor="#E85D1A" />
          </radialGradient>
          <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#C9D6E8" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#8FA3BC" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#8FA3BC" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#241B12" />
            <stop offset="100%" stopColor="#0B0806" />
          </linearGradient>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* latar ruangan kayu */}
        <rect width={W} height={H} fill="url(#roomGrad)" />
        {/* papan dinding */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={i * 180} y={0} width={180} height={1920} fill="#14100D" opacity={0.5} />
            <line x1={i * 180} y1={0} x2={i * 180} y2={1920} stroke="#000000" strokeWidth={3} opacity={0.6} />
          </g>
        ))}
        {/* jendela + bulan (kanan atas) */}
        <g>
          <rect x={792} y={150} width={220} height={330} rx={8} fill="#0A0E16" stroke="#3A2E22" strokeWidth={10} />
          <circle cx={902} cy={290} r={150} fill="url(#moonGlow)" opacity={0.8} />
          <circle cx={902} cy={290} r={62} fill="#DDE6F2" />
          <circle cx={882} cy={272} r={12} fill="#B9C4D4" opacity={0.8} />
          <circle cx={922} cy={306} r={9} fill="#B9C4D4" opacity={0.7} />
          <circle cx={912} cy={262} r={6} fill="#B9C4D4" opacity={0.6} />
          <line x1={902} y1={150} x2={902} y2={480} stroke="#3A2E22" strokeWidth={10} />
          <line x1={792} y1={315} x2={1012} y2={315} stroke="#3A2E22" strokeWidth={10} />
          {/* cahaya bulan jatuh ke lantai */}
          <polygon points="792,480 1012,480 1080,1920 700,1920" fill="#8FA3BC" opacity={0.06} />
        </g>
        {/* lantai */}
        <rect x={0} y={1560} width={W} height={360} fill="url(#floorGrad)" />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={0} y1={1650 + i * 90} x2={W} y2={1650 + i * 90} stroke="#000" strokeWidth={3} opacity={0.5} />
        ))}

        {/* kamera: slow push-in ke wajah */}
        <g transform={`translate(540 700) scale(${zoom}) translate(-540 -700)`}>
          <Pocong frame={frame} />
          <BoneHand frame={frame} />
          <WaterDrop frame={frame} />
          {/* cahaya lilin menyapu sisi kiri wajah/badan */}
          <g opacity={0.16 * glowPulse}>
            <polygon points="0,700 420,500 420,1920 0,1920" fill="#FFB347" />
          </g>
        </g>

        {/* lilin (di luar zoom, tetap di tempat) */}
        <Candle frame={frame} />

        {/* vignette */}
        <rect width={W} height={H} fill="none" stroke="#000" strokeWidth={180} opacity={0.55} filter="url(#soft)" />
        {/* grain halus */}
        <rect width={W} height={H} filter="url(#grain)" opacity={0.07} />

        {/* subtitle */}
        <g opacity={subIn}>
          <text
            x={540}
            y={1790}
            textAnchor="middle"
            fontFamily={SERIF}
            fontWeight={700}
            fontSize={52}
            fill="#F5F1E8"
            style={{ textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}
          >
            Sudah tiga kali bapakku dikafani.
          </text>
        </g>
      </svg>
      <Audio src={staticFile("audio/kain-kafan-basah/pocong-trial-mix.mp3")} />
    </AbsoluteFill>
  );
};
