import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  ANAK_H,
  Anak,
  CloudPuff,
  GerobakCart,
  PAK_H,
  PakDarno,
  RainDrops,
  SteamPuff,
  SunCartoon,
  WajanSide,
} from "./characters";

/*
 * =====================================================================
 * GORENGAN TERAKHIR PAK DARNO — v4 RESET TOTAL (10 Des 2026)
 * Ditulis ulang dari nol. BUKAN patch v3.
 *
 * YANG TETAP: naskah 60,0 dtk (1800 frame @ 30fps), 1080x1920, 6 beat,
 * VO suara D + BGM yang sama, teks akhir fade-in detik 54, PENUH detik 56,
 * hold sampai detik 60, tanpa subtitle karaoke.
 *
 * SISTEM BARU v4:
 *  - SAFE ZONE: semua tokoh/objek penting di dalam x 70..1010.
 *    Tidak ada lagi elemen yang "mepet" tepi lalu terpotong saat zoom.
 *  - KAMERA: <Stage> hanya fade-in (tanpa fade-out = tanpa frame hitam)
 *    + zoom MAKSIMAL 1.03 (klimaks), 1.02 di scene lain. v3 pakai 1.09
 *    di klimaks dan gerobak jadi kotak biru terpotong — itu dibuang.
 *  - KAKI DI TANAH: y tokoh = feetY - HEIGHT * scale (PAK_H=300,
 *    ANAK_H=228 dari characters.tsx). Satu rumus untuk semua scene.
 *  - GEROBAK: satu komponen <GerobakCart> SVG untuk S3 dan S5, dihitung
 *    lebarnya supaya SELALU utuh di frame (S5: w=340 di latar kiri).
 *  - WAJAN: <WajanSide> side-view murni (dinding dalam, minyak sempit).
 *  - KALENG: S3 dipindah ke x=900 — JAUH dari kaki Pak Darno (kaki
 *    berakhir x~831). v3 kaleng menutupi kaki kiri.
 *  - HUJAN: <RainDrops> mengembalikan <g> dan SELALU di dalam <svg>.
 *  - UAP: <SteamPuff> 6 gumpalan, opacity puncak 0.8 (v3: 5, 0.55).
 *
 * Beat (frame): S1 0-90 | S2 90-450 | S3 450-900 | S4 900-1260 |
 *               S5 1260-1560 | S6 1560-1800. Overlap 12-24f = crossfade.
 * VO mulai (frame): p0=0, p1=201, p2=462, p3=900, p4=1260, p5=1560.
 * =====================================================================
 */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

