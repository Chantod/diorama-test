import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Anak, CartoonCloud, PakDarno, Rain, Steam, Wajan } from "./characters";

/*
 * GORENGAN TERAKHIR PAK DARNO — 60,0 detik, 1800 frame @ 30fps, 1080x1920.
 * Gaya: orang biasa 2D (SVG proporsi normal), sinematik, arc "tender memory":
 * malam sunyi -> kerja -> sepi -> harapan -> klimaks haru -> penutup hangat.
 * Naskah & VO sudah disetujui user. VO (suara D, vg_id_m44, speed 92)
 * mulai di frame: p0=0, p1=201, p2=462, p3=900, p4=1260, p5=1560.
 * Beat table (narasi -> aksi yang kelihatan):
 *  0-3   kompor menyala        -> Pak Darno menyalakan kompor, api menyala
 *  3-15  potong + goreng        -> tangan memotong tempe, celup adonan, masuk minyak
 * 15-30  hujan, sepi, ngitung   -> hujan, jalan sepi, ngitung receh di kaleng
 * 30-42  bungkus 3 gorengan     -> bungkus kertas, masuk tas kecil, lirik jam
 * 42-52  anak pulang, gigit     -> anak lari, disodorin, gigit, peluk
 * 52-60  penutup                -> close-up senyum + teks akhir
 */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

const Scene: React.FC<{
  lf: number;
  dur: number;
  children: React.ReactNode;
  zoomEnd?: number;
  origin?: string;
}> = ({ lf, dur, children, zoomEnd = 1.05, origin = "50% 55%" }) => {
  const fadeIn = clamp01(lf / 12);
  const zoom = interpolate(lf, [0, dur], [1, zoomEnd]);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: fadeIn,
        transform: `scale(${zoom})`,
        transformOrigin: origin,
      }}
    >
      {children}
    </div>
  );
};


// Kaki karakter: PakDarno tinggi lokal ~295, Anak ~230.
// y karakter = feetY - tinggi*scale, supaya kaki tepat di tanah.
const pakY = (feet: number, scale: number) => feet - 295 * scale;
const anakY = (feet: number, scale: number) => feet - 230 * scale;

const Clock: React.FC<{ label: string; x: number; y: number }> = ({ label, x, y }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 150,
      height: 150,
      borderRadius: "50%",
      background: "#FAF3E3",
      border: "8px solid #5B3A29",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 34,
      fontWeight: 800,
      color: "#2A1A12",
      fontFamily: "Arial, sans-serif",
    }}
  >
    {label}
  </div>
);

