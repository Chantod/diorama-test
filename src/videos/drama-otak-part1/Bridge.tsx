// Drama Otak Part 1 — Cartoon 3D toon/ink: flat toon characters in a 3D café (three.js + Remotion).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain (look-match pass):
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus with their
// source; the grade is display-referred, so it comes after tone mapping. Every pixel-sized parameter is specified at
// 1080x1920 and scaled with the output size, so stills at --scale 0.5 and the 1440x2560 final match.
// Place changes crossfade by stacking a second canvas for the fade frames; the hook ends on a 4-frame white flash.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, FLASH_AT, BLACK_AT, BLACK_FULL, SHOTS, layersAt, dofAt, zoomBlurAt, FLASHBACK, GOLD_FROM, blackoutAt, TURNS, beatStart, beatEnd, CARD_WAKTU, CARD_TENAGA, CARD_AIRMATA, CARD_MODAL, ENDCARD_AT, shotAt, SH, clamp01 } from "./story";

/** Drama Otak overlays (DOM, di atas canvas 3D): watermark, bubble dialog, kartu P4, end card.
 *  Safe zone Shorts: atas 8% (154 px), kanan 16% (173 px), bawah 25% (480 px), kiri 4% (43 px).
 *  TIDAK ada karaoke/subtitle bakar — dialog hanya lewat bubble, narasi hanya lewat suara. */
const SPEAKER_COL: Record<string, string> = { Rani: "#c9a227", Maya: "#2e7a5f", Dimas: "#22222a" };

/** wordmark kecil "NGINTIP DALEM" kanan atas (konvensi Drama Otak v1-v5); end card punya logo sendiri */
const Watermark: React.FC<{ f: number }> = ({ f }) => {
  if (f >= ENDCARD_AT) return null;
  return (
    <div style={{ position: "absolute", top: 44, right: 48, fontFamily: "Georgia, 'Times New Roman', serif",
      fontWeight: 900, fontSize: 34, letterSpacing: 4, color: "rgba(255,250,240,0.92)",
      textShadow: "0 2px 8px rgba(0,0,0,0.55)", zIndex: 5 }}>NGINTIP DALEM</div>
  );
};

/** penanda kilas balik (P3, sepia): kecil, kiri atas, di bawah garis safe zone */
const FlashbackTag: React.FC<{ f: number }> = ({ f }) => {
  if (!FLASHBACK.includes(shotAt(f).id)) return null;
  return (
    <div style={{ position: "absolute", top: 170, left: 48, padding: "10px 22px", borderRadius: 999,
      background: "rgba(20,12,8,0.55)", border: "2px solid rgba(232,196,90,0.8)",
      color: "#e8c45a", fontWeight: 800, fontSize: 28, letterSpacing: 6, zIndex: 5 }}>KILAS BALIK</div>
  );
};

/** bubble dialog: kalimat PENUH giliran yang sedang diucapkan (bukan karaoke kata-per-kata).
 *  Rani di kiri, Maya/Dimas di kanan — mengikuti posisi duduk mereka di meja. */
const Bubble: React.FC<{ f: number }> = ({ f }) => {
  const turn = TURNS.find((t) => t.who !== "Narasi" && f >= beatStart(t.beat) - 2 && f < beatEnd(t.beat) + 6);
  if (!turn) return null;
  const a = f - (beatStart(turn.beat) - 2), b = beatEnd(turn.beat) + 6 - f;
  const pop = a < 6 ? 0.85 + 0.15 * (a / 6) : 1, out = b < 6 ? b / 6 : 1;
  const col = SPEAKER_COL[turn.who], left = turn.who === "Rani";
  return (
    <div style={{ position: "absolute", left: left ? 70 : 130, right: left ? 130 : 70, top: 1340, zIndex: 6,
      transform: `scale(${pop})`, opacity: out }}>
      <div style={{ background: "rgba(255,250,240,0.97)", border: `4px solid ${col}`, borderRadius: 28,
        padding: "22px 34px 26px", boxShadow: "0 14px 34px rgba(0,0,0,0.4)" }}>
        <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 6, color: col, marginBottom: 8 }}>{turn.who.toUpperCase()}</div>
        <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 44, lineHeight: 1.35, color: "#241a20" }}>{turn.text}</div>
      </div>
    </div>
  );
};

