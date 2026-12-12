import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import scriptData from "./data/script-balas-dendam-ep1.json";
import { BDCharOnStage, BDExpr, BDWho } from "./BalasDendamCharacters";

/**
 * Balas Dendam Mantan Tunangan — Episode 1 "Dibuang di Hari Bahagia"
 * GAYA "Cinematic C-drama" (keputusan 12 Des 2026 22.47 WIB): sistem visual
 * BARU khusus seri ini — karakter proporsi realistis + wajah detail
 * (BalasDendamCharacters.tsx), bahasa kamera sinematik, color script
 * dingin → hangat. JANGAN samakan dengan Drama Otak (flat outline tebal).
 *
 * GERAK MULUS (motion-design-skill + gsap-skills + anime + motion):
 * - Personalitas: Premium (350-600ms, cubic-bezier(0.4,0,0.2,1), 0 overshoot).
 * - Easing (diterjemahkan ke Remotion, BUKAN GSAP wall-clock):
 *   premium = cubic-bezier(0.4,0,0.2,1); power3.out = 1-(1-t)^3 (masuk);
 *   back.out(1.7) = penekanan bubble; expo-out = kaget (shock).
 * - Kamera: glide smootherstep 24 frame (0,8 dtk) + creeping push-in di
 *   setiap hold (+4% per shot, power3.out). TIDAK ADA gerakan linear,
 *   TIDAK ADA hold statis, TIDAK ADA transisi kasar.
 * - Ekspresi morph 18 frame (Premium), bubble masuk 18 frame back.out(1.7).
 * - Tiga lapis gerak: primer (kamera/tokoh) + sekunder (bubble/grade) +
 *   ambient (debu, chandelier, kelopak mawar).
 * Format: 1080x1920, 30fps, animasi 2D dari kode. TANPA subtitle karaoke:
 * dialog = bubble, narasi = suara + visual. Adegan: A aula pertunangan,
 * B koridor, C aula kembali + end card.
 */

type Word = { t: string; start: number; end: number };
type Line = {
  id: string;
  scene: string;
  speaker: "N" | "Rani" | "Maya" | "Dimas" | "Laras";
  text: string;
  startFrame: number;
  endFrame: number;
  words: Word[];
};
const lines = scriptData.lines as Line[];
const LOGO = staticFile("brand/ngintip-dalem-logo-revisi.webp");
const AUDIO = staticFile("audio/balas-dendam-ep1/narasi-balas-dendam-ep1.mp3");

const INK = "#26211C";
const PAPER = "#FFF6E9";
const RED = "#E33E2B";
const GOLD = "#D9A441";

/* ---------------- easing (GSAP/anime → Remotion, deterministik) ----------------
 * premium: cubic-bezier(0.4,0,0.2,1) — signature easing seri ini.
 * power3Out: GSAP power3.out — semua entrance. backOut17: GSAP back.out(1.7)
 * — penekanan (bubble). expoOut: kejutan/kaget. smootherstep: glide kamera. */
const premium = Easing.bezier(0.4, 0, 0.2, 1);
const power3Out = (t: number) => 1 - Math.pow(1 - t, 3);
const backOut17 = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const smootherstep = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

