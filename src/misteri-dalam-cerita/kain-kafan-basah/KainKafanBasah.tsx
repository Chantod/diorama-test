/**
 * KainKafanBasah — Misteri Dalam Cerita, Bagian 1/3.
 * Motion comic 2D digital-painted ala @kelamaksara: Remotion + SVG 2D MURNI
 * (bukan Three.js/WebGL/3D). Satu ilustrasi digambar tangan di kode per shot,
 * ditahan, slow push-in, perubahan kecil (mata kebuka, lilin berkedip, air
 * menetes, kain bergoyang). Cerita ORIGINAL — bukan jiplak video referensi.
 *
 * 1080x1920, 30fps, 2084 frame (69.46 dtk = VO 65.46 dtk + end card 4 dtk).
 * VO: suara G (avocado_v2:vg_id_f32, speed 92). Subtitle dari faster-whisper
 * (words.ts). Audio: public/audio/kain-kafan-basah/mix.mp3 (drone buatan
 * sendiri + SFX CC0 Openverse, master -15 LUFS).
 */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { FRAGMENTS, WORDS } from "./words";

const FPS = 30;
const W = 1080;
const H = 1920;
const DUR = 2084;

/* Tema Misteri (konstanta disalin dari MisteriTemplate — komposisi ini berdiri sendiri) */
const BG = "#121216";
const SURFACE = "#1C1C22";
const LINE = "#3A3A44";
const INK = "#F2F0EB";
const MUTED = "#A8A8B3";
const DIM = "#6E6E78";
const RED = "#E8332A";
const GOLD = "#D9B36A";
const AMBER = "#FFB347";
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Arial, Helvetica, sans-serif";

/* ---------- helpers ---------- */
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoother = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/* Scene: [from, to) dalam frame — kunci ke timing VO asli (whisper) */
const SC = {
  HOOK: [0, 359],
  BENGKEL: [359, 696],
  KEMATIAN: [696, 871],
  PAGI: [871, 1110],
  SUMUR: [1110, 1363],
  TANGAN: [1363, 1598],
  MENOLEH: [1598, 1752],
  TWIST: [1752, 1964],
  END: [1964, 2084],
} as const;
type SceneKey = keyof typeof SC;
const sceneAt = (frame: number): SceneKey => {
  const k = (Object.keys(SC) as SceneKey[]).find((key) => frame >= SC[key][0] && frame < SC[key][1]);
  return k ?? "END";
};

/* Slow push-in 1.00 -> 1.05 di sekitar tengah frame, smootherstep */
const PushIn: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const frame = useCurrentFrame();
  const s = 1 + 0.05 * smoother((frame - from) / dur);
  return (
    <g transform={`translate(540 960) scale(${s}) translate(-540 -960)`}>{children}</g>
  );
};

const Vignette: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="vig" cx="50%" cy="46%" r="75%">
        <stop offset="52%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.5} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
  </g>
);

/* ---------- lilin (nyala berkedip pelan) ---------- */
const Candle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const frame = useCurrentFrame();
  const flick = 1 + 0.1 * Math.sin(frame * 0.32) + 0.06 * Math.sin(frame * 0.83 + 1.3);
  const glow = 0.5 + 0.14 * Math.sin(frame * 0.27 + 0.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id="candleGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFC46B" stopOpacity={0.55} />
          <stop offset="45%" stopColor="#FF9A2E" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#FF9A2E" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={0} cy={-58} r={130} fill="url(#candleGlow)" opacity={glow} />
      <rect x={-13} y={-34} width={26} height={86} rx={5} fill="#E8DCC2" />
      <rect x={-13} y={-34} width={9} height={86} rx={4} fill="#B7A98A" opacity={0.55} />
      <ellipse cx={0} cy={56} rx={46} ry={10} fill="#3A2C1C" />
      <line x1={0} y1={-34} x2={0} y2={-46} stroke="#2A1A10" strokeWidth={3} />
      <g transform={`translate(0 -58) scale(${flick} ${1 + (flick - 1) * 1.6})`}>
        <path d="M 0 -26 Q 13 -8 9 6 Q 5 16 0 16 Q -5 16 -9 6 Q -13 -8 0 -26 Z" fill="#FFB347" />
        <path d="M 0 -14 Q 7 -3 4 6 Q 2 11 0 11 Q -2 11 -4 6 Q -7 -3 0 -14 Z" fill="#FFE9A8" />
      </g>
    </g>
  );
};

