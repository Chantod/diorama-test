import React from "react";
import { Audio, Img, staticFile, useCurrentFrame } from "remotion";

/**
 * =====================================================================
 * GORENGAN CERIA — "Gorengan Rp1.500, untungnya Rp600?" (60 dtk, 1800f)
 * Anatomi Usaha · Bedah Bisnis · gaya @ux.kia TERANG (MiePedasThemeLight)
 * Palet: PAPER #F8F8F5, INK #111111, BLUE #2563EB, BLUE_PALE #DBEAFE,
 * GREEN #10B981, RED #EF4444, CARD #FFFFFF, CARD_BORDER #E3E5E0.
 * Latar off-white + grid 60px + vignette. SERIF Georgia italic untuk
 * kata kunci. Tanpa subtitle karaoke, tanpa emoji, tanpa karakter lain
 * kecuali maskot kepala chibi (S0 kecil, S4 penutup).
 *
 * Naskah VO (verbatim, suara D, 58,27 dtk):
 *   p0 0,0 dtk  "Gorengan seribu lima ratus, untungnya enam ratus perak.
 *                Kok bisa laku terus?"
 *   p1 5,5 dtk  "Gerobak bekas delapan ratus ribu, kompor dan gas dua ratus
 *                lima puluh ribu, wajan seratus lima puluh ribu, bahan awal
 *                tiga ratus ribu. Total, satu juta lima ratus ribu."
 *   p2 18,6 dtk "Satu biji dijual seribu lima ratus, modalnya sembilan ratus.
 *                Untung enam ratus per biji. Kalau laku dua ratus biji sehari,
 *                omzet tiga ratus ribu, untung seratus dua puluh ribu sehari.
 *                Sebulan, untungnya tiga juta seratus dua puluh ribu.
 *                Modal awal balik dalam tiga belas hari."
 *   p3 39,4 dtk "Tiga kunci biar laku. Lokasi ramai, depan sekolah atau pasar.
 *                Minyak dijaga, jangan sampai hitam. Goreng sedikit-sedikit,
 *                biar selalu hangat."
 *   p4 50,3 dtk "Jadi, gorengan bukan cuma soal murah. Ini soal
 *                hitung-hitungan yang jalan. Ingat, ini simulasi, ya."
 *
 * ANGKA SIMULASI (terkunci, jangan ubah):
 *   Modal awal Rp1.500.000 = 800.000 + 250.000 + 150.000 + 300.000
 *   Per biji: jual Rp1.500 − modal Rp900 = untung Rp600
 *   Per hari (200 biji): omzet Rp300.000, untung Rp120.000
 *   Per bulan (26 hari): untung Rp3.120.000 · Balik modal 13 hari
 * Scene (frame): S0 0-165 | S1 165-558 | S2 558-1170 | S3 1170-1509 |
 *                S4 1509-1800. Layout TETAP: bar atas, headline, panel
 *                mockup (48/360/640h), DataStrip (1040), checklist (1196),
 *                SourceLine (1708), BottomBar (1746).
 * =====================================================================
 */

const PAPER = "#F8F8F5";
const CARD = "#FFFFFF";
const CARD_BORDER = "#E3E5E0";
const PANEL = "#F3F4F6";
const INK = "#111111";
const GREY = "#6B7280";
const GREY_FAINT = "#9CA3AF";
const GREY_LINE = "#D1D5DB";
const BLUE = "#2563EB";
const BLUE_PALE = "#DBEAFE";
const GREEN = "#10B981";
const GREEN_DARK = "#047857";
const TEAL = "#0CEDB7";
const NAVY = "#1E3A5F";
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Arial Rounded MT Bold', 'Helvetica Rounded', Arial, sans-serif";
const MONO = "'Courier New', ui-monospace, monospace";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - (1 - clamp01(x)) * (1 - clamp01(x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const fmt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const countUp = (frame: number, from: number, to: number, target: number) =>
  Math.round(from + (target - from) * easeOut((frame - from) / Math.max(1, to - from)));
const bob = (frame: number, phase: number, amp = 4) =>
  Math.sin(frame / 45 + phase) * amp;
const revealStyle = (frame: number, revealFrame: number, dur = 12) => {
  const p = clamp01((frame - revealFrame) / dur);
  return {
    opacity: p,
    transform: `translateY(${(1 - easeOut(p)) * 16}px)`,
  };
};

type Level = "MULAI" | "PEMULA" | "MENENGAH" | "PRO";
const LEVEL_COLOR: Record<Level, string> = {
  MULAI: GREY,
  PEMULA: GREY,
  MENENGAH: BLUE,
  PRO: GREEN,
};
type Seg = { t: string; lime: boolean };
type ChecklistRow = { num: string; text: string; level: Level; revealFrame: number };
type Waypoint = { frame: number; x: number; y: number };

/* ------------------------------ latar ------------------------------ */
const PaperBg: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundColor: PAPER,
      backgroundImage:
        "linear-gradient(rgba(0,0,0,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.045) 1px, transparent 1px)",
      backgroundSize: "60px 60px",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(rgba(0,0,0,0.12), transparent 150px), linear-gradient(transparent calc(100% - 150px), rgba(0,0,0,0.12))",
      }}
    />
  </div>
);