const ease = (v: number, inMin = 0, inMax = 1, outMin = 0, outMax = 1) =>
  interpolate(v, [inMin, inMax], [outMin, outMax], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** interpolate dengan easing kustom (pakai fungsi easing, bukan linear). */
const easeWith = (
  v: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  easing: (t: number) => number,
) => {
  const t = ease(v, inMin, inMax, 0, 1);
  return outMin + (outMax - outMin) * easing(t);
};

/* ---------------- timeline ekspresi (dari script JSON, morph 18 frame) ---------------- */
type ExprState = { expr: BDExpr; from: BDExpr; mix: number };
type ExprEvent = { at: number; who: BDWho; expr: BDExpr };
const EXPR_EVENTS = ((scriptData as { exprEvents?: ExprEvent[] }).exprEvents ?? []) as ExprEvent[];
const exprState = (who: BDWho, frame: number): ExprState => {
  const evs = EXPR_EVENTS.filter((e) => e.who === who && e.at <= frame);
  const cur = evs[evs.length - 1];
  const prev = evs[evs.length - 2];
  if (!cur) return { expr: "neutral", from: "neutral", mix: 1 };
  /* Surprise (shock): ease-out-expo, 9 frame (150-300ms) — cepat meledak.
     Emosi lain: Premium 18 frame (0,6 dtk). */
  const dur = cur.expr === "shock" ? 9 : 18;
  const easing = cur.expr === "shock" ? expoOut : premium;
  return {
    expr: cur.expr,
    from: prev ? prev.expr : cur.expr,
    mix: easeWith(frame - cur.at, 0, dur, 0, 1, easing),
  };
};

/* ---------------- kamera sinematik (focus-based) ----------------
 * Layout panggung: tokoh di x 20/520, y 400, scale 1.5 (viewBox 360x640,
 * kepala cy 150, mata cy 158). Pusat kepala layar: kiri (290,625),
 * kanan (790,625); pusat mata: (290,637) / (790,637).
 * focus(px,py,s): tx = 540 - px*s, ty = 960 - py*s. */
const focus = (px: number, py: number, s: number) => ({
  s,
  tx: 540 - px * s,
  ty: 960 - py * s,
});
type ShotKind = "two" | "left" | "right" | "eyeL" | "eyeR" | "otsL" | "otsR";
type Shot = { at: number; kind: ShotKind };
const SHOTS = ((scriptData as { shots?: Shot[] }).shots ?? []) as Shot[];
const CAM: Record<ShotKind, { s: number; tx: number; ty: number }> = {
  two: { s: 1, tx: 0, ty: 0 },
  left: focus(290, 625, 1.7),
  right: focus(790, 625, 1.7),
  eyeL: focus(290, 637, 2.9),
  eyeR: focus(790, 637, 2.9),
  otsL: focus(790, 625, 1.35),
  otsR: focus(290, 625, 1.35),
};
/** Kamera: glide smootherstep 24 frame + creeping push-in +4% per shot
 *  (power3.out) — tidak ada hold statis, tidak ada lompatan. */
const cameraAt = (frame: number) => {
  if (SHOTS.length === 0) return CAM.two;
  let curIdx = 0;
  for (let i = 0; i < SHOTS.length; i++) {
    if (SHOTS[i].at <= frame) curIdx = i;
    else break;
  }
  const cur = SHOTS[curIdx];
  const prev = SHOTS[Math.max(0, curIdx - 1)];
  const t = smootherstep((frame - cur.at) / 24);
  const a = CAM[prev.kind];
  const b = CAM[cur.kind];
  const nextAt = SHOTS[curIdx + 1] ? SHOTS[curIdx + 1].at : cur.at + 90;
  const shotDur = Math.max(30, nextAt - cur.at);
  const creep = 1 + 0.04 * power3Out(Math.min(1, (frame - cur.at) / shotDur));
  return {
    s: (a.s + (b.s - a.s) * t) * creep,
    tx: a.tx + (b.tx - a.tx) * t,
    ty: a.ty + (b.ty - a.ty) * t,
  };
};

/* ---------------- color script: dingin → hangat ----------------
 * Keyframe (frame, cold, warm). Dingin = overlay biru-abu saat penghinaan;
 * hangat = overlay emas saat Rani bangkit. Interpolasi smootherstep. */
const GRADE_KEYS: { at: number; cold: number; warm: number }[] = [
  { at: 0, cold: 0.2, warm: 0 },
  { at: 1006, cold: 0.2, warm: 0 },
  { at: 1400, cold: 0.14, warm: 0.02 },
  { at: 1840, cold: 0.08, warm: 0.06 },
  { at: 2189, cold: 0.04, warm: 0.1 },
  { at: 2339, cold: 0, warm: 0.16 },
  { at: 2662, cold: 0, warm: 0.16 },
];
const gradeAt = (frame: number) => {
  let i = 0;
  for (let k = 0; k < GRADE_KEYS.length; k++) {
    if (GRADE_KEYS[k].at <= frame) i = k;
    else break;
  }
  const a = GRADE_KEYS[i];
  const b = GRADE_KEYS[Math.min(GRADE_KEYS.length - 1, i + 1)];
  const t = a.at === b.at ? 1 : smootherstep((frame - a.at) / (b.at - a.at));
  return { cold: a.cold + (b.cold - a.cold) * t, warm: a.warm + (b.warm - a.warm) * t };
};

/* ---------------- latar aula pertunangan (dingin, desaturasi) ---------------- */
const AulaBg: React.FC<{ frame: number; sceneStart: number; sceneDur: number }> = ({
  frame,
  sceneStart,
  sceneDur,
}) => {
  const p = ease(frame - sceneStart, 0, Math.max(1, sceneDur), 0, 1);
  const zoom = 1 + 0.04 * p;
  const flicker = 0.85 + 0.15 * Math.sin(frame / 24);
  /* debu beterbangan (ambient): 6 titik, drift lambat sine */
  const motes = [0, 1, 2, 3, 4, 5].map((i) => ({
    x: 150 + i * 170 + Math.sin(frame / 70 + i * 1.7) * 14,
    y: 500 + ((i * 173) % 700) + Math.sin(frame / 55 + i) * 10,
    o: 0.25 + 0.2 * Math.sin(frame / 40 + i * 2.3),
  }));
  return (
    <div
      style={{
        position: "absolute",
        inset: -40,
        transform: `scale(${zoom})`,
        background: "linear-gradient(180deg, #E9E2D2 0%, #CFC6B2 100%)",
        overflow: "hidden",
      }}
    >
      {/* chandelier */}
      <div style={{ position: "absolute", left: 470, top: 0 }}>
        <div style={{ width: 6, height: 120, background: INK, marginLeft: 67 }} />
        <div style={{ width: 140, height: 26, background: GOLD, border: `3px solid ${INK}`, borderRadius: 13, marginTop: -4 }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 12 + i * 26,
              top: 22,
              width: 16,
              height: 22,
              borderRadius: "50%",
              background: "#FFE9A8",
              opacity: flicker,
              border: `2px solid ${INK}`,
            }}
          />
        ))}
      </div>
      {/* papan monogram R & D */}
      <div
        style={{
          position: "absolute",
          left: 340,
          top: 170,
          width: 400,
          height: 200,
          background: "#2E2620",
          border: `4px solid ${GOLD}`,
          borderRadius: 16,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "4px 4px 0 rgba(38,33,28,0.18)",
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 900, color: "#FFE66D", letterSpacing: 2 }}>R ♥ D</div>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 6, color: "#FFF6E9", marginTop: 8 }}>PERTUNANGAN</div>
      </div>
      {/* lengkung bunga */}
      <div style={{ position: "absolute", left: 300, top: 380, width: 480, height: 60, display: "flex", justifyContent: "space-between" }}>
        {["#B0483E", "#C89A5A", "#C97B8A", "#7FA98F", "#B0483E", "#C89A5A"].map((c, i) => (
          <div key={i} style={{ width: 44, height: 44, borderRadius: "50%", background: c, border: `3px solid ${INK}` }} />
        ))}
      </div>
      {/* tirai samping (dingin, redup) */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 90, height: 900, background: "linear-gradient(180deg, #8A6A62, #6E4A44)", borderRight: `3px solid ${INK}`, opacity: 0.9 }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: 90, height: 900, background: "linear-gradient(180deg, #8A6A62, #6E4A44)", borderLeft: `3px solid ${INK}`, opacity: 0.9 }} />
      {/* meja bundar tamu */}
      {[150, 830].map((x) => (
        <div key={x} style={{ position: "absolute", left: x, top: 1080 }}>
          <div style={{ width: 130, height: 90, background: "#EDE6D6", border: `3px solid ${INK}`, borderRadius: "50%", borderBottomLeftRadius: 8, borderBottomRightRadius: 8 }} />
          <div style={{ position: "absolute", left: 55, top: -30, width: 20, height: 34, background: "#7FA8B8", border: `2px solid ${INK}`, borderRadius: 6 }} />
        </div>
      ))}
      {/* kepala tamu (siluet penonton) */}
      {[70, 170, 920, 1010].map((x, i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 1230, width: 74, height: 74, borderRadius: "50%", background: "#3A2E26", border: `3px solid ${INK}` }} />
      ))}
      {/* lantai + karpet */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, height: 660, background: "#9A6B42" }}>
        <div style={{ height: 14, background: "#B08255" }} />
      </div>
      <div style={{ position: "absolute", left: 340, top: 1300, width: 400, height: 660, background: "#8E3535", borderLeft: `3px solid ${GOLD}`, borderRight: `3px solid ${GOLD}` }} />
      {/* debu ambient */}
      {motes.map((m, i) => (
        <div key={i} style={{ position: "absolute", left: m.x, top: m.y, width: 7, height: 7, borderRadius: "50%", background: "#FFF6E9", opacity: m.o }} />
      ))}
    </div>
  );
};

