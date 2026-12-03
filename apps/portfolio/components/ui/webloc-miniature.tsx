import { useId } from "react";
import { css } from "styled-system/css";

export interface WeblocMiniatureProps {
  image?: string | null;
}

export function WeblocMiniature({ image }: WeblocMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <span data-webloc-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.75" stopColor="#f7f8fa" />
            <stop offset="1" stopColor="#e6eaef" />
          </linearGradient>
          <linearGradient id={`${id}-fold`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#eceff3" />
            <stop offset="1" stopColor="#c3cad3" />
          </linearGradient>
          <linearGradient id={`${id}-fold-shadow`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2f4f7" />
            <stop offset="1" stopColor="#cdd3da" />
          </linearGradient>
          <linearGradient id={`${id}-hero`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id={`${id}-depth`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.38" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.95" r="0.55">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-hero-clip`}>
            <rect x="30" y="34" width="68" height="44" rx="1.2" />
          </clipPath>
        </defs>

        <path d={SHEET} fill={ref("paper")} stroke="#97a3b1" strokeWidth="0.8" />
        <path d="M25 9Q25 7 27 7H83" stroke="#ffffff" strokeWidth="1" fill="none" />
        <path d="M84 6V25Q84 28 87 28H106Z" fill={ref("fold-shadow")} />
        <path
          d="M84 6V24Q84 28 88 28H106Z"
          fill={ref("fold")}
          stroke="#97a3b1"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />

        <rect x="30" y="14" width="48" height="14" rx="2" fill={ref("chrome")} />
        <path d="M30.5 15H77.5" stroke="#ffffff" strokeWidth="0.8" />
        {LIGHTS.map(([cx, fill]) => (
          <circle
            key={cx}
            cx={cx}
            cy="21"
            r="1.9"
            fill={fill}
            stroke="#000000"
            strokeOpacity="0.2"
            strokeWidth="0.4"
          />
        ))}
        <rect
          x="47"
          y="18.2"
          width="27"
          height="5.6"
          rx="2.8"
          fill="#ffffff"
          stroke="#aeb7c2"
          strokeWidth="0.5"
        />
        <circle cx="50.2" cy="21" r="1.3" className={ACCENT_CLASS} fill="currentColor" />
        <path d="M53.4 21H70" stroke="#b8c0ca" strokeWidth="1.3" strokeLinecap="round" />

        <g className={ACCENT_CLASS}>
          <rect x="30" y="34" width="68" height="44" rx="1.2" fill="currentColor" />
          {image ? (
            <image
              href={image}
              x="30"
              y="34"
              width="68"
              height="44"
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${id}-hero-clip)`}
            />
          ) : (
            <text
              x="64"
              y="60"
              textAnchor="middle"
              textLength="46"
              lengthAdjust="spacingAndGlyphs"
              className={KAOMOJI_CLASS}
            >
              (っ◔◡◔)っ
            </text>
          )}
          <rect x="30" y="34" width="68" height="44" rx="1.2" fill={ref("hero")} />
          <rect
            x="30"
            y="34"
            width="68"
            height="44"
            rx="1.2"
            fill="none"
            stroke="#000000"
            strokeOpacity="0.22"
            strokeWidth="0.6"
          />
        </g>

        <g stroke="#c5ccd5" strokeWidth="2.2" strokeLinecap="round">
          {LINES.map(([y, end]) => (
            <path key={y} d={`M31 ${y}H${end}`} />
          ))}
        </g>

        <g className={ACCENT_CLASS}>
          <circle cx="97" cy="104" r="16.5" fill="#000000" opacity="0.2" />
          <circle cx="97" cy="103" r="16" fill="#ffffff" />
          <circle cx="97" cy="103" r="13.6" fill="currentColor" />
          <circle cx="97" cy="103" r="13.6" fill={ref("depth")} />
          <circle cx="97" cy="103" r="13.6" fill={ref("glow")} />
          <ellipse cx="97" cy="96.4" rx="10" ry="6.4" fill={ref("gloss")} />
          <circle
            cx="97"
            cy="103"
            r="16"
            fill="none"
            stroke="#000000"
            strokeOpacity="0.3"
            strokeWidth="0.6"
          />
          <path d={ARROW} transform="translate(0 0.8)" className={SHADOW_CLASS} />
          <path d={ARROW} className={GLYPH_CLASS} />
        </g>
      </svg>
    </span>
  );
}

const SHEET = "M27 6H84L106 28V117Q106 120 103 120H27Q24 120 24 117V9Q24 6 27 6Z";

const ARROW = "M91 109L101.5 98.5M93.5 97.5H102.5V106.5";

const LIGHTS: readonly (readonly [number, string])[] = [
  [34, "#ff5f57"],
  [39, "#febc2e"],
  [44, "#28c840"],
];

const LINES: readonly (readonly [number, number])[] = [
  [86, 92],
  [92, 84],
  [98, 76],
  [104, 78],
  [110, 70],
];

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
  fill: "none",
  stroke: "var(--work-on-accent, white)",
  strokeWidth: "3.2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

const SHADOW_CLASS = css({
  fill: "none",
  stroke: "black",
  strokeOpacity: 0.3,
  strokeWidth: "3.2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

const KAOMOJI_CLASS = css({
  fontFamily: "mono",
  fontSize: "11px",
  userSelect: "none",
  fill: "var(--work-on-accent, white)",
});