/* Partikel kertas melayang pelan — supaya tidak ada momen statis. */
const Particles: React.FC<{ frame: number }> = ({ frame }) => {
  const dots = [
    { x: 90, y: 420, r: 5, p: 0 },
    { x: 990, y: 480, r: 4, p: 1.3 },
    { x: 120, y: 1080, r: 4, p: 2.1 },
    { x: 960, y: 1120, r: 5, p: 3.0 },
    { x: 80, y: 1560, r: 4, p: 4.2 },
    { x: 1000, y: 1620, r: 4, p: 5.1 },
    { x: 540, y: 330, r: 3, p: 0.7 },
    { x: 300, y: 1700, r: 3, p: 2.8 },
  ];
  return (
    <>
      {dots.map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: d.x + Math.sin(frame / 90 + d.p) * 10,
            top: d.y + Math.sin(frame / 70 + d.p * 2) * 12,
            width: d.r * 2,
            height: d.r * 2,
            borderRadius: "50%",
            backgroundColor: i % 2 === 0 ? BLUE : GREEN,
            opacity: 0.14,
          }}
        />
      ))}
    </>
  );
};

/* ------------------------------ bar atas ------------------------------ */
const TopBar: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 47,
      right: 47,
      top: 34,
      height: 84,
      backgroundColor: INK,
      borderRadius: 999,
      display: "flex",
      alignItems: "center",
      padding: "0 28px",
      gap: 16,
    }}
  >
    <Img
      src={staticFile("brand/anatomi-usaha-logo-transparan.png")}
      style={{ height: 52, width: "auto" }}
    />
    <span
      style={{
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 30,
        color: CARD,
        letterSpacing: 1,
      }}
    >
      ANATOMI <span style={{ color: TEAL }}>USAHA</span>
    </span>
    <span
      style={{
        marginLeft: "auto",
        backgroundColor: TEAL,
        color: INK,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 22,
        letterSpacing: 1,
        padding: "9px 20px",
        borderRadius: 999,
      }}
    >
      BEDAH BISNIS
    </span>
  </div>
);

/* ------------------------------ headline ------------------------------ */
const HeadlineKia: React.FC<{
  lines: Seg[][];
  frame: number;
  startFrame: number;
  limeFrame: number;
}> = ({ lines, frame, startFrame, limeFrame }) => {
  const p = clamp01((frame - startFrame) / 12);
  const lp = clamp01((frame - limeFrame) / 10);
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 140,
        textAlign: "center",
        opacity: p,
        transform: `translateY(${(1 - easeOut(p)) * 16}px)`,
      }}
    >
      {lines.map((segs, i) => (
        <div
          key={i}
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 66,
            lineHeight: 1.18,
            letterSpacing: -0.5,
            color: INK,
          }}
        >
          {segs.map((s, j) =>
            s.lime ? (
              <span
                key={j}
                style={{
                  position: "relative",
                  display: "inline-block",
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontWeight: 700,
                  color: BLUE,
                  backgroundColor: `rgba(219,234,254,${lp})`,
                  border: `3px solid rgba(37,99,235,${lp})`,
                  borderRadius: 10,
                  padding: "0 14px",
                  margin: "0 4px",
                }}
              >
                {s.t}
                {[
                  { left: -7, top: -7 },
                  { right: -7, top: -7 },
                  { left: -7, bottom: -7 },
                  { right: -7, bottom: -7 },
                ].map((pos, k) => (
                  <span
                    key={k}
                    style={{
                      position: "absolute",
                      width: 12,
                      height: 12,
                      backgroundColor: BLUE,
                      borderRadius: 2,
                      opacity: lp,
                      ...pos,
                    }}
                  />
                ))}
              </span>
            ) : (
              <span key={j}>{s.t}</span>
            ),
          )}
        </div>
      ))}
    </div>
  );
};