/* ---------------- latar koridor (dingin, sepi) ---------------- */
const CorridorBg: React.FC<{ frame: number; sceneStart: number; sceneDur: number }> = ({
  frame,
  sceneStart,
  sceneDur,
}) => {
  const p = ease(frame - sceneStart, 0, Math.max(1, sceneDur), 0, 1);
  const zoom = 1 + 0.04 * p;
  const flicker = 0.9 + 0.1 * Math.sin(frame / 30);
  return (
    <div
      style={{
        position: "absolute",
        inset: -40,
        transform: `scale(${zoom})`,
        background: "linear-gradient(180deg, #D8DEE8 0%, #AEBACB 100%)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 400,
          top: 200,
          width: 280,
          height: 420,
          borderRadius: 16,
          border: `4px solid ${INK}`,
          background: "linear-gradient(180deg, #F7B267 0%, #D96C4F 100%)",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", right: 40, top: 40, width: 70, height: 70, borderRadius: "50%", background: "#FFF3C4" }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 100, height: 140, background: "#5A4632" }} />
        <div style={{ position: "absolute", left: 110, bottom: 0, width: 170, height: 190, background: "#4A3826" }} />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8, background: INK, opacity: 0.85, marginLeft: 136 }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 8, background: INK, opacity: 0.85, marginTop: 200 }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 300 }}>
        <div style={{ width: 70, height: 34, background: INK, borderRadius: "8px 8px 0 0" }} />
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#FFE9A8", opacity: flicker, marginLeft: 15, marginTop: 4, border: `2px solid ${INK}` }} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 700, width: 190, height: 600, background: "#7A5A38", border: `4px solid ${INK}`, borderRadius: 10 }}>
        <div style={{ position: "absolute", left: 20, top: 20, right: 20, bottom: 20, border: `2px solid rgba(38,33,28,0.4)`, borderRadius: 6 }} />
        <div style={{ position: "absolute", right: 16, top: 280, width: 16, height: 16, borderRadius: "50%", background: GOLD, border: `2px solid ${INK}` }} />
      </div>
      <div style={{ position: "absolute", right: 90, top: 1080 }}>
        <div style={{ width: 90, height: 70, background: "#B65C38", borderRadius: "8px 8px 20px 20px", border: `3px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 8, top: -70, width: 26, height: 80, background: "#3E7A4E", borderRadius: "50%", transform: "rotate(-24deg)" }} />
        <div style={{ position: "absolute", left: 34, top: -86, width: 26, height: 96, background: "#4C8A5C", borderRadius: "50%" }} />
        <div style={{ position: "absolute", left: 58, top: -70, width: 26, height: 80, background: "#3E7A4E", borderRadius: "50%", transform: "rotate(24deg)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, height: 660, background: "#8E8578" }}>
        <div style={{ height: 10, background: "#A99E8E" }} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: 120 + i * 260, top: 0, width: 3, height: 660, background: "rgba(38,33,28,0.18)" }} />
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 60%, rgba(30,35,55,0.28) 100%)" }} />
    </div>
  );
};

/* ---------------- gelas + bunga di meja depan (aula) ---------------- */
const AulaTableItems: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {[330, 700].map((x, i) => (
        <div key={i} style={{ position: "absolute", left: x, top: 1260 }}>
          <div style={{ width: 44, height: 70, background: "rgba(255,246,233,0.85)", border: `3px solid ${INK}`, borderRadius: "6px 6px 16px 16px" }} />
          <div style={{ position: "absolute", left: 14, top: 70, width: 16, height: 26, background: INK }} />
          <div style={{ position: "absolute", left: -6, top: 96, width: 56, height: 10, background: GOLD, border: `2px solid ${INK}`, borderRadius: 5 }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 512, top: 1420 }}>
        <div style={{ width: 54, height: 74, background: "#7FB3D5", border: `3px solid ${INK}`, borderRadius: "10px 10px 16px 16px" }} />
        <div style={{ position: "absolute", left: 12, top: -34, width: 8, height: 40, background: "#3E7A4E", transform: "rotate(-12deg)" }} />
        <div style={{ position: "absolute", left: 30, top: -34, width: 8, height: 40, background: "#3E7A4E", transform: "rotate(12deg)" }} />
        <div style={{ position: "absolute", left: 4, top: -52, width: 22, height: 22, borderRadius: "50%", background: "#B0483E", border: `2px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 30, top: -52, width: 22, height: 22, borderRadius: "50%", background: "#C89A5A", border: `2px solid ${INK}` }} />
      </div>
      {/* kelopak mawar jatuh, melayang pelan (ambient — simbol pertunangan batal) */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 420 + i * 110,
            top: 1560 + Math.sin(frame / 40 + i * 2) * 6,
            width: 26,
            height: 26,
            borderRadius: "50%",
            background: "#A63A3A",
            border: `2px solid ${INK}`,
            transform: `rotate(${i * 40 + Math.sin(frame / 60 + i) * 8}deg)`,
          }}
        />
      ))}
    </>
  );
};

