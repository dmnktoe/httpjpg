import { afterEach, vi } from "vitest";

import {
  cubicBezier,
  type GenieQuad,
  type GenieRect,
  type GenieSlice,
  genieFrame,
  genieQuads,
  playGenie,
} from "./genie";

const WINDOW: GenieRect = { left: 1000, top: 150, width: 224, height: 288 };
const DOCK: GenieRect = { left: 625, top: 752, width: 30, height: 41 };
const SLICES = 12;
const BAND = WINDOW.height / SLICES;

interface FakeAnimation {
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions;
  target: HTMLElement;
  finished: Promise<void>;
  cancel: ReturnType<typeof vi.fn>;
  finish: () => void;
}

function project(slice: GenieSlice, index: number, x: number, y: number): [number, number] {
  const m = (slice.transform.match(/-?[\d.e-]+/g) ?? []).slice(1).map(Number);
  const [a1 = 1, , , d1 = 0, a2 = 0, b2 = 1, , d2 = 0, , , , , a4 = 0, b4 = 0, , d4 = 1] = m;
  const w = d1 * x + d2 * y + d4;
  return [
    WINDOW.left + (a1 * x + a2 * y + a4) / w,
    WINDOW.top + index * BAND + ((m[1] ?? 0) * x + b2 * y + b4) / w,
  ];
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
      const finished = new Promise<Animation>((resolve) => {
        finish = () => resolve({} as Animation);
      });
      const animation = { keyframes, options, target: this, finished, cancel: vi.fn(), finish };
      animations.push(animation as unknown as FakeAnimation);
      return animation;
    }),
  });
  return animations;
}

function stubFrames() {
  let queue: FrameRequestCallback[] = [];
  let now = 0;
  const cancel = vi.fn(() => {
    queue = [];
  });
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => {
      queue.push(callback);
      return queue.length;
    }),
  );
  vi.stubGlobal("cancelAnimationFrame", cancel);
  return {
    cancel,
    step(ms: number) {
      now += ms;
      const due = queue;
      queue = [];
      for (const callback of due) {
        callback(now);
      }
    },
  };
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

function layers(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-genie] > div"));
}

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches }));
}

afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, "animate");
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("genieQuads", () => {
  it("leaves every band in place at the start", () => {
    const quads = genieQuads(WINDOW, DOCK, 0, SLICES);

    expect(quads).toHaveLength(SLICES);
    for (const [index, quad] of quads.entries()) {
      expect(quad.top).toBeCloseTo(WINDOW.top + index * BAND, 6);
      expect(quad.topEdges).toEqual([1000, 1224]);
      expect(quad.bottomEdges).toEqual([1000, 1224]);
    }
  });

  it("lands every band inside the target at the end", () => {
    for (const quad of genieQuads(WINDOW, DOCK, 1, SLICES)) {
      expect(quad.top).toBeGreaterThanOrEqual(DOCK.top - 1);
      expect(quad.bottom).toBeLessThanOrEqual(DOCK.top + DOCK.height + 1);
      expect(quad.topEdges[0]).toBeCloseTo(DOCK.left, 1);
      expect(quad.bottomEdges[1]).toBeCloseTo(DOCK.left + DOCK.width, 1);
    }
  });

  it("narrows into a funnel that reaches the target before the top lets go", () => {
    const quads = genieQuads(WINDOW, DOCK, 0.5, SLICES);
    const widths = quads.map((quad) => quad.bottomEdges[1] - quad.bottomEdges[0]);

    expect(widths.at(-1)).toBeCloseTo(DOCK.width, 0);
    expect(widths[0]).toBeGreaterThan(DOCK.width * 3);
    for (let index = 1; index < widths.length; index += 1) {
      expect(widths[index]).toBeLessThanOrEqual((widths[index - 1] ?? 0) + 0.01);
    }
    expect(Math.abs((quads.at(-1)?.bottom ?? 0) - (DOCK.top + DOCK.height))).toBeLessThan(1);
    expect(quads[0]?.top).toBeLessThan(DOCK.top - WINDOW.height);
  });

  it("shares every edge with the band below", () => {
    const quads = genieQuads(WINDOW, DOCK, 0.6, SLICES);

    for (let index = 1; index < quads.length; index += 1) {
      const above = quads[index - 1] as GenieQuad;
      const below = quads[index] as GenieQuad;
      expect(below.top).toBe(above.bottom);
      expect(below.topEdges).toEqual(above.bottomEdges);
    }
  });
});

