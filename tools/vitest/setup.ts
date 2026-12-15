import "@testing-library/jest-dom/vitest";

process.env.SKIP_ENV_VALIDATION = "true";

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

if (!("ResizeObserver" in globalThis)) {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof globalThis.ResizeObserver;
}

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

if (typeof globalThis.HTMLMediaElement !== "undefined") {
  const media = globalThis.HTMLMediaElement.prototype;
  media.play = () => Promise.resolve();
  media.pause = () => {};
  media.load = () => {};
}

if (typeof globalThis.Element !== "undefined") {
  const element = globalThis.Element.prototype;
  element.setPointerCapture = () => {};
  element.releasePointerCapture = () => {};
}
