import { css } from "styled-system/css";
import { token } from "styled-system/tokens";

export interface GenieRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GenieQuad {
  top: number;
  bottom: number;
  topEdges: [number, number];
  bottomEdges: [number, number];
}

export interface GenieSlice {
  transform: string;
  clipPath: string;
}

export interface GeniePoint {
  x: number;
  y: number;
}

export interface GenieBand {
  region: GenieRect;
  layer: GenieRect;
}

export type GenieAxis = "down" | "left" | "right";

interface GenieEdge {
  from: number;
  to: number;
  at: number;
}

interface GenieGlow {
  group: HTMLElement;
  snapshot: HTMLElement;
}

export interface GenieOptions {
  direction: "minimize" | "restore";
  duration?: number;
  slices?: number;
  bleed?: number;
  fade?: boolean;
}

export interface GeniePlayback {
  finished: Promise<void>;
  dispose: () => void;
}

const REDUCED_DURATION_MS = 200;
const BEND_END = 0.35;
const BOTTOM_END = 0.42;
const TOP_START = 0.3;
const MIN_SIZE_PX = 0.5;
const SEAM_PX = 0.5;
const LAYER_REACH = 1.5;
const GENIE_EASING: [number, number, number, number] = [0.5, 0.05, 0.75, 0.55];
const SPARKLE = "✧";
const SPARKLE_EVERY_MS = 30;
const SPARKLE_LIFETIME_MS = 800;
const SPARKLE_BURST = 7;
const SPARKLE_COLOR = `var(--work-accent, ${token.var("colors.pageFg")})`;

const FADE_KEYFRAMES: Keyframe[] = [
  { opacity: 1, transform: "scale(1)" },
  { opacity: 0, transform: "scale(0.92)" },
];

const ROOT_RESET: Partial<CSSStyleDeclaration> = {
  position: "absolute",
  right: "auto",
  bottom: "auto",
  margin: "0",
  transform: "none",
  visibility: "visible",
};

const OVERLAY_CLASS = css({
  position: "fixed",
  inset: "0",
  zIndex: "widget",
  filter: "drop-shadow(0 0.625rem 1rem rgba(0, 0, 0, 0.35))",
  pointerEvents: "none",
  overflow: "hidden",
});

const LAYER_CLASS = css({
  position: "absolute",
  margin: "0",
  transformOrigin: "0 0",
  willChange: "transform, clip-path",
  overflow: "hidden",
});

const BAND_CLASS = css({ position: "absolute", margin: "0" });

const GLOW_CLASS = css({ position: "absolute", inset: "0" });

const SPARKLES_CLASS = css({
  position: "fixed",
  inset: "0",
  zIndex: "mouseEffects",
  pointerEvents: "none",
  overflow: "hidden",
});

const SPARKLE_CLASS = css({
  position: "absolute",
  fontSize: "1rem",
  fontWeight: "bold",
  lineHeight: "1",
  userSelect: "none",
});

