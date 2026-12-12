/**
 * PocongTrialV3 — TRIAL 5 detik Pocong untuk "Kain Kafan yang Basah"
 * (Misteri Dalam Cerita). BUKAN full video — user menilai gerakannya dulu.
 *
 * JAWABAN ATAS PERTANYAAN USER ("jangan lukisan tapi animasi tapi pake
 * gambar itu bisa?"): BISA — lewat kode, bukan AI video generator
 * (AI video generator sudah ditolak 403 permanen akun/region, jangan coba
 * lagi). V2 sudah pakai gambar + motion comic, tapi gambarnya DIAM — cuma
 * kamera yang bergerak. V3 membuat GAMBAR-nya sendiri bergerak dengan
 * teknik layered puppet animation di Remotion:
 *
 * - Gambar keyframe lukisan asli dipotong jadi 3 layer (PIL, mask feather):
 *   public/misteri/pocong-v3-head.png (kepala+kain atas, crop 100,40-920,1120),
 *   pocong-v3-hand.png (tangan tulang, crop 80,1380-620,1920),
 *   pocong-v3-chest.png (dada/kain, crop 150,1120-1100,1560).
 *   Base = keyframe utuh di bawahnya; layer bergerak di atasnya dengan
 *   gerakan kecil (2-3 derajat, 5-16 px) supaya sambungan feather tidak
 *   terlihat kasar.
 * - Kepala: miring pelan 0-2,2 derajat + menunduk 60-105 frame, lalu
 *   menoleh ke kamera 105-150 frame.
 * - Napas: dada scaleY 1.00-1.01 naik-turun, siklus 2,5 detik.
 * - Tangan tulang: meraih ke depan/kamera 60-150 frame (translate + scale).
 * - Mata: kilau MERAH (bukan kuning redup seperti v2) di rongga mata,
 *   opacity dinaikkan, berdenyut halus.
 * - Lilin: flicker amber + api bergoyang. Tetes air LEBIH BESAR dari v2.
 * - Kamera: slow push-in 1.00->1.07 ke wajah.
 *
 * Koordinat (gambar 1152x2048 -> frame 1080x1920, skala 0,9375):
 * - pusat wajah ~ (506, 703); mata kiri ~ (440, 586), kanan ~ (694, 586)
 *   (dalam div head: (347, 548) dan (600, 548) — DIUKUR ULANG dari grid
 *   koordinat di keyframe, 12 Des 2026: soket kiri x380-560 y560-690,
 *   kanan x650-830 y560-690; nilai lama (375,487) SALAH, 61 px terlalu
 *   tinggi, glow jatuh di dahi — sudah diperbaiki)
 * - leher/pivot kepala ~ (580, 1050) gambar -> (450, 947) dalam div head
 * - pergelangan tangan/pivot ~ (180, 1750) gambar -> (94, 347) dalam div hand
 * - api lilin ~ (14, 797); bulan ~ (998, 375)
 *
 * 1080x1920, 30fps, 150 frame (5,0 dtk). Audio:
 * public/audio/kain-kafan-basah/pocong-trial-v3-mix.mp3 (VO kalimat
 * pertama, suara G, + drone + tetes air CC0 Openverse, loudnorm -> -15 LUFS).
 *
 * CATATAN TEKNIS: <Img> Remotion TIDAK boleh di dalam <svg> (decode() tidak
 * ada di elemen SVG -> render gagal frame 0). Gambar + overlay animasi ada
 * di <div> yang di-zoom; subtitle/vignette/grain di SVG terpisah di atas.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";

const W = 1080;
const H = 1920;
const S = 1080 / 1152; // skala gambar 1152x2048 -> frame 1080x1920

const SERIF = "Georgia, 'Times New Roman', serif";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoother = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* Interpolasi keyframe: [[frame, nilai], ...] dengan smoother di tiap segmen */
const key = (frames: [number, number][], frame: number): number => {
  if (frame <= frames[0][0]) return frames[0][1];
  for (let i = 0; i < frames.length - 1; i++) {
    const [f0, v0] = frames[i];
    const [f1, v1] = frames[i + 1];
    if (frame >= f0 && frame <= f1) return lerp(v0, v1, smoother((frame - f0) / (f1 - f0)));
  }
  return frames[frames.length - 1][1];
};

