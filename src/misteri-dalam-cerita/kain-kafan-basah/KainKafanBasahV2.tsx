/**
 * KainKafanBasahV2 — Misteri Dalam Cerita, Bagian 1/3.
 * Motion comic 2D ala @kelamaksara dari 6 KEYFRAME LUKISAN ASLI
 * (public/misteri/v2/*.webp, vertikal 1152x2048) — BUKAN gambar SVG buatan
 * kode seperti v1, BUKAN Three.js/WebGL/3D.
 *
 * ATURAN GERAKAN V2 (user: Pocong Trial v3 "terlalu aneh" — puppet terasa
 * seperti boneka). DILARANG di sini: kepala miring/menoleh, tangan meraih,
 * mata merah menyala/berdenyut, gerakan besar per layer, jari berartikulasi,
 * puppet/layered animation apa pun. YANG BOLEH: slow push-in halus
 * (smootherstep, maks 1.05 — kecuali zoom crop scene5 yang memang close-up),
 * slow pan halus, lilin berkedip pelan (overlay cahaya), tetes air kecil di
 * kode, kain bergoyang SANGAT pelan (rotasi mikro gambar UTUH, maks 0.5°),
 * kabut bergerak pelan (overlay translusen), cahaya bulan bergeser pelan.
 * Cross-dissolve antar scene 12 frame.
 *
 * CATATAN MATA HOOK: keyframe scene1 matanya TERLUKIS TERTUTUP, dan scene6
 * (mata terbuka + senyum) beda total bungkus kepala/latarnya — jadi TIDAK
 * ADA trik overlay kelopak yang bisa "membuka" mata scene1, dan dissolve
 * scene1->scene6 di hook akan morphing wajah + membocorkan twist. Maka hook
 * memakai scene1 apa adanya (mata tetap tertutup, misterius) + hanya
 * secercah cahaya bulan yang naik sangat pelan di wajah ~2.5-5.5 dtk.
 * Mata terbuka pertama kali muncul di TWIST (scene6) — di situlah letak
 * kejutannya. Keputusan ini disengaja, lihat laporan V2.
 *
 * 1080x1920, 30fps, 2084 frame (69.46 dtk = VO 65.46 dtk + end card 4 dtk).
 * VO: suara G (avocado_v2:vg_id_f32, speed 92), dipakai ulang dari v1.
 * Subtitle dari faster-whisper (words.ts). Audio:
 * public/audio/kain-kafan-basah/mix_v2.mp3 (drone buatan sendiri + SFX CC0
 * Openverse, master -15 LUFS).
 */
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { FRAGMENTS, WORDS } from "./words";

const FPS = 30;
const W = 1080;
const H = 1920;
const DUR = 2084;

/* Tema Misteri */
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

/* Scene: [from, to) dalam frame — sama seperti v1, kunci ke timing VO (whisper) */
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
const ORDER: SceneKey[] = ["HOOK", "BENGKEL", "KEMATIAN", "PAGI", "SUMUR", "TANGAN", "MENOLEH", "TWIST", "END"];
const sceneAt = (frame: number): SceneKey => {
  const k = ORDER.find((key) => frame >= SC[key][0] && frame < SC[key][1]);
  return k ?? "END";
};
const prevScene = (scene: SceneKey): SceneKey | null => {
  const i = ORDER.indexOf(scene);
  return i > 0 ? ORDER[i - 1] : null;
};

/* Keyframe lukisan asli (public/misteri/v2/) */
const IMG = {
  SCENE1: "misteri/v2/media-generation-v2-scene1-pocong-oval-0-21252797-a7ef-4cac-96cb-6766902de5b0.webp",
  SCENE2: "misteri/v2/media-generation-v2-scene2-bengkel-senja-0-5823ed0d-cae1-4c31-8a1c-f3ff81a8b31f.webp",
  SCENE3: "misteri/v2/media-generation-v2-scene3-jenazah-kafan-0-9393b5cf-8997-48a2-96f1-f7d9c63781f7.webp",
  SCENE4: "misteri/v2/media-generation-v2-scene4-kuburan-pagi-0-fc9f4c75-d0c9-48f0-aff1-9c65904e3dfc.webp",
  SCENE5: "misteri/v2/media-generation-v2-scene5-sumur-malam-0-fb10949b-a30e-4f47-b916-e56f4fba5ceb.webp",
  SCENE6: "misteri/v2/media-generation-v2-scene6-twist-senyum-0-47f64166-e015-4c2a-a614-299cb68ca6dd.webp",
} as const;

/* ---------- primitif visual (semua overlay kode, bukan layer gambar) ---------- */
const KeyImg: React.FC<{ src: string }> = ({ src }) => (
  <Img
    src={staticFile(src)}
    style={{ width: W, height: H, objectFit: "cover", display: "block" }}
  />
);

