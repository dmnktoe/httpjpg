import { afterEach, vi } from "vitest";

import { type GenieRect, type GenieSlice, genieFrame, genieKeyframes, playGenie } from "./genie";

const WINDOW: GenieRect = { left: 1000, top: 150, width: 224, height: 288 };
const DOCK: GenieRect = { left: 625, top: 752, width: 30, height: 41 };
const SLICES = 12;

interface ScreenBand {
  top: number;
  bottom: number;
  topEdges: [number, number];
  bottomEdges: [number, number];
}

interface FakeAnimation {
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions;
  target: HTMLElement;
  finished: Promise<void>;
  cancel: ReturnType<typeof vi.fn>;
  finish: () => void;
}

/** Where a slice's clipped band lands on screen. */
function screenBand(slice: GenieSlice, index: number, source = WINDOW): ScreenBand {
  const [tx, ty, sx, sy] = (slice.transform.match(/-?[\d.]+/g)?.map(Number) ?? [
    0, 0, 1, 1,
  ]) as number[];
  const points = (slice.clipPath.match(/-?[\d.]+px -?[\d.]+px/g) ?? []).map(
    (pair) => pair.split(" ").map((value) => Number.parseFloat(value)) as [number, number],
  );
  const bandTop = (index * source.height) / SLICES;
  const toX = (x: number) => source.left + (tx ?? 0) + (sx ?? 1) * x;
  const toY = (y: number) => source.top + bandTop + (ty ?? 0) + (sy ?? 1) * (y - bandTop);
  const [topLeft, topRight, bottomRight, bottomLeft] = points as [number, number][];
  return {
    top: toY(topLeft?.[1] ?? 0),
    bottom: toY(bottomLeft?.[1] ?? 0),
    topEdges: [toX(topLeft?.[0] ?? 0), toX(topRight?.[0] ?? 0)],
    bottomEdges: [toX(bottomLeft?.[0] ?? 0), toX(bottomRight?.[0] ?? 0)],
  };
}

function stubAnimate(): FakeAnimation[] {
  const animations: FakeAnimation[] = [];
  Object.defineProperty(HTMLElement.prototype, "animate", {
    configurable: true,
    writable: true,
    value: vi.fn(function animate(
      this: HTMLElement,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions,
    ) {
      let finish = () => {};
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });
      const animation = { keyframes, options, target: this, finished, cancel: vi.fn(), finish };
      animations.push(animation);
      return animation;
    }),
  });
  return animations;
}

function windowElement(): HTMLElement {
  const element = document.createElement("div");
  element.setAttribute("data-testid", "window");
  element.innerHTML = '<img alt="Harbour" srcset="/a-320.jpg 320w, /a-640.jpg 640w" sizes="224px">';
  element.getBoundingClientRect = () =>
    DOMRect.fromRect({ x: 1000, y: 150, width: 224, height: 288 });
  document.body.append(element);
  return element;
}

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches }));
}

afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, "animate");
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("genieFrame", () => {
  it("leaves every slice in place at the start", () => {
    const frame = genieFrame(WINDOW, DOCK, 0, SLICES);

    expect(frame).toHaveLength(SLICES);
    for (const [index, slice] of frame.entries()) {
      expect(slice.transform).toBe("translate(0px, 0px) scale(1, 1)");
      const band = screenBand(slice, index);
      expect(band.topEdges).toEqual([1000, 1224]);
      expect(band.bottomEdges).toEqual([1000, 1224]);
    }
  });

  it("lands every slice inside the target at the end", () => {
    for (const [index, slice] of genieFrame(WINDOW, DOCK, 1, SLICES).entries()) {
      const band = screenBand(slice, index);
      expect(band.top).toBeGreaterThanOrEqual(DOCK.top - 1);
      expect(band.bottom).toBeLessThanOrEqual(DOCK.top + DOCK.height + 1);
      expect(band.topEdges[0]).toBeCloseTo(DOCK.left, 1);
      expect(band.bottomEdges[1]).toBeCloseTo(DOCK.left + DOCK.width, 1);
    }
  });

  it("narrows into a funnel that reaches the target before the top lets go", () => {
    const bands = genieFrame(WINDOW, DOCK, 0.5, SLICES).map((slice, index) =>
      screenBand(slice, index),
    );
    const widths = bands.map((band) => band.bottomEdges[1] - band.bottomEdges[0]);

    expect(widths.at(-1)).toBeCloseTo(DOCK.width, 0);
    expect(widths[0]).toBeGreaterThan(DOCK.width * 3);
    for (let index = 1; index < widths.length; index += 1) {
      expect(widths[index]).toBeLessThanOrEqual((widths[index - 1] ?? 0) + 0.01);
    }
    expect(Math.abs((bands.at(-1)?.bottom ?? 0) - (DOCK.top + DOCK.height))).toBeLessThan(1);
    expect(bands[0]?.top).toBeLessThan(DOCK.top - WINDOW.height);
  });

  it("keeps the funnel's sides continuous from one slice to the next", () => {
    const bands = genieFrame(WINDOW, DOCK, 0.6, SLICES).map((slice, index) =>
      screenBand(slice, index),
    );

    for (let index = 1; index < bands.length; index += 1) {
      const above = bands[index - 1] as ScreenBand;
      const below = bands[index] as ScreenBand;
      expect(below.topEdges[0]).toBeCloseTo(above.bottomEdges[0], 0);
      expect(below.topEdges[1]).toBeCloseTo(above.bottomEdges[1], 0);
    }
  });
});

