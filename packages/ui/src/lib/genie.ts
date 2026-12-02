import { css } from "styled-system/css";

export interface GenieRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GenieSlice {
  transform: string;
  clipPath: string;
}

export interface GenieOptions {
  /** `minimize` pours the element into the target; `restore` plays the same motion backwards. */
  direction: "minimize" | "restore";
  /** @default 560 */
  duration?: number;
  /** Horizontal slices of the snapshot; more is smoother. @default 24 */
  slices?: number;
  /** Pixels copied around the element's box, for a glow or shadow that reaches past it. @default 0 */
  bleed?: number;
}

export interface GeniePlayback {
  /** Resolves once the motion has played out; never settles after `dispose`. */
  finished: Promise<void>;
  /** Removes the overlay. Until then it holds the last frame, so the caller can swap in the real element first. */
  dispose: () => void;
}

const SAMPLES = 30;
const REDUCED_DURATION_MS = 200;
// The sides bend into the funnel first, the bottom edge reaches the dock next, and the top follows it down.
const BEND_END = 0.35;
const BOTTOM_END = 0.42;
const TOP_START = 0.3;
const SEAM_PX = 0.75;
const MIN_SIZE_PX = 0.5;
// Gathers speed on the way into the dock; played backwards it slows into place.
const GENIE_EASING = "cubic-bezier(0.5, 0.05, 0.75, 0.55)";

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
};

const OVERLAY_CLASS = css({
  position: "fixed",
  inset: "0",
  zIndex: "widget",
  filter: "drop-shadow(0 0.625rem 1rem rgba(0, 0, 0, 0.35))",
  pointerEvents: "none",
  overflow: "hidden",
});

const LAYER_CLASS = css({ position: "absolute", margin: "0", willChange: "transform, clip-path" });

/**
 * Mac OS X's genie: copies of `element`, one per horizontal slice, bend into a funnel and are
 * sucked down into `target`. The element itself is left alone; hide it while this plays.
 */
export function playGenie(
  element: HTMLElement,
  target: GenieRect,
  { direction, duration = 560, slices = 24, bleed = 0 }: GenieOptions,
): GeniePlayback {
  const box = toRect(element.getBoundingClientRect());
  if (typeof element.animate !== "function" || !box.width || !box.height) {
    return { finished: Promise.resolve(), dispose: noop };
  }

  const source = {
    left: box.left - bleed,
    top: box.top - bleed,
    width: box.width + bleed * 2,
    height: box.height + bleed * 2,
  };
  const reduced = prefersReducedMotion();
  const snapshot = snapshotOf(element, box, bleed);
  const overlay = document.createElement("div");
  overlay.className = OVERLAY_CLASS;
  overlay.setAttribute("aria-hidden", "true");
  overlay.setAttribute("inert", "");
  overlay.setAttribute("data-genie", direction);
  document.body.append(overlay);

  const timing: KeyframeAnimationOptions = {
    duration: reduced ? REDUCED_DURATION_MS : duration,
    easing: reduced ? "ease-out" : GENIE_EASING,
    direction: direction === "restore" ? "reverse" : "normal",
    fill: "both",
  };
  const animations = reduced
    ? [addLayer(overlay, snapshot, source, "50% 100%").animate(FADE_KEYFRAMES, timing)]
    : genieKeyframes(source, toRect(target), slices).map((keyframes, index) =>
        addLayer(overlay, snapshot, source, `0 ${(index * source.height) / slices}px`).animate(
          keyframes,
          timing,
        ),
      );

  let disposed = false;
  const finished = new Promise<void>((resolve) => {
    Promise.all(animations.map((animation) => animation.finished)).then(() => {
      if (!disposed) {
        resolve();
      }
    }, noop);
  });

  return {
    finished,
    dispose: () => {
      disposed = true;
      for (const animation of animations) {
        animation.cancel();
      }
      overlay.remove();
    },
  };
}

/** One keyframe list per slice, top to bottom: offset 0 is in place, 1 is inside `target`. */
export function genieKeyframes(
  source: GenieRect,
  target: GenieRect,
  slices: number,
  samples = SAMPLES,
): Keyframe[][] {
  const frames = Array.from({ length: samples + 1 }, (_, step) =>
    genieFrame(source, target, step / samples, slices),
  );
  return Array.from({ length: slices }, (_, index) =>
    frames.map((frame, step) => ({ ...frame[index], offset: step / samples })),
  );
}

/**
 * Where each slice sits at `progress`. A slice is a full copy of the source, clipped to its band
 * and placed with `transform-origin: 0 <band top>`; the clip follows the funnel's curved sides.
 */
export function genieFrame(
  source: GenieRect,
  target: GenieRect,
  progress: number,
  slices: number,
): GenieSlice[] {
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
  const band = source.height / slices;

  const edgesAt = (y: number): [number, number] => {
    const along = smoothstep((y - source.top) / span);
    return [
      lerp(source.left, lerp(source.left, target.left, along), bend),
      lerp(sourceRight, lerp(sourceRight, targetRight, along), bend),
    ];
  };

  return Array.from({ length: slices }, (_, index) => {
    const startY = lerp(top, bottom, index / slices);
    const endY = lerp(top, bottom, (index + 1) / slices);
    const [startLeft, startRight] = edgesAt(startY);
    const [endLeft, endRight] = edgesAt(endY);
    const left = Math.min(startLeft, endLeft);
    const scaleX = Math.max(Math.max(startRight, endRight) - left, MIN_SIZE_PX) / source.width;
    const scaleY = Math.max(endY - startY, MIN_SIZE_PX) / band;
    const bandTop = index * band;
    // Neighbours overlap by a fraction of a screen pixel, so no seam shows between them.
    const overlap = Math.min(SEAM_PX / scaleY, band / 2);
    const x = (edge: number) => px((edge - left) / scaleX);
    const upper = px(bandTop - overlap);
    const lower = px(bandTop + band + overlap);

    return {
      transform: `translate(${px(left - source.left)}, ${px(startY - source.top - bandTop)}) scale(${round(scaleX, 4)}, ${round(scaleY, 4)})`,
      clipPath: `polygon(${x(startLeft)} ${upper}, ${x(startRight)} ${upper}, ${x(endRight)} ${lower}, ${x(endLeft)} ${lower})`,
    };
  });
}

function snapshotOf(element: HTMLElement, box: GenieRect, bleed: number): HTMLElement {
  const copy = element.cloneNode(true) as HTMLElement;
  // A fixed or dragged original would place its copy by its own offsets; the layer places it.
  Object.assign(copy.style, ROOT_RESET, {
    top: `${bleed}px`,
    left: `${bleed}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  });
  const originals = element.querySelectorAll("img");
  copy.querySelectorAll("img").forEach((image, index) => {
    const original = originals[index];
    // One the original never loaded is out of sight; copies of it would only start loading it.
    if (!original?.complete || !original.currentSrc) {
      image.remove();
      return;
    }
    // A copied srcset is resolved again asynchronously and paints blank for a frame or two; the
    // URL the original shows is already decoded and in the memory cache.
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
  origin: string,
): HTMLElement {
  const layer = document.createElement("div");
  layer.className = LAYER_CLASS;
  Object.assign(layer.style, {
    left: `${source.left}px`,
    top: `${source.top}px`,
    width: `${source.width}px`,
    height: `${source.height}px`,
    transformOrigin: origin,
  });
  layer.append(snapshot.cloneNode(true));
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