export function playGenie(
  element: HTMLElement,
  target: GenieRect,
  { direction, duration = 560, slices = 24, bleed = 0, fade = false }: GenieOptions,
): GeniePlayback {
  const box = toRect(element.getBoundingClientRect());
  const reduced = fade || prefersReducedMotion();
  const canAnimate = reduced
    ? typeof element.animate === "function"
    : typeof window.requestAnimationFrame === "function";
  if (!canAnimate || !box.width || !box.height) {
    return { finished: Promise.resolve(), dispose: noop };
  }

  const source = {
    left: box.left - bleed,
    top: box.top - bleed,
    width: box.width + bleed * 2,
    height: box.height + bleed * 2,
  };
  const snapshot = snapshotOf(element, box, bleed);
  const overlay = document.createElement("div");
  overlay.className = OVERLAY_CLASS;
  overlay.setAttribute("aria-hidden", "true");
  overlay.setAttribute("inert", "");
  overlay.setAttribute("data-genie", direction);

  if (reduced) {
    const layer = addLayer(overlay, snapshot, source, source);
    layer.style.transformOrigin = "50% 100%";
    document.body.append(overlay);
    const fade = layer.animate(FADE_KEYFRAMES, {
      duration: REDUCED_DURATION_MS,
      easing: "ease-out",
      direction: direction === "restore" ? "reverse" : "normal",
      fill: "both",
    });
    return settleWith(fade.finished.then(noop), overlay, () => fade.cancel());
  }

  const end = toRect(target);
  const axis = genieAxis(source, end);
  const bands = genieBands(source, end, slices);
  const glow = glowOf(element, snapshot);
  const glowLayers = glow
    ? bands.map((band) => addLayer(glow.group, glow.snapshot, source, band.layer))
    : [];
  if (glow) {
    overlay.style.filter = "none";
    overlay.append(glow.group);
  }
  const layers = bands.map((band) => addLayer(overlay, snapshot, source, band.layer));
  const paint = (progress: number) => {
    genieFrame(source, end, progress, slices, window.devicePixelRatio || 1).forEach(
      (slice, index) => {
        for (const layer of [layers[index], glowLayers[index]]) {
          if (layer) {
            layer.style.transform = slice.transform;
            layer.style.clipPath = slice.clipPath;
          }
        }
      },
    );
  };
  const ease = cubicBezier(...GENIE_EASING);
  const at = (elapsed: number) => {
    const time = Math.min(Math.max(elapsed / duration, 0), 1);
    return ease(direction === "restore" ? 1 - time : time);
  };

  const sparkle = typeof element.animate === "function" ? sparkler() : null;
  const landing = { x: end.left + end.width / 2, y: end.top + end.height / 2 };
  const trail = (progress: number) => {
    if (!sparkle) {
      return;
    }
    const space = into(axis, source);
    const quads = genieQuads(space, into(axis, end), progress, slices);
    const across = bleed / space.width;
    const along = bleed / space.height;
    const head = edgeAt(quads, 1 - along, across);
    const tail = edgeAt(quads, along, across);
    if (head && progress > 0 && progress < BOTTOM_END) {
      sparkleAlong(sparkle, out(axis, head.from, head.at), out(axis, head.to, head.at));
    }
    if (tail && progress > TOP_START && progress < 1) {
      sparkleAlong(sparkle, out(axis, tail.from, tail.at), out(axis, tail.to, tail.at));
    }
  };

  paint(at(0));
  document.body.append(overlay);
  if (direction === "restore") {
    burst(sparkle, landing);
  }

  let frame = 0;
  const finished = new Promise<void>((resolve) => {
    let start: number | null = null;
    let sparkled = Number.NEGATIVE_INFINITY;
    const tick = (now: number) => {
      start ??= now;
      const elapsed = now - start;
      const progress = at(elapsed);
      paint(progress);
      if (now - sparkled >= SPARKLE_EVERY_MS) {
        sparkled = now;
        trail(progress);
      }
      if (elapsed < duration) {
        frame = window.requestAnimationFrame(tick);
      } else {
        if (direction === "minimize") {
          burst(sparkle, landing);
        }
        resolve();
      }
    };
    frame = window.requestAnimationFrame(tick);
  });

  return settleWith(finished, overlay, () => window.cancelAnimationFrame(frame));
}

export function genieQuads(
  source: GenieRect,
  target: GenieRect,
  progress: number,
  slices: number,
  pixel = 0,
): GenieQuad[] {
  const sourceRight = source.left + source.width;
  const targetRight = target.left + target.width;
  const bend = smoothstep(progress / BEND_END);
  const top = lerp(source.top, target.top, smoothstep((progress - TOP_START) / (1 - TOP_START)));
  const bottom = lerp(
    source.top + source.height,
    target.top + target.height,
    smoothstep(progress / BOTTOM_END),
  );
  const span = Math.max(target.top - source.top, 1);

  const edgesAt = (y: number): [number, number] => {
    const along = smoothstep((y - source.top) / span);
    const left = lerp(source.left, lerp(source.left, target.left, along), bend);
    const right = lerp(sourceRight, lerp(sourceRight, targetRight, along), bend);
    const middle = (left + right) / 2;
    const half = Math.max(right - left, MIN_SIZE_PX) / 2;
    return [middle - half, middle + half];
  };

  const rows = Array.from({ length: slices + 1 }, (_, index) => {
    const row = lerp(top, bottom, index / slices);
    return pixel > 0 && index > 0 && index < slices ? Math.round(row * pixel) / pixel : row;
  });
  for (let index = 1; index < rows.length; index += 1) {
    rows[index] = Math.max(rows[index] ?? 0, (rows[index - 1] ?? 0) + MIN_SIZE_PX / slices);
  }

  return Array.from({ length: slices }, (_, index) => {
    const startY = rows[index] ?? top;
    const endY = rows[index + 1] ?? bottom;
    return {
      top: startY,
      bottom: endY,
      topEdges: edgesAt(startY),
      bottomEdges: edgesAt(endY),
    };
  });
}

