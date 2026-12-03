import { useId } from "react";
import { css } from "styled-system/css";

export interface SchalkeMiniatureProps {
  matchday?: boolean;
  live?: boolean;
}

export function SchalkeMiniature({ matchday = false, live = false }: SchalkeMiniatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const mood = live ? "live" : matchday ? "matchday" : undefined;

  return (
    <span data-schalke-miniature="" data-mood={mood} className={FRAME_CLASS}>
      <style>{WIGGLE_CSS}</style>
      <svg data-dock-target="" viewBox="0 0 128 128" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-leather`} cx="0.36" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#f1f3f6" />
            <stop offset="1" stopColor="#d9dee5" />
          </radialGradient>
          <linearGradient id={`${id}-patch`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f78e0" />
            <stop offset="1" stopColor="#0b3f93" />
          </linearGradient>
          <radialGradient id={`${id}-shade`} cx="0.37" cy="0.3" r="0.78">
            <stop offset="0" stopColor="#000000" stopOpacity="0" />
            <stop offset="0.48" stopColor="#000000" stopOpacity="0.05" />
            <stop offset="0.8" stopColor="#0a1a33" stopOpacity="0.32" />
            <stop offset="1" stopColor="#06101f" stopOpacity="0.66" />
          </radialGradient>
          <linearGradient id={`${id}-bounce`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.6" stopColor="#7fb0ff" stopOpacity="0" />
            <stop offset="1" stopColor="#7fb0ff" stopOpacity="0.38" />
          </linearGradient>
          <radialGradient id={`${id}-gloss`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-sphere`}>
            <circle cx={CX} cy={CY} r={RADIUS} />
          </clipPath>
        </defs>

        <ellipse data-schalke-shadow="" cx={CX} cy="110" rx="40" ry="6" fill={ref("shadow")} />
        <g data-schalke-ball="">
          <circle cx={CX} cy={CY} r={RADIUS} fill={ref("leather")} />
          <g clipPath={`url(#${id}-sphere)`}>
            {BALL.patches.map((patch) => (
              <path key={patch} d={patch} fill={ref("patch")} />
            ))}
            <path
              d={BALL.seams}
              fill="none"
              stroke="#0b1d38"
              strokeOpacity="0.2"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={BALL.seams}
              fill="none"
              stroke="#56606e"
              strokeOpacity="0.85"
              strokeWidth="0.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={CX} cy={CY} r={RADIUS} fill={ref("shade")} />
            <rect x={CX - RADIUS} y={CY} width={RADIUS * 2} height={RADIUS} fill={ref("bounce")} />
            <ellipse
              cx={CX - 15}
              cy={CY - 22}
              rx="21"
              ry="13"
              fill={ref("gloss")}
              transform={`rotate(-28 ${CX - 15} ${CY - 22})`}
            />
            <ellipse cx={CX - 19} cy={CY - 26} rx="4.2" ry="2.6" fill="#ffffff" opacity="0.9" />
          </g>
          <circle
            cx={CX}
            cy={CY}
            r={RADIUS}
            fill="none"
            stroke="#0b1d38"
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />
          <path
            d={`M${CX - 30} ${CY + 34}A${RADIUS - 1.6} ${RADIUS - 1.6} 0 0 0 ${CX + 34} ${CY + 30}`}
            fill="none"
            stroke="#cfe0ff"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </span>
  );
}

type Vector = readonly [number, number, number];

function buildBall(): { patches: string[]; seams: string } {
  const phi = (1 + Math.sqrt(5)) / 2;
  const corners: Vector[] = [];
  for (const a of [-1, 1]) {
    for (const b of [-phi, phi]) {
      corners.push([0, a, b], [a, b, 0], [b, 0, a]);
    }
  }
  const neighbours = corners.map((corner) =>
    corners.filter((other) => Math.abs(distance(corner, other) - 2) < 1e-6),
  );

  const patches = corners.flatMap((corner, index) => {
    const ring = sortAround(
      corner,
      neighbours[index].map((other) => lerp(corner, other, 1 / 3)),
    );
    const outline = ring.flatMap((point, at) => arcPoints(point, ring[(at + 1) % ring.length]));
    if (outline.every(([, , z]) => z <= 0)) {
      return [];
    }
    return [`${outline.map((point, at) => `${at ? "L" : "M"}${project(onRim(point))}`).join("")}Z`];
  });

  const seams: string[] = [];
  corners.forEach((corner, index) => {
    for (const other of neighbours[index]) {
      if (corners.indexOf(other) < index) {
        continue;
      }
      seams.push(visibleRun(arcPoints(lerp(corner, other, 1 / 3), lerp(corner, other, 2 / 3))));
    }
    const ring = sortAround(
      corner,
      neighbours[index].map((other) => lerp(corner, other, 1 / 3)),
    );
    ring.forEach((point, at) => {
      seams.push(visibleRun(arcPoints(point, ring[(at + 1) % ring.length])));
    });
  });

  return { patches, seams: seams.join("") };
}

