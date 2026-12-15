import { useId } from "react";
import { css } from "styled-system/css";

export interface JukeboxMiniatureProps {
  cover?: string | null;
}

export function JukeboxMiniature({ cover }: JukeboxMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <span data-jukebox-miniature="" className={FRAME_CLASS}>
      <style>{MOTION_CSS}</style>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-walnut`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2a1206" />
            <stop offset="0.16" stopColor="#6f3b17" />
            <stop offset="0.5" stopColor="#96592a" />
            <stop offset="0.84" stopColor="#6f3b17" />
            <stop offset="1" stopColor="#2a1206" />
          </linearGradient>
          <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd9a6" stopOpacity="0.4" />
            <stop offset="0.3" stopColor="#ffd9a6" stopOpacity="0" />
            <stop offset="0.75" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id={`${id}-plinth`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7a4520" />
            <stop offset="0.35" stopColor="#4a2610" />
            <stop offset="1" stopColor="#1c0c03" />
          </linearGradient>
          <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.4" stopColor="#c3c9cf" />
            <stop offset="0.55" stopColor="#70787f" />
            <stop offset="0.8" stopColor="#e3e7ea" />
            <stop offset="1" stopColor="#8b939a" />
          </linearGradient>
          <linearGradient id={`${id}-tubes`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ff3b30" />
            <stop offset="0.16" stopColor="#ff9f0a" />
            <stop offset="0.32" stopColor="#ffe14a" />
            <stop offset="0.5" stopColor="#6ee36b" />
            <stop offset="0.68" stopColor="#4fd6ff" />
            <stop offset="0.84" stopColor="#a77bff" />
            <stop offset="1" stopColor="#ff4fa3" />
          </linearGradient>
          <radialGradient id={`${id}-glass`} cx="0.5" cy="1.05" r="1">
            <stop offset="0" stopColor="#b56c1f" />
            <stop offset="0.45" stopColor="#4a260c" />
            <stop offset="1" stopColor="#120a05" />
          </radialGradient>
          <radialGradient id={`${id}-vinyl`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.36" stopColor="#0a0a0b" />
            <stop offset="0.5" stopColor="#232326" />
            <stop offset="0.62" stopColor="#0c0c0d" />
            <stop offset="0.78" stopColor="#262629" />
            <stop offset="1" stopColor="#060607" />
          </radialGradient>
          <radialGradient id={`${id}-gold`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#f6dc8c" />
            <stop offset="1" stopColor="#a8741f" />
          </radialGradient>
          <linearGradient id={`${id}-marquee`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffdf0" />
            <stop offset="1" stopColor="#efd189" />
          </linearGradient>
          <linearGradient id={`${id}-ivory`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffdf4" />
            <stop offset="1" stopColor="#dcc590" />
          </linearGradient>
          <linearGradient id={`${id}-lit`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb45e" />
            <stop offset="1" stopColor="#c8420a" />
          </linearGradient>
          <linearGradient id={`${id}-bar`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ff5a1f" />
            <stop offset="0.6" stopColor="#ffb347" />
            <stop offset="1" stopColor="#fff0a8" />
          </linearGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <filter id={`${id}-blur`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          <clipPath id={`${id}-pane`}>
            <path d={GLASS} />
          </clipPath>
          <clipPath id={`${id}-label`}>
            <circle cx={RECORD.x} cy={RECORD.y} r="7.2" />
          </clipPath>
        </defs>

        <ellipse cx="64" cy="117.5" rx="50" ry="6.5" fill={ref("shadow")} />

        <path data-dock-target="" d={CABINET} fill={ref("walnut")} />
        <g stroke="#1c0c03" strokeOpacity="0.22" strokeWidth="0.5">
          {GRAIN.map((x) => (
            <path key={x} d={`M${x} 56V110`} />
          ))}
        </g>
        <path d={CABINET} fill={ref("shade")} />
        <path d={CABINET} fill="none" stroke="#1c0c03" strokeWidth="0.8" />
        <path
          d="M25.4 54A38.6 38.6 0 0 1 102.6 54"
          fill="none"
          stroke="#ffe0b0"
          strokeOpacity="0.6"
          strokeWidth="0.7"
        />

        <path
          data-jukebox-glow=""
          d={TUBE}
          fill="none"
          stroke={ref("tubes")}
          strokeWidth="9"
          filter={`url(#${id}-blur)`}
        />
        <path d={TUBE} fill="none" stroke={ref("chrome")} strokeWidth="9.4" />
        <path d={TUBE} fill="none" stroke={ref("tubes")} strokeWidth="6.4" />
        <path
          d={BUBBLES}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.75"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeDasharray="0.1 4.2"
        />
        <path
          d="M31.6 96V55A32.4 32.4 0 0 1 96.4 55"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />

        <path d={GLASS} fill={ref("glass")} />
        <g clipPath={`url(#${id}-pane)`}>
          <ellipse cx={RECORD.x} cy={RECORD.y + 20} rx="17" ry="3" fill="#000000" opacity="0.5" />
          <circle cx={RECORD.x} cy={RECORD.y} r={RECORD.r} fill={ref("vinyl")} />
          <g fill="none" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="0.3">
            {GROOVES.map((radius) => (
              <circle key={radius} cx={RECORD.x} cy={RECORD.y} r={radius} />
            ))}
          </g>
          <path
            d={`M${RECORD.x} ${RECORD.y}L${RECORD.x - 9} ${RECORD.y - RECORD.r}H${RECORD.x - 3}Z`}
            fill="#ffffff"
            opacity="0.16"
          />
          <path
            d={`M${RECORD.x} ${RECORD.y}L${RECORD.x + 9} ${RECORD.y + RECORD.r}H${RECORD.x + 3}Z`}
            fill="#ffffff"
            opacity="0.1"
          />
          <g data-jukebox-label="">
            <circle cx={RECORD.x} cy={RECORD.y} r="7.2" fill={ref("gold")} />
            {cover && (
              <image
                href={cover}
                x={RECORD.x - 7.2}
                y={RECORD.y - 7.2}
                width="14.4"
                height="14.4"
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#${id}-label)`}
              />
            )}
            <path
              d={`M${RECORD.x - 5.4} ${RECORD.y - 2.6}A6 6 0 0 1 ${RECORD.x - 1.2} ${RECORD.y - 5.8}`}
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.55"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </g>
          <circle
            cx={RECORD.x}
            cy={RECORD.y}
            r="7.2"
            fill="none"
            stroke="#000000"
            strokeWidth="0.5"
          />
          <circle
            cx={RECORD.x}
            cy={RECORD.y}
            r="1.1"
            fill="#f4f6f8"
            stroke="#3a3e44"
            strokeWidth="0.4"
          />
          <path
            d="M83.6 33.5L76.2 55.4"
            stroke={ref("chrome")}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle
            cx="83.8"
            cy="33.2"
            r="2.3"
            fill={ref("chrome")}
            stroke="#3a3e44"
            strokeWidth="0.4"
          />
          <rect
            x="73.6"
            y="53.4"
            width="4.4"
            height="5.6"
            rx="0.8"
            fill="#15171a"
            transform="rotate(19 75.8 56.2)"
          />
          <path d="M37 28H64L37 66Z" fill={ref("sheen")} />
        </g>
        <path d={GLASS} fill="none" stroke="#0d0704" strokeWidth="0.7" />

        <rect x="37.2" y="66" width="53.6" height="7.4" fill={ref("marquee")} />
        <path d="M37.2 66H90.8" stroke="#ffffff" strokeWidth="0.5" />
        <path d="M40.4 69.7H48" stroke="#b3160b" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M51 68.6H78M51 71H69" stroke="#7d1109" strokeOpacity="0.75" strokeWidth="1" />

        <rect x="37.2" y="73.4" width="53.6" height="6.2" fill={ref("chrome")} />
        {KEYS.map((x, index) => (
          <rect
            key={x}
            x={x}
            y="74.7"
            width="7.4"
            height="3.6"
            rx="0.7"
            fill={index === 0 || index === 3 ? ref("lit") : ref("ivory")}
            stroke="#4a3a1c"
            strokeWidth="0.35"
          />
        ))}

        <rect x="37.2" y="79.6" width="53.6" height="16.4" fill="#150d07" />
        {STRIPS.map(([x, y]) => (
          <g key={`${x}:${y}`}>
            <rect x={x} y={y} width="24.6" height="3.9" rx="0.5" fill="#fff8e2" />
            <rect x={x + 4.2} y={y + 1.9} width="18.6" height="1.3" fill="#b3160b" />
            <circle cx={x + 2.1} cy={y + 1.95} r="1.25" fill="#c0200f" />
          </g>
        ))}
        <path d="M37.2 79.6H90.8" stroke="#000000" strokeOpacity="0.7" strokeWidth="0.6" />

        <rect
          x="31"
          y="99.6"
          width="66"
          height="9.6"
          rx="3"
          fill="#0d0704"
          stroke={ref("chrome")}
          strokeWidth="1.3"
        />
        {BARS.map(([x, height]) => (
          <rect
            key={x}
            x={x}
            y={107.6 - height}
            width="4.6"
            height={height}
            rx="0.4"
            fill={ref("bar")}
          />
        ))}
        <path d="M33.4 101.4H94.6" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="0.6" />

        <rect x="19" y="109.6" width="90" height="6.6" rx="1.6" fill={ref("plinth")} />
        <path d="M20.4 110.3H107.6" stroke="#ffd9a6" strokeOpacity="0.5" strokeWidth="0.6" />
        <rect x="54" y="111.6" width="20" height="2.8" rx="0.5" fill={ref("gold")} />
      </svg>
    </span>
  );
}