/* Kamera v4: fade-in saja + zoom kecil. origin default tengah-bawah. */
const Stage: React.FC<{
  lf: number;
  dur: number;
  zoomEnd?: number;
  origin?: string;
  children: React.ReactNode;
}> = ({ lf, dur, zoomEnd = 1.02, origin = "50% 60%", children }) => {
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

const pakY = (feet: number, scale: number) => feet - PAK_H * scale;
const anakY = (feet: number, scale: number) => feet - ANAK_H * scale;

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

/* ---- S1: 0-3 dtk — jam 3 pagi, kompor menyala ---- */
const S1: React.FC<{ lf: number }> = ({ lf }) => {
  const flame = 1 + 0.12 * Math.sin(lf * 0.5) + 0.06 * Math.sin(lf * 1.3);
  const lampGlow = 0.75 + 0.1 * Math.sin(lf * 0.2);
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#141F38 0%,#24344F 55%,#3A2E26 100%)" }}>
      {/* jendela + bulan, kiri — di dalam safe zone */}
      <div style={{ position: "absolute", left: 90, top: 180, width: 300, height: 380, background: "#0E1830", border: "14px solid #5B3A29", borderRadius: 12 }} />
      <div style={{ position: "absolute", left: 250, top: 250, width: 110, height: 110, borderRadius: "50%", background: "#F5E6B8", boxShadow: "0 0 60px 20px rgba(245,230,184,0.35)" }} />
      <Clock label="03.00" x={760} y={200} />
      {/* lampu gantung tengah */}
      <div style={{ position: "absolute", left: 480, top: 0, width: 8, height: 260, background: "#222222" }} />
      <div style={{ position: "absolute", left: 430, top: 260, width: 120, height: 70, borderRadius: "50% 50% 0 0", background: "#8A6A42", opacity: lampGlow }} />
      <div style={{ position: "absolute", left: 300, top: 330, width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,130,0.35) 0%, rgba(255,214,130,0) 70%)" }} />
      {/* rak dapur di pita tengah */}
      <div style={{ position: "absolute", left: 120, top: 760, width: 840, height: 22, background: "#5B3A29", borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 180, top: 660, width: 110, height: 110, borderRadius: "12px 12px 50px 50px", background: "#8A6A42" }} />
      <div style={{ position: "absolute", left: 340, top: 690, width: 90, height: 90, borderRadius: "50%", background: "#6B4A26" }} />
      <div style={{ position: "absolute", left: 700, top: 670, width: 130, height: 100, background: "#3A5A7A", borderRadius: 10 }} />
      {/* kompor: api + wajan kecil di KIRI, Pak Darno di KANAN */}
      <div style={{ position: "absolute", left: 150, top: 1180, width: 560, height: 90, background: "#1A1A1E", borderRadius: 16 }} />
      <div style={{ position: "absolute", left: 240, top: 1090, width: 420, height: 100, borderRadius: "50%", background: "#2A2A2E" }} />
      <div
        style={{
          position: "absolute",
          left: 380,
          top: 1020 - flame * 10,
          width: 140,
          height: 110 * flame,
          borderRadius: "50% 50% 20% 20%",
          background: "radial-gradient(circle at 50% 80%, #FFD76A 0%, #F08A1B 55%, #C95A10 100%)",
          opacity: 0.95,
        }}
      />
      <SteamPuff x={450} y={1010} frame={lf} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* x=700, scale 1.7: rentang tubuh ~591..809 — aman dari tepi kanan */}
        <PakDarno x={700} y={pakY(1500, 1.7)} scale={1.7} armR={-30} armL={10} smile={0} headTilt={4} frame={lf} />
      </svg>
    </div>
  );
};