function arcPoints(from: Vector, to: Vector): Vector[] {
  return Array.from({ length: ARC_STEPS + 1 }, (_, step) =>
    turn(normalize(lerp(from, to, step / ARC_STEPS))),
  );
}

function visibleRun(points: Vector[]): string {
  let path = "";
  let drawing = false;
  for (const point of points) {
    if (point[2] <= 0.02) {
      drawing = false;
      continue;
    }
    path += `${drawing ? "L" : "M"}${project(point)}`;
    drawing = true;
  }
  return path;
}

function sortAround(center: Vector, points: Vector[]): Vector[] {
  const axis = normalize(center);
  const helper: Vector = Math.abs(axis[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = normalize(cross(axis, helper));
  const w = cross(axis, u);
  return [...points].sort((a, b) => angleOn(a, center, u, w) - angleOn(b, center, u, w));
}

function angleOn(point: Vector, center: Vector, u: Vector, w: Vector): number {
  const offset = subtract(point, center);
  return Math.atan2(dot(offset, w), dot(offset, u));
}

function turn([x, y, z]: Vector): Vector {
  const [a, b, c] = TILT.map((degrees) => (degrees * Math.PI) / 180);
  const x1 = x * Math.cos(c) - y * Math.sin(c);
  const y1 = x * Math.sin(c) + y * Math.cos(c);
  const y2 = y1 * Math.cos(a) - z * Math.sin(a);
  const z2 = y1 * Math.sin(a) + z * Math.cos(a);
  const x3 = x1 * Math.cos(b) + z2 * Math.sin(b);
  const z3 = -x1 * Math.sin(b) + z2 * Math.cos(b);
  return [x3, y2, z3];
}

function onRim([x, y, z]: Vector): Vector {
  if (z > 0) {
    return [x, y, z];
  }
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length, 0];
}

function project([x, y]: Vector): string {
  return `${round(CX + x * RADIUS)} ${round(CY - y * RADIUS)}`;
}

function lerp(a: Vector, b: Vector, t: number): Vector {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function subtract(a: Vector, b: Vector): Vector {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: Vector, b: Vector): Vector {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function dot(a: Vector, b: Vector): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function distance(a: Vector, b: Vector): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function normalize(vector: Vector): Vector {
  const length = Math.hypot(...vector) || 1;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

const CX = 64;
const CY = 62;
const RADIUS = 46;
const ARC_STEPS = 6;
const TILT = [-31.7 - 12, -16, 8] as const;
const BALL = buildBall();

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
    30% { transform: translateY(-10px) rotate(-12deg); }
    60% { transform: translateY(0) rotate(10deg); }
  }
  @keyframes schalke-shadow {
    0%, 60%, 100% { transform: scale(1); opacity: 1; }
    30% { transform: scale(0.78); opacity: 0.6; }
  }
  [data-schalke-ball] { transform-box: fill-box; transform-origin: 50% 100%; }
  [data-schalke-shadow] { transform-box: fill-box; transform-origin: center; }
  [data-schalke-miniature][data-mood="matchday"] [data-schalke-ball] {
    animation: schalke-wiggle 1.6s ease-in-out infinite;
  }
  [data-schalke-miniature][data-mood="live"] [data-schalke-ball] {
    animation: schalke-bounce 0.7s ease-in-out infinite;
  }
  [data-schalke-miniature][data-mood="live"] [data-schalke-shadow] {
    animation: schalke-shadow 0.7s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-schalke-miniature] [data-schalke-ball],
    [data-schalke-miniature] [data-schalke-shadow] { animation: none; }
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