/* ---------- wajah Pak Darman (potret depan, dalam frame oval) ---------- */
/* eyesOpen 0 = mata tertutup, 1 = terbuka penuh; smile 0..1 senyum tipis. */
const DarmanFace: React.FC<{ eyesOpen: number; smile: number }> = ({ eyesOpen, smile }) => {
  const eyeH = 3 + 13 * eyesOpen; // tinggi bola mata
  const lidY = 792 - 6 * eyesOpen;
  return (
    <g>
      {/* leher + bahu */}
      <rect x={498} y={930} width={84} height={110} fill="#A9855E" />
      <rect x={498} y={930} width={84} height={110} fill="#000" opacity={0.18} />
      <path d="M 330 1180 Q 350 1000 540 985 Q 730 1000 750 1180 L 750 1230 L 330 1230 Z" fill="#33291D" />
      <path d="M 330 1180 Q 350 1000 540 985 Q 730 1000 750 1180 L 750 1230 L 330 1230 Z" fill="#000" opacity={0.15} />
      {/* kepala */}
      <circle cx={540} cy={800} r={168} fill="#C9A986" />
      <ellipse cx={640} cy={800} rx={80} ry={160} fill="#8A6A44" opacity={0.12} />
      <circle cx={376} cy={812} r={22} fill="#C9A986" />
      <circle cx={704} cy={812} r={22} fill="#B08D63" />
      {/* rambut: menipis di atas, uban di pelipis */}
      <path d="M 372 800 Q 366 632 540 622 Q 714 632 708 800 Q 696 706 540 700 Q 384 706 372 800 Z" fill="#241E1A" />
      <path d="M 386 760 Q 400 700 470 682" stroke="#8A8078" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d="M 694 760 Q 680 700 610 682" stroke="#8A8078" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
      {/* kerut dahi */}
      <path d="M 462 736 Q 540 726 618 736" stroke="#8A6A44" strokeWidth={3} fill="none" opacity={0.35} />
      <path d="M 472 756 Q 540 748 608 756" stroke="#8A6A44" strokeWidth={2.5} fill="none" opacity={0.3} />
      {/* alis berat */}
      <path d="M 446 772 Q 478 760 510 770" stroke="#4A3E32" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M 570 770 Q 602 760 634 772" stroke="#4A3E32" strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* mata */}
      <ellipse cx={478} cy={lidY} rx={26} ry={eyeH} fill="#F2EDE2" />
      <ellipse cx={602} cy={lidY} rx={26} ry={eyeH} fill="#F2EDE2" />
      {eyesOpen > 0.15 && (
        <>
          <circle cx={478} cy={lidY + 1} r={10 * Math.min(1, eyesOpen * 1.4)} fill="#1E130C" />
          <circle cx={602} cy={lidY + 1} r={10 * Math.min(1, eyesOpen * 1.4)} fill="#1E130C" />
          <circle cx={482} cy={lidY - 3} r={3} fill="#FFF" opacity={0.85} />
          <circle cx={606} cy={lidY - 3} r={3} fill="#FFF" opacity={0.85} />
        </>
      )}
      {/* garis mata tertutup */}
      <path d="M 452 792 Q 478 800 504 792" stroke="#5B4632" strokeWidth={4} fill="none" strokeLinecap="round" opacity={1 - eyesOpen} />
      <path d="M 576 792 Q 602 800 628 792" stroke="#5B4632" strokeWidth={4} fill="none" strokeLinecap="round" opacity={1 - eyesOpen} />
      {/* kantung mata + kerut pipi */}
      <path d="M 452 812 Q 478 820 504 812" stroke="#8A6A44" strokeWidth={2.5} fill="none" opacity={0.35} />
      <path d="M 576 812 Q 602 820 628 812" stroke="#8A6A44" strokeWidth={2.5} fill="none" opacity={0.35} />
      {/* hidung */}
      <path d="M 540 800 Q 554 852 528 862" stroke="#8A6A44" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* kumis tipis */}
      <ellipse cx={516} cy={884} rx={24} ry={6} fill="#3A332C" transform="rotate(-6 516 884)" />
      <ellipse cx={564} cy={884} rx={24} ry={6} fill="#3A332C" transform="rotate(6 564 884)" />
      {/* bibir tipis — senyum tipis kalau smile > 0 */}
      <path
        d={`M 496 ${902 - 14 * smile} Q 540 ${906 - 26 * smile} 584 ${902 - 14 * smile}`}
        stroke="#5B2A1A"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      {/* dagu */}
      <path d="M 512 936 Q 540 944 568 936" stroke="#8A6A44" strokeWidth={2.5} fill="none" opacity={0.3} />
    </g>
  );
};

/* Bingkai oval gelap berisi potret Pak Darman */
const PortraitOval: React.FC<{ eyesOpen: number; smile: number; halo?: boolean }> = ({ eyesOpen, smile, halo }) => {
  const frame = useCurrentFrame();
  const pulse = halo ? 0.16 + 0.08 * Math.sin(frame * 0.05) : 0;
  return (
    <g>
      <defs>
        <radialGradient id="ovalBg" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stopColor="#2A2118" />
          <stop offset="70%" stopColor="#171310" />
          <stop offset="100%" stopColor="#0B0806" />
        </radialGradient>
        <clipPath id="ovalClip">
          <ellipse cx={540} cy={830} rx={292} ry={382} />
        </clipPath>
      </defs>
      {halo && <circle cx={540} cy={830} r={430} fill="none" stroke="#D9C9A8" strokeWidth={2} opacity={pulse} />}
      {halo && <circle cx={540} cy={830} r={452} fill="none" stroke="#D9C9A8" strokeWidth={1} opacity={pulse * 0.6} />}
      <ellipse cx={540} cy={830} rx={300} ry={390} fill="#0E0B08" />
      <ellipse cx={540} cy={830} rx={292} ry={382} fill="url(#ovalBg)" />
      <g clipPath="url(#ovalClip)">
        <DarmanFace eyesOpen={eyesOpen} smile={smile} />
      </g>
      <ellipse cx={540} cy={830} rx={292} ry={382} fill="none" stroke="#6B5A3E" strokeWidth={7} />
      <ellipse cx={540} cy={830} rx={278} ry={368} fill="none" stroke="#2E2620" strokeWidth={2} />
    </g>
  );
};

