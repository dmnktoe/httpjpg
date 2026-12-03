import { useId } from "react";
import { css } from "styled-system/css";

export interface ActivityMiniatureProps {
  values: number[];
}

export function ActivityMiniature({ values }: ActivityMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const shown = [...Array<number>(Math.max(0, DAYS - values.length)).fill(0), ...values].slice(
    -DAYS,
  );
  const max = Math.max(1, ...shown);
  const bars = shown.map((value, index) => ({
    x: BAR_START + index * (BAR_WIDTH + BAR_GAP),
    height: 1 + (value / max) * BAR_MAX,
    newest: index === shown.length - 1,
  }));

  return (
    <span data-activity-miniature="" className={FRAME_CLASS}>
      <style>{BREATH_CSS}</style>
      <svg viewBox="0 0 40 40" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <linearGradient id={`${id}-plate`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#59616a" />
            <stop offset="0.5" stopColor="#262a2f" />
            <stop offset="1" stopColor="#0c0e10" />
          </linearGradient>
          <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a4047" />
            <stop offset="1" stopColor="#040506" />
          </linearGradient>
          {(["green", "blue"] as const).map((tone) => (
            <linearGradient key={tone} id={`${id}-${tone}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={TONES[tone].light} />
              <stop offset="1" stopColor={TONES[tone].base} />
            </linearGradient>
          ))}
          {(["green", "blue"] as const).map((tone) => (
            <linearGradient key={tone} id={`${id}-${tone}-mirror`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={TONES[tone].light} stopOpacity="0.55" />
              <stop offset="1" stopColor={TONES[tone].base} stopOpacity="0" />
            </linearGradient>
          ))}
          <clipPath id={`${id}-surface`}>
            <polygon points={PLATE_TOP} />
          </clipPath>
        </defs>
        <ellipse cx="21" cy="36.4" rx="17.5" ry="1.7" fill="rgba(0, 0, 0, 0.26)" />
        <polygon points={PLATE_FRONT} fill={`url(#${id}-edge)`} />
        <polygon points={PLATE_SIDE} fill="#16191c" />
        <polygon
          data-dock-target=""
          points={PLATE_TOP}
          fill={`url(#${id}-plate)`}
          stroke="#6b737c"
          strokeWidth="0.4"
          strokeLinejoin="round"
        />
        <line
          x1={PLATE.x}
          y1={PLATE.y}
          x2={PLATE.x + PLATE.width}
          y2={PLATE.y}
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="0.45"
        />
        <g clipPath={`url(#${id}-surface)`}>
          {bars.map((bar) => (
            <rect
              key={bar.x}
              x={bar.x}
              y={BASE_Y}
              width={BAR_WIDTH}
              height={Math.min(bar.height, 6) * 0.6}
              fill={`url(#${id}-${bar.newest ? "blue" : "green"}-mirror)`}
            />
          ))}
        </g>
        {bars.map((bar) => {
          const tone = bar.newest ? TONES.blue : TONES.green;
          const top = BASE_Y - bar.height;
          return (
            <g key={bar.x} data-activity-bar="" data-newest={bar.newest || undefined}>
              <polygon points={side(bar.x + BAR_WIDTH, BASE_Y, bar.height)} fill={tone.side} />
              <rect
                x={bar.x}
                y={top}
                width={BAR_WIDTH}
                height={bar.height}
                fill={`url(#${id}-${bar.newest ? "blue" : "green"})`}
              />
              <rect
                x={bar.x + 0.35}
                y={top + 0.3}
                width="0.55"
                height={Math.max(0, bar.height - 0.6)}
                fill="#ffffff"
                opacity="0.45"
              />
              <polygon
                points={plane([
                  [bar.x, top],
                  [bar.x + BAR_WIDTH, top],
                  [bar.x + BAR_WIDTH + DEPTH.x, top + DEPTH.y],
                  [bar.x + DEPTH.x, top + DEPTH.y],
                ])}
                fill={tone.top}
              />
            </g>
          );
        })}
      </svg>
    </span>
  );
}

function side(x: number, base: number, height: number): string {
  return plane([
    [x, base - height],
    [x + DEPTH.x, base - height + DEPTH.y],
    [x + DEPTH.x, base + DEPTH.y],
    [x, base],
  ]);
}

function plane(points: [number, number][]): string {
  return points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
}

const DAYS = 7;
const PLATE = { x: 1.5, y: 32.5, width: 30, thickness: 2.6, depth: { x: 7, y: -6.5 } };
const DEPTH = { x: 1.9, y: -1.6 };
const BAR_WIDTH = 3;
const BAR_GAP = 0.95;
const BAR_MAX = 23;
const BASE_Y = PLATE.y + PLATE.depth.y * 0.45;
const BAR_START =
  PLATE.x + PLATE.depth.x * 0.45 + (PLATE.width - DAYS * BAR_WIDTH - (DAYS - 1) * BAR_GAP) / 2;

const PLATE_TOP = plane([
  [PLATE.x, PLATE.y],
  [PLATE.x + PLATE.width, PLATE.y],
  [PLATE.x + PLATE.width + PLATE.depth.x, PLATE.y + PLATE.depth.y],
  [PLATE.x + PLATE.depth.x, PLATE.y + PLATE.depth.y],
]);
const PLATE_FRONT = plane([
  [PLATE.x, PLATE.y],
  [PLATE.x + PLATE.width, PLATE.y],
  [PLATE.x + PLATE.width, PLATE.y + PLATE.thickness],
  [PLATE.x, PLATE.y + PLATE.thickness],
]);
const PLATE_SIDE = plane([
  [PLATE.x + PLATE.width, PLATE.y],
  [PLATE.x + PLATE.width + PLATE.depth.x, PLATE.y + PLATE.depth.y],
  [PLATE.x + PLATE.width + PLATE.depth.x, PLATE.y + PLATE.depth.y + PLATE.thickness],
  [PLATE.x + PLATE.width, PLATE.y + PLATE.thickness],
]);

const TONES = {
  green: { light: "#a9ff94", base: "#1f9e2b", side: "#14701d", top: "#e2ffd9" },
  blue: { light: "#9fe6ff", base: "#1f74d1", side: "#15519a", top: "#e0f6ff" },
} as const;

const BREATH_CSS = `
  @keyframes activity-breath {
    0%, 100% { filter: brightness(1); }
    50% { filter: brightness(1.3) drop-shadow(0 0 1.2px #7fd8ff); }
  }
  [data-activity-miniature] [data-newest] { animation: activity-breath 2.4s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) {
    [data-activity-miniature] [data-newest] { animation: none; }
  }
`;

const FRAME_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end",
  w: "full",
  h: "full",
});

const ICON_CLASS = css({
  display: "block",
  w: "2.5rem",
  h: "2.5rem",
  filter: "drop-shadow(0 0.0625rem 0.0625rem rgba(0, 0, 0, 0.3))",
  overflow: "visible",
});
