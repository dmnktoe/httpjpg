import { useId } from "react";
import { css } from "styled-system/css";

export interface ActivityMiniatureProps {
  values: number[];
}

export function ActivityMiniature({ values }: ActivityMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const shown = values.slice(-8);
  const newest = shown.at(-1) ?? 0;
  const level = newest / Math.max(1, ...shown);
  const angle = (SWEEP * (level * 2 - 1)).toFixed(1);
  const led = level >= PEAK ? "peak" : newest > 0 ? "on" : undefined;

  return (
    <span data-activity-miniature="" data-led={led} className={FRAME_CLASS}>
      <style>{NEEDLE_CSS}</style>
      <svg viewBox="0 0 40 40" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <linearGradient id={`${id}-case`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbfcfd" />
            <stop offset="0.45" stopColor="#d3d7dc" />
            <stop offset="0.55" stopColor="#c2c7cd" />
            <stop offset="1" stopColor="#8a9199" />
          </linearGradient>
          <pattern id={`${id}-brush`} width="40" height="0.5" patternUnits="userSpaceOnUse">
            <rect width="40" height="0.25" fill="#ffffff" opacity="0.12" />
          </pattern>
          <radialGradient id={`${id}-face`} cx="0.5" cy="0.15" r="0.95">
            <stop offset="0" stopColor="#fffdf2" />
            <stop offset="0.6" stopColor="#f3e7bd" />
            <stop offset="1" stopColor="#d6bf82" />
          </radialGradient>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
          </linearGradient>
          <radialGradient id={`${id}-knob`} cx="0.4" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#a9afb6" />
            <stop offset="1" stopColor="#555b62" />
          </radialGradient>
          <clipPath id={`${id}-clip`}>
            <rect x="6.5" y="10.5" width="27" height="15" rx="1.8" />
          </clipPath>
        </defs>
        <ellipse cx="20" cy="37.6" rx="15.5" ry="1.4" fill="rgba(0, 0, 0, 0.3)" />
        <rect
          x="2.5"
          y="6.5"
          width="35"
          height="30"
          rx="5"
          fill={`url(#${id}-case)`}
          stroke="#5a6168"
          strokeWidth="0.8"
        />
        <rect x="2.5" y="6.5" width="35" height="30" rx="5" fill={`url(#${id}-brush)`} />
        <rect x="3.6" y="7.3" width="32.8" height="1.1" rx="0.55" fill="#ffffff" opacity="0.9" />
        {SCREWS.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="0.8" fill="#7b828a" />
            <line x1={x - 0.5} y1={y} x2={x + 0.5} y2={y} stroke="#3e444a" strokeWidth="0.3" />
          </g>
        ))}
        <rect x="5.5" y="9.5" width="29" height="17" rx="2.6" fill="#24272b" />
        <rect
          data-dock-target=""
          x="6.5"
          y="10.5"
          width="27"
          height="15"
          rx="1.8"
          fill={`url(#${id}-face)`}
        />
        <g clipPath={`url(#${id}-clip)`}>
          <path
            d={arc(SCALE_RADIUS, -SWEEP, SWEEP)}
            fill="none"
            stroke="#2b2b2b"
            strokeWidth="0.5"
          />
          <path
            d={arc(SCALE_RADIUS + 0.7, SWEEP * (PEAK * 2 - 1), SWEEP)}
            fill="none"
            stroke="#d22a1e"
            strokeWidth="1.3"
          />
          {TICKS.map((degrees) => {
            const [x1, y1] = polar(SCALE_RADIUS, degrees);
            const [x2, y2] = polar(SCALE_RADIUS - 1.4, degrees);
            return (
              <line
                key={degrees}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={degrees > SWEEP * (PEAK * 2 - 1) ? "#d22a1e" : "#2b2b2b"}
                strokeWidth="0.5"
              />
            );
          })}
          <g data-activity-needle="" transform={`rotate(${angle} ${PIVOT.x} ${PIVOT.y})`}>
            <g data-activity-wobble="">
              <line
                x1={PIVOT.x}
                y1={PIVOT.y}
                x2={PIVOT.x}
                y2={PIVOT.y - SCALE_RADIUS - 1}
                stroke="#1b1b1b"
                strokeWidth="0.7"
                strokeLinecap="round"
              />
            </g>
          </g>
          <ellipse cx={PIVOT.x} cy="25.5" rx="4.5" ry="2" fill="#2a2a2a" />
          <rect x="6.5" y="10.5" width="27" height="6.5" fill={`url(#${id}-glass)`} />
        </g>
        <rect
          x="6.5"
          y="10.5"
          width="27"
          height="15"
          rx="1.8"
          fill="none"
          stroke="rgba(0, 0, 0, 0.45)"
          strokeWidth="0.5"
        />
        {KNOBS.map((x) => (
          <g key={x}>
            <circle cx={x} cy="31" r="2.7" fill="#3f454b" />
            <circle cx={x} cy="30.8" r="2.4" fill={`url(#${id}-knob)`} />
            <line x1={x} y1="28.8" x2={x} y2="30" stroke="#33383d" strokeWidth="0.5" />
          </g>
        ))}
        <circle cx="20" cy="31" r="1.9" fill="#2c3136" />
        <circle data-activity-glow="" cx="20" cy="31" r="3" />
        <circle data-activity-led="" cx="20" cy="31" r="1.35" />
        <circle cx="19.55" cy="30.55" r="0.45" fill="#ffffff" opacity="0.8" />
      </svg>
    </span>
  );
}

function polar(radius: number, degrees: number): [number, number] {
  const angle = (degrees * Math.PI) / 180;
  return [PIVOT.x + radius * Math.sin(angle), PIVOT.y - radius * Math.cos(angle)];
}

function arc(radius: number, from: number, to: number): string {
  const [x1, y1] = polar(radius, from);
  const [x2, y2] = polar(radius, to);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${radius} ${radius} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

const PIVOT = { x: 20, y: 29 };
const SCALE_RADIUS = 13.5;
const SWEEP = 50;
const PEAK = 0.8;
const TICKS = [-50, -37.5, -25, -12.5, 0, 12.5, 25, 37.5, 50];
const KNOBS = [10.5, 29.5];
const SCREWS = [
  [5, 9],
  [35, 9],
  [5, 34],
  [35, 34],
] as const;

const NEEDLE_CSS = `
  @keyframes activity-wobble {
    0%, 100% { transform: rotate(0deg); }
    30% { transform: rotate(-2.2deg); }
    55% { transform: rotate(1.6deg); }
    80% { transform: rotate(-0.7deg); }
  }
  [data-activity-wobble] { transform-box: view-box; transform-origin: 20px 29px; }
  [data-activity-miniature][data-led] [data-activity-wobble] {
    animation: activity-wobble 1.8s ease-in-out infinite;
  }
  [data-activity-led] { fill: #1d3a1a; }
  [data-activity-glow] { fill: transparent; }
  [data-activity-miniature][data-led="on"] [data-activity-led] { fill: #5cff4a; }
  [data-activity-miniature][data-led="on"] [data-activity-glow] { fill: rgba(92, 255, 74, 0.35); }
  [data-activity-miniature][data-led="peak"] [data-activity-led] { fill: #ff4a3d; }
  [data-activity-miniature][data-led="peak"] [data-activity-glow] { fill: rgba(255, 74, 61, 0.4); }
  @media (prefers-reduced-motion: reduce) {
    [data-activity-miniature] [data-activity-wobble] { animation: none; }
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
