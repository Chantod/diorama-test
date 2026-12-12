/**
 * BedulStickmanV6 — RAMBUT RAPI di bawah topi + BAJU KEREN: hoodie hitam
 * oversized aksen teal (kantong kanguru + tali + logo B dada) + sneakers.
 * Topi cap hitam logo B dipertahankan, MATA NORMAL.
 * 150 frames @ 30fps, 1080x1920. Showcase: expr neutral, mata terbuka penuh
 * (putih mata + iris coklat + pupil + highlight), sempat melirik pelan
 * kiri-kanan. Glow akhir benar-benar diffuse (radial gradient, tanpa tepi
 * lingkaran). Tanpa pill. Subtitle "kemudian mengeluarkan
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

const blinkAt = (frame: number, center: number): number => {
  const d = frame - center;
  if (d < -4 || d >= 4) return 1;
  if (d < 0) return lerp(1, 0.12, smootherstep((d + 4) / 4));
  return lerp(0.12, 1, smootherstep(d / 4));
};

export const BedulStickmanV6: React.FC = () => {
  const frame = useCurrentFrame();

  const camScale = lerp(1.0, 1.05, seg(frame, 0, 150));
  const blink = Math.min(blinkAt(frame, 38), blinkAt(frame, 122));
  // Lirik pelan: tengah -> kiri (30-60f) -> kanan (75-105f) -> tengah (120-145f)
  const lookX =
    lerp(0, -0.85, seg(frame, 30, 60)) * (1 - seg(frame, 75, 90)) +
    lerp(0, 0.85, seg(frame, 90, 110)) * (1 - seg(frame, 125, 145));
  const lookY = lerp(0, 0.25, seg(frame, 30, 60)) * (1 - seg(frame, 120, 145));
  // Kepala ikut lirik sedikit, halus
  const headTilt = 1 + 2 * seg(frame, 30, 60) * (1 - seg(frame, 120, 145));
  const aura = seg(frame, 105, 135);
  const auraScale = lerp(0.92, 1.02, seg(frame, 105, 150));
  const subOp = seg(frame, 105, 118);
  const breathe = 1 + 0.005 * Math.sin(frame * 0.08);
  const bobY = Math.sin(frame * 0.08) * 3;
  const hairSway = Math.sin(frame * 0.06) * 2.5;
  const armSwing = 0.06 + 0.045 * Math.sin(frame * 0.07);

  return (
    <AbsoluteFill style={{ background: "#1F2C5C" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="warmGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD93B" stopOpacity={0.22} />
            <stop offset="55%" stopColor="#FFD93B" stopOpacity={0.08} />
            <stop offset="100%" stopColor="#FFD93B" stopOpacity={0} />
          </radialGradient>
        </defs>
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

          {/* glow diffuse: radial gradient, tanpa tepi lingkaran */}
          <ellipse
            cx={540}
            cy={620}
            rx={430}
            ry={400}
            fill="url(#warmGlow)"
            opacity={aura}
            transform={`translate(540 620) scale(${auraScale}) translate(-540 -620)`}
          />
          {/* garis gerak tipis, fade halus */}
          <g
            transform={`translate(540 620) scale(${auraScale}) translate(-540 -620)`}
            opacity={aura * (0.85 + 0.15 * Math.sin(frame * 0.22))}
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

          <g transform={`translate(540 ${1010 + bobY}) scale(${1.12 * breathe})`}>
            <BedulStickman
              expr="neutral"
              cap
              anger={0}
              blink={blink}
              headTilt={headTilt}
              armSwing={armSwing}
              hairSway={hairSway}
              lookX={lookX}
              lookY={lookY}
            />
          </g>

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