describe("genieKeyframes", () => {
  it("samples each slice from in place to the target", () => {
    const keyframes = genieKeyframes(WINDOW, DOCK, SLICES, 10);

    expect(keyframes).toHaveLength(SLICES);
    expect(keyframes[3]).toHaveLength(11);
    expect(keyframes[3]?.[0]).toEqual({ ...genieFrame(WINDOW, DOCK, 0, SLICES)[3], offset: 0 });
    expect(keyframes[3]?.[10]).toEqual({ ...genieFrame(WINDOW, DOCK, 1, SLICES)[3], offset: 1 });
  });
});

describe("playGenie", () => {
  it("settles at once where the browser cannot animate", async () => {
    const element = windowElement();

    const playback = playGenie(element, DOCK, { direction: "minimize" });

    await expect(playback.finished).resolves.toBeUndefined();
    expect(document.querySelector("[data-genie]")).toBeNull();
    expect(() => playback.dispose()).not.toThrow();
  });

  it("places a fixed or dragged original's copies by the layer, not by its own offsets", () => {
    stubAnimate();
    const element = windowElement();
    Object.assign(element.style, {
      position: "fixed",
      right: "40px",
      bottom: "40px",
      transform: "translate(-300px, -20px)",
    });

    playGenie(element, DOCK, { direction: "minimize", slices: 2 });

    const copy = document.querySelector<HTMLElement>('[data-genie] [data-testid="window"]');
    expect(copy?.style).toMatchObject({
      position: "absolute",
      top: "0px",
      left: "0px",
      right: "auto",
      bottom: "auto",
      transform: "none",
      width: "224px",
      height: "288px",
    });
  });

  it("carries a margin around the box along for a glow that reaches past it", () => {
    const animations = stubAnimate();

    playGenie(windowElement(), DOCK, { direction: "minimize", slices: 2, bleed: 16 });

    const layer = animations[0]?.target as HTMLElement;
    expect(layer.style).toMatchObject({
      left: "984px",
      top: "134px",
      width: "256px",
      height: "320px",
    });
    expect(layer.querySelector<HTMLElement>('[data-testid="window"]')?.style).toMatchObject({
      top: "16px",
      left: "16px",
    });
  });

  it("pours slices of a copy into the target, hidden from assistive tech", () => {
    const animations = stubAnimate();
    const element = windowElement();

    playGenie(element, DOCK, { direction: "minimize", slices: 6 });

    const overlay = document.querySelector("[data-genie]");
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay).toHaveAttribute("inert");
    expect(overlay?.querySelectorAll('[data-testid="window"]')).toHaveLength(6);
    expect(animations).toHaveLength(6);
    expect(animations[0]?.options).toMatchObject({ direction: "normal", fill: "both" });
    expect(animations[2]?.target.style.transformOrigin).toBe("0px 96px");
    expect(document.querySelectorAll('[data-testid="window"]')[0]).toBe(element);
  });

  it("plays the same motion backwards to restore", () => {
    const animations = stubAnimate();

    playGenie(windowElement(), DOCK, { direction: "restore", slices: 4 });

    expect(animations.every((animation) => animation.options.direction === "reverse")).toBe(true);
  });

  it("holds the last frame once it has played until the caller disposes of it", async () => {
    const animations = stubAnimate();
    const playback = playGenie(windowElement(), DOCK, { direction: "minimize", slices: 4 });

    for (const animation of animations) {
      animation.finish();
    }
    await playback.finished;

    expect(document.querySelector("[data-genie]")).not.toBeNull();

    playback.dispose();

    expect(document.querySelector("[data-genie]")).toBeNull();
    expect(animations[0]?.cancel).toHaveBeenCalled();
  });

  it("never settles once disposed", async () => {
    const animations = stubAnimate();
    const playback = playGenie(windowElement(), DOCK, { direction: "minimize", slices: 4 });
    const settled = vi.fn();
    playback.finished.then(settled);

    playback.dispose();
    for (const animation of animations) {
      animation.finish();
    }
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(settled).not.toHaveBeenCalled();
  });

  it("fades instead of warping for visitors who asked for less motion", () => {
    stubReducedMotion(true);
    const animations = stubAnimate();

    playGenie(windowElement(), DOCK, { direction: "minimize" });

    expect(animations).toHaveLength(1);
    expect(animations[0]?.keyframes.at(-1)).toMatchObject({ opacity: 0 });
    expect(animations[0]?.options.duration).toBe(200);
  });

  it("copies the picture already showing and drops the ones never loaded", () => {
    stubAnimate();
    const element = windowElement();
    element.insertAdjacentHTML("beforeend", '<img alt="Later" src="/b.jpg" loading="lazy">');
    const [shown, later] = Array.from(element.querySelectorAll("img"));
    Object.defineProperty(shown, "complete", { value: true });
    Object.defineProperty(shown, "currentSrc", { value: "http://localhost/a-640.jpg" });
    Object.defineProperty(later, "complete", { value: false });

    playGenie(element, DOCK, { direction: "minimize", slices: 2 });

    const copies = document.querySelectorAll<HTMLImageElement>("[data-genie] img");
    expect(copies).toHaveLength(2);
    expect(copies[0]).toHaveAttribute("src", "http://localhost/a-640.jpg");
    expect(copies[0]).not.toHaveAttribute("srcset");
    expect(copies[0]).toHaveAttribute("alt", "Harbour");
  });
});
