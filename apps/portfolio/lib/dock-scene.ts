export type Vec3 = readonly [number, number, number];
export type Rgb = readonly [number, number, number];
export type Point = readonly [number, number];
export type Place = (point: Vec3) => Vec3;

export interface SceneFace {
  d: string;
  near: string;
  far: string;
  from: Point;
  to: Point;
}

export interface SceneEllipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface Camera {
  yaw: number;
  pitch: number;
  scale: number;
  cx: number;
  cy: number;
}

export interface Scene {
  screen: (point: Vec3) => Point;
  view: (point: Vec3) => Vec3;
  polygon: (points: Vec3[]) => string;
  shade: (base: Rgb, normal: Vec3, factor?: number) => string;
  face: (points: Vec3[], base: Rgb, range: readonly [number, number]) => SceneFace | null;
  band: (
    front: Vec3[],
    back: Vec3[],
    base: Rgb,
    center: Vec3,
    range: readonly [number, number],
    place?: Place,
  ) => SceneFace[];
  plane: (origin: Vec3, u: Vec3, v: Vec3, place?: Place) => string;
}

export function createScene({ yaw, pitch, scale: zoom, cx, cy }: Camera): Scene {
  function view(point: Vec3): Vec3 {
    return rotateX(rotateY(point, yaw), pitch);
  }

  function screen(point: Vec3): Point {
    const [x, y] = view(point);
    return [cx + x * zoom, cy - y * zoom];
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

  function lit(quad: Vec3[], normal: Vec3, base: Rgb, [near, far]: readonly [number, number]) {
    return {
      d: polygon(quad),
      near: shade(base, normal, near),
      far: shade(base, normal, far),
      from: screen(scale(add(quad[0], quad[1]), 0.5)),
      to: screen(scale(add(quad[2], quad[3]), 0.5)),
    };
  }

  function face(points: Vec3[], base: Rgb, range: readonly [number, number]): SceneFace | null {
    const normal = unit(cross(sub(points[1], points[0]), sub(points[3], points[0])));
    if (view(normal)[2] <= 0.001) {
      return null;
    }
    return lit(points, normal, base, range);
  }

  function band(
    front: Vec3[],
    back: Vec3[],
    base: Rgb,
    center: Vec3,
    range: readonly [number, number],
    place: Place = keep,
  ): SceneFace[] {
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
      return [lit(quad, normal, base, range)];
    });
  }

  function plane(origin: Vec3, u: Vec3, v: Vec3, place: Place = keep): string {
    const [ox, oy] = screen(place(origin));
    const [ux, uy] = screen(place(add(origin, u)));
    const [vx, vy] = screen(place(add(origin, v)));
    return `matrix(${[ux - ox, uy - oy, vx - ox, vy - oy, ox, oy].map(round).join(" ")})`;
  }

  return { screen, view, polygon, shade, face, band, plane };
}

export function rounded(width: number, height: number, radius: number): Point[] {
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
      const angle = degrees(start + (90 * step) / CORNER_STEPS);
      return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)] as const;
    }),
  );
}

export function ellipse(rx: number, ry: number): Point[] {
  return Array.from({ length: ELLIPSE_STEPS }, (_, step) => {
    const angle = (step / ELLIPSE_STEPS) * Math.PI * 2;
    return [rx * Math.cos(angle), ry * Math.sin(angle)] as const;
  });
}

export function loop(points: Point[], lift: (u: number, v: number) => Vec3): Vec3[] {
  return points.map(([u, v]) => lift(u, v));
}

export function degrees(value: number): number {
  return (value * Math.PI) / 180;
}

export function rotateY([x, y, z]: Vec3, angle: number): Vec3 {
  return [x * Math.cos(angle) + z * Math.sin(angle), y, -x * Math.sin(angle) + z * Math.cos(angle)];
}

export function rotateX([x, y, z]: Vec3, angle: number): Vec3 {
  return [x, y * Math.cos(angle) - z * Math.sin(angle), y * Math.sin(angle) + z * Math.cos(angle)];
}

export function rotateZ([x, y, z]: Vec3, angle: number): Vec3 {
  return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle), z];
}

export function keep(point: Vec3): Vec3 {
  return point;
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scale(a: Vec3, factor: number): Vec3 {
  return [a[0] * factor, a[1] * factor, a[2] * factor];
}

export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

export function unit(a: Vec3): Vec3 {
  return scale(a, 1 / Math.hypot(...a));
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function round(value: number): number {
  return Math.round(value * 100) / 100;
}

const LIGHT = unit([-0.45, 0.8, 0.55]);
const AMBIENT = 0.46;
const FILL_LIGHT = unit([0.9, 0.15, 0.25]);
const FILL = 0.24;
const HALFWAY = unit(add(LIGHT, [0, 0, 1]));
const SPECULAR = 0.42;
const SHININESS = 28;

const CORNER_STEPS = 8;
const ELLIPSE_STEPS = 36;