/* ---------------- foreground over-shoulder ----------------
 * Siluet belakang kepala + bahu pendengar, blur + gelap, di luar transform
 * kamera (tetap di tepi frame). Hanya bentuk, tanpa wajah.
 * `amount` (0..1) = seberapa kuat foreground muncul (fade 24 frame saat
 * masuk/keluar shot OTS) — pendengar ASLI memudar bersamaan (lihat
 * otsAmount di bawah), supaya tidak ada dua Rani di tepi frame. */
const OTSForeground: React.FC<{ who: BDWho; side: "left" | "right"; amount?: number }> = ({
  who,
  side,
  amount = 1,
}) => {
  const top = { rani: "#D9A441", dimas: "#2B2B30", maya: "#7FC8A9", laras: "#8E2F3C" }[who];
  return (
    <div
      style={{
        position: "absolute",
        ...(side === "left" ? { left: -120 } : { right: -120 }),
        bottom: -80,
        width: 560,
        height: 900,
        filter: "blur(9px) brightness(0.5)",
        opacity: 0.95 * amount,
        zIndex: 4,
        pointerEvents: "none",
      }}
    >
      <svg width={560} height={900} viewBox="0 0 360 640">
        <path d="M64,640 C58,380 66,120 180,100 C294,120 302,380 296,640 Z" fill="#221C18" />
        <path d="M58,640 L68,400 Q72,320 140,305 L220,305 Q288,320 292,400 L302,640 Z" fill={top} />
      </svg>
    </div>
  );
};