/* Tetes air jatuh: loop dari (x, y0) sejauh dist, dur frame */
const Drop: React.FC<{ x: number; y0: number; dist: number; dur: number; offset: number; r?: number }> = ({ x, y0, dist, dur, offset, r = 7 }) => {
  const frame = useCurrentFrame();
  const p = ((frame + offset) % dur) / dur;
  const y = y0 + p * dist;
  const op = p < 0.12 ? p / 0.12 : 1 - smoother((p - 0.75) / 0.25);
  return <ellipse cx={x} cy={y} rx={r * 0.7} ry={r} fill="#BFD4DE" opacity={Math.max(0, op)} />;
};

/* ---------- ADEGAN 1 — HOOK: potret oval, mata terbuka pelan ~3 dtk ---------- */
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const eyesOpen = smoother((frame - 75) / 45); // buka pelan 2.5–4.0 dtk
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#0D0B09" />
      {/* dinding kayu gelap */}
      {[-40, 180, 400, 620, 840, 1060].map((x) => (
        <rect key={x} x={x} y={0} width={6} height={H} fill="#000" opacity={0.35} />
      ))}
      {/* seberkas cahaya bulan dari kiri */}
      <polygon points="0,300 420,240 300,1250 0,1400" fill="#8FA3B8" opacity={0.045} />
      <PushIn from={SC.HOOK[0]} dur={SC.HOOK[1] - SC.HOOK[0]}>
        <PortraitOval eyesOpen={eyesOpen} smile={0} />
        <Candle x={896} y={1330} s={1.05} />
        <text x={540} y={1310} textAnchor="middle" fontFamily={SANS} fontSize={30} fontWeight={700} letterSpacing={10} fill={GOLD}>
          PAK DARMAN
        </text>
        <text x={540} y={1352} textAnchor="middle" fontFamily={SANS} fontSize={21} letterSpacing={4} fill={MUTED}>
          TUKANG KAYU · 58 TAHUN
        </text>
      </PushIn>
      <Vignette />
    </g>
  );
};

/* ---------- ADEGAN 2 — BACKSTORY: bengkel kayu senja ---------- */
const SceneBengkel: React.FC = () => {
  const frame = useCurrentFrame();
  // serbuk kayu melayang pelan ke bawah
  const motes = Array.from({ length: 14 }).map((_, i) => {
    const x0 = 180 + ((i * 67) % 760);
    const fall = ((frame * 0.55 + i * 53) % 420) / 420;
    const sway = Math.sin(frame * 0.03 + i * 1.7) * 14;
    return { x: x0 + sway, y: 620 + fall * 420, r: 2.5 + (i % 3), o: 0.25 + 0.35 * Math.abs(Math.sin(frame * 0.04 + i)) };
  });
  // gerakan menyerut: maju-mundur halus
  const plane = Math.sin(frame * 0.11) * 16;
  return (
    <g>
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3A2A18" />
          <stop offset="55%" stopColor="#6B4A26" />
          <stop offset="100%" stopColor="#241A10" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="#171208" />
      {/* jendela senja kiri */}
      <rect x={60} y={330} width={300} height={420} rx={10} fill="url(#dusk)" />
      <rect x={60} y={330} width={300} height={420} rx={10} fill="none" stroke="#0D0B09" strokeWidth={10} />
      <line x1={210} y1={330} x2={210} y2={750} stroke="#0D0B09" strokeWidth={8} />
      <line x1={60} y1={540} x2={360} y2={540} stroke="#0D0B09" strokeWidth={8} />
      <circle cx={300} cy={430} r={52} fill="#FFC46B" opacity={0.85} />
      {/* papan kayu di dinding kanan */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={820} y={360 + i * 74} width={220} height={58} rx={6} fill="#4A3420" stroke="#241A10" strokeWidth={3} />
      ))}
      {/* gergaji gantung di dinding */}
      <g transform="translate(920 760) rotate(28)">
        <path d="M 0 0 L 110 0 L 100 34 L 0 34 Z" fill="#8A8F96" />
        <path d="M 0 34 L 110 34 L 108 40 L 2 40 Z" fill="#6E7378" />
        <rect x={-28} y={-6} width={30} height={46} rx={8} fill="#6B4A2B" />
      </g>
      <PushIn from={SC.BENGKEL[0]} dur={SC.BENGKEL[1] - SC.BENGKEL[0]}>
        {/* Pak Darman membungkuk menyerut — di belakang meja, serutan di atas papan */}
        <g>
          {/* badan membungkuk (pinggul di kiri bawah, bahu di kanan atas) */}
          <path d="M 440 1150 Q 450 1020 570 958 Q 650 920 730 952 Q 782 978 784 1080 L 784 1150 Z" fill="#2E2620" />
          <path d="M 450 1140 Q 470 1020 580 962" fill="none" stroke="#C9A86A" strokeWidth={3} opacity={0.3} />
          {/* kepala menunduk ke papan */}
          <circle cx={758} cy={918} r={58} fill="#C9A986" />
          <path d="M 702 902 Q 706 856 758 852 Q 810 856 814 902 Q 794 872 758 871 Q 722 871 702 902 Z" fill="#241E1A" />
          {/* lengan ke serutan */}
          <path d="M 720 1000 Q 660 1060 610 1112" stroke="#2E2620" strokeWidth={34} strokeLinecap="round" fill="none" />
          <path d="M 700 990 Q 650 1040 600 1096" stroke="#241E1A" strokeWidth={28} strokeLinecap="round" fill="none" opacity={0.85} />
          {/* serutan DI ATAS papan (y 1150) */}
          <g transform={`translate(${plane} 0)`}>
            <rect x={560} y={1118} width={150} height={30} rx={14} fill="#8A5A33" transform="rotate(4 560 1118)" />
            <ellipse cx={600} cy={1116} rx={28} ry={14} fill="#C9A986" transform="rotate(4 600 1116)" />
            <ellipse cx={676} cy={1122} rx={28} ry={14} fill="#C9A986" transform="rotate(4 676 1122)" />
          </g>
          {/* papan di meja */}
          <rect x={420} y={1150} width={520} height={46} rx={8} fill="#8A5A33" />
          <rect x={420} y={1150} width={520} height={14} rx={7} fill="#A9713F" />
          {/* gulungan serutan di atas papan */}
          <path d="M 470 1144 Q 462 1118 486 1112 Q 504 1108 500 1130" stroke="#E8D9B0" strokeWidth={5} fill="none" />
          <path d="M 760 1144 Q 752 1120 774 1114 Q 790 1110 786 1130" stroke="#E8D9B0" strokeWidth={5} fill="none" />
          {/* kaki meja */}
          <rect x={450} y={1196} width={26} height={180} fill="#4A3420" />
          <rect x={880} y={1196} width={26} height={180} fill="#4A3420" />
        </g>
        {/* serbuk kayu melayang */}
        {motes.map((m, i) => (
          <circle key={i} cx={m.x} cy={m.y} r={m.r} fill="#E8D9B0" opacity={m.o} />
        ))}
      </PushIn>
      <Vignette />
    </g>
  );
};

