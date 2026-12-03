import { useId } from "react";
import { css } from "styled-system/css";

export function WeblocMiniature() {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <span data-webloc-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.7" stopColor="#f6f8fa" />
            <stop offset="1" stopColor="#e4e9ef" />
          </linearGradient>
          <linearGradient id={`${id}-fold`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#e9edf2" />
            <stop offset="1" stopColor="#bcc5d0" />
          </linearGradient>
          <linearGradient id={`${id}-fold-shadow`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={`${id}-depth`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.32" />
          </linearGradient>
          <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="1" r="0.6">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path
          d="M27 6H82L104 28V117Q104 120 101 120H27Q24 120 24 117V9Q24 6 27 6Z"
          fill={ref("paper")}
          stroke="#97a3b1"
          strokeWidth="0.8"
        />
        <path d="M25 9Q25 7 27 7H81" stroke="#ffffff" strokeWidth="1" fill="none" />
        <path d="M82 6V25Q82 28 85 28H104Z" fill={ref("fold-shadow")} />
        <path
          d="M82 6V24Q82 28 86 28H104Z"
          fill={ref("fold")}
          stroke="#97a3b1"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />

        <g className={ACCENT_CLASS}>
          <text
            x="64"
            y="44"
            textAnchor="middle"
            textLength="58"
            lengthAdjust="spacingAndGlyphs"
            className={KAOMOJI_CLASS}
          >
            (っ◔◡◔)っ
          </text>
          <rect x="31" y="54" width="66" height="28" rx="14" fill="#000000" opacity="0.18" />
          <rect x="31" y="52.5" width="66" height="28" rx="14" fill="currentColor" />
          <rect x="31" y="52.5" width="66" height="28" rx="14" fill={ref("depth")} />
          <rect x="31" y="52.5" width="66" height="28" rx="14" fill={ref("glow")} />
          <rect x="36" y="54.2" width="56" height="12" rx="6" fill={ref("gloss")} />
          <rect
            x="31"
            y="52.5"
            width="66"
            height="28"
            rx="14"
            fill="none"
            stroke="#000000"
            strokeOpacity="0.35"
            strokeWidth="0.8"
          />
          <text x="64" y="73.2" textAnchor="middle" className={SHADOW_CLASS}>
            ♥ ↗
          </text>
          <text x="64" y="72.4" textAnchor="middle" className={GLYPH_CLASS}>
            ♥ ↗
          </text>
          <text x="64" y="102" textAnchor="middle" className={SPARKLE_CLASS}>
            •°*“˜
          </text>
        </g>
      </svg>
    </span>
  );
}

const FRAME_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end",
  w: "full",
  h: "full",
});

const ICON_CLASS = css({
  display: "block",
  w: "full",
  h: "full",
  filter: "drop-shadow(0 0.125rem 0.1875rem rgba(0, 0, 0, 0.35))",
  overflow: "visible",
});

const ACCENT_CLASS = css({ color: "var(--work-accent, #2f7de1)" });

const GLYPH_CLASS = css({
  fontFamily: "mono",
  fontSize: "15px",
  fontWeight: "bold",
  userSelect: "none",
  fill: "var(--work-on-accent, white)",
});

const SHADOW_CLASS = css({
  opacity: 0.35,
  fontFamily: "mono",
  fontSize: "15px",
  fontWeight: "bold",
  userSelect: "none",
  fill: "black",
});

const KAOMOJI_CLASS = css({
  fontFamily: "mono",
  fontSize: "12px",
  userSelect: "none",
  fill: "currentColor",
});

const SPARKLE_CLASS = css({
  opacity: 0.85,
  fontFamily: "mono",
  fontSize: "13px",
  userSelect: "none",
  fill: "currentColor",
});
