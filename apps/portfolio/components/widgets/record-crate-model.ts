import {
  add,
  createScene,
  degrees,
  type Rgb,
  rotateX,
  rotateZ,
  type SceneEllipse,
  type SceneFace,
  type Vec3,
} from "@/lib/dock-scene";

export interface CratePanel {
  matrix: string;
  width: number;
  height: number;
  light: string;
  dark: string;
}

export interface CrateSleeve {
  edges: SceneFace[];
  matrix: string;
  size: number;
}

export interface RecordCrateModel {
  shadow: SceneEllipse;
  inside: CratePanel[];
  rimsBehind: SceneFace[];
  sleeves: CrateSleeve[];
  front: CratePanel;
  side: CratePanel;
  rimsAhead: SceneFace[];
}

export function buildRecordCrate(): RecordCrateModel {
  const x = WIDTH / 2;
  const z = DEPTH / 2;
  const ix = x - WALL;
  const iz = z - WALL;
  const shadowCenter = SCENE.screen([2, 0, 0]);

  return {
    shadow: { cx: shadowCenter[0], cy: shadowCenter[1] + 2, rx: 62, ry: 10 },
    inside: [
      panel([-ix, HEIGHT, -iz], [1, 0, 0], ix * 2, [0, 0, 1], 0.5, 0.3),
      panel([-ix, HEIGHT, -iz], [0, 0, 1], iz * 2, [1, 0, 0], 0.48, 0.28),
    ],
    rimsBehind: [
      rim([-x, HEIGHT, -iz], [x, HEIGHT, -iz], [x, HEIGHT, -z], [-x, HEIGHT, -z]),
      rim([-x, HEIGHT, z], [-ix, HEIGHT, z], [-ix, HEIGHT, -z], [-x, HEIGHT, -z]),
    ],
    sleeves: SLEEVES.map(sleeve),
    front: panel([-x, HEIGHT, z], [1, 0, 0], WIDTH, [0, 0, 1], 1.02, 0.78),
    side: panel([x, HEIGHT, z], [0, 0, -1], DEPTH, [1, 0, 0], 1.02, 0.78),
    rimsAhead: [
      rim([ix, HEIGHT, z], [x, HEIGHT, z], [x, HEIGHT, -z], [ix, HEIGHT, -z]),
      rim([-x, HEIGHT, z], [x, HEIGHT, z], [x, HEIGHT, iz], [-x, HEIGHT, iz]),
    ],
  };
}

function panel(
  origin: Vec3,
  along: Vec3,
  width: number,
  normal: Vec3,
  top: number,
  bottom: number,
): CratePanel {
  return {
    matrix: SCENE.plane(origin, along, [0, -1, 0]),
    width,
    height: HEIGHT,
    light: SCENE.shade(WOOD, normal, top),
    dark: SCENE.shade(WOOD, normal, bottom),
  };
}

function rim(...corners: Vec3[]): SceneFace {
  const face = SCENE.face(corners, END_GRAIN, [1.05, 0.92]);
  if (!face) {
    throw new Error("A rim of the crate faces away from the camera.");
  }
  return face;
}

function sleeve({ size, lean, roll, shift, at }: SleevePose): CrateSleeve {
  const half = size / 2;
  const place = (point: Vec3): Vec3 =>
    add(rotateX(rotateZ(point, degrees(roll)), degrees(-lean)), [shift, LIFT, at]);
  const outline: Vec3[] = [
    [-half, 0, 0],
    [half, 0, 0],
    [half, size, 0],
    [-half, size, 0],
  ];
  const back = outline.map(([u, v]) => [u, v, -SLEEVE_DEPTH] as const);
  return {
    edges: SCENE.band(outline, back, CARD, [0, half, -SLEEVE_DEPTH / 2], [1.05, 0.85], place),
    matrix: SCENE.plane([-half, size, 0], [1, 0, 0], [0, -1, 0], place),
    size,
  };
}

interface SleevePose {
  size: number;
  lean: number;
  roll: number;
  shift: number;
  at: number;
}

const SCENE = createScene({
  yaw: degrees(-30),
  pitch: degrees(24),
  scale: 1.28,
  cx: 64,
  cy: 97,
});

const WIDTH = 66;
const DEPTH = 50;
const HEIGHT = 28;
const WALL = 3.2;
const LIFT = 2;
const SLEEVE_DEPTH = 1.6;

const WOOD: Rgb = [214, 160, 98];
const END_GRAIN: Rgb = [236, 196, 140];
const CARD: Rgb = [226, 220, 204];

const SLEEVES: readonly SleevePose[] = [
  { size: 56, lean: 17, roll: -3, shift: -1, at: -12 },
  { size: 56, lean: 14, roll: 3.5, shift: 1.5, at: -6 },
  { size: 56, lean: 11, roll: -1.5, shift: 0, at: 0 },
  { size: 58, lean: 8, roll: 1, shift: 0, at: 7 },
];
