import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NostalgiaMiniature } from "./nostalgia-miniature";

describe("NostalgiaMiniature", () => {
  it("switches through the icons on a platinum CRT's tube", () => {
    const { container } = render(<NostalgiaMiniature />);
    const screen = container.querySelector("[data-dock-target]");
    const channels = Array.from(
      container.querySelectorAll<SVGImageElement>("image[data-nostalgia-channel]"),
    );

    expect(screen).not.toBeNull();
    expect(channels.map((channel) => channel.getAttribute("href"))).toEqual([
      "/images/nostalgia/punkbuster.png",
      "/images/nostalgia/hamachi.jpg",
      "/images/nostalgia/m2.jpg",
      "/images/nostalgia/mobileme.jpg",
    ]);
    expect(channels.map((channel) => channel.style.animationDelay)).toEqual([
      "0s",
      "2.5s",
      "5s",
      "7.5s",
    ]);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("style")?.textContent).toContain("prefers-reduced-motion");
  });
});