describe("genieFrame", () => {
  it("warps each band of the copy onto its quad", () => {
    const quads = genieQuads(WINDOW, DOCK, 0.45, SLICES);

    for (const [index, slice] of genieFrame(WINDOW, DOCK, 0.45, SLICES).entries()) {
      const quad = quads[index] as GenieQuad;
      const [topLeft, top] = project(slice, index, 0, 0);
      const [bottomRight, bottom] = project(slice, index, WINDOW.width, BAND);
      expect(top).toBeCloseTo(quad.top, 2);
      expect(topLeft).toBeCloseTo(quad.topEdges[0], 2);
      expect(bottom).toBeCloseTo(quad.bottom, 2);
      expect(bottomRight).toBeCloseTo(quad.bottomEdges[1], 2);
    }
  });

  it("draws a row where the band above leaves it, so the picture runs on without a step", () => {
    const frame = genieFrame(WINDOW, DOCK, 0.5, SLICES);

    for (let index = 1; index < frame.length; index += 1) {
      for (const x of [0, WINDOW.width / 3, WINDOW.width]) {
        const [aboveX, aboveY] = project(frame[index - 1] as GenieSlice, index - 1, x, BAND);
        const [belowX, belowY] = project(frame[index] as GenieSlice, index, x, 0);
        expect(belowX).toBeCloseTo(aboveX, 2);
        expect(belowY).toBeCloseTo(aboveY, 2);
      }
    }
  });

  it("lets every band but the last reach under the next one so no seam shows", () => {
    const frame = genieFrame(WINDOW, DOCK, 0.5, SLICES);
    const reach = (slice: GenieSlice) =>
      BAND * 1.5 - Number.parseFloat(slice.clipPath.split(" ")[2] ?? "0");

    expect(reach(frame[0] as GenieSlice)).toBeGreaterThan(BAND);
    expect(reach(frame.at(-1) as GenieSlice)).toBeCloseTo(BAND, 2);
  });
});

describe("cubicBezier", () => {
  it("follows the curve from rest to rest", () => {
    const ease = cubicBezier(0.42, 0, 0.58, 1);

    expect(ease(0)).toBe(0);
    expect(ease(0.5)).toBeCloseTo(0.5, 4);
    expect(ease(1)).toBe(1);
    expect(ease(0.25)).toBeLessThan(0.25);
  });
});

