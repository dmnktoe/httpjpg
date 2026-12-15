import { render } from "@testing-library/react";

import { MinimizeAllMiniature } from "./minimize-all-miniature";

describe("MinimizeAllMiniature", () => {
  it("pours three windows onto a shelf, beside the yellow minimize button", () => {
    const { container } = render(<MinimizeAllMiniature />);

    expect(container.querySelector("[data-minimize-all-miniature] svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(container.querySelectorAll("[data-minimize-all-pane]")).toHaveLength(3);
    expect(container.querySelector("[data-minimize-all-button]")).not.toBeNull();
    expect(container.querySelectorAll("[data-minimize-all-spark]")).toHaveLength(2);
  });

  it("keeps its sparks still for visitors who asked for less motion", () => {
    const { container } = render(<MinimizeAllMiniature />);

    expect(container.querySelector("style")?.textContent).toMatch(
      /prefers-reduced-motion: reduce\) \{\s*\[data-minimize-all-spark\] \{ animation: none; \}/,
    );
  });

  it("gives each copy its own gradients", () => {
    const { container } = render(
      <>
        <MinimizeAllMiniature />
        <MinimizeAllMiniature />
      </>,
    );
    const ids = Array.from(container.querySelectorAll("[id]")).map((element) => element.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});