/* ------------------------------ panel mockup ------------------------------ */
const MockupPanel: React.FC<{
  frame: number;
  showSimulasi: boolean;
  children: React.ReactNode;
}> = ({ frame, showSimulasi, children }) => {
  const pulse = 1 + Math.sin(frame / 40) * 0.004;
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: 48,
        top: 360,
        height: 640,
        backgroundColor: CARD,
        border: `2px solid ${CARD_BORDER}`,
        borderRadius: 28,
        boxShadow: "0 18px 40px rgba(0,0,0,0.10)",
        overflow: "hidden",
        transform: `scale(${pulse})`,
      }}
    >
      {showSimulasi && (
        <div
          style={{
            position: "absolute",
            top: 22,
            right: 24,
            zIndex: 5,
            backgroundColor: NAVY,
            color: CARD,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: 2,
            padding: "8px 16px",
            borderRadius: 999,
          }}
        >
          SIMULASI
        </div>
      )}
      {children}
    </div>
  );
};

/* ------------------------------ gerobak SVG ------------------------------ */
const GerobakSvg: React.FC<{ frame: number; scale?: number }> = ({ frame, scale = 1 }) => (
  <svg
    width={560 * scale}
    height={300 * scale}
    viewBox="0 0 560 300"
    style={{ display: "block" }}
  >
    {/* uap dari wajan */}
    {[0, 1, 2].map((i) => {
      const cyc = ((frame * 0.9 + i * 20) % 60) / 60;
      return (
        <circle
          key={i}
          cx={252 + i * 48}
          cy={118 - cyc * 46}
          r="7"
          fill="rgba(0,0,0,0.28)"
          opacity={0.5 * (1 - cyc)}
        />
      );
    })}
    {/* kanopi */}
    <path d="M 60 78 L 500 78 L 470 34 L 90 34 Z" fill={BLUE} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <line x1="78" y1="78" x2="78" y2="150" stroke={INK} strokeWidth="4" />
    <line x1="482" y1="78" x2="482" y2="150" stroke={INK} strokeWidth="4" />
    {/* badan gerobak */}
    <rect x="60" y="150" width="440" height="86" rx="12" fill="#F59E0B" stroke={INK} strokeWidth="4" />
    <rect x="84" y="168" width="392" height="50" rx="10" fill={CARD} stroke={CARD_BORDER} strokeWidth="2" />
    <text x="280" y="203" textAnchor="middle" fontSize="26" fontWeight="800" fill={INK} fontFamily={MONO}>
      GORENGAN CERIA
    </text>
    {/* wajan + gorengan */}
    <g transform={`translate(0, ${bob(frame, 0.5, 2)})`}>
      <ellipse cx="280" cy="128" rx="118" ry="18" fill="#1F2937" stroke={INK} strokeWidth="4" />
      <ellipse cx="280" cy="126" rx="96" ry="12" fill="#B45309" />
      {[200, 245, 290, 335, 360].map((x, i) => (
        <circle
          key={i}
          cx={x}
          cy={122 + (i % 2) * 5}
          r="13"
          fill="#D97706"
          stroke="#92400E"
          strokeWidth="2.5"
        />
      ))}
    </g>
    {/* roda */}
    <g transform={`translate(0, ${bob(frame, 1, 1.5)})`}>
      <circle cx="150" cy="258" r="26" fill={INK} />
      <circle cx="150" cy="258" r="10" fill={CARD} />
      <circle cx="410" cy="258" r="26" fill={INK} />
      <circle cx="410" cy="258" r="10" fill={CARD} />
    </g>
    <line x1="500" y1="180" x2="536" y2="236" stroke={INK} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

/* ------------------------------ mockup S0 ------------------------------ */
const MockupS0: React.FC<{ frame: number }> = ({ frame }) => {
  const p = revealStyle(frame, 12, 12);
  return (
    <div style={{ position: "absolute", inset: 0, ...p }}>
      <Img
        src={staticFile("mascot/maskot-anatomi-chibi.png")}
        style={{
          position: "absolute",
          top: 18,
          right: 20,
          width: 104,
          height: 104,
          objectFit: "contain",
          transform: `translateY(${bob(frame, 0, 4)}px)`,
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 78, display: "flex", justifyContent: "center" }}>
        <GerobakSvg frame={frame} scale={1.12} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          bottom: 58,
          display: "flex",
          gap: 16,
          alignItems: "stretch",
        }}
      >
        <div style={{ flex: 1, backgroundColor: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 18, padding: "16px 10px", textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: GREY }}>HARGA JUAL</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: BLUE, marginTop: 4 }}>Rp1.500</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: GREY }}>−</div>
        <div style={{ flex: 1, backgroundColor: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 18, padding: "16px 10px", textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: GREY }}>MODAL</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK, marginTop: 4 }}>Rp900</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: GREY }}>=</div>
        <div style={{ flex: 1, backgroundColor: GREEN, borderRadius: 18, padding: "16px 10px", textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: CARD }}>UNTUNG</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: CARD, marginTop: 4 }}>Rp600</div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------ mockup S1 ------------------------------ */
