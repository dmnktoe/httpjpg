import { useId } from "react";
import { css } from "styled-system/css";

export interface DvdMiniatureProps {
  poster?: string | null;
}

export function DvdMiniature({ poster }: DvdMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <span data-dvd-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-silver`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#d9dee4" />
            <stop offset="1" stopColor="#9aa3ad" />
          </radialGradient>
          <radialGradient id={`${id}-hub`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="1" stopColor="#c7ced6" stopOpacity="0.75" />
          </radialGradient>
          <linearGradient id={`${id}-front`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2a2d32" />
            <stop offset="1" stopColor="#08090a" />
          </linearGradient>
          <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5c6168" />
            <stop offset="1" stopColor="#2a2d31" />
          </linearGradient>
          <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1c1e21" />
            <stop offset="1" stopColor="#060607" />
          </linearGradient>
          <linearGradient id={`${id}-spine`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#050506" />
            <stop offset="0.45" stopColor="#3c4046" />
            <stop offset="1" stopColor="#0d0e10" />
          </linearGradient>
          <linearGradient id={`${id}-art`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a5170" />
            <stop offset="1" stopColor="#12141c" />
          </linearGradient>
          <linearGradient id={`${id}-glare`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${id}-sticker`} cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#fff8b0" />
            <stop offset="0.55" stopColor="#ffd51f" />
            <stop offset="1" stopColor="#e0a100" />
          </radialGradient>
          <clipPath id={`${id}-disc`}>
            <path clipRule="evenodd" d={ring(DISC.x, DISC.y, DISC.r, 4.2)} />
          </clipPath>
          <radialGradient id={`${id}-fade`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.3" stopColor="#000000" />
            <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ffffff" />
          </radialGradient>
          <mask id={`${id}-iris`}>
            <circle cx={DISC.x} cy={DISC.y} r={DISC.r} fill={ref("fade")} />
          </mask>
          <clipPath id={`${id}-poster`}>
            <rect x="18" y="19" width="58" height="88" rx="1" />
          </clipPath>
        </defs>

        <ellipse cx="62" cy="116" rx="56" ry="6.5" fill={ref("shadow")} />
        <ellipse cx={DISC.x} cy={DISC.y + DISC.r} rx="16" ry="2.2" fill="#000000" opacity="0.35" />

        <g clipPath={`url(#${id}-disc)`}>
          <circle cx={DISC.x} cy={DISC.y} r={DISC.r} fill={ref("silver")} />
          <g mask={`url(#${id}-iris)`} opacity="0.5">
            {SHEEN.map(([d, color]) => (
              <path key={d} d={d} fill={color} />
            ))}
          </g>
          <circle cx={DISC.x} cy={DISC.y} r="15" fill="#eef1f5" opacity="0.55" />
          <circle cx={DISC.x} cy={DISC.y} r="11.5" fill={ref("hub")} />
          <circle
            cx={DISC.x}
            cy={DISC.y}
            r={DISC.r - 0.6}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.8"
            strokeWidth="0.8"
          />
        </g>
        <circle
          cx={DISC.x}
          cy={DISC.y}
          r={DISC.r}
          fill="none"
          stroke="#6b7480"
          strokeOpacity="0.7"
          strokeWidth="0.6"
        />
        <circle cx={DISC.x} cy={DISC.y} r="4.2" fill="none" stroke="#7d8692" strokeWidth="0.6" />

        <path d="M12.5 18L17.5 14H83L78 18Z" fill={ref("top")} />
        <path d="M78 18L83 14V106L78 110Z" fill={ref("side")} />
        <path d="M18 14.6H82.4" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.5" />

        <rect
          data-dock-target=""
          x="12"
          y="18"
          width="66"
          height="92"
          rx="2.5"
          fill={ref("front")}
          stroke="#000000"
          strokeWidth="0.6"
        />
        <rect x="12" y="18" width="5" height="92" rx="2" fill={ref("spine")} />
        <g stroke="#ffffff" strokeOpacity="0.08" strokeWidth="0.5">
          {SPINE_RIDGES.map((y) => (
            <path key={y} d={`M12.8 ${y}H16.2`} />
          ))}
        </g>

        <rect x="18" y="19" width="58" height="88" rx="1" fill={ref("art")} />
        {poster && (
          <image
            href={poster}
            x="18"
            y="19"
            width="58"
            height="88"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${id}-poster)`}
          />
        )}
        <rect x="18" y="19" width="58" height="8" fill="#050506" opacity="0.92" />
        <text
          x="47"
          y="25.4"
          textAnchor="middle"
          fill="#d7dce2"
          fontFamily='"Helvetica Neue", Helvetica, Arial, sans-serif'
          fontSize="6.2"
          fontStyle="italic"
          fontWeight="800"
          letterSpacing="0.6"
        >
          DVD
        </text>
        <path d="M18 27.2H76" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="0.4" />

        <circle cx="66" cy="96" r="7.6" fill="#000000" opacity="0.3" />
        <circle cx="66" cy="95.4" r="7.4" fill={ref("sticker")} />
        <text
          x="66"
          y="97.4"
          textAnchor="middle"
          fill="#6b3a00"
          fontFamily='"Helvetica Neue", Helvetica, Arial, sans-serif'
          fontSize="5"
          fontWeight="800"
          letterSpacing="0.2"
        >
          NEW
        </text>
        <ellipse cx="63.8" cy="91.8" rx="3" ry="1.6" fill="#ffffff" opacity="0.6" />

        <path d="M18 19H56L18 72Z" fill={ref("glare")} />
        <rect
          x="18"
          y="19"
          width="58"
          height="88"
          rx="1"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.18"
          strokeWidth="0.6"
        />
        <path
          d="M14 19.2Q14 18.6 15 18.6H76.5"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="0.6"
          fill="none"
        />
      </svg>
    </span>
  );
}

function ring(cx: number, cy: number, outer: number, inner: number): string {
  return `M${cx - outer} ${cy}a${outer} ${outer} 0 1 0 ${outer * 2} 0a${outer} ${outer} 0 1 0 ${-outer * 2} 0ZM${cx - inner} ${cy}a${inner} ${inner} 0 1 0 ${inner * 2} 0a${inner} ${inner} 0 1 0 ${-inner * 2} 0Z`;
}

function fan(from: number, colors: readonly string[]): (readonly [string, string])[] {
  const width = 5;
  return colors.map((color, index) => {
    const start = ((from + index * width) * Math.PI) / 180;
    const end = ((from + (index + 1) * width) * Math.PI) / 180;
    const point = (angle: number) =>
      `${round(DISC.x + DISC.r * Math.cos(angle))} ${round(DISC.y + DISC.r * Math.sin(angle))}`;
    return [`M${DISC.x} ${DISC.y}L${point(start)}A${DISC.r} ${DISC.r} 0 0 1 ${point(end)}Z`, color];
  });
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

const DISC = { x: 93, y: 76, r: 32 } as const;

const RAINBOW = ["#ff5a7a", "#ffb84d", "#fff25c", "#6dff9b", "#53d8ff", "#7b8cff", "#d977ff"];

const SHEEN = [...fan(-62, [...RAINBOW, ...RAINBOW]), ...fan(118, [...RAINBOW, ...RAINBOW])];

const SPINE_RIDGES = Array.from({ length: 22 }, (_, index) => 24 + index * 3.8);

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
