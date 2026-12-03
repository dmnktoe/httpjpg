type Vec3 = readonly [number, number, number];
type Rgb = readonly [number, number, number];
type Place = (point: Vec3) => Vec3;

export interface CrtFace {
  d: string;
  near: string;
  far: string;
  from: readonly [number, number];
  to: readonly [number, number];
}

export interface CrtEllipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface CrtVent {
  slot: string;
  lip: string;
}

export interface CrtModel {
  shadow: CrtEllipse;
  floppyShadow: CrtEllipse;
  foot: CrtFace[];
  footTop: CrtFace;
  neck: CrtFace[];
  housing: CrtFace[];
  vents: CrtVent[];
  seams: string[];
  bezel: CrtFace[];
  front: string;
  floppy: CrtFace[];
  floppyFront: string;
}

export function buildCrt(): CrtModel {
  const bezelFront = loop(rounded(82, 68, 7), (u, v) => [u, v, 0]);
  const bezelBack = loop(rounded(82, 68, 7), (u, v) => [u, v, -11]);
  const housingFront = loop(rounded(72, 58, 9), (u, v) => [u, v + 1, -11]);
  const housingBack = loop(rounded(40, 32, 10), (u, v) => [u, v + 5, -66]);
  const footTop = loop(ellipse(27, 20), (u, w) => [u, -43, w - 24]);
  const footBottom = loop(ellipse(28, 21), (u, w) => [u, -47, w - 24]);
  const neckTop = loop(rounded(18, 16, 4), (u, w) => [u, -31, w - 24]);
  const neckBottom = loop(rounded(22, 19, 5), (u, w) => [u, -43, w - 24]);
  const floppyOutline = FLOPPY_OUTLINE.map(([u, v]) => [u, v] as const);
  const floppyFront = loop(floppyOutline, (u, v) => [u, v, 0]);
  const floppyBack = loop(floppyOutline, (u, v) => [u, v, -2.6]);
  const floppy = placeFloppy;

  const shadowCenter = screen([4, -47, -18]);
  const floppyBase = screen([FLOPPY_AT[0], -47, FLOPPY_AT[2]]);

  return {
    shadow: { cx: shadowCenter[0], cy: shadowCenter[1] + 1, rx: 56, ry: 9 },
    floppyShadow: { cx: floppyBase[0], cy: floppyBase[1], rx: 16, ry: 2.6 },
    foot: band(footTop, footBottom, PLATINUM_DARK, [0, -45, -24], [1, 0.82]),
    footTop: {
      d: polygon(footTop),
      near: shade(PLATINUM, [0, 1, 0], 1.02),
      far: shade(PLATINUM, [0, 1, 0], 0.86),
      from: screen([0, -43, -4]),
      to: screen([0, -43, -44]),
    },
    neck: band(neckTop, neckBottom, PLATINUM_DARK, [0, -37, -24], [0.78, 0.95]),
    housing: band(housingFront, housingBack, PLATINUM, [0, 3, -38], [0.86, 0.94]),
    vents: VENTS.map((t) => vent(t)),
    seams: [polygon(housingFront), polygon(neckBottom)],
    bezel: band(bezelFront, bezelBack, PLATINUM, [0, 0, -5.5], [1.04, 0.9]),
    front: planeMatrix([0, 0, 0], [1, 0, 0], [0, -1, 0]),
    floppy: band(floppyFront, floppyBack, FLOPPY_EDGE, [0, 0, -1.3], [1.15, 0.8], floppy),
    floppyFront: planeMatrix([0, 0, 0], [1, 0, 0], [0, -1, 0], floppy),
  };
}

function band(
  front: Vec3[],
  back: Vec3[],
  base: Rgb,
  center: Vec3,
  [near, far]: readonly [number, number],
  place: Place = keep,
): CrtFace[] {
  const middle = place(center);
  return front.flatMap((point, index) => {
    const next = (index + 1) % front.length;
    const quad = [point, front[next], back[next], back[index]].map(place);
    let normal = unit(cross(sub(quad[3], quad[0]), sub(quad[1], quad[0])));
    const mid = scale(add(add(quad[0], quad[1]), add(quad[2], quad[3])), 0.25);
    if (dot(normal, sub(mid, middle)) < 0) {
      normal = scale(normal, -1);
    }
    if (view(normal)[2] <= 0.001) {
      return [];
    }
    return [
      {
        d: polygon(quad),
        near: shade(base, normal, near),
        far: shade(base, normal, far),
        from: screen(scale(add(quad[0], quad[1]), 0.5)),
        to: screen(scale(add(quad[2], quad[3]), 0.5)),
      },
    ];
  });
}

function vent(t: number): CrtVent {
  const y = lerp(30, 21, t);
  const z = lerp(-11, -66, t);
  const half = lerp(27, 10, t) * 0.62;
  const line = (lift: number, shift: number) => {
    const [x1, y1] = screen([-half, y + lift, z + shift]);
    const [x2, y2] = screen([half, y + lift, z + shift]);
    return `M${round(x1)} ${round(y1)}L${round(x2)} ${round(y2)}`;
  };
  return { slot: line(0, 0), lip: line(0.05, 1.3) };
}

