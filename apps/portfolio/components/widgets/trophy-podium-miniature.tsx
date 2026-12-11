import { useId } from "react";
import { css } from "styled-system/css";

import { SceneFaces } from "@/components/ui/scene-faces";

import { buildTrophyPodium, type TrophyGrade } from "./trophy-podium-model";

export interface TrophyPodiumMiniatureProps {
  grade?: TrophyGrade | null;
  icon?: string | null;
}

interface HandleProps {
  d: string;
  deep: string;
  fill: string;
}

export function TrophyPodiumMiniature({ grade, icon }: TrophyPodiumMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const podium = PODIUMS[grade ?? "silver"];
  const { deep, mid, light } = podium.metal;
  const { medal } = podium;
  const half = medal.size / 2;

  return (
    <span data-trophy-podium-miniature="" data-grade={grade ?? undefined} className={FRAME_CLASS}>
      <svg viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.6" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={light} stopOpacity="0.55" />
            <stop offset="1" stopColor={light} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-inside`} cx="0.5" cy="0.15" r="0.9">
            <stop offset="0" stopColor={deep} />
            <stop offset="0.55" stopColor={mid} />
            <stop offset="1" stopColor={light} />
          </radialGradient>
          <linearGradient id={`${id}-handle`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.4" stopColor={light} />
            <stop offset="1" stopColor={deep} />
          </linearGradient>
          <linearGradient id={`${id}-plate`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.45" stopColor={light} />
            <stop offset="1" stopColor={mid} />
          </linearGradient>
          <linearGradient id={`${id}-bezel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor={light} />
            <stop offset="1" stopColor={deep} />
          </linearGradient>
          <linearGradient id={`${id}-enamel`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.02" />
          </linearGradient>
          <clipPath id={`${id}-well`}>
            <path d={medal.well} />
          </clipPath>
        </defs>

        <ellipse
          cx={podium.shadow.cx}
          cy={podium.shadow.cy}
          rx={podium.shadow.rx}
          ry={podium.shadow.ry}
          fill={ref("shadow")}
        />
        <SceneFaces id={`${id}-plinth`} faces={podium.plinth} />
        <path data-trophy-sheen="" d={podium.sheen} fill={ref("sheen")} />
        {podium.lips.map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.42"
            strokeWidth="0.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        <g transform={podium.plaque}>
          <rect x="-0.6" y="-0.6" width="25.2" height="9.2" rx="1.4" fill="#000000" opacity="0.5" />
          <rect width="24" height="8" rx="1.1" fill={ref("plate")} />
          <path
            d={ENGRAVING}
            stroke={deep}
            strokeOpacity="0.75"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <path
            d={ENGRAVING}
            transform="translate(0 0.6)"
            stroke="#ffffff"
            strokeOpacity="0.6"
            strokeWidth="0.4"
            strokeLinecap="round"
          />
          <circle cx="2" cy="4" r="0.7" fill={deep} />
          <circle cx="22" cy="4" r="0.7" fill={deep} />
        </g>

        <ellipse
          cx={podium.glow.cx}
          cy={podium.glow.cy}
          rx={podium.glow.rx}
          ry={podium.glow.ry}
          fill={ref("glow")}
        />
        <Handle d={podium.handleBehind} deep={deep} fill={ref("handle")} />
        <SceneFaces id={`${id}-cup`} faces={podium.cup} />
        <path d={podium.rim} fill={light} stroke={deep} strokeOpacity="0.5" strokeWidth="0.4" />
        <path d={podium.inside} fill={ref("inside")} />
        <Handle d={podium.handleAhead} deep={deep} fill={ref("handle")} />
        <path
          d={podium.handleAhead}
          transform="translate(-0.5 -0.6)"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.85"
          strokeWidth="0.6"
          strokeLinecap="round"
        />

        <g data-dock-target="">
          <path d={medal.bezel} transform="translate(0.4 0.6)" fill="#000000" opacity="0.35" />
          <path d={medal.bezel} fill={ref("bezel")} />
          <path d={medal.well} fill="#15161a" />
          {icon && (
            <g clipPath={`url(#${id}-well)`}>
              <image
                href={icon}
                x={-half}
                y={-half}
                width={medal.size}
                height={medal.size}
                transform={medal.matrix}
                preserveAspectRatio="xMidYMid slice"
                className={PIXEL_CLASS}
              />
            </g>
          )}
          <path d={medal.gloss} fill={ref("enamel")} />
          <path
            d={medal.well}
            fill="none"
            stroke="#000000"
            strokeOpacity="0.45"
            strokeWidth="0.4"
          />
        </g>

        {podium.sparkles.map(([x, y, size]) => (
          <path
            key={`${x}-${y}`}
            d={sparkle(x, y, size)}
            fill="#ffffff"
            className={SPARKLE_CLASS}
          />
        ))}
      </svg>
    </span>
  );
}

function Handle({ d, deep, fill }: HandleProps) {
  return (
    <>
      <path
        d={d}
        fill="none"
        stroke={deep}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        fill="none"
        stroke={fill}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

function sparkle(x: number, y: number, size: number): string {
  return `M${x} ${y - size}Q${x} ${y} ${x + size} ${y}Q${x} ${y} ${x} ${y + size}Q${x} ${y} ${x - size} ${y}Q${x} ${y} ${x} ${y - size}Z`;
}

const PODIUMS = {
  platinum: buildTrophyPodium("platinum"),
  gold: buildTrophyPodium("gold"),
  silver: buildTrophyPodium("silver"),
  bronze: buildTrophyPodium("bronze"),
};

const ENGRAVING = "M4 3H20M6.5 5.4H17.5";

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
  filter: "drop-shadow(0 0.125rem 0.1875rem rgba(0, 0, 0, 0.4))",
  overflow: "visible",
});

const PIXEL_CLASS = css({ imageRendering: "pixelated" });

const SPARKLE_CLASS = css({ filter: "drop-shadow(0 0 0.09375rem rgba(170, 210, 255, 0.95))" });
