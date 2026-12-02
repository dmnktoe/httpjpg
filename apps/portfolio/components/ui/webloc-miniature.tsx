import { useId } from "react";
import { css } from "styled-system/css";

export function WeblocMiniature() {
  const id = useId();
  const paper = `${id}-paper`;
  const sheen = `${id}-sheen`;

  return (
    <span data-webloc-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 40 40" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <linearGradient id={paper} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e3e8ef" />
          </linearGradient>
          <linearGradient id={sheen} x1="0.1" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <path
          d="M9 2.5h15.5l7 7V36a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 36V4A1.5 1.5 0 0 1 9 2.5z"
          fill={`url(#${paper})`}
          stroke="#aab3c0"
          strokeWidth="0.75"
        />
        <path
          d="M24.5 2.5V8a1.5 1.5 0 0 0 1.5 1.5h5.5z"
          fill="#d9dfe7"
          stroke="#aab3c0"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
        <g className={ACCENT_CLASS}>
          <text
            x="19.5"
            y="13.75"
            textAnchor="middle"
            textLength="17"
            lengthAdjust="spacingAndGlyphs"
            className={KAOMOJI_CLASS}
          >
            (っ◔◡◔)っ
          </text>
          <rect x="9.75" y="17" width="19.5" height="9.5" rx="4.75" fill="currentColor" />
          <rect x="9.75" y="17" width="19.5" height="9.5" rx="4.75" fill={`url(#${sheen})`} />
          <rect
            x="9.75"
            y="17"
            width="19.5"
            height="9.5"
            rx="4.75"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="0.5"
          />
          <text x="19.5" y="23.6" textAnchor="middle" className={GLYPH_CLASS}>
            ♥ ↗
          </text>
          <text x="19.5" y="32.5" textAnchor="middle" className={SPARKLE_CLASS}>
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
  filter: "drop-shadow(0 0.125rem 0.25rem rgba(0, 0, 0, 0.35))",
});

const ACCENT_CLASS = css({ color: "var(--work-accent, #2f7de1)" });

const GLYPH_CLASS = css({
  fontFamily: "mono",
  fontSize: "5.5px",
  fontWeight: "bold",
  userSelect: "none",
  fill: "var(--work-on-accent, white)",
});

const KAOMOJI_CLASS = css({
  fontFamily: "mono",
  fontSize: "3.75px",
  userSelect: "none",
  fill: "currentColor",
});

const SPARKLE_CLASS = css({
  opacity: 0.85,
  fontFamily: "mono",
  fontSize: "4px",
  userSelect: "none",
  fill: "currentColor",
});