/** kartu P4: WAKTU / TENAGA / AIR MATA muncul satu-per-satu tepat di katanya, lalu banner "LIMA TAHUN ITU MODAL" */
const P4_CARDS = [
  { at: CARD_WAKTU, word: "WAKTU" },
  { at: CARD_TENAGA, word: "TENAGA" },
  { at: CARD_AIRMATA, word: "AIR MATA" },
];
const CardsP4: React.FC<{ f: number }> = ({ f }) => {
  if (f < SHOTS[SH.cards - 1].a || f >= SHOTS[SH.hook - 1].a) return null;
  const modalU = clamp01((f - CARD_MODAL) / 7);
  return (
    <>
      <div style={{ position: "absolute", right: 60, top: 560, width: 400, zIndex: 6 }}>
        {P4_CARDS.map((c) => {
          if (f < c.at) return null;
          const a = f - c.at, pop = a < 7 ? 0.8 + 0.2 * (a / 7) : 1;
          return (
            <div key={c.word} style={{ transform: `scale(${pop})`, background: "radial-gradient(ellipse at 50% 35%, #fffaf0 0%, #f3e6c8 75%)",
              border: "6px solid #a8782e", borderRadius: 20, padding: "20px 26px", marginBottom: 18,
              boxShadow: "0 12px 30px rgba(0,0,0,0.45)", textAlign: "center" }}>
              <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 900, fontSize: 52,
                letterSpacing: 4, color: "#2a1d28", lineHeight: 1.05 }}>{c.word}</div>
            </div>
          );
        })}
      </div>
      {f >= CARD_MODAL && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 1330, zIndex: 6, transform: `scale(${0.85 + 0.15 * modalU})`, opacity: modalU,
          background: "#1e1620", border: "5px solid #c9a24e", borderRadius: 18, padding: "22px 20px",
          boxShadow: "0 14px 34px rgba(0,0,0,0.55)", textAlign: "center" }}>
          <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 900, fontSize: 62,
            letterSpacing: 5, color: "#e8c45a", lineHeight: 1.1 }}>LIMA TAHUN ITU MODAL</div>
        </div>
      )}
    </>
  );
};

/** end card full-screen: logo resmi + hook Part 2 + "PART 2 SEGERA" */
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < ENDCARD_AT) return null;
  const u = clamp01((f - ENDCARD_AT) / 12);
  return (
    <AbsoluteFill style={{ background: "#14101a", opacity: u, alignItems: "center", justifyContent: "center", zIndex: 8 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <Img src={staticFile("brand/ngintip-dalem-logo-official.png")} style={{ width: 340, height: 340 }} />
        <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 900, fontSize: 62, color: "#f2ead0",
          textAlign: "center", lineHeight: 1.3, maxWidth: 880 }}>Kenapa orang yang disakitin malah nggak bisa pergi?</div>
        <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 900, fontSize: 82,
          letterSpacing: 6, color: "#e8c45a" }}>PART 2 SEGERA</div>
        <div style={{ fontSize: 28, letterSpacing: 8, color: "rgba(242,234,208,0.7)" }}>DRAMA OTAK • PART 1</div>
      </div>
    </AbsoluteFill>
  );
};

import { Effect } from "postprocessing";
import { Uniform } from "three";

/** radial zoom blur toward the frame centre, for the hook's fast rise and dive (strength 0 = off) */
class ZoomBlur extends Effect {
  constructor() {
    super("ZoomBlur", /* glsl */ `
      uniform float strength; uniform float dim; uniform float warm; uniform float gold;
      // colour script: warm = candle-lit amber memory (the flashback), gold = a sunny golden lift (the ending)
      vec3 script(vec3 c, float r) {
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(c, l * vec3(1.45, 1.0, 0.5) + vec3(0.03, 0.015, 0.0), 0.85 * warm);
        c *= 1.0 - 0.45 * warm * smoothstep(0.26, 0.76, r);
        c = mix(c, c * vec3(1.08, 1.0, 0.86) + vec3(0.02, 0.012, 0.0), gold);
        return c;
      }
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        // dim > 0: the scene sinks into shadow round the centre (HDR highlights such as the diamond stay blown out)
        float r = length((uv - 0.5) * vec2(1.0, 1.5));
        float keep = mix(1.0, 0.42 * (1.0 - 0.75 * smoothstep(0.12, 0.7, r)), dim);
        if (strength < 1e-4) { outputColor = vec4(script(inputColor.rgb * keep, r), inputColor.a); return; }
        vec2 d = (vec2(0.5) - uv) * strength;
        vec4 acc = vec4(0.0);
        for (int i = 0; i < 12; i++) acc += texture2D(inputBuffer, uv + d * (float(i) / 11.0));
        outputColor = vec4(script(acc.rgb / 12.0 * keep, r), acc.a / 12.0);
      }`, { uniforms: new Map([["strength", new Uniform(0)], ["dim", new Uniform(0)], ["warm", new Uniform(0)], ["gold", new Uniform(0)]]) });
  }
}

