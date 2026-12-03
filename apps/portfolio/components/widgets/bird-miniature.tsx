import { TweetBird } from "@httpjpg/ui";
import { useId } from "react";
import { css } from "styled-system/css";

export interface BirdMiniatureProps {
  unread?: number;
}

export function BirdMiniature({ unread = 0 }: BirdMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const badge = unread > 99 ? "99+" : String(unread);
  const badgeWidth = badge.length === 1 ? 0 : (badge.length - 1) * 8;

  return (
    <span data-bird-miniature="" className={FRAME_CLASS}>
      <svg data-dock-target="" viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d5cb8" />
            <stop offset="0.45" stopColor="#2a8ae2" />
            <stop offset="1" stopColor="#8fd8ff" />
          </linearGradient>
          <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
          </linearGradient>
          <radialGradient id={`${id}-caustic`} cx="0.5" cy="1" r="0.6">
            <stop offset="0" stopColor="#e6fbff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#e6fbff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-pearl`} cx="0.38" cy="0.32" r="0.7">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#eaf5ff" />
            <stop offset="1" stopColor="#9cc7ee" />
          </radialGradient>
          <linearGradient
            id={`${id}-rim`}
            gradientUnits="userSpaceOnUse"
            x1="50"
            y1="0"
            x2="112"
            y2="0"
          >
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-badge-gloss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-badge`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff7a6e" />
            <stop offset="0.5" stopColor="#e3281b" />
            <stop offset="1" stopColor="#a9110a" />
          </linearGradient>
          <clipPath id={`${id}-bubble`}>
            <path d={BUBBLE} />
          </clipPath>
        </defs>

        <ellipse cx="62" cy="117" rx="48" ry="6" fill={ref("shadow")} />

        <path d={BUBBLE} fill={ref("glass")} stroke="#0a4a96" strokeWidth="0.9" />
        <g clipPath={`url(#${id}-bubble)`}>
          <ellipse cx="62" cy="106" rx="46" ry="15" fill={ref("caustic")} />
          <path d="M31 61H97A17 8 0 0 1 97 77H31A17 8 0 0 1 31 61Z" fill={ref("gloss")} />
        </g>
        <path
          d="M50 100.4H96A20.2 20.2 0 0 0 112 92"
          fill="none"
          stroke={ref("rim")}
          strokeWidth="1"
        />
        <g>
          {[48, 64, 80].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="83" r="4.8" fill="#0a4a96" opacity="0.4" />
              <circle cx={cx} cy="82" r="4.6" fill={ref("pearl")} />
            </g>
          ))}
        </g>

        <g clipPath={`url(#${id}-bubble)`}>
          <ellipse cx="70" cy="59" rx="25" ry="3.2" fill={ref("shadow")} />
        </g>

        <TweetBird chirping={unread > 0} />

        {unread > 0 && (
          <g data-bird-badge="">
            <rect
              x={93 - badgeWidth}
              y="7"
              width={24 + badgeWidth}
              height="24"
              rx="12"
              fill="#000000"
              opacity="0.3"
              transform="translate(0 1.5)"
            />
            <rect
              x={93 - badgeWidth}
              y="7"
              width={24 + badgeWidth}
              height="24"
              rx="12"
              fill={ref("badge")}
              stroke="#ffffff"
              strokeWidth="2.4"
            />
            <rect
              x={97 - badgeWidth}
              y="9.4"
              width={16 + badgeWidth}
              height="9.6"
              rx="4.8"
              fill={ref("badge-gloss")}
            />
            <text
              x={105 - badgeWidth / 2}
              y="24.2"
              textAnchor="middle"
              fill="#ffffff"
              fontFamily='"Helvetica Neue", Helvetica, Arial, sans-serif'
              fontSize="15"
              fontWeight="bold"
            >
              {badge}
            </text>
          </g>
        )}
      </svg>
    </span>
  );
}

const BUBBLE =
  "M32 58H96A22 22 0 0 1 96 102H50C45 108.5 33 114 18 116C25 110.5 28 105.5 28.4 101.4A22 22 0 0 1 32 58Z";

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