/* ---- S2: 3-15 dtk — potong, celup adonan, goreng ---- */
const S2: React.FC<{ lf: number }> = ({ lf }) => {
  const phase = lf < 120 ? 0 : lf < 240 ? 1 : 2; // potong / celup / masuk minyak
  const armSwing = phase === 0 ? 18 + Math.sin(lf * 0.35) * 10 : phase === 1 ? -30 : -58;
  const stack = Math.min(6, Math.floor(lf / 60));
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#FFE9A8 0%,#FFD76A 55%,#F2B880 100%)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 240, background: "#7A5A3A", borderBottom: "6px solid #1A1A1A" }} />
      <svg width={1080} height={400} viewBox="0 0 1080 400" style={{ position: "absolute", left: 0, top: 40 }}>
        <CloudPuff x={180} y={120} scale={0.9} />
        <CloudPuff x={880} y={90} scale={0.7} />
      </svg>
      {/* papan nama */}
      <div style={{ position: "absolute", left: 380, top: 300, width: 320, height: 80, background: "#2E7D5B", borderRadius: 12 }} />
      <div style={{ position: "absolute", left: 410, top: 320, width: 260, height: 40, background: "#22385E", borderRadius: 6, color: "#F3E6C8", fontSize: 22, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Arial, sans-serif" }}>GORENGAN</div>
      {/* talenan + tempe, kiri atas */}
      <div style={{ position: "absolute", left: 90, top: 430, width: 380, height: 280, background: "#C8A878", borderRadius: 18 }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 140 + i * 110, top: 500 + (i % 2) * 40, width: 90, height: 130, background: "#E8D9B0", borderRadius: 10, border: "3px solid #B89A5E", transform: `rotate(${(i - 1) * 8}deg)` }} />
      ))}
      {/* mangkuk adonan, kanan atas */}
      <div style={{ position: "absolute", left: 700, top: 430, width: 300, height: 180, borderRadius: "0 0 140px 140px", background: "#F5EFE3", border: "6px solid #8A6A42" }} />
      <div style={{ position: "absolute", left: 730, top: 450, width: 240, height: 90, borderRadius: "50%", background: "#E8D9A8" }} />
      {/* rak rempah di pita tengah */}
      <div style={{ position: "absolute", left: 90, top: 780, width: 900, height: 22, background: "#8A6A42", borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 140, top: 700, width: 100, height: 90, borderRadius: 10, background: "#C0392B" }} />
      <div style={{ position: "absolute", left: 280, top: 710, width: 100, height: 80, borderRadius: 10, background: "#2E7D5B" }} />
      <div style={{ position: "absolute", left: 760, top: 700, width: 100, height: 90, borderRadius: 10, background: "#E8B95A" }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Pak Darno kiri (x=360, scale 1.5, rentang ~264..456), wajan kanan
            (x=760, scale 1.15, rentang ~518..1002): tangan kanan ayun
            sampai di ATAS minyak saat fase goreng, tidak tumpang tindih. */}
        <PakDarno x={360} y={pakY(1500, 1.5)} scale={1.5} armR={armSwing} armL={26} smile={0.15} headTilt={-3} frame={lf} />
        <WajanSide x={760} y={1440} scale={1.15} frame={lf} />
        <SteamPuff x={760} y={1370} frame={lf} phase={30} />
      </svg>
      {/* tumpukan gorengan jadi di bawah wajan, bertambah */}
      <div style={{ position: "absolute", left: 680, top: 1620, width: 280, height: 200 }}>
        {Array.from({ length: stack }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: (i % 3) * 75, bottom: Math.floor(i / 3) * 70, width: 90, height: 60, borderRadius: "45%", background: i % 2 ? "#D98A2B" : "#E8A82B", border: "3px solid #B86A1B", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 18, top: 12, width: 10, height: 10, borderRadius: "50%", background: "#B86A1B" }} />
            <div style={{ position: "absolute", left: 48, top: 28, width: 8, height: 8, borderRadius: "50%", background: "#F0C060" }} />
            <div style={{ position: "absolute", left: 62, top: 10, width: 7, height: 7, borderRadius: "50%", background: "#8A4A10" }} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---- S3: 15-30 dtk — hujan, gerobak sepi, ngitung receh ---- */
const S3: React.FC<{ lf: number }> = ({ lf }) => {
  const coins = Math.min(4, Math.floor(lf / 90) + 1);
  const handDrop = lf % 90 < 45 ? interpolate(lf % 90, [0, 45], [-20, 38]) : 38;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#6E7F92 0%,#8A99A8 45%,#5B6B7A 100%)" }}>
      {/* Hujan HARUS di dalam <svg> */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <RainDrops frame={lf} groundY={1420} />
      </svg>
      {/* jalan + genangan */}
      <div style={{ position: "absolute", left: 0, top: 1250, width: 1080, height: 670, background: "#3A3F45" }} />
      <div style={{ position: "absolute", left: 140, top: 1420, width: 800, height: 60, borderRadius: "50%", background: "#5A6B7A", opacity: 0.7 }} />
      <div style={{ position: "absolute", left: 200, top: 1620, width: 680, height: 46, borderRadius: "50%", background: "#5A6B7A", opacity: 0.55 }} />
      {/* gerobak — komponen tunggal, kiri, goyang pelan */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, transform: `rotate(${Math.sin(lf * 0.05) * 0.5}deg)`, transformOrigin: "340px 1300px" }}>
        <GerobakCart x={80} y={850} w={520} />
      </svg>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Pak Darno kanan menghadap kiri (flip), x=780 scale 1.7:
            kaki di ~729..831. Kaleng di x=900 — TIDAK menutupi kaki. */}
        <PakDarno x={780} y={pakY(1520, 1.7)} scale={1.7} flip armR={-30 + handDrop * 0.4} armL={25} smile={0} headTilt={6} frame={lf} />
      </svg>
      {/* kaleng receh — kanan bawah, isi kelihatan dari atas */}
      <div style={{ position: "absolute", left: 900, top: 1560, width: 120, height: 150, borderRadius: "12px 12px 60px 60px", background: "#8A8A8A", border: "4px solid #5A5A5A" }} />
      <div style={{ position: "absolute", left: 906, top: 1552, width: 108, height: 28, borderRadius: "50%", background: "#3A3A3A" }} />
      {Array.from({ length: coins }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 916 + i * 20, top: 1540 - i * 4, width: 42, height: 42, borderRadius: "50%", background: "#E8B95A", border: "3px solid #B8860B", color: "#7A5A00", fontSize: 20, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Arial, sans-serif" }}>R</div>
      ))}
    </div>
  );
};