/* ---- SCENE 1: 0-3 dtk, dapur gelap jam 3 pagi ---- */
const S1: React.FC<{ lf: number }> = ({ lf }) => {
  const flame = 1 + 0.12 * Math.sin(lf * 0.5) + 0.06 * Math.sin(lf * 1.3);
  const lampGlow = 0.75 + 0.1 * Math.sin(lf * 0.2);
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#141F38 0%,#24344F 55%,#3A2E26 100%)" }}>
      {/* jendela + bulan */}
      <div style={{ position: "absolute", left: 90, top: 180, width: 300, height: 380, background: "#0E1830", border: "14px solid #5B3A29", borderRadius: 12 }} />
      <div style={{ position: "absolute", left: 250, top: 250, width: 110, height: 110, borderRadius: "50%", background: "#F5E6B8", boxShadow: "0 0 60px 20px rgba(245,230,184,0.35)" }} />
      <Clock label="03.00" x={700} y={200} />
      {/* lampu gantung */}
      <div style={{ position: "absolute", left: 480, top: 0, width: 8, height: 260, background: "#222" }} />
      <div style={{ position: "absolute", left: 430, top: 260, width: 120, height: 70, borderRadius: "50% 50% 0 0", background: "#8A6A42", opacity: lampGlow }} />
      <div style={{ position: "absolute", left: 300, top: 330, width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,130,0.35) 0%, rgba(255,214,130,0) 70%)" }} />
      {/* rak gantung di pita kosong tengah */}
      <div style={{ position: "absolute", left: 120, top: 760, width: 840, height: 22, background: "#5B3A29", borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 180, top: 660, width: 110, height: 110, borderRadius: "12px 12px 50px 50px", background: "#8A6A42" }} />
      <div style={{ position: "absolute", left: 340, top: 690, width: 90, height: 90, borderRadius: "50%", background: "#6B4A26" }} />
      <div style={{ position: "absolute", left: 700, top: 670, width: 130, height: 100, background: "#3A5A7A", borderRadius: 10 }} />
      {/* kompor + wajan kecil */}
      <div style={{ position: "absolute", left: 240, top: 1180, width: 600, height: 90, background: "#1A1A1E", borderRadius: 16 }} />
      <div style={{ position: "absolute", left: 330, top: 1090, width: 420, height: 100, borderRadius: "50%", background: "#2A2A2E" }} />
      <div
        style={{
          position: "absolute",
          left: 470,
          top: 1020 - flame * 10,
          width: 140,
          height: 110 * flame,
          borderRadius: "50% 50% 20% 20%",
          background: "radial-gradient(circle at 50% 80%, #FFD76A 0%, #F08A1B 55%, #C95A10 100%)",
          opacity: 0.95,
        }}
      />
      <Steam x={540} y={1010} frame={lf} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PakDarno x={760} y={pakY(1500, 2.0)} scale={2.0} armR={-38} armL={10} smile={0} headTilt={4} frame={lf} />
      </svg>
    </div>
  );
};