const MODAL_ITEMS = [
  { label: "Gerobak bekas", price: "Rp800.000", num: 800000, reveal: 200, icon: "▣" },
  { label: "Kompor + gas", price: "Rp250.000", num: 250000, reveal: 270, icon: "◉" },
  { label: "Wajan + peralatan", price: "Rp150.000", num: 150000, reveal: 340, icon: "◐" },
  { label: "Bahan awal", price: "Rp300.000", num: 300000, reveal: 410, icon: "●" },
];

const MockupS1: React.FC<{ frame: number }> = ({ frame }) => {
  const totalSoFar = MODAL_ITEMS.filter((it) => frame >= it.reveal).reduce(
    (a, it) => a + it.num,
    0,
  );
  const totalShown = frame >= 480 ? 1500000 : totalSoFar;
  const barP = clamp01(totalShown / 1500000);
  return (
    <div style={{ position: "absolute", inset: 0, padding: "40px 56px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 21, letterSpacing: 3, color: GREY }}>
        MODAL AWAL — 4 ITEM, SEKALI BAYAR
      </div>
      <div style={{ marginTop: 18 }}>
        {MODAL_ITEMS.filter((it) => frame >= it.reveal).map((it) => {
          const st = revealStyle(frame, it.reveal, 12);
          return (
            <div
              key={it.label}
              style={{
                ...st,
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "13px 0",
                borderBottom: `2px dotted ${GREY_LINE}`,
              }}
            >
              <span
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  backgroundColor: BLUE_PALE,
                  color: BLUE,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 30,
                  fontWeight: 800,
                }}
              >
                {it.icon}
              </span>
              <span style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: INK }}>
                {it.label}
              </span>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: INK }}>
                {it.price}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 26 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 21, letterSpacing: 2, color: GREY }}>
            TOTAL MODAL AWAL
          </span>
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 46,
              color: frame >= 480 ? BLUE : GREY_FAINT,
              opacity: frame >= 480 ? 1 : 0.35,
            }}
          >
            Rp{fmt(totalShown)}
          </span>
        </div>
        <div
          style={{
            marginTop: 12,
            height: 26,
            backgroundColor: PANEL,
            border: `2px solid ${CARD_BORDER}`,
            borderRadius: 999,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${barP * 100}%`,
              height: "100%",
              backgroundColor: BLUE,
              borderRadius: 999,
              transition: "none",
            }}
          />
        </div>
        <div style={{ marginTop: 10, fontFamily: MONO, fontWeight: 700, fontSize: 20, color: GREY, textAlign: "right" }}>
          Rp800rb + Rp250rb + Rp150rb + Rp300rb = Rp1.500.000
        </div>
      </div>
    </div>
  );
};

/* ------------------------------ mockup S2 ------------------------------ */
const MockupS2: React.FC<{ frame: number }> = ({ frame }) => {
  const typed = "1500".slice(0, clamp01((frame - 600) / 48) * 4);
  const omzet = countUp(frame, 760, 940, 300000);
  const untung = countUp(frame, 800, 980, 120000);
  const bulan = frame >= 1000 ? 3120000 : 0;
  const balik = Math.round(13 * easeOut((frame - 1050) / 110));
  const barP = clamp01((frame - 1050) / 110);
  return (
    <div style={{ position: "absolute", inset: 0, padding: "56px 56px 40px" }}>
      {/* persamaan per biji + ketik harga */}
      <div style={{ display: "flex", gap: 14, alignItems: "stretch" }}>
        <div style={{ flex: 1.4, backgroundColor: PANEL, border: `2px solid ${BLUE}`, borderRadius: 18, padding: "18px 20px", textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: GREY }}>HARGA JUAL / BIJI</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: INK, marginTop: 4, letterSpacing: 1 }}>
            Rp{typed}
            <span style={{ color: BLUE }}>{frame < 660 ? "▌" : ""}</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: GREY }}>−</div>
        <div style={{ flex: 1, backgroundColor: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 18, padding: "18px 20px", textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: GREY }}>MODAL / BIJI</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: INK, marginTop: 4 }}>Rp900</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: GREY }}>=</div>
        <div style={{ flex: 1.1, backgroundColor: GREEN, borderRadius: 18, padding: "18px 20px", textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: CARD }}>UNTUNG / BIJI</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: CARD, marginTop: 4 }}>Rp600</div>
        </div>
      </div>
      {/* bar per biji: 1500 penuh, 900 modal abu, 600 untung hijau */}
      <div style={{ marginTop: 18, height: 30, borderRadius: 999, overflow: "hidden", display: "flex", border: `2px solid ${CARD_BORDER}` }}>
        <div style={{ width: "60%", backgroundColor: GREY_FAINT }} />
        <div style={{ width: "40%", backgroundColor: GREEN }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: MONO, fontWeight: 700, fontSize: 19, color: GREY }}>
        <span>MODAL Rp900 (60%)</span>
        <span style={{ color: GREEN_DARK }}>UNTUNG Rp600 (40%)</span>
      </div>
      {/* counter harian */}
      <div style={{ display: "flex", gap: 16, marginTop: 22 }}>
        <div style={{ flex: 1, backgroundColor: CARD, border: `2px solid ${CARD_BORDER}`, borderRadius: 18, padding: "16px 20px", textAlign: "center", boxShadow: "0 6px 18px rgba(0,0,0,0.06)" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: GREY }}>OMZET / HARI · 200 BIJI</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK, marginTop: 4 }}>Rp{fmt(omzet)}</div>
        </div>
        <div style={{ flex: 1, backgroundColor: CARD, border: `2px solid ${GREEN}`, borderRadius: 18, padding: "16px 20px", textAlign: "center", boxShadow: "0 6px 18px rgba(0,0,0,0.06)" }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: GREY }}>UNTUNG / HARI</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: GREEN_DARK, marginTop: 4 }}>Rp{fmt(untung)}</div>
        </div>
      </div>
      {/* sebulan + balik modal */}
      <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 21, letterSpacing: 1, color: GREY }}>
          SEBULAN (26 HARI)
        </span>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: BLUE, opacity: bulan > 0 ? 1 : 0 }}>
          Rp{fmt(bulan)}
        </span>
      </div>
      <div style={{ marginTop: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 21, letterSpacing: 1, color: GREY }}>
            BALIK MODAL
          </span>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: GREEN_DARK, opacity: frame >= 1050 ? 1 : 0 }}>
            {balik} hari
          </span>
        </div>
        <div style={{ marginTop: 10, height: 26, backgroundColor: PANEL, border: `2px solid ${CARD_BORDER}`, borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${barP * 100}%`, height: "100%", backgroundColor: GREEN, borderRadius: 999 }} />
        </div>
        <div style={{ marginTop: 8, fontFamily: MONO, fontWeight: 700, fontSize: 19, color: GREY, textAlign: "right" }}>
          Rp1.500.000 ÷ Rp120.000 = 12,5 → 13 hari
        </div>
      </div>
    </div>
  );
};