/* ---------- tetes air dari kain kafan — LEBIH BESAR dari v2 ---------- */
const WaterDrop: React.FC<{ frame: number }> = ({ frame }) => {
  // jatuh 60-105 frame (2-3,5 dtk), cipratan 105-125
  const fall = smoother((frame - 60) / 45);
  const y = lerp(1280, 1620, fall);
  const splash = smoother((frame - 105) / 20);
  const dropOpacity =
    frame < 60 ? 0 : frame < 105 ? 1 : Math.max(0, 1 - (frame - 105) / 8);
  return (
    <g>
      {dropOpacity > 0 && (
        <g opacity={dropOpacity}>
          <path
            d={`M700 ${y - 44} C 720 ${y - 8}, 720 ${y + 16}, 700 ${y + 22} C 680 ${y + 16}, 680 ${y - 8}, 700 ${y - 44} Z`}
            fill="#BFD4DE"
          />
          <circle cx={694} cy={y - 8} r={6} fill="#EAF4F8" />
          <path
            d={`M700 ${y - 44} C 712 ${y - 8}, 712 ${y + 16}, 700 ${y + 22} C 688 ${y + 16}, 688 ${y - 8}, 700 ${y - 44} Z`}
            fill="none"
            stroke="#EAF4F8"
            strokeWidth={2}
            opacity={0.6}
          />
        </g>
      )}
      {frame >= 105 && frame < 130 && (
        <g opacity={1 - splash}>
          <ellipse
            cx={700}
            cy={1622}
            rx={14 + 76 * splash}
            ry={5 + 16 * splash}
            fill="none"
            stroke="#BFD4DE"
            strokeWidth={4}
          />
          <ellipse
            cx={700}
            cy={1622}
            rx={8 + 44 * splash}
            ry={3 + 9 * splash}
            fill="none"
            stroke="#EAF4F8"
            strokeWidth={2.5}
          />
        </g>
      )}
      {/* noda basah di kain, muncul setelah tetes jatuh */}
      {frame >= 60 && (
        <ellipse
          cx={700}
          cy={1276}
          rx={40}
          ry={26}
          fill="#4A3E2E"
          opacity={0.3 + 0.25 * fall}
        />
      )}
    </g>
  );
};