export const BRIDGE_FRAMES = TOTAL;

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean; zoom: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, zoom: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Bloom for emissive sources only (depth.md 6.4). Its MIP chain always starts at 540x960 (half of 1080x1920),
 *  whatever the output size, so the glow keeps the same size relative to the frame (e-fold ~30 px at 1080p,
 *  ~1.5 % of the frame height) at 540, 1080 and 1440 widths. ADD blend: HDR-safe (SCREEN darkens values > 1). */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

/** QA gate proof-of-life: the first time the composer really runs a pass/effect it prints "[FX] <name> active"
 *  (Effects through update(), Passes through render()). scripts/fx_gate.mjs and render_final.mjs read these logs. */
const fxSeen = new Set<string>();
const fxLog = <T extends object>(name: string, o: T, info: () => string = () => ""): T => {
  const x = o as unknown as Record<string, unknown>;
  const key = typeof x.render === "function" ? "render" : "update";
  const orig = x[key] as ((...a: unknown[]) => unknown) | undefined;
  x[key] = function (this: unknown, ...a: unknown[]) {
    if (!fxSeen.has(name)) { fxSeen.add(name); console.log(`[FX] ${name} active${info()}`); }
    return orig ? orig.apply(this, a) : undefined;
  };
  return o;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("bridge kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(kit), [kit]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => {
    const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
    fxLog("lens", lens.main);
    return {
      ink: fxLog("ink", new InkPass(scene, camera as THREE.PerspectiveCamera)),
      lens,
      bloom: fxLog("bloom", makeBloom()),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: fxLog("grade", new GradeEffect(GRADES.day, GRADE_STRENGTH.day)),
      grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
      zoom: fxLog("zoom", new ZoomBlur()), // radial blur on the hook's rise and dive (zoomBlurAt), the dim and the colour script
    };
  }, [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  // @react-three/postprocessing 3.0.4 (pinned: newer versions render blank under Remotion with three 0.187) types
  // its children as Element, not Element | null, so build the pass list without the nulls
  const post = useMemo(() => {
    const passes: [boolean, object][] = [[on.ink, fx.ink], [on.lens && on.pre, fx.lens.pre], [on.lens, fx.lens.main], [on.zoom, fx.zoom], [on.bloom, fx.bloom],
      [true, fx.tone], [on.grade, fx.grade], [on.grain, fx.grain]];
    return (
      <EffectComposer multisampling={4}>
        {passes.filter(([use]) => use).map(([, o], i) => <primitive key={i} object={o} dispose={null} />)}
      </EffectComposer>
    );
  }, [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light);
  fx.grain.seed = f; // deterministic per frame
  fx.zoom.uniforms.get("strength")!.value = zoomBlurAt(f);
  fx.zoom.uniforms.get("warm")!.value = FLASHBACK.includes(id) ? 1 : 0;
  fx.zoom.uniforms.get("gold")!.value = id >= GOLD_FROM ? 1 : 0;
  fx.zoom.uniforms.get("dim")!.value = 0;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size (R3F clamps dpr to >= 1 by default) */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows="soft" gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const BridgeShort: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  if (!kit) return null;
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <Audio src={staticFile("audio/narasi-cartoon3d.mp3")} />
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} />)}
      {/* a gentle vignette: the eye stays on the middle of the frame */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 62% at 50% 48%, rgba(0,0,0,0) 55%, rgba(18,10,28,0.32) 100%)" }} />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {blackoutAt(f) > 0 && <AbsoluteFill style={{ background: "#000000", opacity: blackoutAt(f) }} />}
      <Watermark f={f} />
      <FlashbackTag f={f} />
      <Bubble f={f} />
      <CardsP4 f={f} />
      <EndCard f={f} />
      {f >= BLACK_AT && <AbsoluteFill style={{ background: "#000000", opacity: Math.min(1, (f - BLACK_AT + 1) / (BLACK_FULL - BLACK_AT)) }} />}
    </AbsoluteFill>
  );
};
