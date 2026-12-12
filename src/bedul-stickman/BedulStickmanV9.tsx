/**
 * BedulStickmanV9 — PAKAIAN BIASA SAJA (polos).
 * Kaos polos lengan pendek biru muda, celana panjang dongker polos,
 * sepatu biasa simpel hitam. Tanpa hoodie, tanpa kantong, tanpa tali,
 * tanpa logo di dada, tanpa aksen teal di baju.
 * Topi hitam logo B dipertahankan, rambut pendek rapi, ekspresi
 * stickman senyum tipis (bukan marah penuh) supaya baju polosnya
 * kelihatan jelas. Tanpa teks sama sekali di showcase ini.
 * 150 frames @ 30fps, 1080x1920. Tanpa audio, tanpa watermark.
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

const blinkAt = (frame: number, center: number): number => {
  const d = frame - center;
  if (d < -4 || d >= 4) return 1;
  if (d < 0) return lerp(1, 0.12, smootherstep((d + 4) / 4));
  return lerp(0.12, 1, smootherstep(d / 4));
};

export const BedulStickmanV9: React.FC = () => {
  const frame = useCurrentFrame();

  const camScale = lerp(1.0, 1.05, seg(frame, 0, 150));
  const blink = Math.min(blinkAt(frame, 38), blinkAt(frame, 122));
  const breathe = 1 + 0.005 * Math.sin(frame * 0.08);
  const bobY = Math.sin(frame * 0.08) * 3;
  const hairSway = Math.sin(frame * 0.06) * 2;
  const armSwing = 0.06 + 0.045 * Math.sin(frame * 0.07);
  // Senyum tipis: kepala miring pelan ke kiri lalu kembali, eased
  const headTilt = 2 * Math.sin(frame * 0.03);

  return (
    <AbsoluteFill style={{ background: "#1F2C5C" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(540 960) scale(${camScale}) translate(-540 -960)`}>
          <rect x={-80} y={-60} width={1240} height={1250} fill="#1F2C5C" />
          <ellipse cx={140} cy={95} rx={115} ry={72} fill="#F2F2F2" />
          <ellipse cx={560} cy={55} rx={145} ry={82} fill="#F2F2F2" />
          <ellipse cx={960} cy={120} rx={100} ry={62} fill="#F2F2F2" opacity={0.9} />

          <polygon points="-80,1180 180,520 460,1180" fill="#7A9AC0" />
          <polygon points="180,520 240,640 120,640" fill="#F2F2F2" />
          <polygon points="420,1180 720,430 1020,1180" fill="#8AA5C8" />
          <polygon points="720,430 780,550 660,550" fill="#F2F2F2" />
          <polygon points="-80,1180 1160,1180 1160,980 700,1020 200,1080" fill="#8A3B12" />
          <polygon points="-80,1250 1160,1250 1160,1080 600,1120 100,1180" fill="#E8822E" />

          <rect x={-80} y={1180} width={1240} height={800} fill="#3D5A3F" />
          <polygon points="-80,1420 1160,1620 1160,1980 -80,1980" fill="#E8D9A8" />

          <g>
            <rect x={920} y={820} width={110} height={420} fill="#6B3A1F" />
            <ellipse cx={975} cy={680} rx={260} ry={230} fill="#009900" />
            <ellipse cx={860} cy={760} rx={150} ry={120} fill="#00A800" />
          </g>

          <g transform={`translate(540 ${1010 + bobY}) scale(${1.12 * breathe})`}>
            <BedulStickman
              expr="smile"
              cap
              anger={0}
              blink={blink}
              headTilt={headTilt}
              armSwing={armSwing}
              hairSway={hairSway}
            />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
