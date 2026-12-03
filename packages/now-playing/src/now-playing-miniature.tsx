import { colors } from "@httpjpg/tokens";
import { type CSSProperties, useId } from "react";

export interface NowPlayingMiniatureProps {
  artwork?: string;
  isPlaying?: boolean;
}

export function NowPlayingMiniature({ artwork, isPlaying = false }: NowPlayingMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");

  return (
    <span data-now-playing-miniature="" data-playing={isPlaying || undefined} style={FRAME_STYLE}>
      <style>{MINIATURE_CSS}</style>
      <span aria-hidden="true" style={SHADOW_STYLE} />
      <span data-dock-target="" style={BEZEL_STYLE}>
        <span style={WELL_STYLE}>
          {artwork && (
            <img
              src={artwork}
              alt=""
              draggable={false}
              data-now-playing-record=""
              style={RECORD_STYLE}
            />
          )}
          <span style={GROOVES_STYLE} />
        </span>
        <span style={GLASS_STYLE} />
        <span style={GLOSS_STYLE} />
      </span>
      {isPlaying && (
        <svg
          data-now-playing-equalizer=""
          viewBox="0 0 16 16"
          aria-hidden="true"
          style={BADGE_STYLE}
        >
          <defs>
            <linearGradient id={`${id}-badge`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#707781" />
              <stop offset="0.55" stopColor="#262a30" />
              <stop offset="1" stopColor="#0d0f12" />
            </linearGradient>
            <linearGradient id={`${id}-badge-gloss`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="8" cy="8" r="7.5" fill="#ffffff" />
          <circle cx="8" cy="8" r="6.5" fill={`url(#${id}-badge)`} />
          <ellipse cx="8" cy="5" rx="4.4" ry="2.9" fill={`url(#${id}-badge-gloss)`} />
          {BARS.map((x) => (
            <rect key={x} data-bar="" x={x} y="5" width="1.5" height="6" rx="0.75" fill="#ffffff" />
          ))}
        </svg>
      )}
    </span>
  );
}

const GLOW = `color-mix(in srgb, ${colors.neutral[400]} 70%, transparent)`;

const RING = "0.1875rem";

const FRAME_STYLE: CSSProperties = {
  position: "relative",
  display: "flex",
  alignItems: "flex-end",
  justifyContent: "center",
  width: "100%",
  height: "100%",
};

const SHADOW_STYLE: CSSProperties = {
  position: "absolute",
  left: "50%",
  bottom: "0",
  width: "2.125rem",
  height: "0.375rem",
  transform: "translateX(-50%)",
  background: "radial-gradient(closest-side, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0))",
};

const BEZEL_STYLE: CSSProperties = {
  position: "relative",
  display: "block",
  width: "2.375rem",
  height: "2.375rem",
  marginBottom: "0.0625rem",
  padding: RING,
  boxSizing: "border-box",
  borderRadius: "9999px",
  background: [
    "repeating-radial-gradient(circle, rgba(255, 255, 255, 0.1) 0 0.03rem, rgba(0, 0, 0, 0.05) 0.03rem 0.06rem)",
    "conic-gradient(from 200deg, #fdfdfe, #a4abb4 10%, #eef1f4 22%, #8c939c 36%, #f7f8fa 50%, #a1a8b1 61%, #eceff2 74%, #8a9099 88%, #fdfdfe)",
  ].join(", "),
  boxShadow: [
    `0 0 0.375rem 0.0625rem ${GLOW}`,
    "0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.5)",
    "0 0 0 0.03125rem rgba(0, 0, 0, 0.35)",
    "inset 0 0.0625rem 0 rgba(255, 255, 255, 0.95)",
    "inset 0 -0.0625rem 0.0625rem rgba(0, 0, 0, 0.3)",
  ].join(", "),
};

const WELL_STYLE: CSSProperties = {
  position: "relative",
  display: "block",
  width: "100%",
  height: "100%",
  overflow: "hidden",
  borderRadius: "9999px",
  background: colors.neutral[400],
};

const RECORD_STYLE: CSSProperties = {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

const GROOVES_STYLE: CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: "9999px",
  background: [
    "radial-gradient(circle, #1b1d21 0 3%, #f4f6f8 3.6% 5.4%, #8f959e 6%, rgba(143, 149, 158, 0) 6.8%)",
    "conic-gradient(from 30deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.24) 8%, rgba(255, 255, 255, 0) 16%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, 0.2) 58%, rgba(255, 255, 255, 0) 66%)",
    "repeating-radial-gradient(circle, rgba(0, 0, 0, 0) 0 0.04rem, rgba(0, 0, 0, 0.08) 0.04rem 0.05rem)",
  ].join(", "),
  boxShadow: [
    "inset 0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.65)",
    "inset 0 0 0 0.03125rem rgba(0, 0, 0, 0.5)",
  ].join(", "),
};

const GLASS_STYLE: CSSProperties = {
  position: "absolute",
  inset: RING,
  borderRadius: "9999px",
  pointerEvents: "none",
  background:
    "radial-gradient(ellipse 60% 30% at 50% 94%, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0))",
  boxShadow: "inset 0 0 0 0.03125rem rgba(255, 255, 255, 0.35)",
};

const GLOSS_STYLE: CSSProperties = {
  position: "absolute",
  top: "9%",
  left: "18%",
  width: "64%",
  height: "42%",
  borderRadius: "50%",
  pointerEvents: "none",
  background: "linear-gradient(to bottom, rgba(255, 255, 255, 0.78), rgba(255, 255, 255, 0.06))",
};

const BADGE_STYLE: CSSProperties = {
  position: "absolute",
  right: "0",
  bottom: "0.0625rem",
  display: "block",
  width: "1rem",
  height: "1rem",
  overflow: "visible",
  filter: "drop-shadow(0 0.0625rem 0.0625rem rgba(0, 0, 0, 0.55))",
};

const BARS = [5, 7.25, 9.5];

const MINIATURE_CSS = `
  [data-now-playing-equalizer] [data-bar] {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: np-equalizer 0.9s ease-in-out infinite;
  }
  [data-now-playing-equalizer] [data-bar]:nth-of-type(2) {
    animation-delay: -0.3s;
  }
  [data-now-playing-equalizer] [data-bar]:nth-of-type(3) {
    animation-delay: -0.6s;
  }
  [data-playing] [data-now-playing-record] {
    animation: np-record 8s linear infinite;
  }
  @keyframes np-equalizer {
    0%, 100% { transform: scaleY(0.35); }
    50% { transform: scaleY(1); }
  }
  @keyframes np-record {
    to { transform: rotate(1turn); }
  }
  @media (prefers-reduced-motion: reduce) {
    [data-now-playing-equalizer] [data-bar],
    [data-playing] [data-now-playing-record] {
      animation: none;
    }
  }
`;