/* ---- S4: 30-42 dtk — bungkus 3 gorengan untuk satu orang ---- */
const S4: React.FC<{ lf: number }> = ({ lf }) => {
  const placed = Math.min(3, Math.floor(lf / 100) + 1);
  const fold = clamp01((lf - 300) / 60);
  const smile = ease(clamp01((lf - 240) / 120)) * 0.45;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#F7E8C8 0%,#EFD9A8 60%,#E8C890 100%)" }}>
      <Clock label="16.30" x={800} y={220} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PakDarno x={540} y={pakY(1500, 1.7)} scale={1.7} armR={-34} armL={34} smile={smile} headTilt={-4} frame={lf} />
      </svg>
      {/* meja — permukaan di y=1400, badan bawah tertutup meja (berdiri di balik meja) */}
      <div style={{ position: "absolute", left: 0, top: 1400, width: 1080, height: 520, background: "#8A5A33" }} />
      <div style={{ position: "absolute", left: 0, top: 1400, width: 1080, height: 14, background: "#6B4423" }} />
      {/* kertas bungkus di atas meja */}
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 1440,
          width: 480,
          height: 300,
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
            top: 1520 - fold * 40,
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
      {/* tas kecil di atas meja, kanan */}
      <div style={{ position: "absolute", left: 810, top: 1480, width: 200, height: 220, background: "#2E7D5B", borderRadius: 16 }} />
      <div style={{ position: "absolute", left: 850, top: 1452, width: 120, height: 44, border: "8px solid #2E7D5B", borderBottom: "none", borderRadius: "60px 60px 0 0" }} />
      <SteamPuff x={540} y={1420} frame={lf} phase={10} />
    </div>
  );
};

/* ---- S5: 42-52 dtk — KLIMAKS. Framing dihitung ulang dari nol: ---- */
/* gerobak latar KECIL dan UTUH di kiri (w=340), dua tokoh di tengah-  */
/* kanan, zoom klimaks cuma 1.03 — tidak ada yang terpotong.           */
const S5: React.FC<{ lf: number }> = ({ lf }) => {
  const runP = ease(clamp01(lf / 90));
  const girlX = interpolate(runP, [0, 1], [980, 770]);
  const offer = ease(clamp01((lf - 90) / 90));
  const bite = lf > 180 && lf < 240;
  const hug = ease(clamp01((lf - 240) / 60));
  const smile = ease(clamp01((lf - 120) / 120));
  const runSquash = runP < 1 ? Math.abs(Math.sin(lf * 0.35)) * 0.14 : 0;
  const laughSquash = smile > 0.8 ? -0.08 * Math.sin(lf * 0.5) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#FFD76A 0%,#FF9A3A 45%,#E86A2A 100%)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SunCartoon x={840} y={300} r={85} />
        <CloudPuff x={200} y={170} scale={0.8} />
      </svg>
      {/* jalan sore */}
      <div style={{ position: "absolute", left: 0, top: 1260, width: 1080, height: 660, background: "#4A3A2E" }} />
      <div style={{ position: "absolute", left: 0, top: 1260, width: 1080, height: 60, background: "#6B5A44" }} />
      {/* gerobak latar — UTUH: x 70..410, y 920..1216 */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <GerobakCart x={70} y={920} w={340} />
      </svg>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Pak Darno x=560 scale 1.9 (rentang ~438..682), Anak akhir x=770
            scale 1.6 (rentang ~684..856): bersebelahan, dua-duanya utuh. */}
        <PakDarno x={560} y={pakY(1560, 1.9)} scale={1.9} armR={-20 - offer * 55} armL={10} smile={smile} eyes={smile > 0.85 ? "closed" : "sparkle"} headTilt={-4 + hug * 3} frame={lf} squash={laughSquash} />
        <Anak
          x={girlX}
          y={anakY(1560, 1.6)}
          squash={runSquash}
          scale={1.6}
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
        <div style={{ position: "absolute", left: 620 + offer * 40, top: 1180, width: 120, height: 90, background: "#F5EFE3", borderRadius: 8, transform: "rotate(8deg)", opacity: 1 - hug }} />
      )}
      {/* bintang mata berbinar saat gigit + peluk */}
      {lf > 180 && (
        <>
          <div style={{ position: "absolute", left: girlX - 60, top: 1150, color: "#FFD76A", fontSize: 64 + hug * 20, fontFamily: "Arial, sans-serif" }}>✦</div>
          <div style={{ position: "absolute", left: girlX + 40, top: 1120, color: "#FFE9A8", fontSize: 40 + hug * 16, fontFamily: "Arial, sans-serif" }}>✦</div>
        </>
      )}
    </div>
  );
};

