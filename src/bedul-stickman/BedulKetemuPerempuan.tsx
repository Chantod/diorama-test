/**
 * BedulKetemuPerempuan — 1 KEJADIAN, 10,0 detik (300 frame @ 30fps, 1080x1920).
 * Bedul (komponen v7: topi logo B, hoodie teal, ekspresi stickman) jalan
 * sambil lihat HP, Sinta (karakter baru, gaya stickman sama) jalan bawa buku.
 * Mereka bertabrakan pelan di tengah jalan kampung pagi, buku jatuh,
 * Bedul pungutin dan serahin, mata ketemu, senyum malu-malu.
 * Tanpa VO, tanpa audio, tanpa watermark, tanpa KDM/ZEUS.
 * Subtitle akhir: "Bedul ketemu dia..." (dia = kuning).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BedulStickman } from "./BedulStickman";
import { SintaStickman } from "./PerempuanStickman";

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

export const BedulKetemuPerempuan: React.FC = () => {
  const frame = useCurrentFrame();
  const blink = Math.min(blinkAt(frame, 45), blinkAt(frame, 150), blinkAt(frame, 255));

  /* ---------- posisi X (eased per segmen) ---------- */
  // Bedul: kiri -> tengah (0-60 jalan, 60-95 mendekat, lalu diam di ~400)
  // Jarak akhir ke Sinta ~320px: kepala (r~158) tidak lagi tumpang tindih
  const bedulX =
    frame < 60
      ? lerp(190, 370, seg(frame, 0, 60))
      : frame < 95
        ? lerp(370, 400, seg(frame, 60, 95))
        : 400;
  // Sinta: kanan -> tengah (0-60 jalan, 60-95 mendekat, lalu diam di ~720)
  const sintaX =
    frame < 60
      ? lerp(890, 730, seg(frame, 0, 60))
      : frame < 95
        ? lerp(730, 720, seg(frame, 60, 95))
        : 720;

  /* ---------- fase ---------- */
  const walking = frame < 95;
  const collided = frame >= 95;
  const crouching = frame >= 105 && frame < 180;
  const eyeContact = frame >= 180;
  const finale = frame >= 240;

  /* ---------- tabrakan: recoil kecil + goyang kepala ---------- */
  const bump = collided ? Math.sin((frame - 95) * 0.5) * 8 * Math.max(0, 1 - (frame - 95) / 25) : 0;
  const bedulBumpX = collided ? -Math.abs(bump) * 0.6 : 0;
  const sintaBumpX = collided ? Math.abs(bump) * 0.6 : 0;

  /* ---------- jalan: bob + ayun lengan ---------- */
  const walkPhaseB = frame * 0.32;
  const walkPhaseS = frame * 0.32 + 1.4;
  const bobB = walking ? Math.abs(Math.sin(walkPhaseB)) * -10 : 0;
  const bobS = walking ? Math.abs(Math.sin(walkPhaseS)) * -10 : 0;

  /* ---------- Bedul jongkok 105-180 (turun + condong, eased masuk-keluar) ---------- */
  const crouchIn = seg(frame, 105, 125);
  const crouchOut = seg(frame, 165, 180);
  const crouch = crouchIn * (1 - crouchOut);
  const bedulY = 1180 + crouch * 70;
  const bedulScaleY = 1 - crouch * 0.07;
  const bedulHeadTilt = walking ? 10 : crouching ? 14 : eyeContact ? -3 : 4;

  /* ---------- ekspresi ---------- */
  const bedulExpr = collided && frame < 180 ? "surprised" : eyeContact ? "smile" : "neutral";
  const sintaExpr = collided && frame < 180 ? "surprised" : eyeContact ? "smile" : "neutral";

  /* ---------- HP Bedul: di tangan kanan saat jalan, hilang setelah tabrakan ---------- */
  const phoneOp = frame < 60 ? 1 : 1 - seg(frame, 60, 80);

  /* ---------- buku jatuh: mulai frame 92, jatuh ke tanah + pantul kecil ---------- */
  const fallT = seg(frame, 92, 112);
  const bounce =
    fallT >= 1
      ? Math.abs(Math.sin((frame - 112) * 0.35)) * 26 * Math.max(0, 1 - (frame - 112) / 22)
      : 0;
  const bookY = lerp(1060, 1560, fallT) - bounce;
  const bookRot = lerp(-6, 24, fallT);
  const bookRot2 = lerp(8, -18, fallT);
  const booksOnGround = frame >= 92 && frame < 165;
  /* buku di tangan Bedul saat jongkok (165-180), lalu pindah ke Sinta */
  const bookHandT = seg(frame, 150, 168);
  const bookToSinta = seg(frame, 168, 180);
  const handBookX = lerp(lerp(520, 540, bookHandT), 590, bookToSinta);
  const handBookY = lerp(lerp(1560, 1290, bookHandT), 1130, bookToSinta);

  /* ---------- kamera: push-in halus hanya di akhir ---------- */
  const camScale = lerp(1.0, 1.08, seg(frame, 240, 300));
  const subOp = seg(frame, 240, 258);

  return (
    <AbsoluteFill style={{ background: "#FFE9BE" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BFE3F2" />
            <stop offset="55%" stopColor="#FFE9BE" />
            <stop offset="100%" stopColor="#F7C98F" />
          </linearGradient>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD66B" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#FFD66B" stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(540 1050) scale(${camScale}) translate(-540 -1050)`}>
          {/* langit pagi + matahari + awan */}
          <rect x={-80} y={-60} width={1240} height={1300} fill="url(#sky)" />
          <circle cx={880} cy={210} r={170} fill="url(#sunGlow)" />
          <circle cx={880} cy={210} r={82} fill="#FFD66B" />
          <ellipse cx={230} cy={170} rx={95} ry={30} fill="#FFF6E6" />
          <ellipse cx={300} cy={150} rx={70} ry={26} fill="#FFF6E6" />
          <ellipse cx={700} cy={110} rx={80} ry={24} fill="#FFF6E6" opacity={0.9} />

          {/* rumah kiri */}
          <g>
            <rect x={-40} y={880} width={300} height={330} rx={8} fill="#F2D8A7" stroke="#3A2415" strokeWidth={5} />
            <path d="M -70 880 L 110 760 L 290 880 Z" fill="#C96F4A" stroke="#3A2415" strokeWidth={5} />
            <rect x={70} y={1010} width={80} height={200} rx={6} fill="#7A5230" stroke="#3A2415" strokeWidth={4} />
            <rect x={170} y={960} width={70} height={80} rx={6} fill="#BFE3F2" stroke="#3A2415" strokeWidth={4} />
          </g>
          {/* pohon kiri */}
          <g>
            <path d="M 330 1210 L 340 1020 L 360 1020 L 370 1210 Z" fill="#7A5230" />
            <circle cx={350} cy={980} r={85} fill="#5E9B4D" />
            <circle cx={300} cy={1020} r={55} fill="#6FAE5C" />
            <circle cx={400} cy={1020} r={55} fill="#548C44" />
          </g>
          {/* warung kopi kanan (tanpa teks, hanya gelas kopi di atap) */}
          <g>
            <rect x={800} y={980} width={280} height={230} rx={8} fill="#E8D9B0" stroke="#3A2415" strokeWidth={5} />
            <path d="M 780 980 L 940 880 L 1100 980 Z" fill="#5E8C6A" stroke="#3A2415" strokeWidth={5} />
            <rect x={830} y={1040} width={90} height={80} rx={6} fill="#BFE3F2" stroke="#3A2415" strokeWidth={4} />
            <rect x={960} y={1040} width={90} height={170} rx={6} fill="#7A5230" stroke="#3A2415" strokeWidth={4} />
            {/* gelas kopi di atas atap */}
            <path d="M 920 830 L 960 830 L 956 872 L 924 872 Z" fill="#FFFFFF" stroke="#3A2415" strokeWidth={4} />
            <path d="M 960 842 Q 978 842 978 856 Q 978 868 960 868" stroke="#3A2415" strokeWidth={4} fill="none" />
            <path d="M 930 822 Q 934 810 930 800 M 946 822 Q 950 810 946 800" stroke="#8A8A8A" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
          {/* bukit jauh */}
          <path d="M -80 1240 Q 300 1120 640 1220 Q 900 1140 1160 1240 L 1160 1300 L -80 1300 Z" fill="#8FBC6E" />

          {/* jalan kampung */}
          <rect x={-80} y={1240} width={1240} height={680} fill="#D9C49A" />
          <rect x={-80} y={1240} width={1240} height={14} fill="#C9B18C" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-60 + i * 320} y={1520} width={110} height={14} rx={7} fill="#FFF3D6" opacity={0.85} />
          ))}
          {/* rumput depan */}
          <rect x={-80} y={1760} width={1240} height={220} fill="#6FAE5C" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} d={`M ${-40 + i * 160} 1790 L ${-28 + i * 160} 1746 L ${-16 + i * 160} 1790 Z`} fill="#548C44" />
          ))}

          {/* ===== SINTA (kanan, menghadap kiri) ===== */}
          <g transform={`translate(${sintaX + sintaBumpX} ${1180 + bobS}) scale(-0.78 0.78)`}>
            <SintaStickman
              expr={sintaExpr}
              blink={blink}
              headTilt={crouching ? 10 : eyeContact ? -2 : 4}
              blush={eyeContact ? 0.55 : 0}
              armPose={frame < 92 ? "carry" : frame < 180 ? "reach" : "carry"}
              armSwing={walking ? Math.sin(walkPhaseS) * 0.12 : 0}
              hairSway={Math.sin(frame * 0.06) * 2}
            />
          </g>

          {/* ===== BEDUL (kiri, menghadap kanan) ===== */}
          <g
            transform={`translate(${bedulX + bedulBumpX} ${bedulY + bobB}) scale(0.78 ${0.78 * bedulScaleY}) rotate(${walking ? 3 : 0} 0 0)`}
          >
            <BedulStickman
              expr={bedulExpr}
              cap
              anger={collided && frame < 180 ? 0.25 : 0}
              blink={blink}
              headTilt={bedulHeadTilt}
              armSwing={walking ? Math.sin(walkPhaseB) * 0.14 : eyeContact ? 0.35 : 0.06}
              hairSway={Math.sin(frame * 0.06) * 2}
            />
            {/* pipi merona Bedul saat malu-malu (komponen tidak punya prop blush) */}
            {eyeContact && (
              <g opacity={seg(frame, 180, 210) * 0.85}>
                <ellipse cx={-138} cy={-278} rx={26} ry={15} fill="#F2A0A0" />
                <ellipse cx={138} cy={-278} rx={26} ry={15} fill="#F2A0A0" />
              </g>
            )}
            {/* HP di tangan kanan saat jalan (fade out setelah tabrakan) */}
            {phoneOp > 0 && (
              <g opacity={phoneOp} transform="translate(150 220) rotate(-18)">
                <rect x={-28} y={-52} width={56} height={104} rx={10} fill="#111111" stroke="#000000" strokeWidth={4} />
                <rect x={-20} y={-42} width={40} height={84} rx={6} fill="#0CEDB7" opacity={0.9} />
                <circle cx={0} cy={34} r={5} fill="#FFFFFF" />
              </g>
            )}
          </g>

          {/* ===== BUKU JATUH di tanah (92-164) ===== */}
          {booksOnGround && (
            <g>
              <g transform={`translate(520 ${bookY}) rotate(${bookRot})`}>
                <rect x={-55} y={-20} width={110} height={40} rx={5} fill="#2E7D6B" stroke="#0A0A0A" strokeWidth={4} />
                <rect x={-55} y={-20} width={14} height={40} fill="#1E5A4C" />
              </g>
              <g transform={`translate(600 ${bookY + 14}) rotate(${bookRot2})`}>
                <rect x={-55} y={-20} width={110} height={40} rx={5} fill="#D94F3D" stroke="#0A0A0A" strokeWidth={4} />
                <rect x={-55} y={-20} width={14} height={40} fill="#A83224" />
              </g>
            </g>
          )}
          {/* ===== BUKU di tangan Bedul -> diserahkan ke Sinta (165-180) ===== */}
          {frame >= 165 && frame < 180 && (
            <g transform={`translate(${handBookX} ${handBookY}) rotate(${lerp(24, 0, bookToSinta)})`}>
              <rect x={-55} y={-20} width={110} height={40} rx={5} fill="#2E7D6B" stroke="#0A0A0A" strokeWidth={4} />
              <rect x={-55} y={-20} width={14} height={40} fill="#1E5A4C" />
              <rect x={-45} y={26} width={110} height={40} rx={5} fill="#D94F3D" stroke="#0A0A0A" strokeWidth={4} />
              <rect x={-45} y={26} width={14} height={40} fill="#A83224" />
            </g>
          )}

          {/* hati kecil muncul saat mata ketemu (180-240, fade) */}
          {eyeContact && !finale && (
            <g opacity={seg(frame, 185, 200) * (1 - seg(frame, 225, 240))} transform="translate(560 760)">
              <path
                d="M 0 26 C -34 -6 -58 -22 -34 -44 C -18 -56 0 -44 0 -32 C 0 -44 18 -56 34 -44 C 58 -22 34 -6 0 26 Z"
                fill="#E87A6B"
                stroke="#0A0A0A"
                strokeWidth={4}
                strokeLinejoin="round"
                transform={`scale(${1 + 0.08 * Math.sin(frame * 0.2)})`}
              />
            </g>
          )}

          {/* subtitle akhir */}
          <g opacity={subOp}>
            <text
              x={540}
              y={1775}
              textAnchor="middle"
              fontFamily="Arial Black, Arial, sans-serif"
              fontSize={44}
              fontWeight={900}
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth={9}
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              <tspan>Bedul ketemu </tspan>
              <tspan fill="#FFD93B">dia</tspan>
              <tspan>...</tspan>
            </text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