/* ---------- ADEGAN 3 — KEMATIAN: jenazah berkafan di dipan ---------- */
const SceneKematian: React.FC = () => {
  const frame = useCurrentFrame();
  // siluet berlutut: napas pelan (naik-turun 3px)
  const bow = Math.sin(frame * 0.06) * 3;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#100D0A" />
      {[-40, 180, 400, 620, 840, 1060].map((x) => (
        <rect key={x} x={x} y={0} width={6} height={H} fill="#000" opacity={0.3} />
      ))}
      {/* jendela bulan purnama kanan */}
      <rect x={800} y={300} width={220} height={300} rx={10} fill="#0B0E16" stroke="#2A2118" strokeWidth={8} />
      <circle cx={910} cy={450} r={62} fill="#DDE3EA" />
      <circle cx={910} cy={450} r={86} fill="#DDE3EA" opacity={0.18} />
      <circle cx={890} cy={430} r={10} fill="#B9C2CC" opacity={0.6} />
      <circle cx={928} cy={468} r={7} fill="#B9C2CC" opacity={0.5} />
      {/* cahaya bulan ke lantai */}
      <polygon points="800,600 1020,600 1080,1500 760,1500" fill="#8FA3B8" opacity={0.035} />
      <PushIn from={SC.KEMATIAN[0]} dur={SC.KEMATIAN[1] - SC.KEMATIAN[0]}>
        {/* dipan bambu */}
        <rect x={180} y={1180} width={720} height={40} rx={10} fill="#7A5A33" />
        <rect x={200} y={1220} width={30} height={150} fill="#5A4023" />
        <rect x={850} y={1220} width={30} height={150} fill="#5A4023" />
        <line x1={200} y1={1290} x2={880} y2={1290} stroke="#5A4023" strokeWidth={8} />
        {/* jenazah berkafan — elemen paling terang */}
        <path d="M 230 1180 Q 230 1080 300 1065 L 330 1040 Q 360 1010 420 1020 Q 470 1030 480 1065 L 820 1065 Q 880 1065 880 1120 L 880 1180 Z" fill="#EFEAE0" />
        <path d="M 300 1065 Q 360 1100 420 1065" stroke="#C9C2B2" strokeWidth={4} fill="none" />
        <path d="M 480 1065 L 480 1180 M 620 1065 L 620 1180 M 760 1065 L 760 1180" stroke="#C9C2B2" strokeWidth={4} />
        {/* ikatan kafan */}
        <ellipse cx={480} cy={1122} rx={16} ry={10} fill="#D8D2C2" />
        <ellipse cx={620} cy={1122} rx={16} ry={10} fill="#D8D2C2" />
        <ellipse cx={760} cy={1122} rx={16} ry={10} fill="#D8D2C2" />
        {/* siluet berlutut mengikat kafan */}
        <g transform={`translate(0 ${bow})`}>
          <path d="M 850 1420 Q 830 1300 880 1240 Q 910 1200 950 1220 Q 990 1245 990 1330 L 990 1420 Z" fill="#0A0806" />
          <circle cx={915} cy={1195} r={42} fill="#0A0806" />
          <path d="M 880 1240 Q 850 1180 810 1160" stroke="#0A0806" strokeWidth={26} strokeLinecap="round" fill="none" />
        </g>
        <Candle x={150} y={1330} s={1.1} />
      </PushIn>
      <Vignette />
    </g>
  );
};