describe("playGenie", () => {
  it("settles at once where the browser cannot animate", async () => {
    vi.stubGlobal("requestAnimationFrame", undefined);
    const element = windowElement();

    const playback = playGenie(element, DOCK, { direction: "minimize" });

    await expect(playback.finished).resolves.toBeUndefined();
    expect(document.querySelector("[data-genie]")).toBeNull();
    expect(() => playback.dispose()).not.toThrow();
  });

  it("places a fixed or dragged original's copies by the layer, not by its own offsets", () => {
    stubFrames();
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

  it("shows the copy of a window that is already being hidden for the dock", () => {
    stubFrames();
    const element = windowElement();
    element.setAttribute("data-minimized", "true");
    element.style.visibility = "hidden";

    playGenie(element, DOCK, { direction: "minimize", slices: 2 });

    for (const copy of document.querySelectorAll<HTMLElement>(
      '[data-genie] [data-testid="window"]',
    )) {
      expect(copy.style.visibility).toBe("visible");
    }
  });

  it("carries a margin around the box along for a glow that reaches past it", () => {
    stubFrames();

    playGenie(windowElement(), DOCK, { direction: "minimize", slices: 2, bleed: 16 });

    const [first, second] = layers();
    expect(first?.style).toMatchObject({
      left: "984px",
      top: "134px",
      width: "256px",
      height: "240px",
    });
    expect(second?.style.top).toBe("294px");
    expect(second?.querySelector<HTMLElement>("div")?.style.top).toBe("-160px");
    expect(first?.querySelector<HTMLElement>('[data-testid="window"]')?.style).toMatchObject({
      top: "16px",
      left: "16px",
    });
  });

  it("pours bands of a copy into the target, hidden from assistive tech", () => {
    const frames = stubFrames();
    const element = windowElement();

    playGenie(element, DOCK, { direction: "minimize", slices: 6 });

    const overlay = document.querySelector("[data-genie]");
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay).toHaveAttribute("inert");
    expect(overlay?.querySelectorAll('[data-testid="window"]')).toHaveLength(6);
    expect(layers()[2]?.style.transform).toBe(genieFrame(WINDOW, DOCK, 0, 6)[2]?.transform);
    expect(document.querySelectorAll('[data-testid="window"]')[0]).toBe(element);

    frames.step(16);
    frames.step(280);

    expect(layers()[2]?.style.transform).not.toBe(genieFrame(WINDOW, DOCK, 0, 6)[2]?.transform);
  });

  it("plays the same motion backwards to restore", () => {
    const frames = stubFrames();

    playGenie(windowElement(), DOCK, { direction: "restore", slices: 4 });

    expect(layers()[1]?.style.transform).toBe(genieFrame(WINDOW, DOCK, 1, 4)[1]?.transform);

    frames.step(16);
    frames.step(560);

    expect(layers()[1]?.style.transform).toBe(genieFrame(WINDOW, DOCK, 0, 4)[1]?.transform);
  });

  it("holds the last frame once it has played until the caller disposes of it", async () => {
    const frames = stubFrames();
    const playback = playGenie(windowElement(), DOCK, { direction: "minimize", slices: 4 });

    frames.step(16);
    frames.step(600);
    await playback.finished;

    expect(document.querySelector("[data-genie]")).not.toBeNull();
    expect(layers()[0]?.style.transform).toBe(genieFrame(WINDOW, DOCK, 1, 4)[0]?.transform);

    playback.dispose();

    expect(document.querySelector("[data-genie]")).toBeNull();
    expect(frames.cancel).toHaveBeenCalled();
  });

  it("never settles once disposed", async () => {
    const frames = stubFrames();
    const playback = playGenie(windowElement(), DOCK, { direction: "minimize", slices: 4 });
    const settled = vi.fn();
    playback.finished.then(settled);

    frames.step(16);
    playback.dispose();
    frames.step(600);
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
    stubFrames();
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

  describe("sparkles", () => {
    function sparkles(): HTMLElement[] {
      return Array.from(document.querySelectorAll<HTMLElement>("[data-genie-sparkles] > span"));
    }

    function atLanding(): HTMLElement[] {
      return sparkles().filter(
        (sparkle) => sparkle.style.left === "640px" && sparkle.style.top === "772.5px",
      );
    }

    it("trails the cursor's sparkles behind the window as it pours", () => {
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      stubAnimate();
      const frames = stubFrames();

      playGenie(windowElement(), DOCK, { direction: "minimize", slices: 4 });
      frames.step(16);
      frames.step(100);
      frames.step(100);

      expect(sparkles().length).toBeGreaterThanOrEqual(2);
      for (const sparkle of sparkles()) {
        expect(sparkle).toHaveTextContent("✧");
        expect(sparkle.style.color).toContain("--work-accent");
      }
      expect(document.querySelector("[data-genie-sparkles]")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
      vi.restoreAllMocks();
    });

    it("bursts where the window lands in the dock", () => {
      stubAnimate();
      const frames = stubFrames();

      playGenie(windowElement(), DOCK, { direction: "minimize", slices: 4 });
      frames.step(16);
      expect(atLanding()).toHaveLength(0);
      frames.step(600);

      expect(atLanding()).toHaveLength(7);
    });

    it("bursts where a window leaves the dock to come back", () => {
      stubAnimate();
      stubFrames();

      playGenie(windowElement(), DOCK, { direction: "restore", slices: 4 });

      expect(atLanding()).toHaveLength(7);
    });

    it("lets the sparkles fade on their own and clears the layer with the last one", async () => {
      const animations = stubAnimate();
      const frames = stubFrames();
      const playback = playGenie(windowElement(), DOCK, { direction: "minimize", slices: 4 });
      frames.step(16);
      frames.step(600);
      await playback.finished;

      playback.dispose();

      expect(document.querySelector("[data-genie]")).toBeNull();
      expect(sparkles().length).toBeGreaterThan(0);

      for (const animation of animations) {
        animation.finish();
      }
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(document.querySelector("[data-genie-sparkles]")).toBeNull();
    });

    it("stays still for visitors who asked for less motion", () => {
      stubReducedMotion(true);
      stubAnimate();

      playGenie(windowElement(), DOCK, { direction: "restore" });

      expect(document.querySelector("[data-genie-sparkles]")).toBeNull();
    });
  });
});
