import { useId } from "react";

export type WeatherKind =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "storm";

export interface WeatherGlyphProps {
  kind: WeatherKind;
  night?: boolean;
  className?: string;
}

export function WeatherGlyph({ kind, night = false, className }: WeatherGlyphProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const paint = (name: string) => `url(#${id}-${name})`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      data-weather-glyph={kind}
      className={className}
      overflow="visible"
    >
      <defs>
        <radialGradient id={`${id}-sun`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fffbd2" />
          <stop offset="0.45" stopColor="#ffd23a" />
          <stop offset="1" stopColor="#f08c00" />
        </radialGradient>
        <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe27a" />
          <stop offset="1" stopColor="#f5a10e" />
        </linearGradient>
        <radialGradient id={`${id}-moon`} cx="35%" cy="35%" r="75%">
          <stop offset="0" stopColor="#fffef0" />
          <stop offset="0.6" stopColor="#efe6b4" />
          <stop offset="1" stopColor="#c9b76a" />
        </radialGradient>
        <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`${id}-cloud`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="16"
          x2="0"
          y2="48"
        >
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c3d0de" />
        </linearGradient>
        <linearGradient
          id={`${id}-grey`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="16"
          x2="0"
          y2="48"
        >
          <stop offset="0" stopColor="#eef2f6" />
          <stop offset="1" stopColor="#8b98a7" />
        </linearGradient>
        <linearGradient
          id={`${id}-dark`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="16"
          x2="0"
          y2="48"
        >
          <stop offset="0" stopColor="#a9b1bb" />
          <stop offset="1" stopColor="#4a525d" />
        </linearGradient>
        <linearGradient id={`${id}-drop`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3ff" />
          <stop offset="1" stopColor="#2f7fd6" />
        </linearGradient>
        <filter id={`${id}-shade`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow
            dx="0"
            dy="1.5"
            stdDeviation="1.25"
            floodColor="#0b2240"
            floodOpacity="0.35"
          />
        </filter>
        <mask id={`${id}-crescent`}>
          <rect width="64" height="64" fill="#000000" />
          <circle cx="0" cy="0" r="1" fill="#ffffff" transform="translate(32 32) scale(16)" />
          <circle cx="0" cy="0" r="1" fill="#000000" transform="translate(40 26) scale(13)" />
        </mask>
      </defs>
      {kind === "clear" &&
        (night ? (
          <Moon paint={paint} x={32} y={32} scale={1} />
        ) : (
          <Sun paint={paint} x={32} y={32} r={14} />
        ))}
      {kind === "partly" && (
        <>
          {night ? (
            <Moon paint={paint} x={23} y={22} scale={0.75} />
          ) : (
            <Sun paint={paint} x={24} y={23} r={11} />
          )}
          <Cloud paint={paint} fill="cloud" transform="translate(5 9) scale(0.9)" />
        </>
      )}
      {kind === "cloudy" && (
        <>
          <Cloud paint={paint} fill="grey" transform="translate(-4 -6) scale(0.8)" />
          <Cloud paint={paint} fill="cloud" transform="translate(5 7) scale(0.9)" />
        </>
      )}
      {kind === "fog" && (
        <>
          <Cloud paint={paint} fill="grey" transform="translate(3 -5) scale(0.9)" />
          <g fill="#ffffff" opacity="0.9" filter={paint("shade")}>
            <rect x="13" y="43" width="38" height="3.5" rx="1.75" />
            <rect x="18" y="50" width="32" height="3.5" rx="1.75" />
            <rect x="11" y="57" width="34" height="3.5" rx="1.75" />
          </g>
        </>
      )}
      {kind === "drizzle" && (
        <>
          <Cloud paint={paint} fill="cloud" transform="translate(3 -6) scale(0.9)" />
          <Drops paint={paint} at={DRIZZLE} size={0.75} />
        </>
      )}
      {kind === "rain" && (
        <>
          <Cloud paint={paint} fill="grey" transform="translate(3 -6) scale(0.9)" />
          <Drops paint={paint} at={RAIN} size={1} />
        </>
      )}
      {kind === "snow" && (
        <>
          <Cloud paint={paint} fill="cloud" transform="translate(3 -6) scale(0.9)" />
          <g fill="#ffffff" stroke="#8fb6dc" strokeWidth="0.8" filter={paint("shade")}>
            {SNOW.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" />
            ))}
          </g>
        </>
      )}
      {kind === "storm" && (
        <>
          <Cloud paint={paint} fill="dark" transform="translate(3 -7) scale(0.9)" />
          <Drops paint={paint} at={STORM} size={0.8} />
          <path
            d="M33 35 L24 50 L31 50 L27 62 L41 45 L34 45 L39 35 Z"
            fill="#ffd23a"
            stroke="#c98a00"
            strokeWidth="1"
            strokeLinejoin="round"
            filter={paint("shade")}
          />
        </>
      )}
    </svg>
  );
}

interface SunProps {
  paint: (name: string) => string;
  x: number;
  y: number;
  r: number;
}

function Sun({ paint, x, y, r }: SunProps) {
  return (
    <g filter={paint("shade")}>
      <g fill={paint("ray")}>
        {RAY_ANGLES.map((angle) => (
          <rect
            key={angle}
            x={x - r * 0.14}
            y={y - r * 1.62}
            width={r * 0.28}
            height={r * 0.46}
            rx={r * 0.14}
            transform={`rotate(${angle} ${x} ${y})`}
          />
        ))}
      </g>
      <circle cx={x} cy={y} r={r} fill={paint("sun")} />
      <ellipse cx={x} cy={y - r * 0.42} rx={r * 0.62} ry={r * 0.4} fill={paint("gloss")} />
    </g>
  );
}

interface MoonProps {
  paint: (name: string) => string;
  x: number;
  y: number;
  scale: number;
}

function Moon({ paint, x, y, scale }: MoonProps) {
  return (
    <g
      filter={paint("shade")}
      transform={`translate(${x - 32 * scale} ${y - 32 * scale}) scale(${scale})`}
    >
      <rect width="64" height="64" fill={paint("moon")} mask={paint("crescent")} />
    </g>
  );
}

interface CloudProps {
  paint: (name: string) => string;
  fill: "cloud" | "grey" | "dark";
  transform: string;
}

function Cloud({ paint, fill, transform }: CloudProps) {
  return (
    <g transform={transform} fill={paint(fill)} filter={paint("shade")}>
      <rect x="10" y="34" width="44" height="14" rx="7" />
      <circle cx="22" cy="34" r="10" />
      <circle cx="36" cy="29" r="13" />
      <circle cx="47" cy="37" r="8" />
    </g>
  );
}

interface DropsProps {
  paint: (name: string) => string;
  at: readonly (readonly [number, number])[];
  size: number;
}

function Drops({ paint, at, size }: DropsProps) {
  return (
    <g fill={paint("drop")} filter={paint("shade")}>
      {at.map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          transform={`translate(${x} ${y}) scale(${size})`}
          d="M0 -5 C3 -1 3.4 1.6 3.4 2.4 C3.4 4.4 1.9 5.8 0 5.8 C-1.9 5.8 -3.4 4.4 -3.4 2.4 C-3.4 1.6 -3 -1 0 -5 Z"
        />
      ))}
    </g>
  );
}

const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

const DRIZZLE = [
  [22, 49],
  [34, 54],
  [46, 49],
] as const;

const RAIN = [
  [19, 48],
  [31, 53],
  [43, 48],
  [25, 59],
  [37, 60],
] as const;

const SNOW = [
  [20, 48],
  [32, 53],
  [44, 48],
  [26, 59],
  [38, 59],
] as const;

const STORM = [
  [18, 49],
  [46, 50],
] as const;
