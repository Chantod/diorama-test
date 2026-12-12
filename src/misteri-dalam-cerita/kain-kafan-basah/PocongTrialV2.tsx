/**
 * PocongTrialV2 — TRIAL 5 detik desain Pocong untuk "Kain Kafan yang Basah"
 * (Misteri Dalam Cerita). BUKAN full video — user menilai desainnya dulu.
 *
 * BEDANYA DARI V1: Pocong TIDAK digambar SVG lagi (hasilnya bersih/halus,
 * pipi kayak blush, grain tak kelihatan — user bilang "kurang banget
 * editannya"). V2 memakai GAMBAR LUKISAN ASLI sebagai keyframe:
 * public/misteri/pocong-keyframe.webp (1152x2048, lukisan digital Pocong:
 * kafan putih kotor bernoda tanah + tali, tengkorak detail, tangan tulang,
 * lilin amber kiri, bulan biru-abu di jendela kanan, tekstur cat + grain).
 * Kode Remotion hanya menganimasikan motion comic DI ATAS gambar itu:
 * slow push-in, candle flicker, kilau redup di rongga mata, tetes air,
 * vignette + grain. Bukan AI video generator.
 *
 * CATATAN TEKNIS: <Img> Remotion TIDAK boleh di dalam <svg> (decode() tidak
 * ada di elemen SVG -> render gagal frame 0). Jadi gambar + overlay animasi
 * ada di <div> yang di-zoom, subtitle/vignette/grain di SVG terpisah di atas.
 *
 * Koordinat kunci (gambar 1152x2048 -> frame 1080x1920, skala 0,9375):
 * - pusat wajah tengkorak ~ (506, 703)
 * - rongga mata kiri ~ (436, 539), kanan ~ (652, 539)
 * - api lilin ~ (8, 797), tepi kiri bawah
 * - bulan ~ (998, 375), jendela kanan atas
 * - tangan tulang: kiri bawah, jari x 150-480, y 1400-1800
 *
 * 1080x1920, 30fps, 150 frame (5,0 dtk). Audio:
 * public/audio/kain-kafan-basah/pocong-trial-v2-mix.mp3 (VO kalimat
 * pertama v1, suara G, + drone + tetes air CC0 Openverse, loudnorm
 * two-pass -> -16,9 LUFS, TP -1,9 dB).
 *
 * Aksi: slow push-in 1.00->1.07 ke wajah -> kilau redup muncul di rongga
 * mata (0-2 dtk) -> setetes air jatuh dari kain kafan (2-3,5 dtk) ->
 * lilin berkedip halus sepanjang shot.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";

const W = 1080;
const H = 1920;

const SERIF = "Georgia, 'Times New Roman', serif";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoother = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- tetes air dari kain kafan ---------- */
const WaterDrop: React.FC<{ frame: number }> = ({ frame }) => {
  // jatuh 60-105 frame (2-3,5 dtk), cipratan 105-120
  const fall = smoother((frame - 60) / 45);
  const y = lerp(1300, 1600, fall);
  const splash = smoother((frame - 105) / 15);
  const dropOpacity =
    frame < 60 ? 0 : frame < 105 ? 1 : Math.max(0, 1 - (frame - 105) / 8);
  return (
    <g>
      {dropOpacity > 0 && (
        <g opacity={dropOpacity}>
          <path
            d={`M700 ${y - 26} C 712 ${y - 4}, 712 ${y + 10}, 700 ${y + 14} C 688 ${y + 10}, 688 ${y - 4}, 700 ${y - 26} Z`}
            fill="#BFD4DE"
          />
          <circle cx={696} cy={y - 4} r={3.5} fill="#EAF4F8" />
        </g>
      )}
      {frame >= 105 && frame < 125 && (
        <g opacity={1 - splash}>
          <ellipse
            cx={700}
            cy={1602}
            rx={10 + 46 * splash}
            ry={4 + 10 * splash}
            fill="none"
            stroke="#BFD4DE"
            strokeWidth={3}
          />
          <ellipse
            cx={700}
            cy={1602}
            rx={6 + 26 * splash}
            ry={2 + 6 * splash}
            fill="none"
            stroke="#EAF4F8"
            strokeWidth={2}
          />
        </g>
      )}
      {/* noda basah di kain, muncul setelah tetes jatuh */}
      {frame >= 60 && (
        <ellipse
          cx={700}
          cy={1296}
          rx={26}
          ry={18}
          fill="#4A3E2E"
          opacity={0.3 + 0.25 * fall}
        />
      )}
    </g>
  );
};

export const PocongTrialV2: React.FC = () => {
  const frame = useCurrentFrame();
  // slow push-in 1.00 -> 1.07 ke wajah (506, 703)
  const zoom = lerp(1, 1.07, smoother(frame / 150));
  // subtitle masuk 0,3 dtk
  const subIn = smoother((frame - 9) / 18);
  // kilau redup di rongga mata: muncul pelan 0-2 dtk, lalu berdenyut halus
  const eyeGlow =
    0.55 * smoother(frame / 60) * (0.85 + 0.15 * Math.sin(frame * 0.18));
  // candle flicker: osilasi halus dua frekuensi, bukan kedip kasar
  const flick =
    0.62 +
    0.22 * Math.sin(frame * 0.31) * Math.sin(frame * 0.13 + 1.2) +
    0.16 * Math.sin(frame * 0.53 + 0.7);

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
        <Img
          src={staticFile("misteri/pocong-keyframe.webp")}
          style={{ width: W, height: H, objectFit: "cover", display: "block" }}
        />
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <radialGradient id="v2-candleGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFB347" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#E8862A" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#E8862A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="v2-eyeGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFE9B0" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#FFC46B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FFC46B" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* kilau redup di dalam rongga mata (bukan mata kartun) */}
          <g opacity={eyeGlow}>
            <circle cx={436} cy={539} r={30} fill="url(#v2-eyeGlow)" />
            <circle cx={652} cy={539} r={30} fill="url(#v2-eyeGlow)" />
            <circle cx={436} cy={539} r={6} fill="#FFF3C4" opacity={0.8} />
            <circle cx={652} cy={539} r={6} fill="#FFF3C4" opacity={0.8} />
          </g>
          {/* cahaya lilin berkedip halus, menyapu sisi kiri */}
          <ellipse
            cx={60}
            cy={820}
            rx={420}
            ry={560}
            fill="url(#v2-candleGlow)"
            opacity={0.28 * flick}
          />
          <circle
            cx={14}
            cy={797}
            r={46}
            fill="url(#v2-candleGlow)"
            opacity={0.5 * flick}
          />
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
          <radialGradient id="v2-vignette" cx="0.5" cy="0.46" r="0.75">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="62%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.55" />
          </radialGradient>
          <filter id="v2-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width={W} height={H} fill="url(#v2-vignette)" />
        <rect width={W} height={H} filter="url(#v2-grain)" opacity={0.08} />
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
      <Audio src={staticFile("audio/kain-kafan-basah/pocong-trial-v2-mix.mp3")} />
    </AbsoluteFill>
  );
};
