import {
  add,
  createScene,
  cross,
  degrees,
  dot,
  loop,
  type Rgb,
  round,
  rounded,
  type SceneEllipse,
  type SceneFace,
  scale,
  sub,
  unit,
  type Vec3,
} from "@/lib/dock-scene";

export type TrophyGrade = "platinum" | "gold" | "silver" | "bronze";

export interface TrophyMetal {
  deep: string;
  mid: string;
  light: string;
}

export interface TrophyMedal {
  bezel: string;
  well: string;
  gloss: string;
  matrix: string;
  size: number;
}

export interface TrophyPodiumModel {
  shadow: SceneEllipse;
  plinth: SceneFace[];
  lips: string[];
  sheen: string;
  plaque: string;
  glow: SceneEllipse;
  handleBehind: string;
  handleAhead: string;
  cup: SceneFace[];
  rim: string;
  inside: string;
  medal: TrophyMedal;
  metal: TrophyMetal;
  sparkles: (readonly [number, number, number])[];
}

export function buildTrophyPodium(grade: TrophyGrade): TrophyPodiumModel {
  const tint = TINTS[grade];
  const base = [slab(56, 48, 0), slab(54, 46, 17), slab(50.5, 42.5, 18.6)];
  const step = [slab(36, 31, 18.6), slab(35, 30, 25), slab(32.6, 27.6, 26.2)];
  const rings = PROFILE.map(([r, y]) => ring(r, y));
  const [rimRadius, rimHeight] = PROFILE.at(-1)!;
  const shadowAt = SCENE.screen([0, 0, 0]);
  const glowAt = SCENE.screen([0, STEP_TOP, 0]);
  const [handleAhead, handleBehind] = [1, -1].map((side) =>
    line(smooth(HANDLE).map(([x, y]) => [side * x, y, 0] as const)),
  );

  return {
    shadow: { cx: shadowAt[0], cy: shadowAt[1] + 1, rx: 48, ry: 9.5 },
    plinth: [
      ...SCENE.band(base[1], base[0], LACQUER, [0, 9, 0], [1.12, 0.62]),
      ...SCENE.band(base[2], base[1], LACQUER, [0, 17.5, 0], [1.5, 1.1]),
      slabTop(base[2], 1.3, 0.7),
      ...SCENE.band(step[1], step[0], LACQUER, [0, 22, 0], [1.12, 0.7]),
      ...SCENE.band(step[2], step[1], LACQUER, [0, 25.5, 0], [1.5, 1.1]),
      slabTop(step[2], 1.35, 0.75),
    ],
    lips: [lip(base[2]), lip(step[2])],
    sheen: SCENE.polygon(SHEEN),
    plaque: SCENE.plane([-12, 12.4, 23.5], [1, 0, 0], [0, -1, 0]),
    glow: { cx: glowAt[0], cy: glowAt[1], rx: 15, ry: 4 },
    handleBehind,
    handleAhead,
    cup: rings.slice(0, -1).flatMap((lower, index) => lathe(lower, rings[index + 1], tint)),
    rim: SCENE.polygon(rings.at(-1)!),
    inside: SCENE.polygon(ring(rimRadius - 1.6, rimHeight - 0.2)),
    medal: medal(),
    metal: {
      deep: rgb(tint.map((channel) => channel * 0.32)),
      mid: rgb(tint.map((channel) => channel * 0.7)),
      light: rgb(tint.map((channel) => channel + 30)),
    },
    sparkles:
      grade === "platinum"
        ? SPARKLES.map(([x, y, z, size]) => {
            const [sx, sy] = SCENE.screen([x, y, z]);
            return [sx, sy, size] as const;
          })
        : [],
  };
}

function medal(): TrophyMedal {
  const slope = (radiusAt(MEDAL_Y + 1) - radiusAt(MEDAL_Y - 1)) / 2;
  return {
    bezel: decal(MEDAL, MEDAL, 0, 0.6),
    well: decal(WELL, WELL, 0, 0.7),
    gloss: decal(WELL * 0.72, WELL * 0.45, -WELL * 0.32, 0.8),
    matrix: SCENE.plane(onBowl(0, 0, 0.7), ACROSS, [-slope * FACING[0], -1, -slope * FACING[2]]),
    size: WELL * 2,
  };
}

function decal(rx: number, ry: number, cy: number, lift: number): string {
  const points = Array.from({ length: DECAL_STEPS }, (_, step) => {
    const angle = (step / DECAL_STEPS) * Math.PI * 2;
    return onBowl(rx * Math.cos(angle), cy + ry * Math.sin(angle), lift);
  });
  return SCENE.polygon(points);
}

function onBowl(across: number, down: number, lift: number): Vec3 {
  const y = MEDAL_Y - down;
  const radius = radiusAt(y) + lift;
  const angle = across / radiusAt(MEDAL_Y);
  const direction = add(scale(FACING, Math.cos(angle)), scale(ACROSS, Math.sin(angle)));
  return [direction[0] * radius, y, direction[2] * radius];
}

function radiusAt(y: number): number {
  const index = PROFILE.findIndex(([, height]) => height >= y);
  if (index <= 0) {
    return PROFILE[Math.max(index, 0)][0];
  }
  const [r0, y0] = PROFILE[index - 1];
  const [r1, y1] = PROFILE[index];
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
}

function slab(width: number, depth: number, y: number): Vec3[] {
  return loop(rounded(width, depth, 3.5), (u, w) => [u, y, w]);
}