/* ---- SCENE 2: 3-15 dtk, memotong & menggoreng ---- */
const S2: React.FC<{ lf: number }> = ({ lf }) => {
  // tangan: potong (0-120f), celup (120-240f), masuk minyak (240-360f)
  const phase = lf < 120 ? 0 : lf < 240 ? 1 : 2;
  const armSwing = phase === 0 ? 18 + Math.sin(lf * 0.35) * 10 : phase === 1 ? -30 : -58;
  const stack = Math.min(6, Math.floor(lf / 60)); // tumpukan gorengan bertambah
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#FFE9A8 0%,#FFD76A 55%,#F2B880 100%)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 240, background: "#7A5A3A", borderBottom: "6px solid #1A1A1A" }} />
      {/* awan kartun di langit dapur siang */}
      <svg width={1080} height={400} viewBox="0 0 1080 400" style={{ position: "absolute", left: 0, top: 40 }}>
        <CartoonCloud x={180} y={120} scale={0.9} />
        <CartoonCloud x={880} y={90} scale={0.7} />
      </svg>
      {/* talenan + tempe, kiri atas */}
      <div style={{ position: "absolute", left: 90, top: 420, width: 420, height: 300, background: "#C8A878", borderRadius: 18 }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 140 + i * 110, top: 500 + (i % 2) * 40, width: 90, height: 130, background: "#E8D9B0", borderRadius: 10, border: "3px solid #B89A5E", transform: `rotate(${(i - 1) * 8}deg)` }} />
      ))}
      {/* mangkuk adonan, kanan atas */}
      <div style={{ position: "absolute", left: 700, top: 420, width: 300, height: 180, borderRadius: "0 0 140px 140px", background: "#F5EFE3", border: "6px solid #8A6A42" }} />
      <div style={{ position: "absolute", left: 730, top: 440, width: 240, height: 90, borderRadius: "50%", background: "#E8D9A8" }} />
      {/* papan GORENGAN */}
      <div style={{ position: "absolute", left: 380, top: 300, width: 320, height: 80, background: "#2E7D5B", borderRadius: 12 }} />
      <div style={{ position: "absolute", left: 410, top: 320, width: 260, height: 40, background: "#22385E", borderRadius: 6, color: "#F3E6C8", fontSize: 22, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Arial, sans-serif" }}>GORENGAN</div>
      {/* rak rempah di pita kosong tengah */}
      <div style={{ position: "absolute", left: 90, top: 780, width: 900, height: 22, background: "#8A6A42", borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 140, top: 700, width: 100, height: 90, borderRadius: 10, background: "#C0392B" }} />
      <div style={{ position: "absolute", left: 280, top: 710, width: 100, height: 80, borderRadius: 10, background: "#2E7D5B" }} />
      <div style={{ position: "absolute", left: 760, top: 700, width: 100, height: 90, borderRadius: 10, background: "#E8B95A" }} />
      {/* Pak Darno kiri, wajan kanan — tidak tumpang tindih */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PakDarno x={480} y={pakY(1520, 1.6)} scale={1.6} armR={armSwing} armL={26} smile={0.15} headTilt={-3} frame={lf} />
        <Wajan x={780} y={1480} scale={1.25} frame={lf} />
        <Steam x={780} y={1410} frame={lf} phase={30} />
      </svg>
      {/* tumpukan gorengan jadi, di bawah wajan — bintik adonan keemasan */}
      <div style={{ position: "absolute", left: 700, top: 1620, width: 260, height: 200 }}>
        {Array.from({ length: stack }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: (i % 3) * 70, bottom: Math.floor(i / 3) * 70, width: 90, height: 60, borderRadius: "45%", background: i % 2 ? "#D98A2B" : "#E8A82B", border: "3px solid #B86A1B", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 18, top: 12, width: 10, height: 10, borderRadius: "50%", background: "#B86A1B" }} />
            <div style={{ position: "absolute", left: 48, top: 28, width: 8, height: 8, borderRadius: "50%", background: "#F0C060" }} />
            <div style={{ position: "absolute", left: 62, top: 10, width: 7, height: 7, borderRadius: "50%", background: "#8A4A10" }} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---- SCENE 3: 15-30 dtk, hujan, sepi, ngitung receh ---- */
const S3: React.FC<{ lf: number }> = ({ lf }) => {
  // koin masuk kaleng satu per satu: 0, 90, 180, 270f
  const coins = Math.min(4, Math.floor(lf / 90) + 1);
  const handDrop = (lf % 90) < 45 ? interpolate(lf % 90, [0, 45], [-20, 38]) : 38;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#6E7F92 0%,#8A99A8 45%,#5B6B7A 100%)" }}>
      {/* Rain HARUS di dalam <svg> — sebelumnya ditaruh langsung di <div>,
          jadi <g>/<line>-nya tidak ter-render dan hujan tidak kelihatan. */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Rain frame={lf} />
      </svg>
      {/* jalan + genangan */}
      <div style={{ position: "absolute", left: 0, top: 1250, width: 1080, height: 670, background: "#3A3F45" }} />
      <div style={{ position: "absolute", left: 140, top: 1420, width: 800, height: 60, borderRadius: "50%", background: "#5A6B7A", opacity: 0.7 }} />
      <div style={{ position: "absolute", left: 200, top: 1620, width: 680, height: 46, borderRadius: "50%", background: "#5A6B7A", opacity: 0.55 }} />
      {/* gerobak, kiri — bergoyang pelan tertiup angin hujan */}
      <div style={{ position: "absolute", left: 90, top: 820, width: 560, height: 470, transform: `rotate(${Math.sin(lf * 0.05) * 0.5}deg)`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 560, height: 60, background: "#2E7D5B", borderRadius: 10 }} />
        <div style={{ position: "absolute", left: 30, top: 60, width: 500, height: 300, background: "#22385E", borderRadius: 8 }} />
        <div style={{ position: "absolute", left: 60, top: 100, width: 440, height: 70, background: "#F3E6C8", borderRadius: 6, color: "#22385E", fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Arial, sans-serif" }}>GORENGAN Rp1.000</div>
        {/* nampan sisa gorengan — masih banyak, berbintik */}
        <div style={{ position: "absolute", left: 60, top: 200, width: 440, height: 130, background: "#C8A878", borderRadius: 12 }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 85 + i * 82, top: 220, width: 70, height: 50, borderRadius: "45%", background: "#D98A2B", border: "3px solid #B86A1B", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 12, top: 10, width: 8, height: 8, borderRadius: "50%", background: "#B86A1B" }} />
            <div style={{ position: "absolute", left: 40, top: 22, width: 7, height: 7, borderRadius: "50%", background: "#F0C060" }} />
          </div>
        ))}
        {/* roda gerobak */}
        <div style={{ position: "absolute", left: 90, top: 360, width: 110, height: 110, borderRadius: "50%", background: "#222", border: "14px solid #8A8A8A" }} />
        <div style={{ position: "absolute", left: 420, top: 360, width: 110, height: 110, borderRadius: "50%", background: "#222", border: "14px solid #8A8A8A" }} />
      </div>
      {/* Pak Darno berdiri di kanan gerobak, menghadap kiri, ngitung receh */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PakDarno x={830} y={pakY(1520, 1.9)} scale={1.9} flip armR={-40 + handDrop * 0.4} armL={30} smile={0} headTilt={6} frame={lf} />
      </svg>
      {/* kaleng receh — isinya kelihatan dari atas */}
      <div style={{ position: "absolute", left: 700, top: 1420, width: 130, height: 150, borderRadius: "12px 12px 60px 60px", background: "#8A8A8A", border: "4px solid #5A5A5A" }} />
      <div style={{ position: "absolute", left: 706, top: 1412, width: 118, height: 30, borderRadius: "50%", background: "#3A3A3A" }} />
      {Array.from({ length: coins }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 720 + i * 22, top: 1400 - i * 4, width: 44, height: 44, borderRadius: "50%", background: "#E8B95A", border: "3px solid #B8860B", color: "#7A5A00", fontSize: 22, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Arial, sans-serif" }}>R</div>
      ))}
    </div>
  );
};

/* ---- SCENE 4: 30-42 dtk, bungkus 3 gorengan ---- */
const S4: React.FC<{ lf: number }> = ({ lf }) => {
  // 3 gorengan masuk kertas satu per satu tiap 100f, lalu dilipat
  const placed = Math.min(3, Math.floor(lf / 100) + 1);
  const fold = clamp01((lf - 300) / 60);
  const smile = ease(clamp01((lf - 240) / 120)) * 0.45;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#F7E8C8 0%,#EFD9A8 60%,#E8C890 100%)" }}>
      <Clock label="16.30" x={780} y={220} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PakDarno x={540} y={pakY(1500, 1.8)} scale={1.8} armR={-34} armL={34} smile={smile} headTilt={-4} frame={lf} />
      </svg>
      {/* meja — atasnya setinggi kaki (1500) supaya badan + tangan kelihatan */}
      <div style={{ position: "absolute", left: 0, top: 1500, width: 1080, height: 420, background: "#8A5A33" }} />
      {/* kertas bungkus */}
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 1330,
          width: 500,
          height: 380,
          background: "#F5EFE3",
          borderRadius: 8,
          transform: `rotate(${-4 + fold * 4}deg) scale(${1 - fold * 0.08})`,
          boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
        }}
      />
      {Array.from({ length: placed }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 360 + i * 110,
            top: 1420 - fold * 40,
            width: 110,
            height: 76,
            borderRadius: "45%",
            background: "#D98A2B",
            border: "3px solid #B86A1B",
            transform: `rotate(${(i - 1) * 10}deg)`,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 22, top: 14, width: 10, height: 10, borderRadius: "50%", background: "#B86A1B" }} />
          <div style={{ position: "absolute", left: 60, top: 34, width: 8, height: 8, borderRadius: "50%", background: "#F0C060" }} />
        </div>
      ))}
      {/* tas kecil */}
      <div style={{ position: "absolute", left: 760, top: 1560, width: 220, height: 240, background: "#2E7D5B", borderRadius: 16 }} />
      <div style={{ position: "absolute", left: 800, top: 1530, width: 140, height: 50, border: "8px solid #2E7D5B", borderBottom: "none", borderRadius: "60px 60px 0 0" }} />
      <Steam x={540} y={1300} frame={lf} phase={10} />
    </div>
  );
};

