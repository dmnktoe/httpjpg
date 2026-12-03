import { useId } from "react";
import { css } from "styled-system/css";

import { SceneFaces } from "@/components/ui/scene-faces";

import { buildRecordCrate, type CratePanel } from "./record-crate-model";

export interface RecordCrateMiniatureProps {
  cover?: string | null;
}

interface PlanksProps {
  id: string;
  panel: CratePanel;
}

export function RecordCrateMiniature({ cover }: RecordCrateMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const [back, middle, disc, front] = CRATE.sleeves;

  return (
    <span data-record-crate-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.55" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-cream`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbf6ea" />
            <stop offset="1" stopColor="#d9cfb8" />
          </linearGradient>
          <linearGradient id={`${id}-black`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#45484f" />
            <stop offset="1" stopColor="#111214" />
          </linearGradient>
          <linearGradient id={`${id}-blue`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5fa8e8" />
            <stop offset="1" stopColor="#1f4f9a" />
          </linearGradient>
          <linearGradient id={`${id}-art`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f72585" />
            <stop offset="1" stopColor="#7209b7" />
          </linearGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="0.32" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.2" />
          </linearGradient>
          <radialGradient id={`${id}-vinyl`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#3d4046" />
            <stop offset="0.6" stopColor="#151619" />
            <stop offset="1" stopColor="#050506" />
          </radialGradient>
          <radialGradient id={`${id}-label`} cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ffd36b" />
            <stop offset="1" stopColor="#e0702a" />
          </radialGradient>
          <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff1b8" />
            <stop offset="0.45" stopColor="#d6a83e" />
            <stop offset="1" stopColor="#8a6217" />
          </linearGradient>
          <linearGradient id={`${id}-hole`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#120903" />
            <stop offset="1" stopColor="#3d2410" />
          </linearGradient>
          {PANELS.map((name) => {
            const panel = name === "front" ? CRATE.front : CRATE.side;
            return (
              <linearGradient key={name} id={`${id}-${name}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={panel.light} />
                <stop offset="1" stopColor={panel.dark} />
              </linearGradient>
            );
          })}
          {CRATE.inside.map((panel, index) => (
            <linearGradient
              key={panel.matrix}
              id={`${id}-inside-${index}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0" stopColor={panel.light} />
              <stop offset="1" stopColor={panel.dark} />
            </linearGradient>
          ))}
          <clipPath id={`${id}-cover`}>
            <rect width={front.size} height={front.size} rx="0.8" />
          </clipPath>
        </defs>

        <ellipse
          cx={CRATE.shadow.cx}
          cy={CRATE.shadow.cy}
          rx={CRATE.shadow.rx}
          ry={CRATE.shadow.ry}
          fill={ref("shadow")}
        />

        {CRATE.inside.map((panel, index) => (
          <g key={panel.matrix} transform={panel.matrix}>
            <rect width={panel.width} height={panel.height} fill={ref(`inside-${index}`)} />
            <path
              d={`M0 ${SEAM}H${panel.width}`}
              stroke="#1c0f05"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
          </g>
        ))}
        <SceneFaces id={`${id}-rim-behind`} faces={CRATE.rimsBehind} />

        <g data-sleeve="back">
          <SceneFaces id={`${id}-back-edge`} faces={back.edges} />
          <g transform={back.matrix}>
            <rect width={back.size} height={back.size} rx="0.8" fill={ref("cream")} />
            <rect y="9" width={back.size} height="7" fill="#d1392d" opacity="0.9" />
            <rect width={back.size} height={back.size} rx="0.8" fill={ref("sheen")} />
          </g>
        </g>
        <g data-sleeve="middle">
          <SceneFaces id={`${id}-middle-edge`} faces={middle.edges} />
          <g transform={middle.matrix}>
            <rect width={middle.size} height={middle.size} rx="0.8" fill={ref("blue")} />
            <circle
              cx={middle.size / 2}
              cy={middle.size / 2}
              r="15"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.35"
              strokeWidth="5"
            />
            <rect width={middle.size} height={middle.size} rx="0.8" fill={ref("sheen")} />
          </g>
        </g>
        <g data-sleeve="disc">
          <SceneFaces id={`${id}-disc-edge`} faces={disc.edges} />
          <g transform={disc.matrix}>
            <circle cx={DISC.cx} cy={DISC.cy} r={DISC.r} fill={ref("vinyl")} />
            <g fill="none" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="0.6">
              {GROOVES.map((radius) => (
                <circle key={radius} cx={DISC.cx} cy={DISC.cy} r={radius} />
              ))}
            </g>
            <path
              d={GLINT}
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.32"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx={DISC.cx} cy={DISC.cy} r="9" fill={ref("label")} />
            <circle cx={DISC.cx} cy={DISC.cy} r="1.4" fill="#1a1a1a" />
            <rect width={disc.size} height={disc.size} rx="0.8" fill={ref("black")} />
            <circle
              cx={disc.size / 2}
              cy={disc.size / 2}
              r="20"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.1"
              strokeWidth="1.4"
            />
            <rect width={disc.size} height={disc.size} rx="0.8" fill={ref("sheen")} />
          </g>
        </g>
        <g data-sleeve="front" data-dock-target="">
          <SceneFaces id={`${id}-front-edge`} faces={front.edges} />
          <g transform={front.matrix}>
            <rect width={front.size} height={front.size} rx="0.8" fill={ref("art")} />
            {cover && (
              <image
                href={cover}
                width={front.size}
                height={front.size}
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#${id}-cover)`}
              />
            )}
            <rect width={front.size} height={front.size} rx="0.8" fill={ref("sheen")} />
            <rect
              width={front.size}
              height={front.size}
              rx="0.8"
              fill="none"
              stroke="#000000"
              strokeOpacity="0.4"
              strokeWidth="0.6"
            />
            <path
              d={`M0.6 0.5H${front.size - 0.6}`}
              stroke="#ffffff"
              strokeOpacity="0.75"
              strokeWidth="0.7"
            />
          </g>
        </g>

        <g transform={CRATE.front.matrix}>
          <Planks id={`${id}-front`} panel={CRATE.front} />
          <rect
            x={CRATE.front.width / 2 - 11}
            y="4.2"
            width="22"
            height="8.6"
            rx="1.2"
            fill={ref("brass")}
            stroke="#5e3f0c"
            strokeWidth="0.5"
          />
          <rect
            x={CRATE.front.width / 2 - 9}
            y="5.6"
            width="18"
            height="5.8"
            rx="0.4"
            fill="#fbf7ec"
          />
          <path
            d={`M${CRATE.front.width / 2 - 7} 7.6H${CRATE.front.width / 2 + 5}M${CRATE.front.width / 2 - 7} 9.6H${CRATE.front.width / 2 + 2}`}
            stroke="#8a7f6c"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          {[CRATE.front.width / 2 - 10, CRATE.front.width / 2 + 10].map((x) => (
            <circle key={x} cx={x} cy="8.5" r="0.7" fill="#5e3f0c" />
          ))}
        </g>
        <g transform={CRATE.side.matrix}>
          <Planks id={`${id}-side`} panel={CRATE.side} />
          <rect
            x={CRATE.side.width / 2 - 9}
            y="3.6"
            width="18"
            height="6.4"
            rx="3.2"
            fill={ref("hole")}
          />
          <path
            d={`M${CRATE.side.width / 2 - 6.4} 9.9H${CRATE.side.width / 2 + 6.4}`}
            stroke="#ffe1b5"
            strokeOpacity="0.85"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        </g>
        <SceneFaces id={`${id}-rim-ahead`} faces={CRATE.rimsAhead} />
      </svg>
    </span>
  );
}

function Planks({ id, panel }: PlanksProps) {
  const lower = panel.height - SEAM - 0.8;
  return (
    <>
      <rect width={panel.width} height={panel.height} fill="#2c1709" />
      <rect width={panel.width} height={SEAM - 0.4} rx="0.6" fill={`url(#${id})`} />
      <rect y={SEAM + 0.8} width={panel.width} height={lower} rx="0.6" fill={`url(#${id})`} />
      <g fill="none" stroke="#6b3d14" strokeLinecap="round" strokeWidth="0.55">
        {GRAIN.map(([y, wave, opacity]) => (
          <path
            key={y}
            d={`M1.5 ${y}C${panel.width * 0.3} ${y - wave} ${panel.width * 0.6} ${y + wave} ${panel.width - 1.5} ${y}`}
            strokeOpacity={opacity}
          />
        ))}
      </g>
      <path
        d={`M0.4 0.5H${panel.width - 0.4}M0.4 ${SEAM + 1.3}H${panel.width - 0.4}`}
        stroke="#ffe1b5"
        strokeOpacity="0.7"
        strokeWidth="0.6"
      />
      {NAILS.map(([at, y]) => (
        <circle
          key={`${at}-${y}`}
          cx={at < 0 ? panel.width + at : at}
          cy={y}
          r="0.9"
          fill="#4a3b2c"
        />
      ))}
    </>
  );
}

const CRATE = buildRecordCrate();

const PANELS = ["front", "side"] as const;

const SEAM = 13.4;

const DISC = { cx: 37, cy: 1, r: 24 } as const;

const GLINT = `M${DISC.cx - 17.3} ${DISC.cy - 10}A20 20 0 0 1 ${DISC.cx - 6.8} ${DISC.cy - 18.8}`;

const GROOVES = [12, 14.5, 17, 19.5, 22];

const GRAIN: readonly (readonly [number, number, number])[] = [
  [3.4, 0.6, 0.28],
  [7.6, -0.8, 0.2],
  [11, 0.5, 0.24],
  [17.6, -0.6, 0.26],
  [21.8, 0.9, 0.2],
  [25.4, -0.5, 0.24],
];

const NAILS: readonly (readonly [number, number])[] = [
  [3, 6.6],
  [-3, 6.6],
  [3, 20.8],
  [-3, 20.8],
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
