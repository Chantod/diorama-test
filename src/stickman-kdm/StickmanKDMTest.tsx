/**
 * StickmanKDMTest — showcase 5 detik model StickmanKDM (replikasi referensi).
 * 150 frames @ 30fps, 1080x1920. Latar malam seperti referensi: langit biru
 * gelap, bulan/awan putih, gunung segitiga, pohon hijau kanan, jalan tanah krem.
 * 0-2 dtk diam marah + kedip sekali, 2-3,5 dtk mata makin menyipit (marah naik),
 * 3,5-5 dtk aura/garis gerak + subtitle "kemudian mengeluarkan jurus pamungkas".
 * Pill atas: "10 KDM vs 100 ZEUS". Tanpa audio, tanpa watermark.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { StickmanKDM } from "./StickmanKDM";

const W = 1080;
const H = 1920;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smootherstep = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const seg = (frame: number, a: number, b: number) => smootherstep((frame - a) / (b - a));

export const StickmanKDMTest: React.FC = () => {
  const frame = useCurrentFrame();

  // Kamera slow push-in 1.00 -> 1.05, pusat (540, 960)
  const camScale = lerp(1.0, 1.05, seg(frame, 0, 150));
  // Marah naik 2-3,5 dtk
  const anger = lerp(0.55, 1, seg(frame, 60, 105));
  // Kedip sekali di 0-2 dtk (frame 36-39), dan sekali lagi 3,5-5 dtk (frame 120-123)
  const inBlink = (frame >= 36 && frame < 40) || (frame >= 120 && frame < 124);
  const blink = inBlink ? 0.12 : 1;
  // Goyang marah halus 2-3,5 dtk
  const shake = frame >= 60 && frame < 105 ? Math.sin(frame * 0.9) * 3 : 0;
  // Aura / garis gerak 3,5-5 dtk
  const aura = seg(frame, 105, 120);
  const auraPulse = 0.75 + 0.25 * Math.sin(frame * 0.35);
  // Subtitle muncul 3,5-5 dtk
  const subOp = seg(frame, 105, 118);
  // Napas halus
  const breathe = 1 + 0.004 * Math.sin(frame * 0.1);

  return (
    <AbsoluteFill style={{ background: "#1F2C5C" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(540 960) scale(${camScale}) translate(-540 -960)`}>
          {/* langit malam biru gelap */}
          <rect x={-80} y={-60} width={1240} height={1250} fill="#1F2C5C" />
          {/* awan / bulan putih di atas */}
          <ellipse cx={120} cy={110} rx={230} ry={150} fill="#F2F2F2" />
          <ellipse cx={560} cy={60} rx={290} ry={170} fill="#F2F2F2" />
          <ellipse cx={980} cy={140} rx={200} ry={130} fill="#F2F2F2" opacity={0.9} />

          {/* gunung segitiga */}
          <polygon points="-80,1180 180,520 460,1180" fill="#7A9AC0" />
          <polygon points="180,520 240,640 120,640" fill="#F2F2F2" />
          <polygon points="420,1180 720,430 1020,1180" fill="#8AA5C8" />
          <polygon points="720,430 780,550 660,550" fill="#F2F2F2" />
          {/* bukit cokelat-oranye tengah */}
          <polygon points="-80,1180 1160,1180 1160,980 700,1020 200,1080" fill="#8A3B12" />
          <polygon points="-80,1250 1160,1250 1160,1080 600,1120 100,1180" fill="#E8822E" />

          {/* tanah hijau gelap — sampai bawah frame supaya tidak ada celah
              langit di antara tanah dan jalan diagonal */}
          <rect x={-80} y={1180} width={1240} height={800} fill="#3D5A3F" />
          {/* jalan tanah krem diagonal */}
          <polygon points="-80,1420 1160,1620 1160,1980 -80,1980" fill="#E8D9A8" />

          {/* pohon hijau kanan */}
          <g>
            <rect x={920} y={820} width={110} height={420} fill="#6B3A1F" />
            <ellipse cx={975} cy={680} rx={260} ry={230} fill="#009900" />
            <ellipse cx={860} cy={760} rx={150} ry={120} fill="#00A800" />
          </g>

          {/* aura: garis gerak tipis di sekeliling karakter (3,5-5 dtk) */}
          <g opacity={aura * auraPulse} stroke="#FFE9A8" strokeWidth={7} strokeLinecap="round">
            {[-70, -35, 0, 35, 70].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 540 + Math.sin(rad) * 300;
              const y1 = 620 + -Math.cos(rad) * 260;
              const x2 = 540 + Math.sin(rad) * 360;
              const y2 = 620 + -Math.cos(rad) * 320;
              return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
          </g>
          {/* halo cahaya tipis di belakang kepala saat aura */}
          <circle cx={540} cy={620} r={300} fill="#FFD93B" opacity={aura * 0.07} />

          {/* karakter di tengah */}
          <g transform={`translate(${540 + shake} 1010) scale(${1.12 * breathe})`}>
            <StickmanKDM expr="angry" anger={anger} blink={blink} headTilt={2} armSwing={0.06} />
          </g>

          {/* pill atas: 10 KDM vs 100 ZEUS */}
          <g transform="translate(48 210)">
            <rect x={0} y={0} width={430} height={72} rx={16} fill="#0F172A" opacity={0.88} stroke="#334155" strokeWidth={2} />
            <text x={22} y={49} fontFamily="Arial, sans-serif" fontSize={38} fontWeight={800}>
              <tspan fill="#FFD93B">10 KDM</tspan>
              <tspan fill="#FFFFFF"> vs </tspan>
              <tspan fill="#7AC8F0">100 ZEUS</tspan>
            </text>
          </g>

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
