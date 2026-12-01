import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

import type { FeedPanelImage } from "./feed-panel";
import { FeedPanelDock } from "./feed-panel-dock";

const IMAGE: FeedPanelImage = {
  id: "a1",
  src: "/a1.jpg",
  srcSet: "/a1-320.jpg 320w, /a1-640.jpg 640w",
  alt: "Harbour",
};

describe("FeedPanelDock", () => {
  it("is a button that opens the window again", () => {
    const onOpen = vi.fn();
    render(<FeedPanelDock onOpen={onOpen} image={IMAGE} />);

    fireEvent.click(screen.getByRole("button", { name: "Open the feed window again" }));

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("draws the picture in view in the miniature and its reflection", () => {
    const { container } = render(<FeedPanelDock onOpen={() => {}} image={IMAGE} sizes="224px" />);

    const pictures = container.querySelectorAll("img");
    expect(pictures).toHaveLength(2);
    for (const picture of pictures) {
      expect(picture).toHaveAttribute("src", "/a1.jpg");
      expect(picture).toHaveAttribute("sizes", "224px");
      expect(picture).toHaveAttribute("alt", "");
    }
    expect(container.querySelectorAll("[data-feed-panel-dock-window]")).toHaveLength(1);
    expect(container.querySelector("[data-dock-reflection]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("shows the whole picture when it is fitted", () => {
    const { container } = render(
      <FeedPanelDock onOpen={() => {}} image={{ ...IMAGE, fit: "contain" }} />,
    );

    expect(container.querySelector("img")?.className).toContain("jpg-obj-f_contain");
  });

  it("keeps an empty miniature without a picture", () => {
    const { container } = render(<FeedPanelDock onOpen={() => {}} />);

    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[data-feed-panel-dock-window]")).not.toBeNull();
  });

  it("leaves the slot empty while the window pours in or out", () => {
    const { rerender } = render(<FeedPanelDock onOpen={() => {}} image={IMAGE} empty />);
    const dock = screen.getByRole("button");

    expect(dock).toHaveAttribute("data-empty");

    rerender(<FeedPanelDock onOpen={() => {}} image={IMAGE} />);
    expect(dock).not.toHaveAttribute("data-empty");
  });

  it("labels itself after the window", () => {
    render(<FeedPanelDock onOpen={() => {}} label="dumps" />);

    expect(screen.getByRole("button", { name: "Open the dumps window again" })).toHaveTextContent(
      "dumps",
    );
  });
});