/* ------------------------------ mockup S3 ------------------------------ */
const KUNCI = [
  { n: "1", title: "Lokasi ramai", desc: "Depan sekolah atau pasar — pembeli lewat terus.", reveal: 1240 },
  { n: "2", title: "Minyak dijaga", desc: "Jangan sampai hitam — gorengan pahit, pembeli kabur.", reveal: 1330 },
  { n: "3", title: "Selalu hangat", desc: "Goreng sedikit-sedikit, biar selalu hangat.", reveal: 1420 },
];

const MockupS3: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", inset: 0, padding: "40px 56px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 21, letterSpacing: 3, color: GREY }}>
      TIGA KUNCI BIAR LAKU — SATU PER SATU
    </div>
    <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 18 }}>
      {KUNCI.filter((k) => frame >= k.reveal).map((k) => {
        const st = revealStyle(frame, k.reveal, 14);
        return (
          <div
            key={k.n}
            style={{
              ...st,
              display: "flex",
              alignItems: "center",
              gap: 22,
              backgroundColor: PANEL,
              border: `2px solid ${CARD_BORDER}`,
              borderRadius: 20,
              padding: "24px 26px",
            }}
          >
            <span
              style={{
                width: 76,
                height: 76,
                borderRadius: "50%",
                backgroundColor: BLUE,
                color: CARD,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 42,
                flexShrink: 0,
              }}
            >
              {k.n}
            </span>
            <span>
              <span style={{ display: "block", fontFamily: SANS, fontWeight: 800, fontSize: 36, color: INK }}>
                {k.title}
              </span>
              <span style={{ display: "block", marginTop: 4, fontFamily: SANS, fontWeight: 400, fontSize: 25, lineHeight: 1.35, color: GREY }}>
                {k.desc}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  </div>
);

/* ------------------------------ mockup S4 ------------------------------ */
const MockupS4: React.FC<{ frame: number }> = ({ frame }) => {
  const p = revealStyle(frame, 1520, 14);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        ...p,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 70px",
        textAlign: "center",
      }}
    >
      <Img
        src={staticFile("mascot/maskot-anatomi-chibi.png")}
        style={{
          width: 190,
          height: 190,
          objectFit: "contain",
          transform: `translateY(${bob(frame, 0, 5)}px)`,
        }}
      />
      <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 800, fontSize: 40, lineHeight: 1.25, color: INK }}>
        Gorengan bukan cuma soal murah.
        <br />
        Ini soal{" "}
        <span style={{ fontFamily: SERIF, fontStyle: "italic", color: BLUE }}>
          hitung-hitungan
        </span>{" "}
        yang jalan.
      </div>
      <Img
        src={staticFile("brand/anatomi-usaha-logo-transparan.png")}
        style={{
          marginTop: 26,
          height: 64,
          width: "auto",
          backgroundColor: INK,
          borderRadius: 999,
          padding: "10px 26px",
        }}
      />
      <div style={{ marginTop: 22, fontFamily: MONO, fontWeight: 700, fontSize: 21, letterSpacing: 1, color: GREY }}>
        SIMULASI — ANGKA BISA BEDA DI TEMPAT LO.
      </div>
    </div>
  );
};

