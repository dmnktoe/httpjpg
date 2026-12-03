import { render } from "@testing-library/react";

import { WeblocMiniature } from "./webloc-miniature";

describe("WeblocMiniature", () => {
  it("draws the preview pill's kaomoji, heart and arrow on a document", () => {
    const { container } = render(<WeblocMiniature />);
    const icon = container.querySelector("[data-webloc-miniature] svg");

    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.textContent).toContain("(っ◔◡◔)っ");
    expect(icon?.textContent).toContain("♥ ↗");
    expect(icon?.textContent).toContain("•°*“˜");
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
