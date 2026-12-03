import { render } from "@testing-library/react";

import { NowPlayingMiniature } from "./now-playing-miniature";

describe("NowPlayingMiniature", () => {
  it("draws the artwork as decoration where the genie lands", () => {
    const { container } = render(<NowPlayingMiniature artwork="https://img.test/a.jpg" />);

    expect(container.querySelector("[data-dock-target] img")).toHaveAttribute(
      "src",
      "https://img.test/a.jpg",
    );
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("turns the record and shows the equalizer only while a track plays", () => {
    const { container, rerender } = render(
      <NowPlayingMiniature artwork="https://img.test/a.jpg" isPlaying />,
    );

    expect(container.querySelector("[data-now-playing-miniature]")).toHaveAttribute("data-playing");
    expect(container.querySelectorAll("[data-now-playing-equalizer] [data-bar]")).toHaveLength(3);

    rerender(<NowPlayingMiniature artwork="https://img.test/a.jpg" />);

    expect(container.querySelector("[data-now-playing-miniature]")).not.toHaveAttribute(
      "data-playing",
    );
    expect(container.querySelector("[data-now-playing-equalizer]")).toBeNull();
  });

  it("keeps still for visitors who asked for less motion", () => {
    const { container } = render(<NowPlayingMiniature isPlaying />);

    expect(container.querySelector("style")?.textContent).toContain(
      "@media (prefers-reduced-motion: reduce)",
    );
  });

  it("keeps an empty record without artwork", () => {
    const { container } = render(<NowPlayingMiniature />);

    expect(container.querySelector("img")).toBeNull();
  });
});