const CABINET = "M24 112V54A40 40 0 0 1 104 54V112Z";

const TUBE = "M33.2 96V55A30.8 30.8 0 0 1 94.8 55V96";

const BUBBLES = "M33.2 93.6V55A30.8 30.8 0 0 1 94.8 55V93.6";

const GLASS = "M37.2 73.4V55A26.8 26.8 0 0 1 90.8 55V73.4Z";

const RECORD = { x: 64, y: 50, r: 19.5 } as const;

const GROOVES = [9.5, 11.5, 13.5, 15.5, 17.5] as const;

const GRAIN = [27, 100.6, 103] as const;

const KEYS = [38.5, 47.3, 56.1, 64.5, 73.3, 82.1] as const;

const STRIPS: readonly (readonly [number, number])[] = [
  [38.6, 80.9],
  [38.6, 85.8],
  [38.6, 90.7],
  [64.8, 80.9],
  [64.8, 85.8],
  [64.8, 90.7],
];

const BARS: readonly (readonly [number, number])[] = [
  [35.2, 2.6],
  [41.4, 4.8],
  [47.6, 3.4],
  [53.8, 6.2],
  [60, 2],
  [66.2, 4.2],
  [72.4, 6.6],
  [78.6, 3],
  [84.8, 5.2],
];

const MOTION_CSS = `
  @keyframes jukebox-spin {
    to { transform: rotate(360deg); }
  }
  @keyframes jukebox-glow {
    0%, 100% { opacity: 0.35; }
    50% { opacity: 0.9; }
  }
  [data-jukebox-miniature] [data-jukebox-label] {
    transform-box: fill-box;
    transform-origin: center;
    animation: jukebox-spin 6s linear infinite;
  }
  [data-jukebox-miniature] [data-jukebox-glow] {
    opacity: 0.6;
    animation: jukebox-glow 3.6s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-jukebox-miniature] [data-jukebox-label],
    [data-jukebox-miniature] [data-jukebox-glow] { animation: none; }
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
