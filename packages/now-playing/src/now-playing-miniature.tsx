import { colors } from "@httpjpg/tokens";

export interface NowPlayingMiniatureProps {
  artwork?: string;
  /** Turns the record and shows the equalizer badge. */
  isPlaying?: boolean;
}

/** The now-playing widget shrunk to a dock slot: the artwork as a round record. */
export function NowPlayingMiniature({ artwork, isPlaying = false }: NowPlayingMiniatureProps) {
  return (
    <span
      data-now-playing-miniature=""
      data-playing={isPlaying || undefined}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        width: "100%",
        height: "100%",
      }}
    >
      <style>{MINIATURE_CSS}</style>
      <span
        data-dock-target=""
        style={{
          position: "relative",
          display: "block",
          width: "2.25rem",
          height: "2.25rem",
          overflow: "hidden",
          background: colors.neutral[400],
          borderRadius: "9999px",
          boxShadow: `0 0 0.5rem 0.0625rem ${GLOW}, 0 0.125rem 0.375rem rgba(0, 0, 0, 0.45)`,
        }}
      >
        {artwork && (
          <img
            src={artwork}
            alt=""
            draggable={false}
            data-now-playing-record=""
            style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
        <span
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 32% 24%, rgba(255, 255, 255, 0.45), transparent 46%)",
            borderRadius: "9999px",
            boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.4)",
          }}
        />
      </span>
      {isPlaying && (
        <span
          data-now-playing-equalizer=""
          style={{
            position: "absolute",
            right: "0.0625rem",
            bottom: "0",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: "0.0625rem",
            width: "0.875rem",
            height: "0.875rem",
            padding: "0.1875rem",
            background: "rgba(0, 0, 0, 0.72)",
            border: "1px solid rgba(255, 255, 255, 0.55)",
            borderRadius: "9999px",
            boxSizing: "border-box",
          }}
        >
          <i />
          <i />
          <i />
        </span>
      )}
    </span>
  );
}

const GLOW = `color-mix(in srgb, ${colors.neutral[400]} 70%, transparent)`;

const MINIATURE_CSS = `
  [data-now-playing-equalizer] i {
    display: block;
    width: 0.09375rem;
    height: 100%;
    background: #ffffff;
    border-radius: 9999px;
    transform-origin: 50% 100%;
    animation: np-equalizer 0.9s ease-in-out infinite;
  }
  [data-now-playing-equalizer] i:nth-child(2) {
    animation-delay: -0.3s;
  }
  [data-now-playing-equalizer] i:nth-child(3) {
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
    [data-now-playing-equalizer] i,
    [data-playing] [data-now-playing-record] {
      animation: none;
    }
  }
`;