/* ---- S6: 52-60 dtk — penutup + teks akhir ---- */
const S6: React.FC<{ lf: number }> = ({ lf }) => {
  // TEKS AKHIR: fade-in mulai detik 54 (lf=60), PENUH detik 56 (lf=120),
  // hold sampai detik 60. Jangan diulang kesalahan v1 (penuh detik 59).
  const textIn = ease(clamp01((lf - 60) / 60));
  const glow = 0.8 + 0.15 * Math.sin(lf * 0.15);
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3A2A1E 0%,#5B3A29 50%,#7A4A26 100%)" }}>
      {/* lampu gerobak hangat — 2 lapis halo */}
      <div style={{ position: "absolute", left: 240, top: 500, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,200,110,${0.55 * glow}) 0%, rgba(255,200,110,0) 70%)` }} />
      <div style={{ position: "absolute", left: 360, top: 620, width: 360, height: 360, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,220,140,${0.35 * glow}) 0%, rgba(255,220,140,0) 70%)` }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Pak Darno x=400 scale 2.1 (rentang ~266..534), Anak x=720 scale
            1.35 (rentang ~647..793): dua-duanya utuh, tidak mepet tepi. */}
        <PakDarno x={400} y={pakY(1500, 2.1)} scale={2.1} armR={-12} armL={8} smile={0.9 + 0.1 * Math.sin(lf * 0.08)} eyes="sparkle" headTilt={-3} frame={lf} />
        <Anak x={720} y={anakY(1500, 1.35)} scale={1.35} armL={10} armR={-30} smile={1} eyes="sparkle" holding frame={lf} />
      </svg>
      {/* teks akhir — hanya di sini, tanpa subtitle karaoke di scene lain */}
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
        <Stage lf={frame} dur={90} zoomEnd={1.02} origin="50% 40%">
          <S1 lf={frame} />
        </Stage>
      )}
      {frame >= 78 && frame < 462 && (
        <Stage lf={frame - 90} dur={360}>
          <S2 lf={frame - 90} />
        </Stage>
      )}
      {frame >= 438 && frame < 912 && (
        <Stage lf={frame - 450} dur={450}>
          <S3 lf={frame - 450} />
        </Stage>
      )}
      {frame >= 888 && frame < 1272 && (
        <Stage lf={frame - 900} dur={360}>
          <S4 lf={frame - 900} />
        </Stage>
      )}
      {frame >= 1248 && frame < 1572 && (
        <Stage lf={frame - 1260} dur={300} zoomEnd={1.03} origin="50% 62%">
          <S5 lf={frame - 1260} />
        </Stage>
      )}
      {frame >= 1548 && (
        <Stage lf={frame - 1560} dur={240}>
          <S6 lf={frame - 1560} />
        </Stage>
      )}
    </div>
  );
};