function lip(points: Vec3[]): string {
  return line([points.at(-1)!, ...points.slice(0, points.length / 4 + 1)]);
}

function ring(r: number, y: number): Vec3[] {
  return Array.from({ length: RING_STEPS }, (_, step) => {
    const angle = (step / RING_STEPS) * Math.PI * 2;
    return [r * Math.cos(angle), y, r * Math.sin(angle)] as const;
  });
}

function slabTop(points: Vec3[], near: number, far: number): SceneFace {
  const y = points[0][1];
  return {
    d: SCENE.polygon(points),
    near: SCENE.shade(LACQUER, [0, 1, 0], near),
    far: SCENE.shade(LACQUER, [0, 1, 0], far),
    from: SCENE.screen([0, y, 24]),
    to: SCENE.screen([0, y, -24]),
  };
}

function lathe(lower: Vec3[], upper: Vec3[], tint: Rgb): SceneFace[] {
  return lower.flatMap((point, index) => {
    const next = (index + 1) % lower.length;
    const quad = [upper[index], upper[next], lower[next], point];
    let normal = unit(cross(sub(quad[1], quad[0]), sub(quad[3], quad[0])));
    const middle = scale(add(add(quad[0], quad[1]), add(quad[2], quad[3])), 0.25);
    if (dot(normal, [middle[0], 0, middle[2]]) < 0) {
      normal = scale(normal, -1);
    }
    const facing = SCENE.view(normal);
    if (facing[2] <= 0.001) {
      return [];
    }
    // A facet is a fraction of a pixel in the dock, so it is drawn in one colour.
    const color = metal(facing, tint, 1);
    return [
      {
        d: SCENE.polygon(quad),
        near: color,
        far: color,
        from: SCENE.screen(scale(add(quad[0], quad[1]), 0.5)),
        to: SCENE.screen(scale(add(quad[2], quad[3]), 0.5)),
      },
    ];
  });
}

function metal([x, y]: Vec3, tint: Rgb, factor: number): string {
  const sky = 0.5 + 0.5 * y;
  const streak = Math.exp(-(((x + 0.3) / 0.15) ** 2));
  const edge = Math.exp(-(((x - 0.66) / 0.12) ** 2));
  const dark = Math.exp(-(((x - 0.22) / 0.2) ** 2));
  const level = (0.42 + 0.36 * sky + 0.3 * streak + 0.22 * edge - 0.26 * dark) * factor;
  const white = 0.55 * streak ** 2 + 0.25 * edge ** 2;
  return rgb(tint.map((channel) => channel * level * (1 - white) + 255 * white));
}

function rgb(channels: number[]): string {
  return `rgb(${channels.map((channel) => Math.max(0, Math.min(255, Math.round(channel)))).join(" ")})`;
}

function smooth(points: readonly (readonly [number, number])[]): [number, number][] {
  const out: [number, number][] = [];
  for (let index = 0; index < points.length - 1; index++) {
    const p0 = points[Math.max(0, index - 1)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(points.length - 1, index + 2)];
    for (let t = 0; t < 1; t += 0.125) {
      const point = [0, 1].map(
        (k) =>
          0.5 *
          (2 * p1[k] +
            (p2[k] - p0[k]) * t +
            (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t ** 2 +
            (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3),
      );
      out.push([point[0], point[1]]);
    }
  }
  const [x, y] = points.at(-1)!;
  out.push([x, y]);
  return out;
}

function line(points: Vec3[]): string {
  return points
    .map((point, index) => {
      const [x, y] = SCENE.screen(point);
      return `${index === 0 ? "M" : "L"}${round(x)} ${round(y)}`;
    })
    .join("");
}

const SCENE = createScene({ yaw: degrees(-26), pitch: degrees(15), scale: 1.16, cx: 64, cy: 114 });
const FACING: Vec3 = [0, 0, 1];
const ACROSS: Vec3 = [1, 0, 0];

const LACQUER: Rgb = [30, 31, 37];

const TINTS: Record<TrophyGrade, Rgb> = {
  platinum: [196, 220, 255],
  gold: [255, 196, 70],
  silver: [214, 218, 226],
  bronze: [222, 134, 78],
};

const SHEEN: Vec3[] = [
  [-23.5, 16.4, 23.05],
  [-15, 16.4, 23.05],
  [-19, 0.8, 24.05],
  [-24.5, 0.8, 24.05],
];

const STEP_TOP = 26.2;
const RING_STEPS = 96;
const DECAL_STEPS = 48;
const MEDAL_Y = 72.6;
const MEDAL = 9.2;
const WELL = 7.6;

const PROFILE: readonly (readonly [number, number])[] = [
  [15.5, STEP_TOP],
  [15, 27.8],
  [11.6, 29.8],
  [6.6, 31.4],
  [4.2, 33.6],
  [3.5, 38],
  [6.4, 40.2],
  [6.4, 41.8],
  [3.7, 44],
  [3.9, 47.6],
  [7.6, 50.6],
  [13.6, 54],
  [18.6, 59],
  [21.3, 66],
  [22.3, 74],
  [22.7, 82],
  [24.2, 84.8],
];

const HANDLE: readonly (readonly [number, number])[] = [
  [21.6, 79],
  [28.5, 80],
  [33, 75.5],
  [32.4, 67.5],
  [27, 61.5],
  [19.4, 58.2],
];

const SPARKLES: readonly (readonly [number, number, number, number])[] = [
  [-20, 88, 6, 4.2],
  [24, 62, 18, 3],
  [-27, 56, 10, 2.4],
];