export const PocongTrialV3: React.FC = () => {
  const frame = useCurrentFrame();
  // slow push-in 1.00 -> 1.07 ke wajah (506, 703)
  const zoom = lerp(1, 1.07, smoother(frame / 150));
  // subtitle masuk 0,3 dtk
  const subIn = smoother((frame - 9) / 18);

  /* ----- kepala: miring + menunduk, lalu menoleh ke kamera ----- */
  const headRot = key(
    [
      [0, 0],
      [60, 2.2],
      [105, 2.6],
      [150, -0.5],
    ],
    frame,
  );
  const headX = key(
    [
      [0, 0],
      [105, 0],
      [150, 5],
    ],
    frame,
  );
  const headY = key(
    [
      [0, 0],
      [60, 3],
      [105, 7],
      [150, 2],
    ],
    frame,
  );

  /* ----- napas: dada naik-turun, siklus 2,5 dtk (75 frame) ----- */
  const breath = 1 + 0.008 + 0.008 * Math.sin((2 * Math.PI * frame) / 75);

  /* ----- tangan meraih ke kamera 60-150 frame ----- */
  const reach = smoother((frame - 60) / 90);
  const handX = -16 * reach;
  const handY = 12 * reach;
  const handScale = 1 + 0.07 * reach;

  /* ----- mata MERAH: lebih kuat dari v2, berdenyut halus ----- */
  const eyeGlow =
    0.9 * smoother(frame / 60) * (0.85 + 0.15 * Math.sin(frame * 0.22));

  /* ----- candle flicker: osilasi halus dua frekuensi ----- */
  const flick =
    0.62 +
    0.22 * Math.sin(frame * 0.31) * Math.sin(frame * 0.13 + 1.2) +
    0.16 * Math.sin(frame * 0.53 + 0.7);
  const flameSway = 4 * Math.sin(frame * 0.4) + 2 * Math.sin(frame * 0.9 + 1);

  return (
    <AbsoluteFill style={{ background: "#0B0908" }}>
      {/* lapisan gambar + overlay animasi, ikut slow push-in */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(506px, 703px) scale(${zoom}) translate(-506px, -703px)`,
        }}
      >
        {/* base: keyframe utuh */}
        <Img
          src={staticFile("misteri/pocong-keyframe.webp")}
          style={{ width: W, height: H, objectFit: "cover", display: "block", position: "absolute", inset: 0 }}
        />

        {/* dada: napas (scaleY, pivot bawah) */}
        <div
          style={{
            position: "absolute",
            left: 150 * S,
            top: 1120 * S,
            width: 950 * S,
            height: 440 * S,
            transform: `scaleY(${breath})`,
            transformOrigin: "50% 100%",
          }}
        >
          <Img
            src={staticFile("misteri/pocong-v3-chest.webp")}
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        </div>

        {/* tangan tulang: meraih ke kamera */}
        <div
          style={{
            position: "absolute",
            left: 80 * S,
            top: 1380 * S,
            width: 540 * S,
            height: 540 * S,
            transform: `translate(${handX}px, ${handY}px) scale(${handScale})`,
            transformOrigin: "94px 347px",
          }}
        >
          <Img
            src={staticFile("misteri/pocong-v3-hand.webp")}
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        </div>

        {/* kepala + kain atas: miring, menunduk, menoleh */}
        <div
          style={{
            position: "absolute",
            left: 100 * S,
            top: 40 * S,
            width: 820 * S,
            height: 1080 * S,
            transform: `translate(${headX}px, ${headY}px) rotate(${headRot}deg)`,
            transformOrigin: "450px 947px",
          }}
        >
          <Img
            src={staticFile("misteri/pocong-v3-head.webp")}
            style={{ width: "100%", height: "100%", display: "block" }}
          />
          {/* kilau MERAH di dalam rongga mata — ikut bergerak dengan kepala */}
          <svg
            width={820 * S}
            height={1080 * S}
            viewBox={`0 0 ${820 * S} ${1080 * S}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <defs>
              <radialGradient id="v3-eyeRed" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#FF2A18" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#C81E10" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#C81E10" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g opacity={eyeGlow}>
              <ellipse cx={347} cy={548} rx={40} ry={32} fill="url(#v3-eyeRed)" />
              <ellipse cx={600} cy={548} rx={40} ry={32} fill="url(#v3-eyeRed)" />
              <circle cx={347} cy={548} r={9} fill="#FF6A55" opacity={0.95} />
              <circle cx={600} cy={548} r={9} fill="#FF6A55" opacity={0.95} />
              <circle cx={347} cy={548} r={3.5} fill="#FFD9D2" />
              <circle cx={600} cy={548} r={3.5} fill="#FFD9D2" />
            </g>
          </svg>
        </div>

        {/* cahaya lilin + api bergoyang + tetes air (dalam zoom) */}
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <radialGradient id="v3-candleGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFB347" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#E8862A" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#E8862A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse
            cx={60}
            cy={820}
            rx={420}
            ry={560}
            fill="url(#v3-candleGlow)"
            opacity={0.28 * flick}
          />
          <g transform={`translate(${flameSway} 0)`}>
            <circle cx={14} cy={797} r={46} fill="url(#v3-candleGlow)" opacity={0.5 * flick} />
            <ellipse cx={14} cy={782} rx={10} ry={22} fill="#FFD98A" opacity={0.85 * flick} />
          </g>
          <WaterDrop frame={frame} />
        </svg>
      </div>

      {/* vignette + grain + subtitle (di luar zoom) */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <radialGradient id="v3-vignette" cx="0.5" cy="0.46" r="0.75">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="62%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.55" />
          </radialGradient>
          <filter id="v3-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width={W} height={H} fill="url(#v3-vignette)" />
        <rect width={W} height={H} filter="url(#v3-grain)" opacity={0.08} />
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
      <Audio src={staticFile("audio/kain-kafan-basah/pocong-trial-v3-mix.mp3")} />
    </AbsoluteFill>
  );
};
