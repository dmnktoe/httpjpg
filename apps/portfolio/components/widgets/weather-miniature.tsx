import { type WeatherKind, WeatherGlyph } from "@httpjpg/ui";
import { useId } from "react";
import { css } from "styled-system/css";

export interface WeatherMiniatureProps {
  temperature?: number;
  kind?: WeatherKind;
  night?: boolean;
}

export function WeatherMiniature({ temperature, kind, night = false }: WeatherMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const [top, middle, bottom] = night ? NIGHT_SKY : DAY_SKY;

  return (
    <span data-weather-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="0.62" stopColor={middle} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
          <radialGradient id={`${id}-depth`} cx="0.5" cy="0.45" r="0.55">
            <stop offset="0.6" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.45" />
          </radialGradient>
          <linearGradient id={`${id}-reflection`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.04" />
          </linearGradient>
          <radialGradient id={`${id}-caustic`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-lacquer`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#050506" />
            <stop offset="0.3" stopColor="#3b3f45" />
            <stop offset="0.5" stopColor="#15171a" />
            <stop offset="0.78" stopColor="#2c2f34" />
            <stop offset="1" stopColor="#050506" />
          </linearGradient>
          <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7d858d" />
            <stop offset="0.3" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#a9b1b9" />
            <stop offset="0.8" stopColor="#eef1f4" />
            <stop offset="1" stopColor="#6d747c" />
          </linearGradient>
          <clipPath id={`${id}-globe`}>
            <circle cx={CX} cy={CY} r={RADIUS} />
          </clipPath>
        </defs>

        <ellipse cx={CX} cy="115" rx="52" ry="6.5" fill={ref("shadow")} />
        <path d="M34 92A30 5 0 0 0 94 92L106 105A42 7 0 0 1 22 105Z" fill={ref("lacquer")} />
        <path
          d="M22 105A42 7 0 0 0 106 105"
          fill="none"
          stroke={ref("chrome")}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M26 100.5A38 6 0 0 0 102 100.5"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.18"
          strokeWidth="0.8"
        />
        <ellipse cx={CX} cy="92" rx="30" ry="5" fill="#25282c" />
        <path d="M34 92A30 5 0 0 0 94 92" fill="none" stroke={ref("chrome")} strokeWidth="1.4" />
        <circle
          data-dock-target=""
          data-sky={night ? "night" : "day"}
          cx={CX}
          cy={CY}
          r={RADIUS}
          fill={ref("sky")}
        />
        <g clipPath={`url(#${id}-globe)`}>
          {night &&
            STARS.map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#ffffff" opacity="0.85" />
            ))}
          <ellipse
            cx={CX}
            cy={CY + 38}
            rx="46"
            ry="14"
            fill="#ffffff"
            opacity={night ? 0.08 : 0.18}
          />
          {kind && (
            <svg x="38" y="10" width="52" height="52" overflow="visible">
              <WeatherGlyph kind={kind} night={night} />
            </svg>
          )}
          <text
            data-weather-miniature-temperature=""
            x={CX}
            y="80"
            textAnchor="middle"
            fill="#ffffff"
            stroke="#0b2a52"
            strokeOpacity="0.5"
            strokeWidth="1.2"
            paintOrder="stroke"
            fontFamily='"Helvetica Neue", Helvetica, Arial, sans-serif'
            fontSize="25"
            fontWeight="700"
            letterSpacing="-1"
          >
            {temperature === undefined ? "--" : `${Math.round(temperature)}`.replace("-", "−")}°
          </text>
          <circle cx={CX} cy={CY} r={RADIUS} fill={ref("depth")} />
          <path d="M31 34Q38 15 62 11.5Q48 18 42 37Q37 42 31 34Z" fill={ref("reflection")} />
          <ellipse cx={CX + 6} cy={CY + 34} rx="20" ry="5" fill={ref("caustic")} />
        </g>
        <circle
          cx={CX}
          cy={CY}
          r={RADIUS}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <path d="M38 86.5A26 4.5 0 0 0 90 86.5L90 91A26 4.5 0 0 1 38 91Z" fill={ref("chrome")} />
        <path
          d="M38 86.5A26 4.5 0 0 0 90 86.5"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.8"
          strokeWidth="0.6"
        />
        <circle
          cx={CX}
          cy={CY}
          r={RADIUS + 0.6}
          fill="none"
          stroke="#0a1a33"
          strokeOpacity="0.35"
          strokeWidth="0.6"
        />
        <path
          d={`M${CX + 22} ${CY - 34}A${RADIUS - 3} ${RADIUS - 3} 0 0 1 ${CX + 39} ${CY - 8}`}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.7"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

const CX = 64;
const CY = 49;
const RADIUS = 42;

const DAY_SKY = ["#1659bd", "#4b9be6", "#93c8f3"] as const;
const NIGHT_SKY = ["#070b2b", "#22286a", "#4a4385"] as const;

const STARS: readonly (readonly [number, number, number])[] = [
  [36, 30, 0.7],
  [48, 18, 0.5],
  [88, 22, 0.6],
  [96, 40, 0.5],
  [30, 52, 0.5],
  [76, 14, 0.4],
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
  filter: "drop-shadow(0 0.125rem 0.1875rem rgba(0, 0, 0, 0.3))",
  overflow: "visible",
});