/* ---------- ADEGAN 4 — PAGI: kuburan, kain basah, tetes air ---------- */
const ScenePagi: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5E6B7D" />
        <stop offset="55%" stopColor="#8A8578" />
        <stop offset="100%" stopColor="#C9B89A" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#dawn)" />
    {/* matahari terbit samar di kanan */}
    <circle cx={880} cy={870} r={90} fill="#F2DFAE" opacity={0.55} />
    <circle cx={880} cy={870} r={140} fill="#F2DFAE" opacity={0.2} />
    {/* pepohonan jauh */}
    <path d="M 0 970 L 60 870 L 120 970 L 180 890 L 240 970 L 320 880 L 400 970 L 1080 970 L 1080 1070 L 0 1070 Z" fill="#3A3A2E" opacity={0.8} />
    <PushIn from={SC.PAGI[0]} dur={SC.PAGI[1] - SC.PAGI[0]}>
      {/* tanah + rumput */}
      <rect x={0} y={1040} width={W} height={880} fill="#3F3220" />
      <rect x={0} y={1040} width={W} height={26} fill="#4A5A34" />
      {Array.from({ length: 24 }).map((_, i) => (
        <path key={i} d={`M ${40 + i * 44} 1070 L ${48 + i * 44} 1030 L ${56 + i * 44} 1070 Z`} fill="#55663A" />
      ))}
      {/* dua nisan kayu di kiri gundukan */}
      <g>
        <rect x={238} y={1130} width={26} height={130} rx={8} fill="#5A4023" />
        <rect x={292} y={1150} width={22} height={110} rx={8} fill="#4A3420" />
        <ellipse cx={251} cy={1260} rx={40} ry={10} fill="#3A2C1C" />
        <ellipse cx={303} cy={1260} rx={32} ry={9} fill="#3A2C1C" />
      </g>
      {/* semak */}
      <circle cx={120} cy={1120} r={46} fill="#2E3A22" />
      <circle cx={960} cy={1100} r={54} fill="#2E3A22" />
      <circle cx={920} cy={1130} r={34} fill="#38452A" />
      {/* gundukan kubur */}
      <ellipse cx={540} cy={1310} rx={400} ry={130} fill="#4A3826" />
      <ellipse cx={540} cy={1290} rx={340} ry={100} fill="#54432E" />
      {[[420, 1290], [500, 1330], [620, 1300], [680, 1340], [460, 1360]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={10} fill="#3A2C1C" opacity={0.8} />
      ))}
      {/* kain putih basah tergeletak — paling terang */}
      <path d="M 300 1270 Q 380 1180 540 1190 Q 700 1180 780 1270 Q 720 1310 540 1305 Q 360 1310 300 1270 Z" fill="#F5F1E8" />
      <path d="M 360 1220 Q 450 1250 540 1225 Q 630 1250 720 1220" stroke="#C9C2B2" strokeWidth={4} fill="none" />
      <path d="M 400 1270 Q 480 1290 540 1275 Q 620 1290 690 1270" stroke="#B9C2CC" strokeWidth={4} fill="none" opacity={0.7} />
      {/* kilau basah */}
      <path d="M 340 1230 Q 460 1205 560 1215" stroke="#DDE6EA" strokeWidth={6} fill="none" opacity={0.8} />
      {/* embun */}
      {[[320, 1410], [700, 1450], [820, 1390], [240, 1450], [600, 1490]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill="#CFE0EA" opacity={0.85} />
      ))}
      {/* air menetes dari ujung kain — satu-satu, jelas */}
      <Drop x={420} y0={1310} dist={240} dur={75} offset={0} r={9} />
      <Drop x={540} y0={1315} dist={260} dur={90} offset={30} r={9} />
      <Drop x={660} y0={1310} dist={240} dur={80} offset={55} r={9} />
    </PushIn>
    <Vignette />
  </g>
);

