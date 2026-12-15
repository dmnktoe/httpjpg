import {
  createScene,
  degrees,
  type Point,
  type Rgb,
  round,
  type SceneEllipse,
  type SceneFace,
  type Vec3,
} from "@/lib/dock-scene";

export type PaneKind = "graph" | "photo" | "paper";

export interface PouringPane {
  kind: PaneKind;
  matrix: string;
  edge: string;
  shape: string;
  streaks: string[];
  neck: Point;
}

export interface MinimizeAllModel {
  shadow: SceneEllipse;
  shelfTop: SceneFace;
  shelfSides: SceneFace[];
  slot: Point;
  panes: PouringPane[];
}

export function buildMinimizeAll(): MinimizeAllModel {
  const x = SHELF_WIDTH / 2;
  const top: Vec3[] = [
    [-x, SHELF_HEIGHT, SHELF_FRONT],
    [x, SHELF_HEIGHT, SHELF_FRONT],
    [x, SHELF_HEIGHT, SHELF_BACK],
    [-x, SHELF_HEIGHT, SHELF_BACK],
  ];
  const shelfTop = SCENE.face(top, GLASS, [1.04, 0.86]);
  if (!shelfTop) {
    throw new Error("The shelf's top faces away from the camera.");
  }
  const slot = SCENE.screen(SLOT);
  const shadow = SCENE.screen([2, 0, 1]);

  return {
    shadow: { cx: shadow[0], cy: shadow[1] + 1.5, rx: 54, ry: 9 },
    shelfTop,
    shelfSides: SCENE.band(
      top,
      top.map(([px, , pz]) => [px, 0, pz] as const),
      GLASS_EDGE,
      [0, SHELF_HEIGHT / 2, (SHELF_FRONT + SHELF_BACK) / 2],
      [1.08, 0.7],
    ),
    slot,
    panes: PANES.map(({ kind, origin }) => pane(kind, origin, slot)),
  };
}

function pane(kind: PaneKind, origin: Vec3, slot: Point): PouringPane {
  const neck = onPlane(origin, slot);
  return {
    kind,
    matrix: SCENE.plane(origin, [1, 0, 0], [0, -1, 0]),
    edge: SCENE.plane([origin[0], origin[1], origin[2] - PANE_DEPTH], [1, 0, 0], [0, -1, 0]),
    shape: funnel(neck),
    streaks: STREAKS.map((at) => streak(neck, at)),
    neck,
  };
}

function onPlane(origin: Vec3, [tx, ty]: Point): Point {
  const [ox, oy] = SCENE.screen(origin);
  const [ux, uy] = SCENE.screen([origin[0] + 1, origin[1], origin[2]]);
  const [vx, vy] = SCENE.screen([origin[0], origin[1] - 1, origin[2]]);
  const [ax, ay, bx, by] = [ux - ox, uy - oy, vx - ox, vy - oy];
  const det = ax * by - bx * ay;
  const [dx, dy] = [tx - ox, ty - oy];
  return [round((dx * by - bx * dy) / det), round((ax * dy - dx * ay) / det)];
}

function funnel([nu, nv]: Point): string {
  const bend = round((nv - PANE_BODY) * BEND);
  const left = round(nu - NECK / 2);
  const right = round(nu + NECK / 2);
  return [
    `M0 ${CORNER}Q0 0 ${CORNER} 0H${PANE_WIDTH - CORNER}Q${PANE_WIDTH} 0 ${PANE_WIDTH} ${CORNER}`,
    `V${PANE_BODY}C${PANE_WIDTH} ${PANE_BODY + bend} ${right} ${round(nv - bend)} ${right} ${nv}`,
    `H${left}C${left} ${round(nv - bend)} 0 ${PANE_BODY + bend} 0 ${PANE_BODY}Z`,
  ].join("");
}

function streak([nu, nv]: Point, at: number): string {
  const bend = round((nv - PANE_BODY) * BEND);
  const from = round(PANE_WIDTH * at);
  const to = round(nu + NECK * (at - 0.5));
  return `M${from} ${PANE_BODY}C${from} ${PANE_BODY + bend} ${to} ${round(nv - bend)} ${to} ${nv}`;
}

interface PanePose {
  kind: PaneKind;
  origin: Vec3;
}

const SCENE = createScene({ yaw: degrees(-28), pitch: degrees(16), scale: 1.1, cx: 56, cy: 108 });

export const PANE_WIDTH = 56;
export const PANE_BODY = 32;
export const PANE_BAR = 9;

const PANE_DEPTH = 2.4;
const CORNER = 2.6;
const NECK = 5;
const BEND = 0.55;
const STREAKS = [0.25, 0.5, 0.75] as const;

const SHELF_WIDTH = 84;
const SHELF_HEIGHT = 4.5;
const SHELF_FRONT = 15;
const SHELF_BACK = -13;
const SLOT: Vec3 = [-2, SHELF_HEIGHT, 4];

const GLASS: Rgb = [226, 234, 244];
const GLASS_EDGE: Rgb = [176, 188, 204];

const PANES: readonly PanePose[] = [
  { kind: "graph", origin: [-17, 85, -11] },
  { kind: "photo", origin: [-25, 78.5, -1] },
  { kind: "paper", origin: [-33, 72, 9] },
];
