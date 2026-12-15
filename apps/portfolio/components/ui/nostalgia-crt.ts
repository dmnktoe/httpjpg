import {
  add,
  createScene,
  degrees,
  ellipse,
  lerp,
  loop,
  rotateX,
  rotateY,
  rotateZ,
  round,
  rounded,
  type Rgb,
  scale,
  type SceneEllipse,
  type SceneFace,
  type Vec3,
} from "@/lib/dock-scene";

export interface CrtVent {
  slot: string;
  lip: string;
}

export interface CrtModel {
  shadow: SceneEllipse;
  floppyShadow: SceneEllipse;
  foot: SceneFace[];
  footTop: SceneFace;
  neck: SceneFace[];
  housing: SceneFace[];
  vents: CrtVent[];
  seams: string[];
  bezel: SceneFace[];
  front: string;
  floppy: SceneFace[];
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

  const shadowCenter = SCENE.screen([4, -47, -18]);
  const floppyBase = SCENE.screen([FLOPPY_AT[0], -47, FLOPPY_AT[2]]);

  return {
    shadow: { cx: shadowCenter[0], cy: shadowCenter[1] + 1, rx: 56, ry: 9 },
    floppyShadow: { cx: floppyBase[0], cy: floppyBase[1], rx: 16, ry: 2.6 },
    foot: SCENE.band(footTop, footBottom, PLATINUM_DARK, [0, -45, -24], [1, 0.82]),
    footTop: {
      d: SCENE.polygon(footTop),
      near: SCENE.shade(PLATINUM, [0, 1, 0], 1.02),
      far: SCENE.shade(PLATINUM, [0, 1, 0], 0.86),
      from: SCENE.screen([0, -43, -4]),
      to: SCENE.screen([0, -43, -44]),
    },
    neck: SCENE.band(neckTop, neckBottom, PLATINUM_DARK, [0, -37, -24], [0.78, 0.95]),
    housing: SCENE.band(housingFront, housingBack, PLATINUM, [0, 3, -38], [0.86, 0.94]),
    vents: VENTS.map((t) => vent(t)),
    seams: [SCENE.polygon(housingFront), SCENE.polygon(neckBottom)],
    bezel: SCENE.band(bezelFront, bezelBack, PLATINUM, [0, 0, -5.5], [1.04, 0.9]),
    front: SCENE.plane([0, 0, 0], [1, 0, 0], [0, -1, 0]),
    floppy: SCENE.band(
      floppyFront,
      floppyBack,
      FLOPPY_EDGE,
      [0, 0, -1.3],
      [1.15, 0.8],
      placeFloppy,
    ),
    floppyFront: SCENE.plane([0, 0, 0], [1, 0, 0], [0, -1, 0], placeFloppy),
  };
}

function vent(t: number): CrtVent {
  const y = lerp(30, 21, t);
  const z = lerp(-11, -66, t);
  const half = lerp(27, 10, t) * 0.62;
  const line = (lift: number, shift: number) => {
    const [x1, y1] = SCENE.screen([-half, y + lift, z + shift]);
    const [x2, y2] = SCENE.screen([half, y + lift, z + shift]);
    return `M${round(x1)} ${round(y1)}L${round(x2)} ${round(y2)}`;
  };
  return { slot: line(0, 0), lip: line(0.05, 1.3) };
}

function placeFloppy(point: Vec3): Vec3 {
  const tilted = rotateZ(scale(point, FLOPPY_SIZE), FLOPPY_ROLL);
  return add(rotateY(rotateX(tilted, FLOPPY_LEAN), FLOPPY_YAW), FLOPPY_AT);
}

const SCENE = createScene({
  yaw: degrees(-32),
  pitch: degrees(15),
  scale: 1.12,
  cx: 54.5,
  cy: 55,
});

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
const FLOPPY_ROLL = degrees(7);
const FLOPPY_LEAN = degrees(-12);
const FLOPPY_YAW = degrees(22);
const FLOPPY_AT: Vec3 = [38, -34.2, 9];
