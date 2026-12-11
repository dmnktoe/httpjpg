"use client";

import { useEffect, useId, useState } from "react";
import { css } from "styled-system/css";

export function CalendarMiniature() {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(now).toUpperCase();
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(now).toUpperCase();

  return (
    <span data-calendar-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-base-top`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fdfdfd" />
            <stop offset="1" stopColor="#c9ced3" />
          </linearGradient>
          <linearGradient id={`${id}-base-front`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8e959c" />
            <stop offset="0.3" stopColor="#d9dde1" />
            <stop offset="0.55" stopColor="#a8afb6" />
            <stop offset="0.8" stopColor="#e6e9ec" />
            <stop offset="1" stopColor="#7f868d" />
          </linearGradient>
          <linearGradient id={`${id}-edges`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6f3ec" />
            <stop offset="1" stopColor="#cfc9bd" />
          </linearGradient>
          <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.7" stopColor="#f8f8f6" />
            <stop offset="1" stopColor="#e9e8e3" />
          </linearGradient>
          <linearGradient id={`${id}-band`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6675c" />
            <stop offset="0.5" stopColor="#dd3328" />
            <stop offset="1" stopColor="#a9180f" />
          </linearGradient>
          <linearGradient id={`${id}-band-gloss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id={`${id}-seat`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000000" stopOpacity="0.34" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-wire`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6d747b" />
            <stop offset="0.4" stopColor="#ffffff" />
            <stop offset="0.7" stopColor="#b9c0c6" />
            <stop offset="1" stopColor="#5b6168" />
          </linearGradient>
          <linearGradient id={`${id}-curl`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#ecebe6" />
            <stop offset="1" stopColor="#b9b6ad" />
          </linearGradient>
          <linearGradient id={`${id}-curl-shadow`} x1="1" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#000000" stopOpacity="0.32" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
        </defs>

        <ellipse cx="64" cy="117" rx="54" ry="6" fill={ref("shadow")} />
        <rect x="10" y="104" width="108" height="10" rx="3" fill={ref("base-front")} />
        <path d="M14 99H114L118 105H10Z" fill={ref("base-top")} />
        <path d="M11 104.6H117" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="0.6" />
        <path d="M12 113.6H116" stroke="#4d5359" strokeOpacity="0.6" strokeWidth="0.6" />

        <path data-calendar-seat="" d="M17 103H112L114.5 106.4H14.5Z" fill={ref("seat")} />

        <rect x="19" y="27" width="91" height="76" rx="2.5" fill={ref("edges")} />
        <g stroke="#b8b1a3" strokeWidth="0.45">
          {[96.5, 98.5, 100.5].map((y) => (
            <path key={y} d={`M20 ${y}H109`} />
          ))}
        </g>
        <path d="M108.5 28V102" stroke="#b8b1a3" strokeWidth="0.45" />

        <path
          data-dock-target=""
          d="M19 27H107Q109 27 109 29V80L90 95H21Q19 95 19 93V29Q19 27 21 27Z"
          fill={ref("paper")}
          stroke="#a7a59d"
          strokeWidth="0.6"
        />
        <path d="M19 29Q19 27 21 27H107Q109 27 109 29V50H19Z" fill={ref("band")} />
        <path d="M19 29Q19 27 21 27H107Q109 27 109 29V38H19Z" fill={ref("band-gloss")} />
        <path d="M19 50.3H109" stroke="#7d0f09" strokeWidth="0.8" />
        <path d="M19 51H109" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="0.6" />

        <text
          x="64"
          y="46.6"
          textAnchor="middle"
          fill="#000000"
          fillOpacity="0.3"
          fontFamily={FONT}
          fontSize="13"
          fontWeight="700"
          letterSpacing="2"
        >
          {month}
        </text>
        <text
          x="64"
          y="46"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily={FONT}
          fontSize="13"
          fontWeight="700"
          letterSpacing="2"
        >
          {month}
        </text>
        <text
          x="64"
          y="61"
          textAnchor="middle"
          fill="#c8281e"
          fontFamily={FONT}
          fontSize="6.4"
          fontWeight="700"
          letterSpacing="1.6"
        >
          {weekday}
        </text>
        <text
          x="64"
          y="91.8"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily={FONT}
          fontSize="34"
          fontWeight="700"
          letterSpacing="-1.4"
        >
          {now.getDate()}
        </text>
        <text
          data-calendar-day-number=""
          x="64"
          y="91"
          textAnchor="middle"
          fill="#2b2d30"
          fontFamily={FONT}
          fontSize="34"
          fontWeight="700"
          letterSpacing="-1.4"
        >
          {now.getDate()}
        </text>

        <path d="M109 80L90 95H106Z" fill={ref("curl-shadow")} />
        <path d="M109 80Q99 82 90 95Q98.5 88.5 109 80Z" fill={ref("curl")} />
        <path
          d="M109 80Q99 82 90 95"
          fill="none"
          stroke="#9d9a92"
          strokeWidth="0.5"
          strokeLinecap="round"
        />

        {RINGS.map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="30.5" rx="1.6" ry="1.2" fill="#3b1210" />
            <path
              d={`M${x + 1.5} 30.6L${x + 2.9} 33.4`}
              stroke="#5c0c07"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <rect x={x - 1.1} y="18.5" width="2.2" height="12.5" rx="1.1" fill={ref("wire")} />
            <path
              d={`M${x - 0.25} 19.3V21.6`}
              stroke="#ffffff"
              strokeOpacity="0.9"
              strokeWidth="0.5"
              strokeLinecap="round"
            />
          </g>
        ))}
      </svg>
    </span>
  );
}

const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

const RINGS = [27, 32, 37, 42, 47, 52, 76, 81, 86, 91, 96, 101];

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