function placeFloppy(point: Vec3): Vec3 {
  const tilted = rotateZ(scale(point, FLOPPY_SIZE), FLOPPY_ROLL);
  return add(rotateY(rotateX(tilted, FLOPPY_LEAN), FLOPPY_YAW), FLOPPY_AT);
}

function planeMatrix(origin: Vec3, u: Vec3, v: Vec3, place: Place = keep): string {
  const [ox, oy] = screen(place(origin));
  const [ux, uy] = screen(place(add(origin, u)));
  const [vx, vy] = screen(place(add(origin, v)));
  return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map(round).join(" ")})`;
}

function rounded(width: number, height: number, radius: number): (readonly [number, number])[] {
  const x = width / 2 - radius;
  const y = height / 2 - radius;
  const corners = [
    [x, y, 0],
    [-x, y, 90],
    [-x, -y, 180],
    [x, -y, 270],
  ] as const;
  return corners.flatMap(([cx, cy, start]) =>
    Array.from({ length: CORNER_STEPS + 1 }, (_, step) => {
      const angle = ((start + (90 * step) / CORNER_STEPS) * Math.PI) / 180;
      return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)] as const;
    }),
  );
}

function ellipse(rx: number, ry: number): (readonly [number, number])[] {
  return Array.from({ length: ELLIPSE_STEPS }, (_, step) => {
    const angle = (step / ELLIPSE_STEPS) * Math.PI * 2;
    return [rx * Math.cos(angle), ry * Math.sin(angle)] as const;
  });
}

function loop(points: (readonly [number, number])[], lift: (u: number, v: number) => Vec3): Vec3[] {
  return points.map(([u, v]) => lift(u, v));
}

function polygon(points: Vec3[]): string {
  return `${points
    .map((point, index) => {
      const [x, y] = screen(point);
      return `${index === 0 ? "M" : "L"}${round(x)} ${round(y)}`;
    })
    .join("")}Z`;
}

function shade(base: Rgb, normal: Vec3, factor = 1): string {
  const facing = view(normal);
  const key = Math.max(0, dot(facing, LIGHT));
  const fill = Math.max(0, dot(facing, FILL_LIGHT));
  const level = (AMBIENT + (1 - AMBIENT) * key + FILL * fill) * factor;
  const gloss = 255 * SPECULAR * Math.max(0, dot(facing, HALFWAY)) ** SHININESS;
  const channels = base.map((channel) => Math.min(255, Math.round(channel * level + gloss)));
  return `rgb(${channels.join(" ")})`;
}

function screen(point: Vec3): readonly [number, number] {
  const [x, y] = view(point);
  return [CX + x * SCALE, CY - y * SCALE];
}

function view(point: Vec3): Vec3 {
  return rotateX(rotateY(point, YAW), PITCH);
}

function rotateY([x, y, z]: Vec3, angle: number): Vec3 {
  return [x * Math.cos(angle) + z * Math.sin(angle), y, -x * Math.sin(angle) + z * Math.cos(angle)];
}

function rotateX([x, y, z]: Vec3, angle: number): Vec3 {
  return [x, y * Math.cos(angle) - z * Math.sin(angle), y * Math.sin(angle) + z * Math.cos(angle)];
}

function rotateZ([x, y, z]: Vec3, angle: number): Vec3 {
  return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle), z];
}

function keep(point: Vec3): Vec3 {
  return point;
}

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale(a: Vec3, factor: number): Vec3 {
  return [a[0] * factor, a[1] * factor, a[2] * factor];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function unit(a: Vec3): Vec3 {
  return scale(a, 1 / Math.hypot(...a));
}

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

const YAW = (-32 * Math.PI) / 180;
const PITCH = (15 * Math.PI) / 180;
const SCALE = 1.12;
const CX = 54.5;
const CY = 55;

const LIGHT = unit([-0.45, 0.8, 0.55]);
const AMBIENT = 0.46;
const FILL_LIGHT = unit([0.9, 0.15, 0.25]);
const FILL = 0.24;
const HALFWAY = unit(add(LIGHT, [0, 0, 1]));
const SPECULAR = 0.42;
const SHININESS = 28;

const CORNER_STEPS = 8;
const ELLIPSE_STEPS = 36;

const PLATINUM: Rgb = [236, 234, 226];
const PLATINUM_DARK: Rgb = [214, 212, 205];
const FLOPPY_EDGE: Rgb = [40, 78, 150];

const VENTS = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];

const FLOPPY_OUTLINE = [
  [-15, -15.5],
  [15, -15.5],
  [15, 12.5],
  [12, 15.5],
  [-15, 15.5],
] as const;

const FLOPPY_SIZE = 0.8;
const FLOPPY_ROLL = (7 * Math.PI) / 180;
const FLOPPY_LEAN = (-12 * Math.PI) / 180;
const FLOPPY_YAW = (22 * Math.PI) / 180;
const FLOPPY_AT: Vec3 = [38, -34.2, 9];
