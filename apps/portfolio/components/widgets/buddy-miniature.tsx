import type { BuddyStatus } from "@httpjpg/ui/buddy-list";
import { useId } from "react";
import { css } from "styled-system/css";

export interface BuddyMiniatureProps {
  status: BuddyStatus;
}

export function BuddyMiniature({ status }: BuddyMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const [lampLight, lampBody, lampRim] = LAMP_COLORS[status];
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <span data-buddy-miniature="" data-status={status} className={FRAME_CLASS}>
      <style>{PULSE_CSS}</style>
      <svg data-dock-target="" viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.42" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-foot`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#d2d7dc" />
            <stop offset="1" stopColor="#9ba3ab" />
          </linearGradient>
          <linearGradient id={`${id}-foot-edge`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8a929a" />
            <stop offset="1" stopColor="#40464c" />
          </linearGradient>
          <linearGradient id={`${id}-neck`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#737b83" />
            <stop offset="0.35" stopColor="#f4f6f8" />
            <stop offset="0.6" stopColor="#b8bfc6" />
            <stop offset="1" stopColor="#5f666e" />
          </linearGradient>
          <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.14" stopColor="#eceff1" />
            <stop offset="0.46" stopColor="#c3c9cf" />
            <stop offset="0.52" stopColor="#b1b8bf" />
            <stop offset="0.8" stopColor="#d6dade" />
            <stop offset="1" stopColor="#8a929a" />
          </linearGradient>
          <linearGradient id={`${id}-ends`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000000" stopOpacity="0.3" />
            <stop offset="0.14" stopColor="#000000" stopOpacity="0" />
            <stop offset="0.86" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-recess`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5d646c" />
            <stop offset="1" stopColor="#fbfcfd" />
          </linearGradient>
          <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.28" stopColor="#99a2ab" />
            <stop offset="0.5" stopColor="#f6f8fa" />
            <stop offset="0.74" stopColor="#737c85" />
            <stop offset="1" stopColor="#dde1e5" />
          </linearGradient>
          <radialGradient id={`${id}-barrel`} cx="0.5" cy="0.4" r="0.6">
            <stop offset="0" stopColor="#30353c" />
            <stop offset="1" stopColor="#08090b" />
          </radialGradient>
          <radialGradient id={`${id}-glass`} cx="0.45" cy="0.6" r="0.6">
            <stop offset="0" stopColor="#1d3d86" />
            <stop offset="0.45" stopColor="#142a5e" />
            <stop offset="0.8" stopColor="#0a1430" />
            <stop offset="1" stopColor="#020309" />
          </radialGradient>
          <radialGradient id={`${id}-lamp`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor={lampLight} />
            <stop offset="0.55" stopColor={lampBody} />
            <stop offset="1" stopColor={lampRim} />
          </radialGradient>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={lampBody} stopOpacity="0.55" />
            <stop offset="1" stopColor={lampBody} stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-body`}>
            <rect x="10" y="28" width="108" height="56" rx="28" />
          </clipPath>
          <clipPath id={`${id}-lens`}>
            <circle cx="64" cy="56" r="13" />
          </clipPath>
        </defs>

        <ellipse cx="64" cy="115" rx="42" ry="6" fill={ref("shadow")} />
        <path d="M30 105v4.5A34 8 0 0 0 98 109.5V105A34 8 0 0 1 30 105Z" fill={ref("foot-edge")} />
        <ellipse
          cx="64"
          cy="105"
          rx="34"
          ry="8"
          fill={ref("foot")}
          stroke="#6b737b"
          strokeWidth="0.6"
        />
        <path
          d="M36 103.2A30 6 0 0 1 92 103.2"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.9"
          strokeWidth="0.8"
        />
        <ellipse cx="64" cy="105" rx="9" ry="2.6" fill="#000000" opacity="0.28" />
        <rect x="58" y="80" width="12" height="25" rx="2" fill={ref("neck")} />

        <rect
          x="10"
          y="28"
          width="108"
          height="56"
          rx="28"
          fill={ref("shell")}
          stroke="#5f676f"
          strokeWidth="0.8"
        />
        <rect x="10" y="28" width="108" height="56" rx="28" fill={ref("ends")} />
        <g clipPath={`url(#${id}-body)`}>
          <rect x="12" y="29.5" width="104" height="14" rx="7" fill={ref("sheen")} />
          <rect x="10" y="57" width="108" height="27" fill="#000000" opacity="0.06" />
          <path d="M22 82.2H106" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.9" />
        </g>

        <g fill="#2c3137">
          {GRILLE.map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.15" />
          ))}
        </g>

        <circle cx="64" cy="56" r="24.5" fill={ref("recess")} />
        <circle cx="64" cy="56" r="22" fill={ref("chrome")} stroke="#4b525a" strokeWidth="0.6" />
        <circle cx="64" cy="56" r="17.5" fill={ref("barrel")} />
        <circle cx="64" cy="56" r="15" fill="none" stroke="#3d434b" strokeWidth="0.8" />
        <circle cx="64" cy="56" r="13" fill={ref("glass")} />
        <g clipPath={`url(#${id}-lens)`}>
          <ellipse
            cx="61"
            cy="63"
            rx="10"
            ry="5"
            fill="#8a63ff"
            opacity="0.32"
            transform="rotate(-20 61 63)"
          />
          <ellipse cx="71" cy="59" rx="4.5" ry="2.6" fill="#40ffb6" opacity="0.22" />
          <circle cx="64" cy="56" r="5.2" fill="#010205" />
          <circle cx="64" cy="56" r="7.4" fill="none" stroke="#2a3f78" strokeWidth="0.5" />
          <ellipse
            cx="58.5"
            cy="49.5"
            rx="6.5"
            ry="3.6"
            fill={ref("sheen")}
            transform="rotate(-32 58.5 49.5)"
          />
          <circle cx="70.5" cy="63" r="1.5" fill="#ffffff" opacity="0.55" />
        </g>
        <path
          d="M48.5 67.5A19.5 19.5 0 0 0 79.5 67.5"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        <path
          d="M47.5 47A19 19 0 0 1 80.5 47"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.85"
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        <g data-buddy-lamp="">
          <circle cx="99" cy="44" r="8" fill={ref("glow")} opacity={status === "offline" ? 0 : 1} />
          <circle cx="99" cy="44" r="4.6" fill="#3b4148" stroke="#8a929a" strokeWidth="0.5" />
          <circle data-buddy-ring="" cx="99" cy="44" r="3.3" fill={lampBody} />
          <circle cx="99" cy="44" r="3.3" fill={ref("lamp")} />
          <ellipse cx="98.1" cy="42.7" rx="1.5" ry="0.9" fill="#ffffff" opacity="0.85" />
        </g>
      </svg>
    </span>
  );
}

const GRILLE: readonly (readonly [number, number])[] = [
  [26, 50],
  [31, 50],
  [23.5, 55],
  [28.5, 55],
  [33.5, 55],
  [26, 60],
  [31, 60],
];

const LAMP_COLORS: Record<BuddyStatus, readonly [string, string, string]> = {
  online: ["#d9ffd2", "#3fdc52", "#1a7a26"],
  idle: ["#fff3c2", "#ffb400", "#9a6a00"],
  dnd: ["#ffd0cb", "#f0473c", "#8e1a14"],
  offline: ["#8d949b", "#4d5359", "#2a2e33"],
};

const PULSE_CSS = `
  @keyframes buddy-pulse {
    0% { opacity: 0.7; transform: scale(1); }
    100% { opacity: 0; transform: scale(2.6); }
  }
  [data-buddy-ring] { opacity: 0; transform-box: fill-box; transform-origin: center; }
  [data-buddy-miniature][data-status="online"] [data-buddy-ring] {
    animation: buddy-pulse 1.8s ease-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-buddy-miniature] [data-buddy-ring] { animation: none; }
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