/* Pembungkus scene: overflow hidden + transform push-in/zoom/pan/rotasi mikro
   pada GAMBAR UTUH (bukan layer). s0->s1 smootherstep sepanjang scene. */
const Zoom: React.FC<{
  from: number;
  dur: number;
  cx: number;
  cy: number;
  s0: number;
  s1: number;
  rotAmp?: number; // derajat, maks 0.5
  panAmp?: number; // px, gerak horizontal pelan
  children: React.ReactNode;
}> = ({ from, dur, cx, cy, s0, s1, rotAmp = 0, panAmp = 0, children }) => {
  const frame = useCurrentFrame();
  const t = smoother((frame - from) / dur);
  const s = s0 + (s1 - s0) * t;
  const rot = rotAmp * Math.sin(frame * 0.02);
  const pan = panAmp * Math.sin(frame * 0.006);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        // PENTING: transform-origin default (50% 50%) membuat sandwich
        // translate-scale-translate salah — gambar "lepas" dari frame saat
        // zoom besar (strip hitam kanan + bawah di TANGAN/MENOLEH).
        // Dengan origin "0 0", matriksnya persis translate(cx,cy)·scale·translate(-cx,-cy).
        transformOrigin: "0 0",
        transform: `translate(${cx + pan}px, ${cy}px) scale(${s}) rotate(${rot}deg) translate(${-cx}px, ${-cy}px)`,
      }}
    >
      {children}
    </div>
  );
};

const SceneWrap: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
    {children}
  </div>
);

const Vignette: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background:
        "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)",
      pointerEvents: "none",
    }}
  />
);

/* Cahaya lilin: overlay radial amber, berkedip PELAN (bukan nyala gambar) */
const CandleGlow: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 280 }) => {
  const frame = useCurrentFrame();
  const o = 0.13 + 0.045 * Math.sin(frame * 0.11) + 0.03 * Math.sin(frame * 0.29 + 1.7);
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(255,180,80,0.55), rgba(255,154,46,0.18) 45%, rgba(255,154,46,0) 70%)",
        mixBlendMode: "screen",
        opacity: o / 0.2,
        pointerEvents: "none",
      }}
    />
  );
};

/* Cahaya bulan: overlay radial biru-abu, bergeser PELAN */
const MoonGlow: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 260 }) => {
  const frame = useCurrentFrame();
  const drift = 10 * Math.sin(frame * 0.008);
  const o = 0.1 + 0.03 * Math.sin(frame * 0.05 + 0.9);
  return (
    <div
      style={{
        position: "absolute",
        left: x - r + drift,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(190,205,225,0.5), rgba(160,180,205,0.14) 45%, rgba(160,180,205,0) 70%)",
        mixBlendMode: "screen",
        opacity: o / 0.14,
        pointerEvents: "none",
      }}
    />
  );
};

/* Kabut: pita translusen yang melayang bolak-balik SANGAT pelan (sin, tanpa lompat) */
const Fog: React.FC<{ y: number; offset?: number; opacity?: number }> = ({
  y,
  offset = 0,
  opacity = 0.5,
}) => {
  const frame = useCurrentFrame();
  const x = -160 + 140 * Math.sin(frame * 0.004 + offset);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 1500,
        height: 280,
        background:
          "radial-gradient(ellipse at center, rgba(190,205,215,0.16), rgba(190,205,215,0) 70%)",
        filter: "blur(24px)",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

/* Tetes air kecil di kode: jatuh loop, muncul-hilang halus */
const Drop: React.FC<{ x: number; y0: number; dist: number; dur: number; offset: number }> = ({
  x,
  y0,
  dist,
  dur,
  offset,
}) => {
  const frame = useCurrentFrame();
  const p = ((frame + offset) % dur) / dur;
  const y = y0 + p * dist;
  const op = p < 0.12 ? p / 0.12 : 1 - smoother((p - 0.75) / 0.25);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 4,
        top: y,
        width: 7,
        height: 13,
        borderRadius: "50%",
        background: "#BFD4DE",
        opacity: Math.max(0, op),
        pointerEvents: "none",
      }}
    />
  );
};

/* ---------- ADEGAN 1 — HOOK: scene1, mata TETAP tertutup (lihat catatan file) ---------- */
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  // secercah cahaya bulan naik SANGAT pelan di wajah, 2.5-5.5 dtk, maks 0.07
  const stir = 0.07 * smoother((frame - 75) / 90);
  return (
    <SceneWrap>
      <Zoom from={SC.HOOK[0]} dur={SC.HOOK[1] - SC.HOOK[0]} cx={540} cy={800} s0={1} s1={1.045}>
        <KeyImg src={IMG.SCENE1} />
        <CandleGlow x={989} y={947} r={300} />
        <div
          style={{
            position: "absolute",
            left: 540 - 420,
            top: 780 - 420,
            width: 840,
            height: 840,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(180,200,220,0.5), rgba(180,200,220,0) 70%)",
            mixBlendMode: "screen",
            opacity: stir / 0.1,
            pointerEvents: "none",
          }}
        />
      </Zoom>
      <Fog y={1560} offset={1.2} opacity={0.45} />
      <Vignette />
    </SceneWrap>
  );
};