/* ------------------------------ data strip ------------------------------ */
type DataChip = { label: string; value: string; lime?: boolean };
const DataStrip: React.FC<{ chips: DataChip[]; frame: number; revealFrame: number }> = ({
  chips, frame, revealFrame,
}) => {
  const style = revealStyle(frame, revealFrame, 10);
  return (
    <div
      style={{
        ...style,
        position: "absolute",
        left: 64,
        right: 64,
        top: 1040,
        display: "flex",
        gap: 16,
      }}
    >
      {chips.map((c, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            backgroundColor: CARD,
            border: `2px solid ${CARD_BORDER}`,
            borderRadius: 16,
            padding: "18px 16px 16px",
            textAlign: "center",
            boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
          }}
        >
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: GREY }}>
            {c.label}
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 33,
              letterSpacing: -0.5,
              color: c.lime ? BLUE : INK,
              whiteSpace: "nowrap",
            }}
          >
            {c.value}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ------------------------------ checklist ------------------------------ */
const CHECKLIST_ROWS: ChecklistRow[] = [
  { num: "01", text: "Gerobak bekas — Rp800.000", level: "PEMULA", revealFrame: 200 },
  { num: "02", text: "Kompor + gas — Rp250.000", level: "PEMULA", revealFrame: 280 },
  { num: "03", text: "Wajan + bahan — Rp450.000", level: "PEMULA", revealFrame: 380 },
  { num: "04", text: "Untung Rp600 / biji", level: "MENENGAH", revealFrame: 650 },
  { num: "05", text: "Untung Rp120.000 / hari", level: "MENENGAH", revealFrame: 850 },
  { num: "06", text: "Balik modal 13 hari", level: "MENENGAH", revealFrame: 1050 },
  { num: "07", text: "3 kunci laku", level: "PRO", revealFrame: 1300 },
];

