import { useId } from "react";
import { css } from "styled-system/css";

export interface ActivityMiniatureProps {
  values: number[];
}

export function ActivityMiniature({ values }: ActivityMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const shown = [...Array<number>(Math.max(0, DAYS - values.length)).fill(0), ...values].slice(
    -DAYS,
  );
  const max = Math.max(1, ...shown);
  const step = 360 / DAYS;
  const todayMark = point(FACE - 4.2, -90);

  return (
    <span data-activity-miniature="" className={FRAME_CLASS}>
      <style>{GLOW_CSS}</style>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7b838b" />
            <stop offset="1" stopColor="#24282c" />
          </linearGradient>
          <linearGradient id={`${id}-bezel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.18" stopColor="#aab1b8" />
            <stop offset="0.36" stopColor="#f3f5f7" />
            <stop offset="0.54" stopColor="#868e96" />
            <stop offset="0.72" stopColor="#e9ecef" />
            <stop offset="0.88" stopColor="#959da5" />
            <stop offset="1" stopColor="#d7dbdf" />
          </linearGradient>
          <linearGradient id={`${id}-groove`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4f565d" />
            <stop offset="1" stopColor="#f8f9fa" />
          </linearGradient>
          <radialGradient id={`${id}-face`} cx="0.5" cy="0.4" r="0.6">
            <stop offset="0" stopColor="#1d4036" />
            <stop offset="0.55" stopColor="#0c1f1a" />
            <stop offset="1" stopColor="#020706" />
          </radialGradient>
          <radialGradient
            id={`${id}-bar`}
            gradientUnits="userSpaceOnUse"
            cx={CX}
            cy={CY}
            r={RING.outer}
          >
            <stop offset={RING.inner / RING.outer} stopColor="#0d5c26" />
            <stop offset="0.72" stopColor="#36c457" />
            <stop offset="1" stopColor="#b9ffa6" />
          </radialGradient>
          <radialGradient
            id={`${id}-today`}
            gradientUnits="userSpaceOnUse"
            cx={CX}
            cy={CY}
            r={RING.outer}
          >
            <stop offset={RING.inner / RING.outer} stopColor="#1f9a4c" />
            <stop offset="0.7" stopColor="#8dffa0" />
            <stop offset="1" stopColor="#f4fff2" />
          </radialGradient>
          <radialGradient id={`${id}-hub`} cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#f7f9fa" />
            <stop offset="0.5" stopColor="#a4acb4" />
            <stop offset="1" stopColor="#5a6169" />
          </radialGradient>
          <linearGradient id={`${id}-dome`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-bounce`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7dffb0" stopOpacity="0" />
            <stop offset="1" stopColor="#7dffb0" stopOpacity="0.16" />
          </linearGradient>
          <clipPath id={`${id}-glass`}>
            <circle cx={CX} cy={CY} r={FACE} />
          </clipPath>
        </defs>

        <ellipse cx={CX} cy="119" rx="46" ry="6" fill={ref("shadow")} />
        <circle cx={CX} cy={CY + 3.5} r={BEZEL} fill={ref("wall")} />
        <circle cx={CX} cy={CY} r={BEZEL} fill={ref("bezel")} stroke="#50575e" strokeWidth="0.8" />
        <circle cx={CX} cy={CY} r={FACE + 3} fill={ref("groove")} />
        <circle
          data-dock-target=""
          cx={CX}
          cy={CY}
          r={FACE}
          fill={ref("face")}
          stroke="#000000"
          strokeWidth="0.6"
        />

        <g stroke="#9cf5b8" strokeLinecap="round">
          {shown.map((_, index) => {
            const [x1, y1] = point(FACE - 5.5, angle(index) - step / 2);
            const [x2, y2] = point(FACE - 2.5, angle(index) - step / 2);
            return (
              <line
                key={index}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeOpacity="0.55"
                strokeWidth="0.9"
              />
            );
          })}
        </g>
        <circle cx={todayMark[0]} cy={todayMark[1]} r="1.5" fill="#c8ffd6" />

        {shown.map((value, index) => {
          const newest = index === shown.length - 1;
          const from = angle(index) - step / 2 + GAP / 2;
          const to = angle(index) + step / 2 - GAP / 2;
          const reach = value > 0 ? barReach(value / max) : null;
          return (
            <g key={index} data-activity-bar="" data-newest={newest || undefined}>
              <path d={sector(RING.inner, RING.outer, from, to)} fill="#ffffff" opacity="0.07" />
              {reach !== null && newest && (
                <path
                  data-activity-glow=""
                  d={sector(RING.inner, reach + 1, from - 0.6, to + 0.6)}
                  fill="#9dffb4"
                  opacity="0.15"
                />
              )}
              {reach !== null && (
                <path
                  d={sector(RING.inner, reach, from, to)}
                  fill={ref(newest ? "today" : "bar")}
                  stroke="#ffffff"
                  strokeOpacity="0.28"
                  strokeWidth="0.4"
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}

        <circle cx={CX} cy={CY + 1.2} r="8.6" fill="#000000" opacity="0.45" />
        <circle cx={CX} cy={CY} r="8" fill={ref("hub")} stroke="#2c3135" strokeWidth="0.5" />
        <g fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.35">
          <circle cx={CX} cy={CY} r="6" />
          <circle cx={CX} cy={CY} r="4" />
          <circle cx={CX} cy={CY} r="2" />
        </g>
        <ellipse cx={CX - 1.6} cy={CY - 3.4} rx="4" ry="2" fill="#ffffff" opacity="0.7" />

        <g clipPath={`url(#${id}-glass)`}>
          <ellipse cx={CX} cy={CY - 22} rx="40" ry="24" fill={ref("dome")} />
          <rect x={CX - FACE} y={CY + 20} width={FACE * 2} height="30" fill={ref("bounce")} />
        </g>
        <path
          d={arc(BEZEL - 1.6, 205, 335)}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.95"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d={arc(FACE + 2.6, 30, 150)}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.6"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function angle(index: number): number {
  return (index - (DAYS - 1)) * (360 / DAYS) - 90;
}

function barReach(share: number): number {
  const room = RING.outer - RING.inner - MIN_BAR;
  return RING.inner + MIN_BAR + Math.sqrt(share) * room;
}

function point(radius: number, degrees: number): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  return [round(CX + radius * Math.cos(radians)), round(CY + radius * Math.sin(radians))];
}

function sector(inner: number, outer: number, from: number, to: number): string {
  const [ax, ay] = point(outer, from);
  const [bx, by] = point(outer, to);
  const [cx, cy] = point(inner, to);
  const [dx, dy] = point(inner, from);
  return `M${ax} ${ay}A${outer} ${outer} 0 0 1 ${bx} ${by}L${cx} ${cy}A${inner} ${inner} 0 0 0 ${dx} ${dy}Z`;
}

function arc(radius: number, from: number, to: number): string {
  const [ax, ay] = point(radius, from);
  const [bx, by] = point(radius, to);
  return `M${ax} ${ay}A${radius} ${radius} 0 0 1 ${bx} ${by}`;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

const DAYS = 14;
const CX = 64;
const CY = 61;
const BEZEL = 56;
const FACE = 47;
const GAP = 4;
const RING = { inner: 15, outer: 37.5 } as const;
const MIN_BAR = 4;

const GLOW_CSS = `
  @keyframes activity-glow {
    0%, 100% { opacity: 0.08; }
    50% { opacity: 0.24; }
  }
  [data-activity-glow] { animation: activity-glow 2.6s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) {
    [data-activity-glow] { animation: none; }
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
  w: "full",
  h: "full",
  filter: "drop-shadow(0 0.125rem 0.1875rem rgba(0, 0, 0, 0.3))",
  overflow: "visible",
});