/* ---------- ADEGAN 2 — BACKSTORY: bengkel senja ---------- */
const SceneBengkel: React.FC = () => {
  const frame = useCurrentFrame();
  // serbuk kayu melayang pelan ke bawah (titik kecil, lambat, redup)
  const motes = Array.from({ length: 8 }).map((_, i) => {
    const x0 = 220 + ((i * 97) % 640);
    const y = 720 + ((frame * 0.35 + i * 140) % 480);
    const o = 0.12 + 0.1 * Math.abs(Math.sin(frame * 0.04 + i));
    return { x: x0, y, o };
  });
  return (
    <SceneWrap>
      <Zoom
        from={SC.BENGKEL[0]}
        dur={SC.BENGKEL[1] - SC.BENGKEL[0]}
        cx={700}
        cy={1100}
        s0={1}
        s1={1.05}
        panAmp={8}
      >
        <KeyImg src={IMG.SCENE2} />
      </Zoom>
      {motes.map((m, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: m.x,
            top: m.y,
            width: 4,
            height: 4,
            borderRadius: "50%",
            background: "#E8D9B0",
            opacity: m.o,
            pointerEvents: "none",
          }}
        />
      ))}
      <Vignette />
    </SceneWrap>
  );
};

/* ---------- ADEGAN 3 — KEMATIAN: jenazah berkafan ---------- */
const SceneKematian: React.FC = () => (
  <SceneWrap>
    <Zoom from={SC.KEMATIAN[0]} dur={SC.KEMATIAN[1] - SC.KEMATIAN[0]} cx={540} cy={1150} s0={1} s1={1.05}>
      <KeyImg src={IMG.SCENE3} />
      <CandleGlow x={75} y={1012} r={280} />
      <MoonGlow x={947} y={440} r={240} />
    </Zoom>
    <Fog y={1500} offset={2.1} opacity={0.35} />
    <Vignette />
  </SceneWrap>
);

/* ---------- ADEGAN 4 — PAGI: kuburan, kain basah, tetes air ---------- */
const ScenePagi: React.FC = () => (
  <SceneWrap>
    <Zoom from={SC.PAGI[0]} dur={SC.PAGI[1] - SC.PAGI[0]} cx={540} cy={1150} s0={1} s1={1.05}>
      <KeyImg src={IMG.SCENE4} />
    </Zoom>
    <Fog y={900} offset={0.4} opacity={0.55} />
    <Fog y={1400} offset={2.8} opacity={0.45} />
    {/* tetes kecil dari ujung kain (kain sudah menetes di lukisan; kode menambah 3 tetes) */}
    <Drop x={480} y0={1150} dist={240} dur={75} offset={0} />
    <Drop x={620} y0={1155} dist={260} dur={90} offset={30} />
    <Drop x={760} y0={1150} dist={240} dur={80} offset={55} />
    <Vignette />
  </SceneWrap>
);

/* ---------- ADEGAN 5 — SUMUR: gambar utuh, goyang mikro maks 0.5° ---------- */
const SceneSumur: React.FC = () => (
  <SceneWrap>
    <Zoom
      from={SC.SUMUR[0]}
      dur={SC.SUMUR[1] - SC.SUMUR[0]}
      cx={620}
      cy={1150}
      s0={1}
      s1={1.04}
      rotAmp={0.25}
    >
      <KeyImg src={IMG.SCENE5} />
      <MoonGlow x={637} y={244} r={280} />
    </Zoom>
    <Fog y={1560} offset={0.9} opacity={0.5} />
    <Vignette />
  </SceneWrap>
);

/* ---------- ADEGAN 6 — TANGAN: scene5 di-zoom ke tangan+ember (bawah kanan) ---------- */
const SceneTangan: React.FC = () => (
  <SceneWrap>
    <Zoom from={SC.TANGAN[0]} dur={SC.TANGAN[1] - SC.TANGAN[0]} cx={665} cy={1450} s0={1.85} s1={2.0}>
      <KeyImg src={IMG.SCENE5} />
    </Zoom>
    {/* tetes dari tangan di atas ember (posisi layar hasil zoom) */}
    <Drop x={640} y0={1340} dist={260} dur={80} offset={10} />
    <Drop x={730} y0={1340} dist={280} dur={95} offset={45} />
    <Vignette />
  </SceneWrap>
);