/* ---------------- bubble dialog (sinematik: ramping, masuk back.out(1.7)) ---------------- */
const SPEAKER_STYLE: Record<string, { name: string; chipBg: string; chipColor: string; side: "left" | "right" }> = {
  Rani: { name: "RANI", chipBg: "#D9A441", chipColor: INK, side: "left" },
  Maya: { name: "MAYA", chipBg: "#7FC8A9", chipColor: INK, side: "right" },
  Dimas: { name: "DIMAS", chipBg: "#2B2B30", chipColor: "#FFF6E9", side: "right" },
  Laras: { name: "LARAS", chipBg: "#8E2F3C", chipColor: "#FFF6E9", side: "right" },
};

const SpeechBubble: React.FC<{ line: Line; visibleUntil: number }> = ({ line, visibleUntil }) => {
  const frame = useCurrentFrame();
  const st = SPEAKER_STYLE[line.speaker];
  /* Masuk 18 frame: naik power3.out + pop back.out(1.7) — penekanan GSAP.
     Bubble tampil sampai line berikutnya mulai (bukan cuma durasi ucap —
     "Apa?" yang 7 frame tetap kebaca). */
  const enterT = easeWith(frame - line.startFrame, 0, 18, 0, 1, power3Out);
  const pop = easeWith(frame - line.startFrame, 0, 18, 0.94, 1, backOut17);
  const exitT = easeWith(frame - (visibleUntil - 6), 0, 6, 1, 0, premium);
  const o = Math.min(enterT, exitT);
  const y = (1 - enterT) * 12 + Math.sin(frame / 25) * 2;
  return (
    <div
      style={{
        position: "absolute",
        top: 185,
        ...(st.side === "left" ? { left: 56 } : { right: 56 }),
        width: "fit-content",
        maxWidth: 620,
        minWidth: 200,
        opacity: o,
        transform: `translateY(${y}px) scale(${pop})`,
        zIndex: 6,
      }}
    >
      <div
        style={{
          position: "relative",
          background: PAPER,
          border: `3px solid ${INK}`,
          borderRadius: 22,
          padding: "28px 28px 24px",
          boxShadow: "5px 6px 0 rgba(38,33,28,0.16)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -18,
            left: 26,
            background: st.chipBg,
            color: st.chipColor,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            border: `3px solid ${INK}`,
            borderRadius: 999,
            padding: "4px 14px",
          }}
        >
          {st.name}
        </div>
        <div style={{ fontSize: 33, fontWeight: 800, lineHeight: 1.32, color: INK }}>
          {line.text}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: -14,
            ...(st.side === "left" ? { left: 130 } : { right: 130 }),
            width: 26,
            height: 26,
            background: PAPER,
            borderRight: `3px solid ${INK}`,
            borderBottom: `3px solid ${INK}`,
            transform: "rotate(45deg)",
          }}
        />
      </div>
    </div>
  );
};