export function genieAxis(source: GenieRect, target: GenieRect): GenieAxis {
  const below = target.top - (source.top + source.height);
  const centre = target.left + target.width / 2;
  if (below >= source.height / 4) {
    return "down";
  }
  return centre < source.left + source.width / 2 ? "left" : "right";
}

export function genieBands(source: GenieRect, target: GenieRect, slices: number): GenieBand[] {
  const axis = genieAxis(source, target);
  const space = into(axis, source);
  const band = space.height / slices;
  return Array.from({ length: slices }, (_, index) => {
    const top = space.top + index * band;
    return {
      region: outOf(axis, { ...space, top, height: band }),
      layer: outOf(axis, { ...space, top, height: band * LAYER_REACH }),
    };
  });
}

export function genieFrame(
  source: GenieRect,
  target: GenieRect,
  progress: number,
  slices: number,
  pixel = 0,
): GenieSlice[] {
  const axis = genieAxis(source, target);
  const space = into(axis, source);
  const band = space.height / slices;
  const bands = genieBands(source, target, slices);
  return genieQuads(space, into(axis, target), progress, slices, pixel).map((quad, index) => {
    const { layer } = bands[index] as GenieBand;
    const top = space.top + index * band;
    const screenBand = quad.bottom - quad.top;
    const overlap =
      index < slices - 1 ? Math.min((SEAM_PX * band) / screenBand, band * (LAYER_REACH - 1)) : 0;
    const kept = outOf(axis, { ...space, top, height: band + overlap });
    const from = [
      out(axis, space.left, top),
      out(axis, space.left + space.width, top),
      out(axis, space.left + space.width, top + band),
      out(axis, space.left, top + band),
    ] as Corners;
    const to = [
      out(axis, quad.topEdges[0], quad.top),
      out(axis, quad.topEdges[1], quad.top),
      out(axis, quad.bottomEdges[1], quad.bottom),
      out(axis, quad.bottomEdges[0], quad.bottom),
    ] as Corners;
    const homography = multiply(squareToQuad(to), invert(squareToQuad(from)));
    const local = multiply(
      translation(-layer.left, -layer.top),
      multiply(homography, translation(layer.left, layer.top)),
    );
    return {
      transform: matrix3d(local),
      clipPath: `inset(${px(kept.top - layer.top)} ${px(layer.left + layer.width - (kept.left + kept.width))} ${px(layer.top + layer.height - (kept.top + kept.height))} ${px(kept.left - layer.left)})`,
    };
  });
}

export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  const slope = (a: number, b: number, t: number) =>
    3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t ** 2;
  return (x: number): number => {
    if (x <= 0 || x >= 1) {
      return Math.min(Math.max(x, 0), 1);
    }
    let t = x;
    for (let step = 0; step < 8; step += 1) {
      const error = curve(x1, x2, t) - x;
      const gradient = slope(x1, x2, t);
      if (Math.abs(error) < 1e-6 || Math.abs(gradient) < 1e-6) {
        break;
      }
      t = Math.min(Math.max(t - error / gradient, 0), 1);
    }
    return curve(y1, y2, t);
  };
}

function into(axis: GenieAxis, rect: GenieRect): GenieRect {
  if (axis === "down") {
    return rect;
  }
  return axis === "right"
    ? { left: rect.top, top: rect.left, width: rect.height, height: rect.width }
    : { left: rect.top, top: -(rect.left + rect.width), width: rect.height, height: rect.width };
}