const Checklist: React.FC<{ frame: number }> = ({ frame }) => {
  const p = clamp01((frame - 170) / 12);
  const visible = CHECKLIST_ROWS.filter((r) => frame >= r.revealFrame);
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 1196,
        backgroundColor: CARD,
        border: `2px solid ${CARD_BORDER}`,
        borderRadius: 20,
        padding: "20px 30px 16px",
        boxShadow: "0 10px 28px rgba(0,0,0,0.08)",
        opacity: p,
        transform: `translateY(${(1 - easeOut(p)) * 24}px)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 0.5, color: INK }}>
          LEVEL UP · GORENGAN
        </span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 21, color: GREY }}>
          7 langkah · Gorengan Ceria
        </span>
      </div>
      <div style={{ marginTop: 10, height: 2, backgroundColor: GREY_LINE }} />
      {visible.length === 0 && (
        <div
          style={{
            padding: "52px 0 38px",
            textAlign: "center",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 23,
            letterSpacing: 2,
            color: GREY_FAINT,
            opacity: 0.7,
          }}
        >
          7 LANGKAH AKAN MUNCUL DI SINI — SATU PER BEAT
        </div>
      )}
      <div style={{ marginTop: 4 }}>
        {visible.map((r, i) => {
          const isLast = i === visible.length - 1;
          const rowP = clamp01((frame - r.revealFrame) / 10);
          return (
            <div
              key={r.num}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                padding: "8px 0 7px",
                borderBottom: i < visible.length - 1 ? `2px dotted ${GREY_LINE}` : undefined,
                opacity: (isLast ? 1 : 0.5) * Math.max(rowP, 0.001),
                transform: `translateY(${(1 - easeOut(rowP)) * 10}px)`,
              }}
            >
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: GREY }}>{r.num}</span>
              <span style={{ flex: 1, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: INK }}>{r.text}</span>
              <span
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 19,
                  letterSpacing: 1,
                  color: LEVEL_COLOR[r.level],
                  border: `2px solid ${LEVEL_COLOR[r.level]}`,
                  borderRadius: 999,
                  padding: "4px 12px",
                }}
              >
                {r.level}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------ bottom bar ------------------------------ */
const BottomBar: React.FC<{ level: Level; frame: number }> = ({ level, frame }) => {
  const p = clamp01(frame / 12);
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 1746,
        height: 88,
        backgroundColor: "#E8EAE6",
        border: `2px solid ${CARD_BORDER}`,
        borderRadius: 999,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 30px",
        opacity: p,
      }}
    >
      <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 1, color: GREY }}>
        <span style={{ color: GREEN }}>●</span> LEVEL PENJUAL · ANATOMI USAHA
      </span>
      <span
        style={{
          backgroundColor: INK,
          color: GREEN,
          borderRadius: 999,
          padding: "12px 26px",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: 2,
        }}
      >
        {level}
      </span>
    </div>
  );
};

/* ------------------------------ kursor ------------------------------ */
const Cursor: React.FC<{ waypoints: Waypoint[]; frame: number }> = ({ waypoints, frame }) => {
  if (waypoints.length === 0) return null;
  const sorted = [...waypoints].sort((a, b) => a.frame - b.frame);
  let x = sorted[0].x;
  let y = sorted[0].y;
  let scale = 1;
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const t = smooth((frame - a.frame) / Math.max(1, b.frame - a.frame));
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
      break;
    }
    if (frame > b.frame) {
      x = b.x;
      y = b.y;
    }
  }
  for (const w of sorted) {
    if (frame >= w.frame && frame <= w.frame + 8) scale = 0.82;
  }
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale})`,
        transformOrigin: "0 0",
        zIndex: 10,
        filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.25))",
      }}
    >
      <path d="M 4 2 L 4 34 L 12 27 L 17 39 L 22 37 L 17 25 L 28 25 Z" fill={INK} stroke={CARD} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
};