/* ---------- ADEGAN 5 — SUMUR: sosok membungkuk mencuci kain ---------- */
const SceneSumur: React.FC = () => {
  const frame = useCurrentFrame();
  // kain bergoyang pelan di air + sosok mengucek (naik-turun kecil)
  const sway = Math.sin(frame * 0.07) * 3;
  const scrub = Math.sin(frame * 0.22) * 5;
  const ripple = ((frame % 90) / 90);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#0B0E16" />
      {/* bintang */}
      {[[120, 200], [240, 120], [380, 240], [520, 140], [700, 90], [900, 180], [1010, 300], [60, 420], [460, 320]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.5} fill="#DDE3EA" opacity={0.5 + 0.3 * Math.sin(frame * 0.05 + i)} />
      ))}
      {/* bulan */}
      <circle cx={860} cy={330} r={88} fill="#DDE3EA" />
      <circle cx={860} cy={330} r={120} fill="#DDE3EA" opacity={0.14} />
      <circle cx={836} cy={306} r={12} fill="#B9C2CC" opacity={0.55} />
      <circle cx={884} cy={352} r={8} fill="#B9C2CC" opacity={0.45} />
      <PushIn from={SC.SUMUR[0]} dur={SC.SUMUR[1] - SC.SUMUR[0]}>
        {/* pohon tempat narator mengintip (kiri) */}
        <path d="M 60 1250 L 110 700 L 170 1250 Z" fill="#0A0806" />
        <circle cx={115} cy={660} r={130} fill="#0A0806" />
        <circle cx={40} cy={720} r={80} fill="#0A0806" />
        {/* narator: siluet hitam mengintip dari balik pohon */}
        <g>
          <circle cx={185} cy={1080} r={46} fill="#050403" />
          <path d="M 150 1420 Q 140 1200 185 1130 Q 230 1200 220 1420 Z" fill="#050403" />
          {/* mata mengintip (dua titik pucat) */}
          <circle cx={172} cy={1076} r={3.5} fill="#E8E2D2" />
          <circle cx={198} cy={1076} r={3.5} fill="#E8E2D2" />
        </g>
        {/* tanah */}
        <rect x={0} y={1420} width={W} height={500} fill="#14100A" />
        {/* sumur tua: dinding batu + air gelap */}
        <rect x={430} y={1180} width={360} height={240} rx={12} fill="#3A352C" />
        {[0, 1, 2].map((r) => (
          <line key={r} x1={430} y1={1240 + r * 60} x2={790} y2={1240 + r * 60} stroke="#241F18" strokeWidth={4} />
        ))}
        {[470, 540, 610, 680, 750].map((x) => (
          <line key={x} x1={x} y1={1180} x2={x} y2={1420} stroke="#241F18" strokeWidth={3} opacity={0.7} />
        ))}
        <ellipse cx={610} cy={1180} rx={180} ry={42} fill="#05070C" />
        <ellipse cx={610} cy={1180} rx={150} ry={30} fill="#0B1622" />
        {/* riak air */}
        <ellipse cx={610} cy={1180} rx={40 + ripple * 100} ry={10 + ripple * 20} fill="none" stroke="#8FA3B8" strokeWidth={2} opacity={(1 - ripple) * 0.5} />
        {/* rangka kayu + tali + ember (kaki di luar sosok, ember terlihat di kanan) */}
        <line x1={440} y1={1180} x2={520} y2={930} stroke="#4A3420" strokeWidth={14} strokeLinecap="round" />
        <line x1={790} y1={1180} x2={710} y2={930} stroke="#4A3420" strokeWidth={14} strokeLinecap="round" />
        <line x1={520} y1={930} x2={710} y2={930} stroke="#4A3420" strokeWidth={12} />
        <line x1={700} y1={930} x2={700} y2={1050} stroke="#8A7A5A" strokeWidth={3} />
        <rect x={662} y={1050} width={76} height={58} rx={8} fill="#5A4023" />
        <rect x={662} y={1050} width={76} height={16} rx={8} fill="#6B4A2B" />
        {/* sosok membungkuk mencuci — punggung gelap, tangan pucat di air */}
        <g transform={`translate(0 ${scrub * 0.4})`}>
          <path d="M 330 1180 Q 320 1000 420 920 Q 500 860 570 900 Q 620 930 630 1010 L 640 1180 Z" fill="#0A0806" />
          <circle cx={540} cy={890} r={52} fill="#0A0806" />
          {/* lengan ke ember */}
          <path d="M 480 1000 Q 540 1060 590 1120" stroke="#0A0806" strokeWidth={30} strokeLinecap="round" fill="none" />
          {/* tangan pucat mencuci kain */}
          <ellipse cx={592} cy={1124} rx={26} ry={13} fill="#C9A986" transform="rotate(-20 592 1124)" />
          <ellipse cx={628} cy={1136} rx={24} ry={12} fill="#C9A986" transform="rotate(-10 628 1136)" />
        </g>
        {/* kain putih di air — bergoyang pelan */}
        <g transform={`translate(610 1170) rotate(${sway}) translate(-610 -1170)`}>
          <path d="M 560 1150 Q 610 1130 665 1152 Q 690 1170 660 1186 Q 610 1196 565 1184 Q 545 1168 560 1150 Z" fill="#F5F1E8" />
          <path d="M 575 1160 Q 610 1150 650 1162" stroke="#C9C2B2" strokeWidth={3} fill="none" />
        </g>
        {/* rumput liar */}
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={`M ${850 + i * 22} 1460 L ${858 + i * 22} 1410 L ${866 + i * 22} 1460 Z`} fill="#1E2416" />
        ))}
      </PushIn>
      <Vignette />
    </g>
  );
};

/* ---------- ADEGAN 6 — TANGAN: close-up mencuci, bekas luka kapak ---------- */
const SceneTangan: React.FC = () => {
  const frame = useCurrentFrame();
  // tangan meremas pelan (skala napas) + riak air
  const squeeze = 1 + 0.02 * Math.sin(frame * 0.14);
  const ripple = ((frame % 100) / 100);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#06121C" />
      {/* air gelap + riak */}
      <ellipse cx={540} cy={1150} rx={120 + ripple * 320} ry={40 + ripple * 90} fill="none" stroke="#8FA3B8" strokeWidth={2} opacity={(1 - ripple) * 0.35} />
      <ellipse cx={540} cy={1150} rx={200 + ripple * 200} ry={60 + ripple * 60} fill="none" stroke="#5E7A8C" strokeWidth={2} opacity={(1 - ripple) * 0.22} />
      <PushIn from={SC.TANGAN[0]} dur={SC.TANGAN[1] - SC.TANGAN[0]}>
        <g transform={`translate(540 1100) scale(${squeeze * 1.35}) translate(-540 -1100)`}>
          {/* kain putih di antara tangan — besar, memenuhi frame */}
          <path d="M 350 1000 Q 540 930 730 1000 Q 780 1090 710 1165 Q 540 1215 370 1165 Q 300 1090 350 1000 Z" fill="#F5F1E8" />
          <path d="M 400 1030 Q 540 1000 680 1030" stroke="#C9C2B2" strokeWidth={5} fill="none" />
          <path d="M 380 1100 Q 540 1075 700 1100" stroke="#C9C2B2" strokeWidth={5} fill="none" />
          <path d="M 420 1135 Q 540 1115 660 1135" stroke="#B9C2CC" strokeWidth={4} fill="none" opacity={0.7} />
          {/* tangan kiri: lengan pendek dari atas, telapak + jari menekan kain */}
          <g transform="rotate(18 430 880)">
            <rect x={394} y={790} width={76} height={170} rx={34} fill="#C9A986" />
            <ellipse cx={432} cy={970} rx={52} ry={44} fill="#C9A986" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={392 + i * 21} y={990} width={17} height={118} rx={8} fill="#C9A986" />
            ))}
            {/* ibu jari kiri */}
            <rect x={462} y={960} width={18} height={96} rx={9} fill="#C9A986" transform="rotate(-30 462 960)" />
          </g>
          {/* tangan kanan — ibu jari dengan BEKAS LUKA KAPAK yang jelas */}
          <g transform="rotate(-18 650 880)">
            <rect x={610} y={790} width={76} height={170} rx={34} fill="#C9A986" />
            <ellipse cx={648} cy={970} rx={52} ry={44} fill="#C9A986" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={608 + i * 21} y={990} width={17} height={118} rx={8} fill="#C9A986" />
            ))}
            {/* ibu jari kanan + bekas luka kapak */}
            <rect x={600} y={960} width={18} height={96} rx={9} fill="#C9A986" transform="rotate(30 600 960)" />
            <line x1={594} y1={1000} x2={622} y2={1032} stroke="#A83A2E" strokeWidth={7} strokeLinecap="round" transform="rotate(30 600 960)" />
            <line x1={592} y1={1010} x2={620} y2={1012} stroke="#E8D9C0" strokeWidth={2.5} transform="rotate(30 600 960)" />
          </g>
          {/* bayangan jari di kain */}
          <ellipse cx={540} cy={1080} rx={170} ry={44} fill="#8A6A44" opacity={0.12} />
        </g>
        {/* air menetes dari jari */}
        <Drop x={470} y0={1140} dist={300} dur={80} offset={10} r={9} />
        <Drop x={600} y0={1140} dist={320} dur={95} offset={45} r={9} />
        <Drop x={540} y0={1180} dist={280} dur={85} offset={70} r={9} />
      </PushIn>
      <Vignette />
    </g>
  );
};

