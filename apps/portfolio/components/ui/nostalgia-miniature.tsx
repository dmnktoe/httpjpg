import { useId } from "react";
import { css } from "styled-system/css";

import { NOSTALGIA_ICONS } from "./nostalgia-icons";

export function NostalgiaMiniature() {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <span data-nostalgia-miniature="" className={FRAME_CLASS}>
      <style>{CHANNEL_CSS}</style>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.42" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-foot`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbfbfa" />
            <stop offset="1" stopColor="#b9bcbb" />
          </linearGradient>
          <linearGradient id={`${id}-foot-edge`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9a9e9f" />
            <stop offset="1" stopColor="#55595c" />
          </linearGradient>
          <linearGradient id={`${id}-neck`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7d8285" />
            <stop offset="1" stopColor="#c9cccb" />
          </linearGradient>
          <linearGradient id={`${id}-lid`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d3d6d6" />
            <stop offset="1" stopColor="#f7f7f6" />
          </linearGradient>
          <linearGradient id={`${id}-case`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fefefd" />
            <stop offset="0.3" stopColor="#eeeeeb" />
            <stop offset="0.78" stopColor="#d6d7d3" />
            <stop offset="1" stopColor="#b5b7b4" />
          </linearGradient>
          <linearGradient id={`${id}-ends`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000000" stopOpacity="0.16" />
            <stop offset="0.1" stopColor="#000000" stopOpacity="0" />
            <stop offset="0.9" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={`${id}-recess`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7e8387" />
            <stop offset="1" stopColor="#fafaf9" />
          </linearGradient>
          <radialGradient id={`${id}-vignette`} cx="0.5" cy="0.5" r="0.62">
            <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.6" />
          </radialGradient>
          <linearGradient id={`${id}-glare`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.04" />
          </linearGradient>
          <radialGradient id={`${id}-lamp`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#e2ffe0" />
            <stop offset="0.55" stopColor="#3fdc5c" />
            <stop offset="1" stopColor="#167a2c" />
          </radialGradient>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#5dff8f" stopOpacity="0.6" />
            <stop offset="1" stopColor="#5dff8f" stopOpacity="0" />
          </radialGradient>
          <pattern id={`${id}-scan`} width="4" height="1.6" patternUnits="userSpaceOnUse">
            <rect width="4" height="0.7" fill="#000000" opacity="0.15" />
          </pattern>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-tube`}>
            <path d={SCREEN} />
          </clipPath>
        </defs>

        <ellipse cx="64" cy="118" rx="44" ry="6" fill={ref("shadow")} />
        <path
          d="M36 109v3.5A28 6.5 0 0 0 92 112.5V109A28 6.5 0 0 1 36 109Z"
          fill={ref("foot-edge")}
        />
        <ellipse
          cx="64"
          cy="109"
          rx="28"
          ry="6.5"
          fill={ref("foot")}
          stroke="#7c8084"
          strokeWidth="0.6"
        />
        <path d="M50 99H78L74 109.5H54Z" fill={ref("neck")} />

        <path
          d="M15 22L26.5 12.2Q27.4 11.4 28.8 11.4H99.2Q100.6 11.4 101.5 12.2L113 22Z"
          fill={ref("lid")}
        />
        <path d="M15 22L26.5 12.2" stroke="#9a9e9f" strokeWidth="0.6" strokeLinecap="round" />
        <path d="M113 22L101.5 12.2" stroke="#9a9e9f" strokeWidth="0.6" strokeLinecap="round" />
        <path
          d="M29 12.4H99"
          stroke="#ffffff"
          strokeOpacity="0.9"
          strokeWidth="0.7"
          strokeLinecap="round"
        />
        <rect
          x="12"
          y="20"
          width="104"
          height="81"
          rx="9"
          fill={ref("case")}
          stroke="#7c8084"
          strokeWidth="0.8"
        />
        <rect x="12" y="20" width="104" height="81" rx="9" fill={ref("ends")} />
        <rect x="14" y="21" width="100" height="14" rx="8" fill={ref("sheen")} />
        <path d="M20 21.4H108" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />

        <rect x="21" y="27.5" width="86" height="61.5" rx="7.5" fill={ref("recess")} />
        <path
          d="M24 89.4H104"
          stroke="#ffffff"
          strokeOpacity="0.9"
          strokeWidth="0.7"
          strokeLinecap="round"
        />
        <path d="M18 91.6H110" stroke="#a7aaa9" strokeWidth="0.5" />
        <path d="M18 92.2H110" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="0.5" />
        <path data-dock-target="" d={SCREEN} fill="#0a120f" />
        <g clipPath={`url(#${id}-tube)`}>
          <g>
            {NOSTALGIA_ICONS.map((icon, index) => (
              <image
                key={icon.url}
                href={icon.url}
                x="23"
                y="29.5"
                width="82"
                height="57.5"
                preserveAspectRatio="xMidYMid slice"
                data-nostalgia-channel=""
                style={{ animationDelay: `${index * CHANNEL_SECONDS}s` }}
              />
            ))}
          </g>
          <rect x="23" y="29.5" width="82" height="57.5" fill={ref("scan")} />
          <rect x="23" y="29.5" width="82" height="57.5" fill={ref("vignette")} />
          <path d="M23 29.5H86L52 87H23Z" fill={ref("glare")} />
          <path
            d="M28 32.2Q64 30.6 100 32.2"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.55"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
        </g>
        <path d={SCREEN} fill="none" stroke="#000000" strokeOpacity="0.55" strokeWidth="0.6" />

        <g stroke="#9a9e9f" strokeWidth="1" strokeLinecap="round">
          {[22, 27, 32, 37].map((x) => (
            <path key={x} d={`M${x} 94.2V96.4`} />
          ))}
        </g>
        <g stroke="#ffffff" strokeOpacity="0.8" strokeWidth="0.6" strokeLinecap="round">
          {[22, 27, 32, 37].map((x) => (
            <path key={x} d={`M${x + 0.8} 94.4V96.6`} />
          ))}
        </g>
        <circle cx="103" cy="95" r="6" fill={ref("glow")} data-nostalgia-led="" />
        <circle cx="103" cy="95" r="3.1" fill="#4e5356" stroke="#a4a8aa" strokeWidth="0.5" />
        <circle cx="103" cy="95" r="2.1" fill={ref("lamp")} />
        <ellipse cx="102.4" cy="94.2" rx="0.9" ry="0.55" fill="#ffffff" opacity="0.85" />
      </svg>
    </span>
  );
}

const CHANNEL_SECONDS = 2.5;

const SCREEN =
  "M28 29.6Q64 28 100 29.6Q104.6 29.9 104.9 34.2Q106 58.2 104.9 82.3Q104.6 86.6 100 86.9Q64 88.5 28 86.9Q23.4 86.6 23.1 82.3Q22 58.2 23.1 34.2Q23.4 29.9 28 29.6Z";

const CHANNEL_CSS = `
  @keyframes nostalgia-channel {
    0% { opacity: 0; transform: scaleY(0.04); filter: brightness(2.4); }
    2% { opacity: 1; transform: scaleY(0.04); filter: brightness(2.4); }
    5% { opacity: 1; transform: scaleY(1); filter: brightness(1); }
    24% { opacity: 1; transform: scaleY(1); filter: brightness(1); }
    25%, 100% { opacity: 0; transform: scaleY(1); }
  }
  @keyframes nostalgia-led {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
  }
  [data-nostalgia-channel] {
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center;
    animation: nostalgia-channel ${NOSTALGIA_ICONS.length * CHANNEL_SECONDS}s linear infinite both;
  }
  [data-nostalgia-led] {
    animation: nostalgia-led 2.4s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-nostalgia-channel], [data-nostalgia-led] { animation: none; }
    [data-nostalgia-channel]:first-child { opacity: 1; }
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