/* ---- SCENE 5: 42-52 dtk, KLIMAKS ---- */
const S5: React.FC<{ lf: number }> = ({ lf }) => {
  // anak lari masuk 0-90f, sodoran 90-180f, gigit 180-240f, peluk 240-300f
  const runP = ease(clamp01(lf / 90));
  const girlX = interpolate(runP, [0, 1], [980, 770]);
  const offer = ease(clamp01((lf - 90) / 90));
  const bite = lf > 180 && lf < 240 ? 1 : 0;
  const hug = ease(clamp01((lf - 240) / 60));
  const smile = ease(clamp01((lf - 120) / 120));
  // squash & stretch kartun: anak gepeng saat mendarat tiap langkah lari,
  // Pak Darno memanjang sedikit saat ketawa (smile > 0.8)
  const runSquash = runP < 1 ? Math.abs(Math.sin(lf * 0.35)) * 0.14 : 0;
  const laughSquash = smile > 0.8 ? -0.08 * Math.sin(lf * 0.5) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#FFD76A 0%,#FF9A3A 45%,#E86A2A 100%)" }}>
      {/* matahari kartun sore — outline tebal + sinar */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <div key={a} style={{ position: "absolute", left: 830, top: 290, width: 14, height: 60, background: "#FFC93C", border: "4px solid #1A1A1A", borderRadius: 8, transform: `rotate(${a}deg)`, transformOrigin: "7px -70px" }} />
      ))}
      <div style={{ position: "absolute", left: 760, top: 220, width: 200, height: 200, borderRadius: "50%", background: "#FFD76A", border: "6px solid #1A1A1A", boxShadow: "0 0 90px 30px rgba(255,200,100,0.5)" }} />
      <svg width={1080} height={400} viewBox="0 0 1080 400" style={{ position: "absolute", left: 0, top: 60 }}>
        <CartoonCloud x={200} y={110} scale={0.8} />
      </svg>
      {/* jalan sore */}
      <div style={{ position: "absolute", left: 0, top: 1250, width: 1080, height: 670, background: "#4A3A2E" }} />
      <div style={{ position: "absolute", left: 0, top: 1250, width: 1080, height: 60, background: "#6B5A44" }} />
      {/* gerobak di latar */}
      <div style={{ position: "absolute", left: 80, top: 900, width: 320, height: 44, background: "#2E7D5B", borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 100, top: 944, width: 280, height: 200, background: "#22385E", borderRadius: 8 }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PakDarno x={560} y={pakY(1560, 2.0)} scale={2.0} armR={-20 - offer * 55} armL={10} smile={smile} eyes={smile > 0.85 ? "closed" : "sparkle"} headTilt={-4 + hug * 3} frame={lf} squash={laughSquash} />
        <Anak
          x={girlX}
          y={anakY(1560, 1.7)}
          squash={runSquash}
          scale={1.7}
          flip={false}
          armL={-30 + hug * 50}
          armR={30 - hug * 55}
          smile={0.5 + smile * 0.5}
          eyes={bite ? "closed" : "sparkle"}
          walkPhase={runP < 1 ? lf * 0.35 : undefined}
          holding={lf > 180}
          frame={lf}
        />
      </svg>
      {/* bungkusan di tangan Pak Darno saat disodorin */}
      {offer > 0.3 && lf < 180 && (
        <div style={{ position: "absolute", left: 480 + offer * 60, top: 1180, width: 120, height: 90, background: "#F5EFE3", borderRadius: 8, transform: "rotate(8deg)", opacity: 1 - hug }} />
      )}
      {/* bintang mata berbinar — dua, makin besar saat peluk */}
      {lf > 180 && (
        <>
          <div style={{ position: "absolute", left: girlX - 60, top: 1150, color: "#FFD76A", fontSize: 64 + hug * 20, fontFamily: "Arial, sans-serif" }}>✦</div>
          <div style={{ position: "absolute", left: girlX + 40, top: 1120, color: "#FFE9A8", fontSize: 40 + hug * 16, fontFamily: "Arial, sans-serif" }}>✦</div>
        </>
      )}
    </div>
  );
};

