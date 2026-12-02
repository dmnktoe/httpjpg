import { render } from "@testing-library/react";

import type { FeedPanelImage } from "./feed-panel";
import { FeedPanelMiniature } from "./feed-panel-miniature";

const IMAGE: FeedPanelImage = {
  id: "a1",
  src: "/a1.jpg",
  srcSet: "/a1-320.jpg 320w, /a1-640.jpg 640w",
  alt: "Harbour",
};

describe("FeedPanelMiniature", () => {
  it("draws the picture in view with the window's sizes, as decoration", () => {
    const { container } = render(<FeedPanelMiniature image={IMAGE} sizes="224px" />);
    const picture = container.querySelector("img");

    expect(picture).toHaveAttribute("src", "/a1.jpg");
    expect(picture).toHaveAttribute("sizes", "224px");
    expect(picture).toHaveAttribute("alt", "");
    expect(picture?.className).toContain("jpg-obj-f_cover");
  });

  it("marks the miniature window as where the genie lands", () => {
    const { container } = render(<FeedPanelMiniature image={IMAGE} />);

    expect(container.querySelector("[data-dock-target] img")).not.toBeNull();
  });

  it("shows the whole picture when it is fitted", () => {
    const { container } = render(<FeedPanelMiniature image={{ ...IMAGE, fit: "contain" }} />);

    expect(container.querySelector("img")?.className).toContain("jpg-obj-f_contain");
  });

  it("skips sizes without a srcset", () => {
    const { container } = render(
      <FeedPanelMiniature image={{ id: "b1", src: "/b1.jpg", alt: "Mix" }} sizes="224px" />,
    );

    expect(container.querySelector("img")).not.toHaveAttribute("sizes");
  });

  it("keeps an empty frame without a picture", () => {
    const { container } = render(<FeedPanelMiniature />);

    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[data-dock-target]")).not.toBeNull();
  });
});
