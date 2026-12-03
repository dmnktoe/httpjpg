import { useId } from "react";
import { css } from "styled-system/css";

import { buildCrt, type CrtFace } from "./nostalgia-crt";
import { NOSTALGIA_ICONS } from "./nostalgia-icons";

interface FacesProps {
  id: string;
  faces: CrtFace[];
}

export function NostalgiaMiniature() {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <span data-nostalgia-miniature="" className={FRAME_CLASS}>
      <style>{CHANNEL_CSS}</style>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-foot`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-bezel`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbfaf6" />
            <stop offset="0.55" stopColor="#ecebe5" />
            <stop offset="1" stopColor="#d3d1ca" />
          </linearGradient>
          <radialGradient id={`${id}-bezel-sheen`} cx="0.22" cy="0.08" r="0.9">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-bezel-edge`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id={`${id}-reflection`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id={`${id}-recess`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6f7270" />
            <stop offset="0.5" stopColor="#b9bab5" />
            <stop offset="1" stopColor="#fdfcf8" />
          </linearGradient>
          <radialGradient id={`${id}-vignette`} cx="0.5" cy="0.5" r="0.62">
            <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.65" />
          </radialGradient>
          <linearGradient id={`${id}-glare`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.02" />
          </linearGradient>
          <radialGradient id={`${id}-bloom`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.7" stopColor="#9fd8ff" stopOpacity="0" />
            <stop offset="1" stopColor="#9fd8ff" stopOpacity="0.14" />
          </radialGradient>
          <radialGradient id={`${id}-lamp`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#e2ffe0" />
            <stop offset="0.55" stopColor="#3fdc5c" />
            <stop offset="1" stopColor="#167a2c" />
          </radialGradient>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#5dff8f" stopOpacity="0.7" />
            <stop offset="1" stopColor="#5dff8f" stopOpacity="0" />
          </radialGradient>
          <pattern id={`${id}-scan`} width="4" height="1.5" patternUnits="userSpaceOnUse">
            <rect width="4" height="0.65" fill="#000000" opacity="0.14" />
          </pattern>
          <linearGradient id={`${id}-disk`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6a9cf0" />
            <stop offset="0.45" stopColor="#2a5cb8" />
            <stop offset="1" stopColor="#102e6e" />
          </linearGradient>
          <linearGradient id={`${id}-track`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#123068" />
            <stop offset="1" stopColor="#1f4a9c" />
          </linearGradient>
          <linearGradient id={`${id}-shutter`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8f979f" />
            <stop offset="0.3" stopColor="#f4f6f8" />
            <stop offset="0.6" stopColor="#b5bcc3" />
            <stop offset="0.85" stopColor="#eef1f3" />
            <stop offset="1" stopColor="#7f878f" />
          </linearGradient>
          <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-tube`}>
            <path d={TUBE} />
          </clipPath>
        </defs>

        <ellipse
          cx={CRT.shadow.cx}
          cy={CRT.shadow.cy}
          rx={CRT.shadow.rx}
          ry={CRT.shadow.ry}
          fill={ref("shadow")}
        />
        <Faces id={`${id}-foot`} faces={CRT.foot} />
        <Faces id={`${id}-foot-top`} faces={[CRT.footTop]} />
        <path d={CRT.footTop.d} fill={ref("foot")} />
        <Faces id={`${id}-neck`} faces={CRT.neck} />
        <path
          d={CRT.seams[1]}
          fill="none"
          stroke="#000000"
          strokeOpacity="0.22"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <Faces id={`${id}-housing`} faces={CRT.housing} />
        {CRT.vents.map(({ slot, lip }) => (
          <g key={slot} strokeLinecap="round">
            <path d={lip} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="0.9" />
            <path d={slot} stroke="#4a4d4b" strokeOpacity="0.85" strokeWidth="1" />
          </g>
        ))}
        <path
          d={CRT.seams[0]}
          fill="none"
          stroke="#000000"
          strokeOpacity="0.28"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <Faces id={`${id}-bezel`} faces={CRT.bezel} />

        <g transform={CRT.front}>
          <rect
            x="-41"
            y="-34"
            width="82"
            height="68"
            rx="7"
            fill={ref("bezel")}
            stroke="#8f918d"
            strokeWidth="0.6"
          />
          <rect x="-41" y="-34" width="82" height="68" rx="7" fill={ref("bezel-sheen")} />
          <rect
            x="-40.3"
            y="-33.3"
            width="80.6"
            height="66.6"
            rx="6.3"
            fill="none"
            stroke={ref("bezel-edge")}
            strokeWidth="1.3"
          />
          <rect x="-35.5" y="-29" width="71" height="51.5" rx="5.5" fill={ref("recess")} />
          <path data-dock-target="" d={TUBE} fill="#09110e" />
          <g clipPath={`url(#${id}-tube)`}>
            <g>
              {NOSTALGIA_ICONS.map((icon, index) => (
                <image
                  key={icon.url}
                  href={icon.url}
                  x="-33"
                  y="-27"
                  width="66"
                  height="47.5"
                  preserveAspectRatio="xMidYMid slice"
                  data-nostalgia-channel=""
                  style={{ animationDelay: `${index * CHANNEL_SECONDS}s` }}
                />
              ))}
            </g>
            <rect x="-33" y="-27" width="66" height="47.5" fill={ref("scan")} />
            <rect x="-33" y="-27" width="66" height="47.5" fill={ref("vignette")} />
            <rect x="-33" y="-27" width="66" height="47.5" fill={ref("bloom")} />
            <path d="M-33 -27H6L-22 20.5H-33Z" fill={ref("glare")} />
            <path d="M-33 -27H33V-9Q0 -3 -33 -9Z" fill={ref("reflection")} />
            <path
              d="M-28 -24.6Q0 -26.6 28 -24.6"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.6"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </g>
          <path d={TUBE} fill="none" stroke="#000000" strokeOpacity="0.6" strokeWidth="0.6" />
          <path d="M-34 23H34" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="0.7" />

          <circle cx="-31" cy="28.5" r="5" fill={ref("glow")} data-nostalgia-led="" />
          <circle cx="-31" cy="28.5" r="2.5" fill="#55595b" stroke="#a6a9a8" strokeWidth="0.5" />
          <circle cx="-31" cy="28.5" r="1.7" fill={ref("lamp")} />
          <ellipse cx="-31.5" cy="27.8" rx="0.8" ry="0.5" fill="#ffffff" opacity="0.85" />
          {[-24, -19.5, -15].map((x) => (
            <g key={x}>
              <rect x={x} y="27.2" width="3.2" height="2.4" rx="1.2" fill="#c3c4bf" />
              <rect
                x={x}
                y="27.2"
                width="3.2"
                height="2.4"
                rx="1.2"
                fill="none"
                stroke="#8c8e8a"
                strokeWidth="0.45"
              />
              <path
                d={`M${x + 0.7} 27.8H${x + 2.5}`}
                stroke="#ffffff"
                strokeWidth="0.45"
                strokeLinecap="round"
              />
            </g>
          ))}
          <text
            x="2"
            y="30"
            textAnchor="middle"
            fill="#b4b5b0"
            stroke="#ffffff"
            strokeOpacity="0.8"
            strokeWidth="0.3"
            paintOrder="stroke"
            fontFamily='"Helvetica Neue", Helvetica, Arial, sans-serif'
            fontSize="3.6"
            fontWeight="700"
            letterSpacing="0.6"
          >
            httpjpg
          </text>
        </g>

        <ellipse
          cx={CRT.floppyShadow.cx}
          cy={CRT.floppyShadow.cy}
          rx={CRT.floppyShadow.rx}
          ry={CRT.floppyShadow.ry}
          fill={ref("shadow")}
        />
        <Faces id={`${id}-floppy`} faces={CRT.floppy} />
        <g transform={CRT.floppyFront}>
          <path d={DISK} fill={ref("disk")} />
          <rect x="-11.5" y="-15.5" width="20" height="12.4" fill={ref("track")} />
          <rect x="-9.5" y="-15.5" width="16" height="11.6" fill={ref("shutter")} />
          <rect x="-2.8" y="-13.4" width="4.6" height="7" rx="0.4" fill="#1a2232" />
          <path d="M-9.5 -4.2H6.5" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.4" />
          <rect x="-11.6" y="-0.8" width="23.2" height="15" rx="0.8" fill="#f7f4ec" />
          <rect x="-11.6" y="-0.8" width="23.2" height="2.8" rx="0.8" fill="#e2543f" />
          <g stroke="#cbc5b8" strokeWidth="0.35">
            {[6.4, 9.2, 12].map((y) => (
              <path key={y} d={`M-10 ${y}H10`} />
            ))}
          </g>
          <path
            d="M-9 5.3Q-7.5 3 -6 5.2T-3 5.1Q-1.6 3.4 0 5.3T3.4 5Q5 3.6 6.6 5.2"
            fill="none"
            stroke="#1d3f8f"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
          <rect x="12.4" y="11.4" width="1.8" height="2.4" fill="#0c1c3f" />
          <rect x="-14.2" y="11.4" width="1.8" height="2.4" fill="#0c1c3f" />
          <path d="M-15 -15.5H6L-15 6Z" fill={ref("gloss")} />
          <path d={DISK} fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.45" />
          <path
            d="M-14.4 15V-14.9H11.7"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.7"
            strokeWidth="0.6"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </span>
  );
}

function Faces({ id, faces }: FacesProps) {
  return faces.map((face, index) => (
    <g key={face.d}>
      <linearGradient
        id={`${id}-${index}`}
        gradientUnits="userSpaceOnUse"
        x1={face.from[0]}
        y1={face.from[1]}
        x2={face.to[0]}
        y2={face.to[1]}
      >
        <stop offset="0" stopColor={face.near} />
        <stop offset="1" stopColor={face.far} />
      </linearGradient>
      <path
        d={face.d}
        fill={`url(#${id}-${index})`}
        stroke={`url(#${id}-${index})`}
        strokeWidth="0.35"
        strokeLinejoin="round"
      />
    </g>
  ));
}

const CRT = buildCrt();

const CHANNEL_SECONDS = 2.5;

const TUBE =
  "M-28 -27Q0 -28.6 28 -27Q32.6 -26.7 32.9 -22.4Q34 -3.2 32.9 16.1Q32.6 20.4 28 20.7Q0 22.3 -28 20.7Q-32.6 20.4 -32.9 16.1Q-34 -3.2 -32.9 -22.4Q-32.6 -26.7 -28 -27Z";

const DISK = "M-15 -15.5H12L15 -12.5V15.5H-15Z";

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