/* ------------------------------ scene wrapper ------------------------------ */
const SceneFade: React.FC<{
  frame: number;
  start: number;
  end: number;
  children: React.ReactNode;
}> = ({ frame, start, end, children }) => {
  const fadeIn = clamp01((frame - start) / 12);
  const fadeOut = end >= 1800 ? 1 : clamp01((end - frame) / 12);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: Math.min(fadeIn, fadeOut),
        pointerEvents: "none",
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------ komposisi utama ------------------------------ */
const WAYPOINTS: Waypoint[] = [
  { frame: 40, x: 700, y: 600 },
  { frame: 220, x: 300, y: 1250 },
  { frame: 400, x: 800, y: 1250 },
  { frame: 600, x: 540, y: 700 },
  { frame: 800, x: 540, y: 900 },
  { frame: 1250, x: 300, y: 1300 },
  { frame: 1400, x: 700, y: 1300 },
  { frame: 1600, x: 540, y: 900 },
];

const levelFor = (frame: number): Level =>
  frame < 165 ? "MULAI" : frame < 558 ? "PEMULA" : frame < 1170 ? "MENENGAH" : "PRO";

export const GorenganBisnis60: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", backgroundColor: PAPER }}>
      <PaperBg />
      <Particles frame={frame} />
      <TopBar />

      {/* S0 hook 0-165 */}
      <SceneFade frame={frame} start={0} end={165}>
        <HeadlineKia
          frame={frame}
          startFrame={6}
          limeFrame={30}
          lines={[
            [
              { t: "Gorengan Rp1.500,", lime: false },
            ],
            [
              { t: "untungnya ", lime: false },
              { t: "Rp600", lime: true },
              { t: "?", lime: false },
            ],
          ]}
        />
        <MockupPanel frame={frame} showSimulasi={false}>
          <MockupS0 frame={frame} />
        </MockupPanel>
        <DataStrip
          frame={frame}
          revealFrame={60}
          chips={[
            { label: "HARGA JUAL", value: "Rp1.500", lime: true },
            { label: "MODAL", value: "Rp900" },
            { label: "UNTUNG", value: "Rp600", lime: true },
          ]}
        />
      </SceneFade>

      {/* S1 modal 165-558 */}
      <SceneFade frame={frame} start={165} end={558}>
        <HeadlineKia
          frame={frame}
          startFrame={171}
          limeFrame={430}
          lines={[
            [{ t: "Modal awal:", lime: false }],
            [{ t: "Rp1,5 juta", lime: true }],
          ]}
        />
        <MockupPanel frame={frame} showSimulasi>
          <MockupS1 frame={frame} />
        </MockupPanel>
        <DataStrip
          frame={frame}
          revealFrame={200}
          chips={[
            { label: "GEROBAK", value: "Rp800rb" },
            { label: "KOMPOR+GAS", value: "Rp250rb" },
            { label: "BAHAN AWAL", value: "Rp300rb" },
          ]}
        />
      </SceneFade>

      {/* S2 hitung 558-1170 */}
      <SceneFade frame={frame} start={558} end={1170}>
        <HeadlineKia
          frame={frame}
          startFrame={564}
          limeFrame={700}
          lines={[
            [{ t: "Untung ", lime: false }, { t: "Rp600", lime: true }],
            [{ t: "per biji", lime: false }],
          ]}
        />
        <MockupPanel frame={frame} showSimulasi>
          <MockupS2 frame={frame} />
        </MockupPanel>
        <DataStrip
          frame={frame}
          revealFrame={600}
          chips={[
            { label: "HARGA", value: "Rp1.500", lime: true },
            { label: "MODAL", value: "Rp900" },
            { label: "UNTUNG", value: "Rp600", lime: true },
          ]}
        />
      </SceneFade>

      {/* S3 kunci 1170-1509 */}
      <SceneFade frame={frame} start={1170} end={1509}>
        <HeadlineKia
          frame={frame}
          startFrame={1176}
          limeFrame={1250}
          lines={[
            [{ t: "Tiga kunci", lime: true }],
            [{ t: "biar laku", lime: false }],
          ]}
        />
        <MockupPanel frame={frame} showSimulasi>
          <MockupS3 frame={frame} />
        </MockupPanel>
        <DataStrip
          frame={frame}
          revealFrame={1250}
          chips={[
            { label: "KUNCI 1", value: "LOKASI" },
            { label: "KUNCI 2", value: "MINYAK" },
            { label: "KUNCI 3", value: "HANGAT" },
          ]}
        />
      </SceneFade>

      {/* S4 penutup 1509-1800 */}
      <SceneFade frame={frame} start={1509} end={1800}>
        <HeadlineKia
          frame={frame}
          startFrame={1515}
          limeFrame={1560}
          lines={[
            [{ t: "Bukan cuma soal murah,", lime: false }],
            [
              { t: "ini ", lime: false },
              { t: "hitung-hitungan", lime: true },
              { t: ".", lime: false },
            ],
          ]}
        />
        <MockupPanel frame={frame} showSimulasi>
          <MockupS4 frame={frame} />
        </MockupPanel>
        <DataStrip
          frame={frame}
          revealFrame={1560}
          chips={[
            { label: "OMZET / HARI", value: "Rp300rb" },
            { label: "UNTUNG / HARI", value: "Rp120rb", lime: true },
            { label: "UNTUNG / BULAN", value: "Rp3,12 jt", lime: true },
          ]}
        />
      </SceneFade>

      {/* elemen persisten */}
      <Checklist frame={frame} />
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          top: 1708,
          textAlign: "center",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 20,
          letterSpacing: 1,
          color: GREY,
        }}
      >
        SIMULASI · GORENGAN CERIA (FIKSI) · ANATOMI USAHA
      </div>
      <BottomBar level={levelFor(frame)} frame={frame} />
      <Cursor waypoints={WAYPOINTS} frame={frame} />
      <Audio src={staticFile("audio/gorengan-bisnis/vo.mp3")} />
    </div>
  );
};