/* ---------------- OTS amount: fade foreground ↔ pendengar asli ----------------
 * Mengembalikan { kind, amount }: kind = jenis OTS yang sedang aktif
 * (shot saat ini atau shot sebelumnya saat transisi keluar), amount 0..1.
 * Saat masuk OTS: foreground muncul (0→1), pendengar asli memudar (1→0).
 * Saat keluar OTS: sebaliknya. Transisi 24 frame (smootherstep). */
const otsState = (frame: number): { kind?: ShotKind; amount: number } => {
  const isOTS = (k?: ShotKind) => k === "otsL" || k === "otsR";
  let curIdx = -1;
  for (let i = 0; i < SHOTS.length; i++) {
    if (SHOTS[i].at <= frame) curIdx = i;
    else break;
  }
  if (curIdx < 0) return { amount: 0 };
  const cur = SHOTS[curIdx];
  const prev = SHOTS[curIdx - 1];
  const t = smootherstep((frame - cur.at) / 24);
  if (isOTS(cur.kind)) return { kind: cur.kind, amount: t };
  if (isOTS(prev?.kind)) return { kind: prev!.kind, amount: 1 - t };
  return { amount: 0 };
};

/* ---------------- adegan aula (dengan swap Dimas ↔ Laras) ---------------- */
const AulaScene: React.FC<{
  sceneStart: number;
  sceneEnd: number;
  allowSwap: boolean;
}> = ({ sceneStart, sceneEnd, allowSwap }) => {
  const frame = useCurrentFrame();
  const cur = lines.find((l) => frame >= l.startFrame && frame <= l.endFrame);
  const speaking = cur && cur.speaker !== "N" ? cur.speaker.toLowerCase() : null;
  /* Swap kanan Dimas ↔ Laras: crossfade 18 frame (Premium), bukan potong. */
  const rightActive = (() => {
    if (!allowSwap) return { who: "dimas" as BDWho, mix: 1, from: "dimas" as BDWho };
    const cands = lines.filter(
      (l) => (l.speaker === "Dimas" || l.speaker === "Laras") && l.startFrame <= frame,
    );
    const c = cands[cands.length - 1];
    const p = cands[cands.length - 2];
    if (!c) return { who: "dimas" as BDWho, mix: 1, from: "dimas" as BDWho };
    return {
      who: c.speaker.toLowerCase() as BDWho,
      from: p ? (p.speaker.toLowerCase() as BDWho) : (c.speaker.toLowerCase() as BDWho),
      mix: easeWith(frame - c.startFrame, 0, 18, 0, 1, premium),
    };
  })();
  const raniExpr = exprState("rani", frame);
  const dimasExpr = exprState("dimas", frame);
  const larasExpr = exprState("laras", frame);
  const raniTear = raniExpr.expr === "sad";
  const cam = cameraAt(frame);
  const ots = otsState(frame);
  /* OTS: pendengar asli memudar (1→0) sementara siluet foreground muncul. */
  const raniOpacity = ots.kind === "otsL" ? 1 - ots.amount : 1;
  const rightOpacity = ots.kind === "otsR" ? 1 - ots.amount : 1;
  /* OTS: pendengar = lawan bicara yang sedang diam. otsL → pendengar kiri (Rani). */
  const otsListener: BDWho = ots.kind === "otsL" ? "rani" : "dimas";
  const rightChar = (who: BDWho, expr: ExprState, opacity: number) => (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <BDCharOnStage
        who={who}
        expr={expr.expr}
        exprFrom={expr.from}
        exprMix={expr.mix}
        speaking={speaking === who}
        frame={frame}
        x={520}
        y={400}
        scale={1.5}
        flip
        dim={speaking !== null && speaking !== who}
      />
    </div>
  );
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`,
          transformOrigin: "0 0",
        }}
      >
        <AulaBg frame={frame} sceneStart={sceneStart} sceneDur={sceneEnd - sceneStart} />
        <BDCharOnStage
          who="rani"
          expr={raniExpr.expr}
          exprFrom={raniExpr.from}
          exprMix={raniExpr.mix}
          speaking={speaking === "rani"}
          frame={frame}
          tear={raniTear}
          x={20}
          y={400}
          scale={1.5}
          flip={false}
          dim={speaking !== null && speaking !== "rani"}
          opacity={raniOpacity}
        />
        {rightChar("dimas", dimasExpr, (rightActive.who === "dimas" ? rightActive.mix : 1 - rightActive.mix) * rightOpacity)}
        {allowSwap &&
          rightChar("laras", larasExpr, (rightActive.who === "laras" ? rightActive.mix : 1 - rightActive.mix) * rightOpacity)}
        <AulaTableItems />
      </div>
      {/* foreground over-shoulder (di luar transform kamera) */}
      {ots.kind && ots.amount > 0.01 && (
        <OTSForeground who={otsListener} side={ots.kind === "otsL" ? "left" : "right"} amount={ots.amount} />
      )}
      <div
        style={{
          position: "absolute",
          left: 64,
          top: 84,
          background: PAPER,
          border: `3px solid ${INK}`,
          borderRadius: 999,
          padding: "8px 22px",
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: 3,
          color: INK,
          boxShadow: "3px 3px 0 rgba(38,33,28,0.20)",
          zIndex: 5,
        }}
      >
        AULA PERTUNANGAN
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- adegan koridor ---------------- */
const CorridorScene: React.FC<{ sceneStart: number; sceneEnd: number }> = ({
  sceneStart,
  sceneEnd,
}) => {
  const frame = useCurrentFrame();
  const cur = lines.find((l) => frame >= l.startFrame && frame <= l.endFrame);
  const speaking = cur && cur.speaker !== "N" ? cur.speaker.toLowerCase() : null;
  const raniExpr = exprState("rani", frame);
  const mayaExpr = exprState("maya", frame);
  const raniTear = raniExpr.expr === "sad";
  const cam = cameraAt(frame);
  const ots = otsState(frame);
  /* B5 otsL: Maya bicara (kanan, fokus), Rani pendengar (kiri) — Rani asli
     memudar sementara siluet foreground muncul. */
  const raniOpacity = ots.kind === "otsL" ? 1 - ots.amount : 1;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`,
          transformOrigin: "0 0",
        }}
      >
        <CorridorBg frame={frame} sceneStart={sceneStart} sceneDur={sceneEnd - sceneStart} />
        <BDCharOnStage
          who="rani"
          expr={raniExpr.expr}
          exprFrom={raniExpr.from}
          exprMix={raniExpr.mix}
          speaking={speaking === "rani"}
          frame={frame}
          tear={raniTear}
          x={20}
          y={400}
          scale={1.5}
          flip={false}
          dim={speaking !== null && speaking !== "rani"}
          opacity={raniOpacity}
        />
        <BDCharOnStage
          who="maya"
          expr={mayaExpr.expr}
          exprFrom={mayaExpr.from}
          exprMix={mayaExpr.mix}
          speaking={speaking === "maya"}
          frame={frame}
          x={520}
          y={400}
          scale={1.5}
          flip
          dim={speaking !== null && speaking !== "maya"}
        />
      </div>
      {ots.kind === "otsL" && ots.amount > 0.01 && (
        <OTSForeground who="rani" side="left" amount={ots.amount} />
      )}
      <div
        style={{
          position: "absolute",
          left: 64,
          top: 84,
          background: PAPER,
          border: `3px solid ${INK}`,
          borderRadius: 999,
          padding: "8px 22px",
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: 3,
          color: INK,
          boxShadow: "3px 3px 0 rgba(38,33,28,0.20)",
          zIndex: 5,
        }}
      >
        KORIDOR
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- end card (stagger 2 frame antar elemen) ---------------- */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const line = lines.find((l) => l.id === "C3")!;
  const r = frame - line.startFrame;
  const pulse = 1 + 0.03 * Math.sin(frame / 18);
  /* Stagger: tiap elemen masuk 2 frame setelah sebelumnya (0,067 dtk),
     power3.out 18 frame — sesuai budget stagger GSAP (0,05–0,1 dtk). */
  const enter = (delay: number) => easeWith(r - delay, 0, 18, 0, 1, power3Out);
  const rise = (delay: number) => (1 - enter(delay)) * 24;
  return (
    <AbsoluteFill style={{ background: "#171310", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "rgba(255,230,109,0.5)",
            left: [120, 900, 200, 820, 520][i],
            top: [300, 420, 1100, 1250, 150][i] + Math.sin(frame / 40 + i) * 8,
          }}
        />
      ))}
      <div
        style={{
          marginTop: 480,
          background: RED,
          color: "#fff",
          fontSize: 26,
          fontWeight: 900,
          letterSpacing: 2,
          borderRadius: 999,
          padding: "10px 28px",
          boxShadow: "3px 3px 0 rgba(0,0,0,0.35)",
          opacity: enter(0),
          transform: `translateY(${rise(0)}px)`,
        }}
      >
        BALAS DENDAM MANTAN TUNANGAN
      </div>
      <div
        style={{
          marginTop: 40,
          width: 900,
          fontSize: 54,
          fontWeight: 900,
          lineHeight: 1.22,
          color: "#FFF6E9",
          textAlign: "center",
          opacity: enter(2),
          transform: `translateY(${rise(2)}px)`,
        }}
      >
        Dimas membuang satu-satunya alasan dia sukses.
      </div>
      <Img
        src={LOGO}
        style={{ width: 190, height: 190, borderRadius: 32, objectFit: "cover", marginTop: 80, opacity: enter(4) }}
      />
      <div
        style={{
          marginTop: 80,
          background: GOLD,
          color: INK,
          fontSize: 44,
          fontWeight: 900,
          letterSpacing: 1,
          borderRadius: 999,
          padding: "16px 44px",
          transform: `scale(${pulse})`,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.4)",
          opacity: enter(6),
        }}
      >
        EPISODE 2 SEGERA
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- komponen utama ---------------- */
export const BalasDendamEp1: React.FC = () => {
  const frame = useCurrentFrame();
  const line =
    lines.find((l) => frame >= l.startFrame && frame <= l.endFrame) ??
    [...lines].reverse().find((l) => l.startFrame <= frame) ??
    lines[0];
  const scene = line.scene;
  const sceneLines = lines.filter((l) => l.scene === scene);
  const sceneStart = sceneLines[0].startFrame;
  const sceneEnd = sceneLines[sceneLines.length - 1].endFrame;
  const grade = gradeAt(frame);
  /* Bubble tampil sampai line berikutnya mulai (bukan cuma durasi ucap). */
  const lineIdx = lines.indexOf(line);
  const visibleUntil = lines[lineIdx + 1] ? lines[lineIdx + 1].startFrame : line.endFrame;

  return (
    <AbsoluteFill style={{ background: "#E9E2D2" }}>
      <Audio src={AUDIO} />
      {line.id === "C3" ? (
        <EndCard />
      ) : scene === "A" ? (
        <AulaScene sceneStart={sceneStart} sceneEnd={sceneEnd} allowSwap />
      ) : scene === "B" ? (
        <CorridorScene sceneStart={sceneStart} sceneEnd={sceneEnd} />
      ) : (
        <AulaScene sceneStart={sceneStart} sceneEnd={sceneEnd} allowSwap={false} />
      )}

      {/* bubble dialog (bukan karaoke) */}
      {line.speaker !== "N" && line.id !== "C3" && <SpeechBubble line={line} visibleUntil={visibleUntil} />}

      {/* watermark wordmark pojok kanan atas */}
      <div
        style={{
          position: "absolute",
          top: 48,
          right: 48,
          zIndex: 10,
          background: PAPER,
          border: `2.5px solid ${INK}`,
          borderRadius: 999,
          padding: "8px 18px",
          fontSize: 26,
          fontWeight: 900,
          letterSpacing: 2.5,
          color: INK,
          boxShadow: "3px 3px 0 rgba(0,0,0,0.15)",
        }}
      >
        NGINTIP DALEM
      </div>

      {/* color script: dingin biru-abu → hangat emas + vignette */}
      {line.id !== "C3" && (
        <>
          <div style={{ position: "absolute", inset: 0, background: "rgba(70,95,135,1)", opacity: grade.cold, zIndex: 7, pointerEvents: "none" }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(212,164,65,1)", opacity: grade.warm, zIndex: 7, pointerEvents: "none" }} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(ellipse at center, transparent 62%, rgba(20,16,12,0.22) 100%)",
              zIndex: 7,
              pointerEvents: "none",
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