/* ---- SCENE 6: 52-60 dtk, penutup ---- */
const S6: React.FC<{ lf: number }> = ({ lf }) => {
  // TEKS AKHIR DIPERCEPAT: mulai fade-in detik 54 (lf=60), penuh detik 56 (lf=120),
  // hold jelas sampai detik 60. Sebelumnya mulai detik 58, penuh ~59.
  const textIn = ease(clamp01((lf - 60) / 60));
  const glow = 0.8 + 0.15 * Math.sin(lf * 0.15);
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3A2A1E 0%,#5B3A29 50%,#7A4A26 100%)" }}>
      {/* lampu gerobak hangat — berpendar, 2 lapis halo */}
      <div style={{ position: "absolute", left: 240, top: 500, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,200,110,${0.55 * glow}) 0%, rgba(255,200,110,0) 70%)` }} />
      <div style={{ position: "absolute", left: 360, top: 620, width: 360, height: 360, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,220,140,${0.35 * glow}) 0%, rgba(255,220,140,0) 70%)` }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PakDarno x={430} y={pakY(1500, 2.3)} scale={2.3} armR={-12} armL={8} smile={0.9 + 0.1 * Math.sin(lf * 0.08)} eyes="sparkle" headTilt={-3} frame={lf} />
        <Anak x={720} y={anakY(1500, 1.4)} scale={1.4} armL={10} armR={-30} smile={1} eyes="sparkle" holding frame={lf} />
      </svg>
      {/* teks akhir — hanya di sini */}
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 300,
          textAlign: "center",
          opacity: textIn,
          transform: `translateY(${(1 - textIn) * 24}px)`,
        }}
      >
        <div style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.25, color: "#FAF3E3", fontFamily: "Georgia, serif", textShadow: "0 3px 18px rgba(0,0,0,0.5)" }}>
          Buat semua bapak
          <br />
          yang tetap berjuang.
        </div>
      </div>
    </div>
  );
};

