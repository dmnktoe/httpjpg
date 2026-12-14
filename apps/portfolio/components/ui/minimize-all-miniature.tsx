import { useId } from "react";
import { css } from "styled-system/css";

import { SceneFaces } from "@/components/ui/scene-faces";

import {
  buildMinimizeAll,
  PANE_BAR,
  PANE_BODY,
  PANE_WIDTH,
  type PaneKind,
  type PouringPane,
} from "./minimize-all-model";

interface PaneProps {
  id: string;
  index: number;
  pane: PouringPane;
}

interface ContentProps {
  kind: PaneKind;
}

export function MinimizeAllMiniature() {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const [slotX, slotY] = MODEL.slot;

  return (
    <span data-minimize-all-miniature="" className={FRAME_CLASS}>
      <style>{TWINKLE_CSS}</style>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6f6f6" />
            <stop offset="0.5" stopColor="#dcdcdc" />
            <stop offset="1" stopColor="#b9b9b9" />
          </linearGradient>
          <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#eef1f5" />
          </linearGradient>
          <linearGradient id={`${id}-photo`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff9a5a" />
            <stop offset="0.5" stopColor="#f72585" />
            <stop offset="1" stopColor="#7209b7" />
          </linearGradient>
          <linearGradient id={`${id}-graph`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1c2a22" />
            <stop offset="1" stopColor="#06100b" />
          </linearGradient>
          <linearGradient
            id={`${id}-pour`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={PANE_BODY - 4}
            x2="0"
            y2={PANE_BODY + 40}
          >
            <stop offset="0" stopColor="#cfe6ff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#bcdcff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
            <stop offset="0.38" stopColor="#ffffff" stopOpacity="0.04" />
            <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#0b1b33" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={`${id}-shelf-gloss`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#7d8ba0" stopOpacity="0.35" />
          </linearGradient>
          <radialGradient id={`${id}-landing`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="0.5" stopColor="#bfe2ff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#bfe2ff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-bezel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.3" stopColor="#9aa3ad" />
            <stop offset="0.52" stopColor="#f6f8fa" />
            <stop offset="0.76" stopColor="#6f7882" />
            <stop offset="1" stopColor="#dfe3e7" />
          </linearGradient>
          <radialGradient id={`${id}-gel`} cx="0.5" cy="0.78" r="0.85">
            <stop offset="0" stopColor="#fff2a6" />
            <stop offset="0.38" stopColor="#ffc21f" />
            <stop offset="0.75" stopColor="#e89400" />
            <stop offset="1" stopColor="#a45c00" />
          </radialGradient>
          <linearGradient id={`${id}-gel-gloss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.08" />
          </linearGradient>
          {MODEL.panes.map((pane, index) => (
            <clipPath key={pane.kind} id={`${id}-pane-${index}`}>
              <path d={pane.shape} />
            </clipPath>
          ))}
        </defs>

        <ellipse
          cx={MODEL.shadow.cx}
          cy={MODEL.shadow.cy}
          rx={MODEL.shadow.rx}
          ry={MODEL.shadow.ry}
          fill={ref("shadow")}
        />

        <SceneFaces id={`${id}-side`} faces={MODEL.shelfSides} />
        <SceneFaces id={`${id}-top`} faces={[MODEL.shelfTop]} />
        <path d={MODEL.shelfTop.d} fill={ref("shelf-gloss")} />
        <path
          d={MODEL.shelfTop.d}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.9"
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
        <ellipse cx={slotX} cy={slotY} rx="13" ry="4.4" fill={ref("landing")} />

        {MODEL.panes.map((pane, index) => (
          <Pane key={pane.kind} id={id} index={index} pane={pane} />
        ))}

        {SPARKS.map(([dx, dy, size]) => (
          <path
            key={`${dx}:${dy}`}
            data-minimize-all-spark=""
            d={spark(slotX + dx, slotY + dy, size)}
            fill="#ffffff"
            stroke="#5aa6ee"
            strokeWidth="0.5"
          />
        ))}

        <g data-minimize-all-button="">
          <ellipse
            cx={BUTTON_X}
            cy={BUTTON_Y + 17}
            rx="13"
            ry="2.6"
            fill="#000000"
            opacity="0.22"
          />
          <circle
            cx={BUTTON_X}
            cy={BUTTON_Y}
            r="17"
            fill={ref("bezel")}
            stroke="#4b525a"
            strokeWidth="0.6"
          />
          <circle cx={BUTTON_X} cy={BUTTON_Y} r="14.2" fill="#8a4c00" />
          <circle cx={BUTTON_X} cy={BUTTON_Y} r="13.6" fill={ref("gel")} />
          <path
            d={`M${BUTTON_X - 7} ${BUTTON_Y + 1.1}H${BUTTON_X + 7}`}
            stroke="#fff3bf"
            strokeOpacity="0.75"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d={`M${BUTTON_X - 7} ${BUTTON_Y}H${BUTTON_X + 7}`}
            stroke="#7a4300"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <ellipse cx={BUTTON_X} cy={BUTTON_Y - 7.2} rx="9.4" ry="5.2" fill={ref("gel-gloss")} />
          <path
            d={`M${BUTTON_X - 9.5} ${BUTTON_Y + 8.4}A12.6 12.6 0 0 0 ${BUTTON_X + 9.5} ${BUTTON_Y + 8.4}`}
            fill="none"
            stroke="#fff6c4"
            strokeOpacity="0.7"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </span>
  );
}

function Pane({ id, index, pane }: PaneProps) {
  const neckY = pane.neck[1];
  return (
    <g data-minimize-all-pane={pane.kind}>
      <g transform={pane.edge}>
        <path
          d={pane.shape}
          fill="#8d97a3"
          stroke="#4d5661"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      </g>
      <g transform={pane.matrix}>
        <path d={pane.shape} fill={`url(#${id}-${pane.kind})`} />
        <g clipPath={`url(#${id}-pane-${index})`}>
          <Content kind={pane.kind} />
          <rect
            y={PANE_BODY - 4}
            width={PANE_WIDTH + 20}
            height={neckY}
            fill={`url(#${id}-pour)`}
          />
          {pane.streaks.map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.75"
              strokeWidth="0.9"
            />
          ))}
          <rect width={PANE_WIDTH} height={PANE_BAR} fill={`url(#${id}-bar)`} />
          <path d={`M0 ${PANE_BAR}H${PANE_WIDTH}`} stroke="#7f8790" strokeWidth="0.7" />
          <path d={`M1 0.8H${PANE_WIDTH - 1}`} stroke="#ffffff" strokeWidth="0.9" />
          {LIGHTS.map(([cx, fill, rim]) => (
            <circle
              key={fill}
              cx={cx}
              cy={PANE_BAR / 2}
              r="2.1"
              fill={fill}
              stroke={rim}
              strokeWidth="0.5"
            />
          ))}
          <path d={pane.shape} fill={`url(#${id}-gloss)`} />
        </g>
        <path
          d={pane.shape}
          fill="none"
          stroke="#4d5661"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function Content({ kind }: ContentProps) {
  if (kind === "graph") {
    return (
      <g fill="#3fe06a">
        {BARS.map(([x, height]) => (
          <rect key={x} x={x} y={PANE_BODY - 2 - height} width="3.4" height={height} rx="0.6" />
        ))}
      </g>
    );
  }
  if (kind === "photo") {
    return (
      <>
        <circle cx="40" cy="19" r="5.5" fill="#fff3b0" opacity="0.95" />
        <path d="M0 32L14 21L24 28L36 23L56 32Z" fill="#3a0a5e" opacity="0.45" />
      </>
    );
  }
  return (
    <g stroke="#aab3be" strokeWidth="1.8" strokeLinecap="round">
      <rect x="5" y="13.5" width="15" height="14" rx="1.2" fill="#5b9dd9" stroke="none" />
      <path d="M24 15.5H50" />
      <path d="M24 20.5H45" />
      <path d="M24 25.5H48" />
    </g>
  );
}

function spark(x: number, y: number, r: number): string {
  return `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
}

const MODEL = buildMinimizeAll();

const BUTTON_X = 103;
const BUTTON_Y = 93;

const LIGHTS: readonly (readonly [number, string, string])[] = [
  [5.6, "#ff5f57", "#c7382f"],
  [11.6, "#ffbd2e", "#c98a12"],
  [17.6, "#28c940", "#17892a"],
];

const BARS: readonly (readonly [number, number])[] = [
  [5, 6],
  [10, 11],
  [15, 8],
  [20, 15],
  [25, 10],
  [30, 17],
  [35, 12],
  [40, 7],
  [45, 13],
];

const SPARKS: readonly (readonly [number, number, number])[] = [
  [-15, -7, 4.2],
  [13, -11, 3],
];

const TWINKLE_CSS = `
  @keyframes minimize-all-twinkle {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.25; transform: scale(0.55) rotate(45deg); }
  }
  [data-minimize-all-spark] {
    transform-box: fill-box;
    transform-origin: center;
    animation: minimize-all-twinkle 2.4s ease-in-out infinite;
  }
  [data-minimize-all-spark] + [data-minimize-all-spark] { animation-delay: -1.1s; }
  @media (prefers-reduced-motion: reduce) {
    [data-minimize-all-spark] { animation: none; }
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