/* ---------- ADEGAN 7 — MENOLEH: sosok menoleh + angkat kain ---------- */
const SceneMenoleh: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - SC.MENOLEH[0];
  // kepala menoleh pelan (0 -> -16 derajat), kain terangkat (y naik), lalu diam
  const turn = -16 * smoother(local / 55);
  const lift = -150 * smoother((local - 45) / 60);
  const clothSway = Math.sin(frame * 0.08) * 2.5;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#0B0E16" />
      {/* bulan di belakang sosok — rim light */}
      <circle cx={560} cy={560} r={150} fill="#DDE3EA" opacity={0.9} />
      <circle cx={560} cy={560} r={200} fill="#DDE3EA" opacity={0.12} />
      <PushIn from={SC.MENOLEH[0]} dur={SC.MENOLEH[1] - SC.MENOLEH[0]}>
        <rect x={0} y={1420} width={W} height={500} fill="#100C08" />
        {/* sosok: siluet gelap, tepi kena cahaya bulan */}
        <g>
          <path d="M 420 1450 Q 400 1150 470 1000 Q 520 900 600 900 Q 680 900 720 1010 L 760 1450 Z" fill="#0A0806" />
          <path d="M 470 1000 Q 520 900 600 900 Q 680 900 720 1010" fill="none" stroke="#DDE3EA" strokeWidth={3} opacity={0.35} />
          {/* kepala menoleh — setengah profil */}
          <g transform={`translate(600 830) rotate(${turn}) translate(-600 -830)`}>
            <circle cx={600} cy={830} r={72} fill="#0A0806" />
            {/* profil: hidung + senyum tipis terlihat saat menoleh */}
            <path d="M 668 830 Q 690 842 672 856" stroke="#0A0806" strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d="M 640 872 Q 662 880 678 870" stroke="#D9C9A8" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.9} />
            {/* kilat mata */}
            <circle cx={652} cy={822} r={4} fill="#E8E2D2" opacity={0.9} />
          </g>
          {/* lengan terangkat memegang kain */}
          <g transform={`translate(0 ${lift})`}>
            <path d="M 700 1010 Q 780 900 830 780" stroke="#0A0806" strokeWidth={34} strokeLinecap="round" fill="none" />
            <ellipse cx={834} cy={772} rx={20} ry={14} fill="#C9A986" transform="rotate(-40 834 772)" />
            {/* kain basah terangkat tinggi-tinggi */}
            <g transform={`translate(830 700) rotate(${clothSway}) translate(-830 -700)`}>
              <path d="M 788 770 Q 772 660 812 610 Q 836 592 862 612 Q 898 662 884 770 Q 836 792 788 770 Z" fill="#F5F1E8" />
              <path d="M 800 720 Q 836 700 872 720" stroke="#C9C2B2" strokeWidth={3} fill="none" />
              <path d="M 796 680 Q 836 662 876 680" stroke="#B9C2CC" strokeWidth={3} fill="none" opacity={0.7} />
            </g>
            {/* air menetes dari kain */}
            <Drop x={820} y0={770} dist={330} dur={70} offset={0} />
            <Drop x={858} y0={770} dist={360} dur={85} offset={35} />
          </g>
        </g>
      </PushIn>
      <Vignette />
    </g>
  );
};

/* ---------- ADEGAN 8 — TWIST: potret lagi, mata terbuka, senyum tipis ---------- */
const SceneTwist: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - SC.TWIST[0];
  // senyum muncul pelan setelah "Lalu ia berbisik" (S10 berakhir ~61 dtk)
  const smile = 0.75 * smoother((local - 55) / 60);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#0D0B09" />
      <polygon points="0,300 420,240 300,1250 0,1400" fill="#8FA3B8" opacity={0.04} />
      <PushIn from={SC.TWIST[0]} dur={SC.TWIST[1] - SC.TWIST[0]}>
        <PortraitOval eyesOpen={1} smile={smile} halo />
        <Candle x={896} y={1330} s={1.05} />
      </PushIn>
      <Vignette />
    </g>
  );
};