export const GorenganHaru60: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", background: "#141F38", fontFamily: "Arial, sans-serif" }}>
      <Audio src={staticFile("audio/gorengan/vo.mp3")} />
      <Audio src={staticFile("audio/gorengan/bgm.mp3")} volume={0.4} />
      {frame < 102 && (
        <Scene lf={frame} dur={90} zoomEnd={1.08} origin="50% 40%">
          <S1 lf={frame} />
        </Scene>
      )}
      {frame >= 78 && frame < 462 && (
        <Scene lf={frame - 90} dur={360}>
          <S2 lf={frame - 90} />
        </Scene>
      )}
      {frame >= 438 && frame < 912 && (
        <Scene lf={frame - 450} dur={450}>
          <S3 lf={frame - 450} />
        </Scene>
      )}
      {frame >= 888 && frame < 1272 && (
        <Scene lf={frame - 900} dur={360}>
          <S4 lf={frame - 900} />
        </Scene>
      )}
      {frame >= 1248 && frame < 1572 && (
        <Scene lf={frame - 1260} dur={300} zoomEnd={1.09} origin="50% 60%">
          <S5 lf={frame - 1260} />
        </Scene>
      )}
      {frame >= 1548 && (
        <Scene lf={frame - 1560} dur={240}>
          <S6 lf={frame - 1560} />
        </Scene>
      )}
    </div>
  );
};
