/**
 * BedulStickmanV3 — revisi "LEBIH SMOOTH" dari v2 (file baru, v2 tidak ditimpa).
 * 150 frames @ 30fps, 1080x1920. Semua transisi smootherstep / easeInOutCubic,
 * tanpa snap antar pose:
 * - Kamera push-in 1.00 -> 1.05 eased penuh 0-5 dtk.
 * - Anger 0,55 -> 1 naik pelan eased 2-3,5 dtk, dengan anticipation: kepala
 *   menunduk dikit dulu (60-75f) baru settle.
 * - Kedip halus: scaleY mata turun 4 frame + naik 4 frame (bukan on/off).
 * - Secondary motion: napas (badan bob + scale pelan), rambut goyang tipis,
 *   lengan ayun pelan, aura fade-in + scale halus (bukan pop).
 * - Halo abu-abu v2 DIHAPUS — diganti glow hangat lembut yang fade.
 * - Awan atas dikecilin ~50% dari v2.
 * Pill atas DIHAPUS — karakter ini BEDUL. Subtitle font 40 "kemudian mengeluarkan
 * jurus pamungkas" (jurus kuning). Tanpa audio, tanpa watermark.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BedulStickman } from "./BedulStickman";

const W = 1080;
const H = 1920;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smootherstep = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const seg = (frame: number, a: number, b: number) => smootherstep((frame - a) / (b - a));

/** Kedip halus: turun 4 frame, naik 4 frame, pusat di `center`. */
const blinkAt = (frame: number, center: number): number => {
  const d = frame - center;
  if (d < -4 || d >= 4) return 1;
  if (d < 0) return lerp(1, 0.12, smootherstep((d + 4) / 4));
  return lerp(0.12, 1, smootherstep(d / 4));
};

