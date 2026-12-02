import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NostalgiaMiniature } from "./nostalgia-miniature";

describe("NostalgiaMiniature", () => {
  it("shows the icons one after another on a little monitor's screen", () => {
    const { container } = render(<NostalgiaMiniature />);
    const screen = container.querySelector("[data-dock-target]");
    const channels = Array.from(
      container.querySelectorAll<HTMLImageElement>("[data-nostalgia-channel]"),
    );

    expect(screen).not.toBeNull();
    expect(channels.map((channel) => channel.getAttribute("src"))).toEqual([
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
    for (const channel of channels) {
      expect(screen?.contains(channel)).toBe(true);
      expect(channel).toHaveAttribute("alt", "");
    }
    expect(container.querySelector("style")?.textContent).toContain("prefers-reduced-motion");
  });
});
