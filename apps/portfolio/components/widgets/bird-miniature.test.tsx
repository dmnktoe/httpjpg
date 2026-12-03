import { render } from "@testing-library/react";

import { BirdMiniature } from "./bird-miniature";

describe("BirdMiniature", () => {
  it("perches quietly without a badge when everything is read", () => {
    const { container } = render(<BirdMiniature />);
    expect(container.querySelector("[data-tweet-bird]")).not.toHaveAttribute("data-chirping");
    expect(container.querySelector("[data-bird-miniature] svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(container.querySelector("[data-bird-badge]")).toBeNull();
    expect(container.querySelector("[data-dock-target]")).not.toBeNull();
  });

  it("chirps and counts the unread posts on a red badge", () => {
    const { container, rerender } = render(<BirdMiniature unread={3} />);

    expect(container.querySelector("[data-tweet-bird]")).toHaveAttribute("data-chirping");
    expect(container.querySelector("[data-bird-badge]")).toHaveTextContent("3");

    rerender(<BirdMiniature unread={120} />);
    expect(container.querySelector("[data-bird-badge]")).toHaveTextContent("99+");
  });
});
