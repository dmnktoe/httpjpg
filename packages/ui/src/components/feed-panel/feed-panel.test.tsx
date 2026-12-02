import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

import { FeedPanel, type FeedPanelItem } from "./feed-panel";

const ITEMS: FeedPanelItem[] = [
  {
    id: "a",
    caption: "harbour dump",
    images: [
      { id: "a1", src: "/a1.jpg", srcSet: "/a1-320.jpg 320w", alt: "Harbour" },
      { id: "a2", src: "/a2.jpg", alt: "Ferry", fit: "contain" },
    ],
  },
  { id: "b", images: [{ id: "b1", src: "/b1.jpg", alt: "Mix cover" }] },
  { id: "c", caption: "last one", images: [{ id: "c1", src: "/c1.jpg", alt: "Roof" }] },
];

function posts(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>("[data-feed-panel-post]"));
}

function tracks(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>("[data-feed-panel-track]"));
}

function dots(container: HTMLElement): boolean[] {
  return Array.from(container.querySelectorAll("[data-feed-panel-dots] > *")).map((dot) =>
    dot.hasAttribute("data-active"),
  );
}

interface Move {
  target: Element;
  keyframes: Keyframe[];
}

function stubAnimate(playState: AnimationPlayState = "finished"): Move[] {
  const moves: Move[] = [];
  Object.defineProperty(HTMLElement.prototype, "animate", {
    configurable: true,
    writable: true,
    value: vi.fn(function animate(this: HTMLElement, keyframes: Keyframe[]) {
      moves.push({ target: this, keyframes });
      return { playState, cancel: vi.fn(), effect: { target: this } };
    }),
  });
  return moves;
}

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  stubReducedMotion(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(HTMLElement.prototype, "animate");
});

