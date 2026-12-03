import { useId } from "react";
import { css } from "styled-system/css";

export interface RecordCrateMiniatureProps {
  cover?: string | null;
}

export function RecordCrateMiniature({ cover }: RecordCrateMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <span data-record-crate-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-plank`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e7b273" />
            <stop offset="0.55" stopColor="#c98b4b" />
            <stop offset="1" stopColor="#9a6330" />
          </linearGradient>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6d1a0" />
            <stop offset="1" stopColor="#d9a466" />
          </linearGradient>
          <linearGradient id={`${id}-ends`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3b1f08" stopOpacity="0.4" />
            <stop offset="0.12" stopColor="#3b1f08" stopOpacity="0" />
            <stop offset="0.88" stopColor="#3b1f08" stopOpacity="0" />
            <stop offset="1" stopColor="#3b1f08" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id={`${id}-inside`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6a4422" />
            <stop offset="1" stopColor="#2c1709" />
          </linearGradient>
          <linearGradient id={`${id}-cream`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbf6ea" />
            <stop offset="1" stopColor="#d6cbb3" />
          </linearGradient>
          <linearGradient id={`${id}-black`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3d4046" />
            <stop offset="1" stopColor="#111214" />
          </linearGradient>
          <linearGradient id={`${id}-art`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f72585" />
            <stop offset="1" stopColor="#7209b7" />
          </linearGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.18" />
          </linearGradient>
          <radialGradient id={`${id}-vinyl`} cx="0.42" cy="0.38" r="0.65">
            <stop offset="0" stopColor="#3a3d42" />
            <stop offset="0.6" stopColor="#141518" />
            <stop offset="1" stopColor="#050506" />
          </radialGradient>
          <radialGradient id={`${id}-label`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ffd36b" />
            <stop offset="1" stopColor="#e0702a" />
          </radialGradient>
          <clipPath id={`${id}-cover`}>
            <rect x="30" y="24" width="64" height="64" rx="1.2" />
          </clipPath>
        </defs>

        <ellipse cx="64" cy="117" rx="56" ry="6.5" fill={ref("shadow")} />

        <path d="M15 72L23.5 61H104.5L113 72Z" fill={ref("inside")} />
        <rect x="21" y="58.5" width="86" height="3" rx="1" fill={ref("rim")} />
        <path d="M23 61.5H105" stroke="#7a4a20" strokeOpacity="0.6" strokeWidth="0.5" />

        <g data-sleeve="back">
          <rect
            x="27"
            y="15"
            width="64"
            height="64"
            rx="1.2"
            fill={ref("cream")}
            stroke="#a89c82"
            strokeWidth="0.5"
            transform="rotate(-8 59 79)"
          />
          <path
            d="M27 30H91"
            stroke="#d1392d"
            strokeWidth="4"
            opacity="0.85"
            transform="rotate(-8 59 79)"
          />
        </g>
        <g data-sleeve="middle">
          <rect
            x="35"
            y="17"
            width="64"
            height="64"
            rx="1.2"
            fill={ref("black")}
            stroke="#000000"
            strokeWidth="0.5"
            transform="rotate(7 67 81)"
          />
          <circle
            cx="67"
            cy="49"
            r="20"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.09"
            strokeWidth="1.2"
            transform="rotate(7 67 81)"
          />
        </g>
        <g>
          <circle cx="80" cy="36" r="26" fill={ref("vinyl")} />
          <g fill="none" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="0.5">
            {[11, 14, 17, 20, 23].map((radius) => (
              <circle key={radius} cx="80" cy="36" r={radius} />
            ))}
          </g>
          <path
            d="M63.2 16.3A26 26 0 0 1 91.5 12.7"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="80" cy="36" r="8.5" fill={ref("label")} />
          <circle cx="80" cy="36" r="1.3" fill="#1a1a1a" />
        </g>
        <g data-sleeve="front" data-dock-target="">
          <rect x="30" y="24" width="64" height="64" rx="1.2" fill={ref("art")} />
          {cover && (
            <image
              href={cover}
              x="30"
              y="24"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${id}-cover)`}
            />
          )}
          <circle
            cx="62"
            cy="56"
            r="25"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.14"
            strokeWidth="1.6"
          />
          <rect x="30" y="24" width="64" height="64" rx="1.2" fill={ref("sheen")} />
          <rect
            x="30"
            y="24"
            width="64"
            height="64"
            rx="1.2"
            fill="none"
            stroke="#000000"
            strokeOpacity="0.45"
            strokeWidth="0.6"
          />
          <path d="M31 24.6H93" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.6" />
        </g>

        <path d="M12 72L15.5 72L24 59.5L21 59.5Z" fill={ref("rim")} />
        <path d="M116 72L112.5 72L104 59.5L107 59.5Z" fill={ref("rim")} />
        <path d="M15.5 72L24 59.5" stroke="#7a4a20" strokeOpacity="0.5" strokeWidth="0.5" />
        <path d="M112.5 72L104 59.5" stroke="#7a4a20" strokeOpacity="0.5" strokeWidth="0.5" />
        <rect x="12" y="69.5" width="104" height="3" rx="1" fill={ref("rim")} />

        <rect x="12" y="72" width="104" height="19.5" rx="1.5" fill={ref("plank")} />
        <rect x="12" y="93" width="104" height="19.5" rx="1.5" fill={ref("plank")} />
        <g fill="none" stroke="#6b3d14" strokeLinecap="round">
          {GRAIN.map(([d, opacity]) => (
            <path key={d} d={d} strokeOpacity={opacity} strokeWidth="0.6" />
          ))}
        </g>
        <rect x="12" y="72" width="104" height="40.5" fill={ref("ends")} />
        <path d="M12 91.8H116" stroke="#2c1709" strokeWidth="1.4" />
        <path d="M13 72.6H115" stroke="#ffe1b5" strokeOpacity="0.9" strokeWidth="0.7" />
        <path d="M13 93.6H115" stroke="#ffe1b5" strokeOpacity="0.6" strokeWidth="0.6" />
        <rect
          x="12"
          y="72"
          width="104"
          height="40.5"
          rx="1.5"
          fill="none"
          stroke="#5a3311"
          strokeWidth="0.7"
        />

        <rect x="49" y="77" width="30" height="9" rx="4.5" fill="#1c0f05" />
        <path
          d="M51 85.6Q64 86.8 77 85.6"
          stroke="#ffd9a6"
          strokeOpacity="0.7"
          strokeWidth="0.7"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M51 78.4Q64 77.6 77 78.4"
          stroke="#000000"
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
        />

        {NAILS.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="1.5" fill="#4a3b2c" />
            <circle cx={x - 0.4} cy={y - 0.4} r="0.6" fill="#ffffff" opacity="0.6" />
          </g>
        ))}
      </svg>
    </span>
  );
}

const GRAIN: readonly (readonly [string, number])[] = [
  ["M14 76.5C40 75.4 72 78 114 76.2", 0.28],
  ["M14 80.8C34 81.8 58 79.6 86 81.2S108 80.4 114 81", 0.2],
  ["M14 85.6C46 84.6 80 87 114 85.2", 0.24],
  ["M14 97.6C30 96.6 60 99 114 97.4", 0.26],
  ["M14 102C46 103 70 100.8 96 102.4S110 101.6 114 102", 0.2],
  ["M14 106.8C40 105.8 82 108 114 106.4", 0.24],
];

const NAILS: readonly (readonly [number, number])[] = [
  [17, 77],
  [111, 77],
  [17, 107],
  [111, 107],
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