/* ---------- ADEGAN 7 — MENOLEH: scene5 push-in ke sosok, TANPA gerakan kepala ---------- */
const SceneMenoleh: React.FC = () => (
  <SceneWrap>
    <Zoom from={SC.MENOLEH[0]} dur={SC.MENOLEH[1] - SC.MENOLEH[0]} cx={800} cy={1330} s0={1.35} s1={1.5}>
      <KeyImg src={IMG.SCENE5} />
      <MoonGlow x={637} y={244} r={280} />
    </Zoom>
    <Fog y={1600} offset={1.7} opacity={0.4} />
    <Drop x={600} y0={1620} dist={180} dur={85} offset={20} />
    <Vignette />
  </SceneWrap>
);

/* ---------- ADEGAN 8 — TWIST: scene6, mata terbuka + senyum tipis ---------- */
const SceneTwist: React.FC = () => (
  <SceneWrap>
    <Zoom from={SC.TWIST[0]} dur={SC.TWIST[1] - SC.TWIST[0]} cx={540} cy={800} s0={1} s1={1.05}>
      <KeyImg src={IMG.SCENE6} />
      <CandleGlow x={1012} y={1340} r={300} />
    </Zoom>
    <Fog y={1580} offset={0.2} opacity={0.4} />
    <Vignette />
  </SceneWrap>
);

/* ---------- ADEGAN 9 — END CARD ---------- */
const SceneEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - SC.END[0];
  const fadeIn = smoother(local / 18);
  // satu tetes air terakhir jatuh di 68.5 dtk (frame ~2055)
  const dropT = clamp01((frame - 2055) / 29);
  const flick = 1 + 0.1 * Math.sin(frame * 0.32) + 0.06 * Math.sin(frame * 0.83 + 1.3);
  return (
    <AbsoluteFill style={{ background: "#0A0908" }}>
      <div style={{ opacity: fadeIn, position: "absolute", inset: 0 }}>
        {/* potret kecil scene6 dalam oval (crop CSS gambar utuh, bukan layer kepala) */}
        <div
          style={{
            position: "absolute",
            left: 390,
            top: 400,
            width: 300,
            height: 400,
            borderRadius: "50%",
            overflow: "hidden",
            border: "4px solid #6B5A3E",
          }}
        >
          <Img
            src={staticFile(IMG.SCENE6)}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%" }}
          />
        </div>
        {/* lilin kecil di atas potret: glow + api berkedip pelan */}
        <div
          style={{
            position: "absolute",
            left: 540 - 90,
            top: 210,
            width: 180,
            height: 180,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(255,180,80,0.5), rgba(255,154,46,0) 70%)",
            mixBlendMode: "screen",
            opacity: 0.5 + 0.12 * Math.sin(frame * 0.27 + 0.6),
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 540 - 7,
            top: 268,
            width: 14,
            height: 30 * flick,
            borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
            background: "radial-gradient(circle at 50% 70%, #FFE9A8, #FFB347 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 540 - 11,
            top: 300,
            width: 22,
            height: 40,
            borderRadius: 4,
            background: "#E8DCC2",
          }}
        />
        {dropT > 0 && dropT < 1 && (
          <div
            style={{
              position: "absolute",
              left: 540 - 4,
              top: 360 + dropT * 260,
              width: 8,
              height: 12,
              borderRadius: "50%",
              background: "#BFD4DE",
              opacity: 1 - dropT,
            }}
          />
        )}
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

/* ---------- satu scene (dipakai juga untuk dissolve keluar) ---------- */
const SceneView: React.FC<{ scene: SceneKey }> = ({ scene }) => {
  switch (scene) {
    case "HOOK":
      return <SceneHook />;
    case "BENGKEL":
      return <SceneBengkel />;
    case "KEMATIAN":
      return <SceneKematian />;
    case "PAGI":
      return <ScenePagi />;
    case "SUMUR":
      return <SceneSumur />;
    case "TANGAN":
      return <SceneTangan />;
    case "MENOLEH":
      return <SceneMenoleh />;
    case "TWIST":
      return <SceneTwist />;
    case "END":
      return <SceneEnd />;
  }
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
export const KainKafanBasahV2: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = sceneAt(frame);
  const start = SC[scene][0];
  const prev = prevScene(scene);
  const dissolve = start > 0 ? clamp01((frame - start) / 12) : 1;
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: SANS, overflow: "hidden" }}>
      <Audio src={staticFile("audio/kain-kafan-basah/mix_v2.mp3")} />
      <SceneView scene={scene} />
      {prev && dissolve < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - dissolve, zIndex: 3 }}>
          <SceneView scene={prev} />
        </div>
      )}
      {scene !== "END" && <HeaderBox />}
      {scene !== "END" && <Subtitle frame={frame} />}
    </AbsoluteFill>
  );
};

export const KAIN_KAFAN_BASAH_V2_FRAMES = DUR;