export const BedulStickmanV3: React.FC = () => {
  const frame = useCurrentFrame();

  // Kamera slow push-in 1.00 -> 1.05, eased penuh dari awal sampai akhir
  const camScale = lerp(1.0, 1.05, seg(frame, 0, 150));
  // Marah naik pelan eased 2-3,5 dtk (60-105f), tanpa lompat
  const anger = lerp(0.55, 1, seg(frame, 60, 105));
  // Kedip halus (pusat frame 38 dan 122): 4 frame turun + 4 frame naik
  const blink = Math.min(blinkAt(frame, 38), blinkAt(frame, 122));
  // Anticipation + follow-through: kepala menunduk dikit dulu (60-78f),
  // lalu settle pelan kembali (78-130f)
  const headTilt = 2 + 4 * seg(frame, 60, 78) * (1 - seg(frame, 78, 130));
  // Goyang marah halus 2-3,5 dtk, envelope masuk-keluar eased (bukan on/off)
  const shakeEnv = seg(frame, 60, 75) * (1 - seg(frame, 95, 110));
  const shake = Math.sin(frame * 0.9) * 3 * shakeEnv;
  // Aura / garis gerak: fade-in + scale halus 3,5-5 dtk (105-135f)
  const aura = seg(frame, 105, 135);
  const auraScale = lerp(0.88, 1.04, seg(frame, 105, 150));
  const auraPulse = 0.85 + 0.15 * Math.sin(frame * 0.22);
  // Subtitle muncul halus 3,5-5 dtk
  const subOp = seg(frame, 105, 118);
  // Napas halus: scale + bob vertikal pelan (frekuensi rendah, tanpa patah)
  const breathe = 1 + 0.005 * Math.sin(frame * 0.08);
  const bobY = Math.sin(frame * 0.08) * 3;
  // Rambut goyang tipis mengikuti kepala, lengan ayun pelan
  const hairSway = Math.sin(frame * 0.06) * 2.5;
  const armSwing = 0.06 + 0.045 * Math.sin(frame * 0.07);

  return (
    <AbsoluteFill style={{ background: "#1F2C5C" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(540 960) scale(${camScale}) translate(-540 -960)`}>
          {/* langit malam biru gelap */}
          <rect x={-80} y={-60} width={1240} height={1250} fill="#1F2C5C" />
          {/* awan / bulan putih di atas — DIKECILIN ~50% dari v2 */}
          <ellipse cx={140} cy={95} rx={115} ry={72} fill="#F2F2F2" />
          <ellipse cx={560} cy={55} rx={145} ry={82} fill="#F2F2F2" />
          <ellipse cx={960} cy={120} rx={100} ry={62} fill="#F2F2F2" opacity={0.9} />

          {/* gunung segitiga */}
          <polygon points="-80,1180 180,520 460,1180" fill="#7A9AC0" />
          <polygon points="180,520 240,640 120,640" fill="#F2F2F2" />
          <polygon points="420,1180 720,430 1020,1180" fill="#8AA5C8" />
          <polygon points="720,430 780,550 660,550" fill="#F2F2F2" />
          {/* bukit cokelat-oranye tengah */}
          <polygon points="-80,1180 1160,1180 1160,980 700,1020 200,1080" fill="#8A3B12" />
          <polygon points="-80,1250 1160,1250 1160,1080 600,1120 100,1180" fill="#E8822E" />

          {/* tanah hijau gelap — sampai bawah frame */}
          <rect x={-80} y={1180} width={1240} height={800} fill="#3D5A3F" />
          {/* jalan tanah krem diagonal */}
          <polygon points="-80,1420 1160,1620 1160,1980 -80,1980" fill="#E8D9A8" />

          {/* pohon hijau kanan */}
          <g>
            <rect x={920} y={820} width={110} height={420} fill="#6B3A1F" />
            <ellipse cx={975} cy={680} rx={260} ry={230} fill="#009900" />
            <ellipse cx={860} cy={760} rx={150} ry={120} fill="#00A800" />
          </g>

          {/* glow hangat lembut di belakang karakter saat aura (bukan cakram abu-abu) */}
          <g
            transform={`translate(540 620) scale(${auraScale}) translate(-540 -620)`}
            opacity={aura * auraPulse}
          >
            <circle cx={540} cy={620} r={340} fill="#FFD93B" opacity={0.05} />
            <circle cx={540} cy={620} r={260} fill="#FFC93B" opacity={0.07} />
            <circle cx={540} cy={620} r={190} fill="#FFE9A8" opacity={0.06} />
          </g>
          {/* aura: garis gerak tipis, tumbuh + fade halus */}
          <g
            transform={`translate(540 620) scale(${auraScale}) translate(-540 -620)`}
            opacity={aura * auraPulse}
            stroke="#FFE9A8"
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {[-70, -35, 0, 35, 70].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 540 + Math.sin(rad) * 300;
              const y1 = 620 + -Math.cos(rad) * 260;
              const x2 = 540 + Math.sin(rad) * 360;
              const y2 = 620 + -Math.cos(rad) * 320;
              return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
          </g>

          {/* karakter di tengah, dengan napas + bob halus */}
          <g transform={`translate(${540 + shake} ${1010 + bobY}) scale(${1.12 * breathe})`}>
            <BedulStickman
              expr="angry"
              anger={anger}
              blink={blink}
              headTilt={headTilt}
              armSwing={armSwing}
              hairSway={hairSway}
            />
          </g>

          {/* tanpa pill — karakter ini BEDUL */}

          {/* subtitle bawah (3,5-5 dtk): kata "jurus" kuning, sisanya putih */}
          <g opacity={subOp}>
            <text
              x={540}
              y={1775}
              textAnchor="middle"
              fontFamily="Arial Black, Arial, sans-serif"
              fontSize={40}
              fontWeight={900}
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth={8}
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              <tspan>kemudian mengeluarkan </tspan>
              <tspan fill="#FFD93B">jurus</tspan>
              <tspan> pamungkas</tspan>
            </text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