function outOf(axis: GenieAxis, rect: GenieRect): GenieRect {
  if (axis === "down") {
    return rect;
  }
  return axis === "right"
    ? { left: rect.top, top: rect.left, width: rect.height, height: rect.width }
    : { left: -(rect.top + rect.height), top: rect.left, width: rect.height, height: rect.width };
}

function out(axis: GenieAxis, x: number, y: number): GeniePoint {
  if (axis === "down") {
    return { x, y };
  }
  return axis === "right" ? { x: y, y: x } : { x: -y, y: x };
}

function squareToQuad([p0, p1, p2, p3]: Corners): Matrix3 {
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = det ? (dx3 * dy2 - dx2 * dy3) / det : 0;
  const h = det ? (dx1 * dy3 - dx3 * dy1) / det : 0;
  return [
    p1.x - p0.x + g * p1.x,
    p3.x - p0.x + h * p3.x,
    p0.x,
    p1.y - p0.y + g * p1.y,
    p3.y - p0.y + h * p3.y,
    p0.y,
    g,
    h,
    1,
  ];
}

function multiply(a: Matrix3, b: Matrix3): Matrix3 {
  const at = (m: Matrix3, row: number, column: number) => m[row * 3 + column] ?? 0;
  return Array.from({ length: 9 }, (_, index) => {
    const row = Math.floor(index / 3);
    const column = index % 3;
    return (
      at(a, row, 0) * at(b, 0, column) +
      at(a, row, 1) * at(b, 1, column) +
      at(a, row, 2) * at(b, 2, column)
    );
  }) as Matrix3;
}

function invert([a, b, c, d, e, f, g, h, i]: Matrix3): Matrix3 {
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C || 1;
  return [
    A / det,
    -(b * i - c * h) / det,
    (b * f - c * e) / det,
    B / det,
    (a * i - c * g) / det,
    -(a * f - c * d) / det,
    C / det,
    -(a * h - b * g) / det,
    (a * e - b * d) / det,
  ];
}

function translation(x: number, y: number): Matrix3 {
  return [1, 0, x, 0, 1, y, 0, 0, 1];
}

function matrix3d(m: Matrix3): string {
  const w = m[8] || 1;
  const values = [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, m[8]].map(
    (value) => round((value ?? 0) / w, 6),
  );
  return `matrix3d(${values.join(", ")})`;
}

function sparkler(): Sparkle {
  let layer: HTMLElement | null = null;
  let alive = 0;
  return (x, y, [dx, dy], size) => {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = SPARKLES_CLASS;
      layer.setAttribute("aria-hidden", "true");
      layer.setAttribute("data-genie-sparkles", "");
      document.body.append(layer);
    }
    const sparkle = document.createElement("span");
    sparkle.className = SPARKLE_CLASS;
    sparkle.textContent = SPARKLE;
    Object.assign(sparkle.style, { left: px(x), top: px(y), color: SPARKLE_COLOR });
    layer.append(sparkle);
    alive += 1;
    const fade = sparkle.animate(
      [
        { opacity: 1, transform: `translate(-50%, -50%) scale(${round(size)})` },
        {
          opacity: 0,
          transform: `translate(calc(-50% + ${px(dx)}), calc(-50% + ${px(dy)})) scale(${round(size * 0.4)}) rotate(90deg)`,
        },
      ],
      { duration: SPARKLE_LIFETIME_MS, easing: "ease-out", fill: "forwards" },
    );
    fade.finished.then(noop, noop).finally(() => {
      sparkle.remove();
      alive -= 1;
      if (alive === 0) {
        layer?.remove();
        layer = null;
      }
    });
  };
}

