import { useId } from "react";
import { css } from "styled-system/css";

export interface SchalkeMiniatureProps {
  matchday?: boolean;
  live?: boolean;
}

export function SchalkeMiniature({ matchday = false, live = false }: SchalkeMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const leather = `${id}-leather`;
  const clip = `${id}-clip`;
  const mood = live ? "live" : matchday ? "matchday" : undefined;

  return (
    <span data-schalke-miniature="" data-mood={mood} className={FRAME_CLASS}>
      <style>{WIGGLE_CSS}</style>
      <svg data-dock-target="" viewBox="0 0 40 40" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={leather} cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#e6e9ee" />
            <stop offset="1" stopColor="#8d96a3" />
          </radialGradient>
          <clipPath id={clip}>
            <circle cx={CENTER.x} cy={CENTER.y} r={RADIUS} />
          </clipPath>
        </defs>
        <ellipse cx="20" cy="37.2" rx="11" ry="1.6" fill="rgba(0, 0, 0, 0.28)" />
        <g data-schalke-ball="">
          <circle cx={CENTER.x} cy={CENTER.y} r={RADIUS} fill={`url(#${leather})`} />
          <g clipPath={`url(#${clip})`}>
            {SEAMS.map((seam) => (
              <line
                key={seam.join()}
                x1={seam[0]}
                y1={seam[1]}
                x2={seam[2]}
                y2={seam[3]}
                stroke="#4b525c"
                strokeWidth="0.7"
              />
            ))}
            <polygon points={CENTRE_PATCH} fill="#16181c" />
            {EDGE_PATCHES.map((points) => (
              <polygon key={points} points={points} fill="#16181c" />
            ))}
          </g>
          <circle
            cx={CENTER.x}
            cy={CENTER.y}
            r={RADIUS}
            fill="none"
            stroke="rgba(0, 0, 0, 0.45)"
            strokeWidth="0.8"
          />
          <ellipse cx="14.5" cy="13" rx="6.5" ry="3.6" fill="#ffffff" opacity="0.55" />
        </g>
      </svg>
    </span>
  );
}

const CENTER = { x: 20, y: 20.5 };
const RADIUS = 15;

function pentagon(cx: number, cy: number, radius: number, turn: number): string {
  return Array.from({ length: 5 }, (_, corner) => {
    const angle = ((turn + corner * 72) * Math.PI) / 180;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");
}

function polar(radius: number, degrees: number): [number, number] {
  const angle = (degrees * Math.PI) / 180;
  return [CENTER.x + radius * Math.cos(angle), CENTER.y + radius * Math.sin(angle)];
}

const CENTRE_PATCH = pentagon(CENTER.x, CENTER.y, 5.2, -90);

const SEAMS = [-90, -18, 54, 126, 198].map((degrees) => [
  ...polar(5.2, degrees),
  ...polar(10.6, degrees),
]);

const EDGE_PATCHES = [-90, -18, 54, 126, 198].map((degrees) => {
  const [x, y] = polar(14.9, degrees);
  return pentagon(x, y, 4.6, degrees + 180);
});

const WIGGLE_CSS = `
  @keyframes schalke-wiggle {
    0%, 100% { transform: rotate(0deg); }
    20% { transform: rotate(-14deg); }
    40% { transform: rotate(11deg); }
    60% { transform: rotate(-7deg); }
    80% { transform: rotate(4deg); }
  }
  @keyframes schalke-bounce {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    30% { transform: translateY(-3px) rotate(-12deg); }
    60% { transform: translateY(0) rotate(10deg); }
  }
  [data-schalke-ball] { transform-box: fill-box; transform-origin: 50% 100%; }
  [data-schalke-miniature][data-mood="matchday"] [data-schalke-ball] {
    animation: schalke-wiggle 1.6s ease-in-out infinite;
  }
  [data-schalke-miniature][data-mood="live"] [data-schalke-ball] {
    animation: schalke-bounce 0.7s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-schalke-miniature] [data-schalke-ball] { animation: none; }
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
  w: "2.375rem",
  h: "2.375rem",
  filter: "drop-shadow(0 0.0625rem 0.0625rem rgba(0, 0, 0, 0.3))",
  overflow: "visible",
});
