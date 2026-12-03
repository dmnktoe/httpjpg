import { render } from "@testing-library/react";

import { SchalkeMiniature } from "./schalke-miniature";

describe("SchalkeMiniature", () => {
  it("draws the half of a truncated icosahedron that faces the viewer", () => {
    const { container } = render(<SchalkeMiniature />);
    const ball = container.querySelector("[data-schalke-ball]");
    const patches = Array.from(ball?.querySelectorAll("path[fill^='url(']") ?? []).filter((patch) =>
      patch.getAttribute("fill")?.endsWith("-patch)"),
    );
    const seams = ball?.querySelector("path[fill='none']")?.getAttribute("d") ?? "";

    expect(patches.length).toBeGreaterThanOrEqual(6);
    expect(patches.length).toBeLessThanOrEqual(8);
    expect(seams.match(/M/g)?.length).toBeGreaterThan(20);
    for (const path of [...patches.map((patch) => patch.getAttribute("d") ?? ""), seams]) {
      expect(path).not.toMatch(/NaN|Infinity/);
    }
  });

  it("names its mood for the wiggle and the bounce", () => {
    const { container, rerender } = render(<SchalkeMiniature matchday />);
    const tile = container.querySelector("[data-schalke-miniature]");

    expect(tile).toHaveAttribute("data-mood", "matchday");
    rerender(<SchalkeMiniature matchday live />);
    expect(tile).toHaveAttribute("data-mood", "live");
    expect(container.querySelector("style")?.textContent).toContain("prefers-reduced-motion");
  });
});