function sparkleAlong(sparkle: Sparkle, from: GeniePoint, to: GeniePoint) {
  const along = 0.1 + Math.random() * 0.8;
  sparkle(
    from.x + (to.x - from.x) * along + (Math.random() - 0.5) * 8,
    from.y + (to.y - from.y) * along + (Math.random() - 0.5) * 8,
    [(Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24],
    0.8 + Math.random() * 0.4,
  );
}

function burst(sparkle: Sparkle | null, { x, y }: { x: number; y: number }) {
  for (let index = 0; index < SPARKLE_BURST; index += 1) {
    const angle = (index / SPARKLE_BURST) * Math.PI * 2 + Math.random() * 0.6;
    const reach = 18 + Math.random() * 14;
    sparkle?.(x, y, [Math.cos(angle) * reach, Math.sin(angle) * reach], 0.9 + Math.random() * 0.5);
  }
}

function settleWith(
  finished: Promise<void>,
  overlay: HTMLElement,
  stop: () => void,
): GeniePlayback {
  let disposed = false;
  return {
    finished: new Promise<void>((resolve) => {
      finished.then(() => {
        if (!disposed) {
          resolve();
        }
      }, noop);
    }),
    dispose: () => {
      disposed = true;
      stop();
      overlay.remove();
    },
  };
}

function snapshotOf(element: HTMLElement, box: GenieRect, bleed: number): HTMLElement {
  const copy = element.cloneNode(true) as HTMLElement;
  Object.assign(copy.style, ROOT_RESET, {
    top: `${bleed}px`,
    left: `${bleed}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  });
  const originals = element.querySelectorAll("img");
  copy.querySelectorAll("img").forEach((image, index) => {
    const original = originals[index];
    if (!original?.complete || !original.currentSrc) {
      image.remove();
      return;
    }
    image.removeAttribute("srcset");
    image.removeAttribute("sizes");
    image.src = original.currentSrc;
    image.loading = "eager";
    image.decoding = "sync";
  });
  return copy;
}

function edgeAt(quads: GenieQuad[], fraction: number, inset: number): GenieEdge | null {
  const position = Math.min(Math.max(fraction, 0), 1) * quads.length;
  const index = Math.min(Math.floor(position), quads.length - 1);
  const quad = quads[index];
  if (!quad) {
    return null;
  }
  const amount = position - index;
  const left = lerp(quad.topEdges[0], quad.bottomEdges[0], amount);
  const right = lerp(quad.topEdges[1], quad.bottomEdges[1], amount);
  return {
    from: lerp(left, right, inset),
    to: lerp(left, right, 1 - inset),
    at: lerp(quad.top, quad.bottom, amount),
  };
}

function glowOf(element: HTMLElement, snapshot: HTMLElement): GenieGlow | null {
  const original = element.querySelector<HTMLElement>("[data-genie-glow]");
  const copy = snapshot.querySelector<HTMLElement>("[data-genie-glow]");
  if (!original || !copy) {
    return null;
  }
  const group = document.createElement("div");
  group.className = GLOW_CLASS;
  group.setAttribute("data-genie-glow", "");
  group.style.filter = getComputedStyle(original).filter;

  const glow = snapshot.cloneNode(true) as HTMLElement;
  glow.style.visibility = "hidden";
  const fill = glow.querySelector<HTMLElement>("[data-genie-glow]");
  Object.assign(fill?.style ?? {}, { visibility: "visible", filter: "none" });
  copy.style.visibility = "hidden";
  return { group, snapshot: glow };
}

function addLayer(
  overlay: HTMLElement,
  snapshot: HTMLElement,
  source: GenieRect,
  box: GenieRect,
): HTMLElement {
  const layer = document.createElement("div");
  layer.className = LAYER_CLASS;
  Object.assign(layer.style, {
    left: px(box.left),
    top: px(box.top),
    width: px(box.width),
    height: px(box.height),
  });
  const band = document.createElement("div");
  band.className = BAND_CLASS;
  Object.assign(band.style, {
    left: px(source.left - box.left),
    top: px(source.top - box.top),
    width: px(source.width),
    height: px(source.height),
  });
  band.append(snapshot.cloneNode(true));
  layer.append(band);
  overlay.append(layer);
  return layer;
}

function toRect({ left, top, width, height }: GenieRect): GenieRect {
  return { left, top, width, height };
}

function prefersReducedMotion(): boolean {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

function smoothstep(value: number): number {
  const t = Math.min(Math.max(value, 0), 1);
  return t * t * (3 - 2 * t);
}

function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function px(value: number): string {
  return `${round(value)}px`;
}

function noop() {}

type Sparkle = (x: number, y: number, drift: [number, number], size: number) => void;

type Corners = [GeniePoint, GeniePoint, GeniePoint, GeniePoint];

type Matrix3 = [number, number, number, number, number, number, number, number, number];