describe("FeedPanel", () => {
  it("renders nothing without posts", () => {
    const { container } = render(<FeedPanel items={[]} href="/feed" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("links the stage and status bar to the feed, not the bars", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" />);

    const link = screen.getByRole("link", { name: "Open the feed" });
    expect(link).toHaveAttribute("href", "/feed");
    expect(link.querySelectorAll("img")).toHaveLength(4);
    expect(container.querySelector("[data-feed-panel-stage]")?.className).toContain("jpg-asp_1");
    expect(screen.getByText("feed")).toBeInTheDocument();
    expect(screen.getByText("01 / 03")).toBeInTheDocument();
  });

  it("fills by default and fits on request", () => {
    render(<FeedPanel items={ITEMS} href="/feed" sizes="224px" />);

    expect(screen.getByAltText("Harbour").className).toContain("jpg-obj-f_cover");
    expect(screen.getByAltText("Harbour")).toHaveAttribute("sizes", "224px");
    expect(screen.getByAltText("Ferry").className).toContain("jpg-obj-f_contain");
    expect(screen.getByAltText("Ferry")).not.toHaveAttribute("sizes");
  });

  it("slides left through a post's images, with a dot for each", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" interval={1000} />);

    expect(tracks(container)[0]?.style.transform).toBe("translateX(0%)");
    expect(dots(container)).toEqual([true, false]);

    act(() => vi.advanceTimersByTime(1000));

    expect(tracks(container)[0]?.style.transform).toBe("translateX(-100%)");
    expect(dots(container)).toEqual([false, true]);
    expect(screen.getByText("01 / 03")).toBeInTheDocument();
  });

  it("brings the next post up from below and sends the old one out at the top", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" interval={1000} />);

    expect(posts(container).map((post) => post.style.transform)).toEqual([
      "translateY(0%)",
      "translateY(100%)",
      "translateY(100%)",
    ]);

    act(() => vi.advanceTimersByTime(2000));

    expect(posts(container).map((post) => post.style.transform)).toEqual([
      "translateY(-100%)",
      "translateY(0%)",
      "translateY(100%)",
    ]);
    expect(tracks(container)[0]?.style.transform).toBe("translateX(-100%)");
    expect(screen.getByText("02 / 03")).toBeInTheDocument();
    expect(container.querySelector("[data-feed-panel-dots]")).toBeNull();

    act(() => vi.advanceTimersByTime(600));

    expect(posts(container)[0]?.style.transform).toBe("translateY(100%)");
    expect(tracks(container)[0]?.style.transform).toBe("translateX(0%)");
  });

  it("starts over after the last post", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" interval={1000} />);

    act(() => vi.advanceTimersByTime(4000));

    expect(posts(container)[0]?.style.transform).toBe("translateY(0%)");
    expect(posts(container)[2]?.style.transform).toBe("translateY(-100%)");
    expect(screen.getByText("01 / 03")).toBeInTheDocument();
  });

  it("shows the caption of the post in view", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" interval={1000} />);
    const caption = () => container.querySelector("[data-feed-panel-caption]");

    expect(caption()).toHaveTextContent("harbour dump");

    act(() => vi.advanceTimersByTime(2000));
    expect(caption()).toBeNull();

    act(() => vi.advanceTimersByTime(1000));
    expect(caption()).toHaveTextContent("last one");
  });

  it("holds still while hovered or focused", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" interval={1000} />);
    const link = screen.getByRole("link");

    fireEvent.mouseEnter(link);
    act(() => vi.advanceTimersByTime(3000));
    expect(dots(container)).toEqual([true, false]);

    fireEvent.mouseLeave(link);
    fireEvent.focus(link);
    act(() => vi.advanceTimersByTime(3000));
    expect(dots(container)).toEqual([true, false]);

    fireEvent.blur(link);
    act(() => vi.advanceTimersByTime(1000));
    expect(dots(container)).toEqual([false, true]);
  });

  it("does not move for visitors who asked for less motion", () => {
    stubReducedMotion(true);
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" interval={1000} />);

    act(() => vi.advanceTimersByTime(5000));

    expect(dots(container)).toEqual([true, false]);
    expect(posts(container)[0]?.style.transform).toBe("translateY(0%)");
  });

  it("shows a single image without a counter, dots or a timer", () => {
    const { container } = render(
      <FeedPanel items={ITEMS.slice(1, 2)} href="/feed" label="dumps" />,
    );

    expect(screen.getByRole("link", { name: "Open the dumps" })).toBeInTheDocument();
    expect(screen.queryByText(/01 \//)).toBeNull();
    expect(container.querySelector("[data-feed-panel-dots]")).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("loops the images of a single post", () => {
    const { container } = render(
      <FeedPanel items={ITEMS.slice(0, 1)} href="/feed" interval={1000} />,
    );

    act(() => vi.advanceTimersByTime(1000));
    expect(dots(container)).toEqual([false, true]);

    act(() => vi.advanceTimersByTime(1000));
    expect(dots(container)).toEqual([true, false]);
    expect(posts(container)[0]?.style.transform).toBe("translateY(0%)");
  });

  it("stays on a valid post when the list shrinks", () => {
    const { container, rerender } = render(
      <FeedPanel items={ITEMS} href="/feed" interval={1000} />,
    );
    act(() => vi.advanceTimersByTime(3000));

    rerender(<FeedPanel items={ITEMS.slice(0, 2)} href="/feed" interval={1000} />);

    expect(posts(container).map((post) => post.style.transform)).toContain("translateY(0%)");
    expect(screen.getByText("01 / 02")).toBeInTheDocument();
  });

  it("keeps the lights as decoration without handlers", () => {
    render(<FeedPanel items={ITEMS} href="/feed" />);

    expect(screen.queryByRole("button", { name: /Close/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Enlarge/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Roll up the feed window" })).toBeInTheDocument();
  });

  it("closes through the red light", () => {
    const onClose = vi.fn();
    render(<FeedPanel items={ITEMS} href="/feed" onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Close the feed window" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("rolls up to its bars with the yellow light and stops stepping", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" interval={1000} />);
    const frame = container.querySelector("[data-feed-panel-window]");

    fireEvent.click(screen.getByRole("button", { name: "Roll up the feed window" }));

    expect(frame).toHaveAttribute("data-rolled-up");
    expect(screen.getByRole("button", { name: "Unroll the feed window" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    act(() => vi.advanceTimersByTime(3000));
    expect(dots(container)).toEqual([true, false]);

    fireEvent.click(screen.getByRole("button", { name: "Unroll the feed window" }));
    expect(frame).not.toHaveAttribute("data-rolled-up");
  });

  it("rolls up as the caller says", () => {
    const onRollUpChange = vi.fn();
    const { container, rerender } = render(
      <FeedPanel items={ITEMS} href="/feed" rolledUp onRollUpChange={onRollUpChange} />,
    );
    const frame = container.querySelector("[data-feed-panel-window]");

    expect(frame).toHaveAttribute("data-rolled-up");
    fireEvent.click(screen.getByRole("button", { name: "Unroll the feed window" }));

    expect(onRollUpChange).toHaveBeenCalledWith(false);
    expect(frame).toHaveAttribute("data-rolled-up");

    rerender(
      <FeedPanel items={ITEMS} href="/feed" rolledUp={false} onRollUpChange={onRollUpChange} />,
    );
    expect(frame).not.toHaveAttribute("data-rolled-up");
  });

  it("hands the yellow light to the caller to minimize the window elsewhere", () => {
    const onMinimize = vi.fn();
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" onMinimize={onMinimize} />);

    const yellow = screen.getByRole("button", { name: "Minimize the feed window" });
    expect(yellow).not.toHaveAttribute("aria-pressed");

    fireEvent.click(yellow);

    expect(onMinimize).toHaveBeenCalledTimes(1);
    expect(container.querySelector("[data-feed-panel-window]")).not.toHaveAttribute(
      "data-rolled-up",
    );
  });

  it("reports the picture in view", () => {
    const onImageChange = vi.fn();
    render(<FeedPanel items={ITEMS} href="/feed" interval={1000} onImageChange={onImageChange} />);

    expect(onImageChange).toHaveBeenLastCalledWith(ITEMS[0]?.images[0]);

    act(() => vi.advanceTimersByTime(1000));
    expect(onImageChange).toHaveBeenLastCalledWith(ITEMS[0]?.images[1]);

    act(() => vi.advanceTimersByTime(1000));
    expect(onImageChange).toHaveBeenLastCalledWith(ITEMS[1]?.images[0]);
    expect(onImageChange).toHaveBeenCalledTimes(3);
  });

  it("asks the caller to zoom with the green light", () => {
    const onZoomChange = vi.fn();
    const { rerender } = render(
      <FeedPanel items={ITEMS} href="/feed" zoomed={false} onZoomChange={onZoomChange} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enlarge the feed window" }));
    expect(onZoomChange).toHaveBeenCalledWith(true);

    rerender(<FeedPanel items={ITEMS} href="/feed" zoomed onZoomChange={onZoomChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Shrink the feed window" }));
    expect(onZoomChange).toHaveBeenLastCalledWith(false);
  });

  it("steps with the arrows and then stops stepping on its own", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" interval={1000} />);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(dots(container)).toEqual([false, true]);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("02 / 03")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByText("02 / 03")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText("01 / 03")).toBeInTheDocument();
    expect(dots(container)).toEqual([false, true]);

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText("03 / 03")).toBeInTheDocument();
  });

  it("moves the posts up going forward and down going back", () => {
    const moves = stubAnimate();
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" />);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(moves).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(moves).toEqual([
      {
        target: posts(container)[1],
        keyframes: [{ transform: "translateY(100%)" }, { transform: "translateY(0%)" }],
      },
      {
        target: posts(container)[0],
        keyframes: [{ transform: "translateY(0%)" }, { transform: "translateY(-100%)" }],
      },
    ]);

    act(() => vi.advanceTimersByTime(600));
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));

    expect(moves.slice(2)).toEqual([
      {
        target: posts(container)[0],
        keyframes: [{ transform: "translateY(-100%)" }, { transform: "translateY(0%)" }],
      },
      {
        target: posts(container)[1],
        keyframes: [{ transform: "translateY(0%)" }, { transform: "translateY(100%)" }],
      },
    ]);
    expect(posts(container).map((post) => post.style.transform)).toEqual([
      "translateY(0%)",
      "translateY(100%)",
      "translateY(100%)",
    ]);
  });

  it("turns a post around from where it is when the arrows are pressed mid-move", () => {
    const moves = stubAnimate("running");
    const { container } = render(<FeedPanel items={ITEMS.slice(1)} href="/feed" />);
    const next = screen.getByRole("button", { name: "Next" });
    const back = screen.getByRole("button", { name: "Previous" });
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      transform: "matrix(1, 0, 0, 1, 0, -40)",
    } as CSSStyleDeclaration);

    fireEvent.click(next);
    fireEvent.click(back);

    expect(moves.slice(2)).toEqual([
      {
        target: posts(container)[0],
        keyframes: [{ transform: "matrix(1, 0, 0, 1, 0, -40)" }, { transform: "translateY(0%)" }],
      },
      {
        target: posts(container)[1],
        keyframes: [{ transform: "matrix(1, 0, 0, 1, 0, -40)" }, { transform: "translateY(100%)" }],
      },
    ]);
  });

  it("lands on the last picture of the post before without sliding through it", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" />);
    const sliding = (track?: HTMLElement) => track?.className.includes("trs_transform") ?? false;

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(sliding(tracks(container)[0])).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    act(() => vi.advanceTimersByTime(600));
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));

    expect(tracks(container)[0]?.style.transform).toBe("translateX(-100%)");
    expect(sliding(tracks(container)[0])).toBe(false);

    act(() => vi.advanceTimersByTime(600));
    expect(sliding(tracks(container)[0])).toBe(true);
  });

  it("has no arrows to press with a single picture", () => {
    render(<FeedPanel items={[ITEMS[1] as FeedPanelItem]} href="/feed" />);

    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  });

  it("shows the lights' glyphs on hover or keyboard focus, not after a click", () => {
    const { container } = render(<FeedPanel items={ITEMS} href="/feed" />);

    const className = container.querySelector("[data-feed-panel-window]")?.className ?? "";
    expect(className).toContain(":has(:focus-visible)_[data-window-glyph]");
    expect(className).not.toContain("focus-within");
  });
});
