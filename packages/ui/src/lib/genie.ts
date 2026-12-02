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

export interface GenieOptions {
  direction: "minimize" | "restore";
  duration?: number;
  slices?: number;
  bleed?: number;
}

export interface GeniePlayback {
  finished: Promise<void>;
  dispose: () => void;
}

const REDUCED_DURATION_MS = 200;
const BEND_END = 0.35;
const BOTTOM_END = 0.42;
const TOP_START = 0.3;
const SEAM_PX = 1;
const LAYER_REACH = 1.5;
const MIN_SIZE_PX = 0.5;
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

const BAND_CLASS = css({ position: "absolute", left: "0", margin: "0" });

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
  { direction, duration = 560, slices = 24, bleed = 0 }: GenieOptions,
): GeniePlayback {
  const box = toRect(element.getBoundingClientRect());
  const reduced = prefersReducedMotion();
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
    const layer = addLayer(overlay, snapshot, source, 0, source.height);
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
  const band = source.height / slices;
  const layers = Array.from({ length: slices }, (_, index) =>
    addLayer(overlay, snapshot, source, index * band, band * LAYER_REACH),
  );
  const paint = (progress: number) => {
    genieFrame(source, end, progress, slices).forEach((slice, index) => {
      const style = layers[index]?.style;
      if (style) {
        style.transform = slice.transform;
        style.clipPath = slice.clipPath;
      }
    });
  };
  const ease = cubicBezier(...GENIE_EASING);
  const at = (elapsed: number) => {
    const time = Math.min(Math.max(elapsed / duration, 0), 1);
    return ease(direction === "restore" ? 1 - time : time);
  };

  const sparkle = typeof element.animate === "function" ? sparkler() : null;
  const landing = { x: end.left + end.width / 2, y: end.top + end.height / 2 };
  const trail = (progress: number) => {
    const quads = genieQuads(source, end, progress, slices);
    const head = quads[quads.length - 1];
    const tail = quads[0];
    if (head && progress > 0 && progress < BOTTOM_END) {
      sparkleAlong(sparkle, head.bottomEdges, head.bottom);
    }
    if (tail && progress > TOP_START && progress < 1) {
      sparkleAlong(sparkle, tail.topEdges, tail.top);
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

  const rows = Array.from({ length: slices + 1 }, (_, index) => lerp(top, bottom, index / slices));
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

export function genieFrame(
  source: GenieRect,
  target: GenieRect,
  progress: number,
  slices: number,
): GenieSlice[] {
  const band = source.height / slices;
  return genieQuads(source, target, progress, slices).map((quad, index) => {
    const screenBand = quad.bottom - quad.top;
    const overlap =
      index < slices - 1 ? Math.min((SEAM_PX * band) / screenBand, band * (LAYER_REACH - 1)) : 0;
    return {
      transform: quadMatrix(source, index * band, band, quad),
      clipPath: `inset(0 0 ${px(band * LAYER_REACH - band - overlap)} 0)`,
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

function quadMatrix(source: GenieRect, bandTop: number, band: number, quad: GenieQuad): string {
  const originY = source.top + bandTop;
  const x0 = quad.topEdges[0] - source.left;
  const x1 = quad.topEdges[1] - source.left;
  const x2 = quad.bottomEdges[1] - source.left;
  const x3 = quad.bottomEdges[0] - source.left;
  const y0 = quad.top - originY;
  const y2 = quad.bottom - originY;
  const h = (x1 - x0) / (x2 - x3) - 1;

  const values = [
    (x1 - x0) / source.width,
    0,
    0,
    0,
    (x3 - x0 + h * x3) / band,
    (y2 - y0 + h * y2) / band,
    0,
    h / band,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ].map((value) => round(value, 6));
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

function sparkleAlong(sparkle: Sparkle | null, [left, right]: [number, number], y: number) {
  const width = right - left;
  sparkle?.(
    left + width * (0.1 + Math.random() * 0.8),
    y + (Math.random() - 0.5) * 8,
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

function addLayer(
  overlay: HTMLElement,
  snapshot: HTMLElement,
  source: GenieRect,
  bandTop: number,
  height: number,
): HTMLElement {
  const layer = document.createElement("div");
  layer.className = LAYER_CLASS;
  Object.assign(layer.style, {
    left: `${source.left}px`,
    top: `${source.top + bandTop}px`,
    width: `${source.width}px`,
    height: `${height}px`,
  });
  const band = document.createElement("div");
  band.className = BAND_CLASS;
  Object.assign(band.style, {
    top: `${-bandTop}px`,
    width: `${source.width}px`,
    height: `${source.height}px`,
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
