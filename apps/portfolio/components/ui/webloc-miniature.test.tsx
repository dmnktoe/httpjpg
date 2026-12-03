import { render } from "@testing-library/react";

import { WeblocMiniature } from "./webloc-miniature";

describe("WeblocMiniature", () => {
  it("shows the page's picture on a document", () => {
    const { container } = render(<WeblocMiniature image="https://example.com/cover.jpg" />);
    const icon = container.querySelector("[data-webloc-miniature] svg");

    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.querySelector("image")).toHaveAttribute("href", "https://example.com/cover.jpg");
    expect(icon?.textContent).not.toContain("(っ◔◡◔)っ");
  });

  it("puts the preview pill's kaomoji in the picture's place on a page without one", () => {
    const { container } = render(<WeblocMiniature />);
    const icon = container.querySelector("[data-webloc-miniature] svg");

    expect(icon?.querySelector("image")).toBeNull();
    expect(icon?.textContent).toContain("(っ◔◡◔)っ");
  });

  it("gives every copy its own gradients, as the dock draws one in the slot and one in the reflection", () => {
    const { container } = render(
      <>
        <WeblocMiniature />
        <WeblocMiniature />
      </>,
    );
    const ids = Array.from(
      container.querySelectorAll("linearGradient, radialGradient"),
      (gradient) => gradient.id,
    );

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const shape of container.querySelectorAll("[fill^='url(#']")) {
      expect(ids).toContain(shape.getAttribute("fill")?.slice(5, -1));
    }
  });
});
