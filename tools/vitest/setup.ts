import "@testing-library/jest-dom/vitest";

process.env.SKIP_ENV_VALIDATION = "true";

// jsdom lacks IntersectionObserver; tests may override this no-op stub.
if (!("IntersectionObserver" in globalThis)) {
  class IntersectionObserverStub {
    readonly root = null;
    readonly rootMargin = "";
    readonly thresholds: ReadonlyArray<number> = [];
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  globalThis.IntersectionObserver =
    IntersectionObserverStub as unknown as typeof globalThis.IntersectionObserver;
}

// jsdom lacks ResizeObserver.
if (!("ResizeObserver" in globalThis)) {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof globalThis.ResizeObserver;
}

// jsdom lacks matchMedia; it defaults to no match, and tests may override it.
if (typeof globalThis.matchMedia !== "function") {
  globalThis.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof globalThis.matchMedia;
}

// jsdom throws "Not implemented" for media playback, which Video calls imperatively.
if (typeof globalThis.HTMLMediaElement !== "undefined") {
  const media = globalThis.HTMLMediaElement.prototype;
  media.play = () => Promise.resolve();
  media.pause = () => {};
  media.load = () => {};
}
