// Reusable word-synced cartoon subtitle overlay for Remotion 3D shorts.
// Rendered as a crisp 2D HTML <AbsoluteFill> above <ThreeCanvas> so text stays sharp and unaffected by DOF, ink, or tone mapping.
import React, { useMemo } from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type WordTiming = { w: string; s: number; e: number };
type Chunk = { words: WordTiming[]; start: number; end: number };

const buildChunks = (words: WordTiming[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: WordTiming[] = [];
  let charCount = 0;

  const flush = () => {
    if (!cur.length) return;
    chunks.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e });
    cur = [];
    charCount = 0;
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = cur[cur.length - 1];
    const gap = prev ? w.s - prev.e : 0;
    const nextLen = charCount + (cur.length ? 1 : 0) + w.w.length;

    if (cur.length && (cur.length >= 4 || nextLen > 22 || gap > 0.35)) {
      flush();
    }
    cur.push(w);
    charCount += (cur.length > 1 ? 1 : 0) + w.w.length;

    if (/[.!?,;:]$/.test(w.w) && cur.length >= 2) {
      flush();
    }
  }
  flush();
  return chunks;
};

export const Subtitles: React.FC<{ words: WordTiming[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const t = frame / fps;

  const chunks = useMemo(() => buildChunks(words), [words]);
  const active = chunks.find((c, idx) => {
    const nextStart = chunks[idx + 1]?.start ?? Infinity;
    const holdUntil = Math.min(c.end + 0.18, nextStart);
    return t >= c.start && t <= holdUntil;
  });

  if (!active) return null;

  // Proportional sizing (Remotion scales DOM automatically with --scale, so base 1920 height works at 1080p & 2K)
  const fontSize = Math.round(height * 0.036);
  const strokePx = Math.max(8, Math.round(height * 0.0073));

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: `${Math.round(height * 0.277)}px`,
        paddingLeft: "10%",
        paddingRight: "10%",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: `${Math.round(fontSize * 0.28)}px`,
          rowGap: `${Math.round(fontSize * 0.12)}px`,
          textAlign: "center",
          maxWidth: "100%",
        }}
      >
        {active.words.map((w, i) => {
          const isCurrent = t >= w.s && t <= w.e;
          const wordStartFrame = Math.round(w.s * fps);
          const pop = isCurrent
            ? spring({
                frame: Math.max(0, frame - wordStartFrame),
                fps,
                config: { damping: 14, stiffness: 280, mass: 0.45 },
                durationInFrames: 5,
              })
            : 0;
          const scale = 1 + 0.08 * pop;

          return (
            <span
              key={`${w.s}-${i}`}
              style={{
                display: "inline-block",
                fontFamily: '"Fredoka", "Nunito", "Montserrat", "Trebuchet MS", "Segoe UI", sans-serif',
                fontWeight: 900,
                fontSize: `${fontSize}px`,
                lineHeight: 1.18,
                letterSpacing: "0.01em",
                color: "#FFFFFF", // current word stays pure white — no karaoke colour
                WebkitTextStroke: `${strokePx}px #000000`,
                paintOrder: "stroke fill",
                textShadow: "0 6px 14px rgba(24, 14, 28, 0.55)",
                transform: `scale(${scale.toFixed(4)})`,
                transformOrigin: "center bottom",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
