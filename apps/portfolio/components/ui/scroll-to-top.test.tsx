import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let currentPathname: string;

vi.mock("next/navigation", () => ({
  usePathname: () => currentPathname,
}));

import { ScrollToTop } from "./scroll-to-top";

describe("ScrollToTop", () => {
  beforeEach(() => {
    currentPathname = "/";
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
    vi.restoreAllMocks();
  });

  it("renders nothing", () => {
    const { container } = render(<ScrollToTop />);
    expect(container).toBeEmptyDOMElement();
  });

  it("scrolls to the top on mount", () => {
    render(<ScrollToTop />);

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
  });

  it("scrolls again when the pathname changes", () => {
    const { rerender } = render(<ScrollToTop />);
    expect(window.scrollTo).toHaveBeenCalledTimes(1);

    currentPathname = "/work/example";
    rerender(<ScrollToTop />);

    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });

  it("leaves back and forward to the restored position", () => {
    const { rerender } = render(<ScrollToTop />);

    window.history.pushState(null, "", "/work/example");
    window.dispatchEvent(new PopStateEvent("popstate"));
    currentPathname = "/work/example";
    rerender(<ScrollToTop />);

    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });

  it("scrolls on the next link after a traversal that kept the path", () => {
    const { rerender } = render(<ScrollToTop />);

    window.history.pushState(null, "", "/#top");
    window.dispatchEvent(new PopStateEvent("popstate"));
    currentPathname = "/work/example";
    rerender(<ScrollToTop />);

    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });

  it("stays at the anchor a link points to", () => {
    window.history.replaceState(null, "", "/cv#education");
    currentPathname = "/cv";
    render(
      <>
        <span id="education" />
        <ScrollToTop />
      </>,
    );

    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("scrolls to the top when the page has no such anchor", () => {
    window.history.replaceState(null, "", "/cv#gone");
    currentPathname = "/cv";
    render(<ScrollToTop />);

    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });
});