/* ---------- ADEGAN 9 — END CARD ---------- */
const SceneEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - SC.END[0];
  const fadeIn = smoother(local / 18);
  // satu tetes air terakhir jatuh di 68.5 dtk (frame ~2055)
  const dropT = clamp01((frame - 2055) / 29);
  return (
    <AbsoluteFill style={{ background: "#0A0908" }}>
      <div style={{ opacity: fadeIn, position: "absolute", inset: 0 }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <g transform="translate(540 640) scale(0.5) translate(-540 -830)">
            <PortraitOval eyesOpen={1} smile={0.5} />
          </g>
          <Candle x={540} y={180} s={0.8} />
          {dropT > 0 && dropT < 1 && (
            <ellipse cx={540} cy={260 + dropT * 260} rx={6} ry={9} fill="#BFD4DE" opacity={1 - dropT} />
          )}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center" }}>
          <div style={{ fontFamily: SERIF, fontSize: 72, fontWeight: 900, letterSpacing: 10, color: INK }}>
            BERSAMBUNG
          </div>
          <div style={{ fontFamily: SANS, fontSize: 40, fontWeight: 700, letterSpacing: 6, color: GOLD, marginTop: 22 }}>
            BAGIAN 2
          </div>
          <div style={{ fontFamily: SERIF, fontSize: 48, fontStyle: "italic", fontWeight: 700, color: INK, marginTop: 18 }}>
            — Yang Berikutnya —
          </div>
          <div style={{ width: 200, height: 2, background: LINE, margin: "44px auto 0" }} />
          <div style={{ fontFamily: SANS, fontSize: 30, fontWeight: 700, letterSpacing: 3, color: MUTED, marginTop: 36 }}>
            MISTERI DALAM CERITA
          </div>
          <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 700, color: DIM, marginTop: 10 }}>
            @misteridalamcerita
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Kotak atas template Misteri (tanpa pill) ---------- */
const HeaderBox: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 32,
      top: 24,
      width: 1016,
      height: 208,
      zIndex: 6,
      background: SURFACE,
      border: `2px solid ${LINE}`,
      borderLeft: `10px solid ${RED}`,
      borderRadius: 24,
      padding: "22px 28px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      fontFamily: SANS,
    }}
  >
    <div style={{ color: INK, fontSize: 34, fontWeight: 900, letterSpacing: 3 }}>MISTERI DALAM CERITA</div>
    <div style={{ color: MUTED, fontSize: 24, fontWeight: 700, marginTop: 6 }}>@misteridalamcerita</div>
    <div style={{ color: INK, fontSize: 44, fontWeight: 900, lineHeight: 1.08, marginTop: 14 }}>
      KAIN KAFAN YANG BASAH
    </div>
  </div>
);

/* ---------- Subtitle: satu fragmen sekali, kata aktif amber, twist MERAH ---------- */
const Subtitle: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const frag = FRAGMENTS.find((f) => t >= WORDS[f.a].s - 0.05 && t <= WORDS[f.b - 1].e + 0.3);
  if (!frag) return null;
  const words = WORDS.slice(frag.a, frag.b);
  // kata twist merah tampil BESAR di tengah (bukan subtitle kecil)
  if (frag.red) {
    return (
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          bottom: 300,
          zIndex: 5,
          textAlign: "center",
          fontFamily: SERIF,
          fontSize: 78,
          fontWeight: 900,
          lineHeight: 1.25,
          textShadow: "0 4px 18px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.9)",
        }}
      >
        {words.map((w, i) => {
          const spoken = t >= w.e;
          const current = t >= w.s && t < w.e;
          return (
            <span
              key={i}
              style={{
                color: current ? "#FF6B5E" : spoken ? RED : RED,
                opacity: spoken || current ? 1 : 0.25,
              }}
            >
              {w.w}{" "}
            </span>
          );
        })}
      </div>
    );
  }
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        bottom: 96,
        zIndex: 5,
        textAlign: "center",
        fontFamily: SERIF,
        fontSize: 46,
        fontWeight: 700,
        lineHeight: 1.35,
        textShadow: "0 3px 12px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)",
      }}
    >
      {words.map((w, i) => {
        const spoken = t >= w.e;
        const current = t >= w.s && t < w.e;
        return (
          <span
            key={i}
            style={{ color: current ? AMBER : "#FFFFFF", opacity: spoken || current ? 1 : 0.4 }}
          >
            {w.w}{" "}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- Komposisi utama ---------- */
export const KainKafanBasah: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = sceneAt(frame);
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: SANS }}>
      <Audio src={staticFile("audio/kain-kafan-basah/mix.mp3")} />
      {scene === "HOOK" && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><SceneHook /></svg>
      )}
      {scene === "BENGKEL" && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><SceneBengkel /></svg>
      )}
      {scene === "KEMATIAN" && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><SceneKematian /></svg>
      )}
      {scene === "PAGI" && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><ScenePagi /></svg>
      )}
      {scene === "SUMUR" && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><SceneSumur /></svg>
      )}
      {scene === "TANGAN" && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><SceneTangan /></svg>
      )}
      {scene === "MENOLEH" && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><SceneMenoleh /></svg>
      )}
      {scene === "TWIST" && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><SceneTwist /></svg>
      )}
      {scene === "END" && <SceneEnd />}
      {scene !== "END" && <HeaderBox />}
      {scene !== "END" && <Subtitle frame={frame} />}
    </AbsoluteFill>
  );
};

export const KAIN_KAFAN_BASAH_FRAMES = DUR;
