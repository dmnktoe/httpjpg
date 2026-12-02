import { act, fireEvent, render, screen } from "@testing-library/react";

import { FeedPostVideo } from "./feed-post-video";

const { mockReducedMotion } = vi.hoisted(() => ({
  mockReducedMotion: vi.fn<() => boolean | null>(() => false),
}));

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();
  return { ...actual, useReducedMotion: () => mockReducedMotion() };
});

let frames: FrameRequestCallback[];

beforeEach(() => {
  mockReducedMotion.mockReturnValue(false);
  frames = [];
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => frames.push(callback)),
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    Object.defineProperty(this, "paused", { configurable: true, value: false });
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    Object.defineProperty(this, "paused", { configurable: true, value: true });
    this.dispatchEvent(new Event("pause"));
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function video(container: HTMLElement): HTMLVideoElement {
  return container.querySelector("video") as HTMLVideoElement;
}

describe("FeedPostVideo", () => {
  it("starts muted and looping on its own, with nothing but the picture where a link wraps it", () => {
    const { container } = render(<FeedPostVideo src="/clip.mp4" label="Harbour" className="" />);

    expect(video(container)).toHaveAttribute("autoplay");
    expect(video(container)).toHaveAttribute("loop");
    expect(video(container).muted).toBe(true);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("pauses and plays again on a click, and says so in the frame and on the cursor", () => {
    const { container } = render(<FeedPostVideo src="/clip.mp4" className="" controls />);
    const toggle = screen.getByRole("button", { name: "Pause the video" });

    expect(toggle).toHaveAttribute("data-cursor", "pause");
    expect(container.querySelector("[data-feed-video-paused]")).toBeNull();

    fireEvent.click(toggle);

    expect(screen.getByRole("button", { name: "Play the video" })).toHaveAttribute(
      "data-cursor",
      "play",
    );
    expect(container.querySelector("[data-feed-video-paused]")).toHaveTextContent("[ ▶ ]");

    fireEvent.click(screen.getByRole("button", { name: "Play the video" }));

    expect(screen.getByRole("button", { name: "Pause the video" })).toBeInTheDocument();
  });

  it("turns the sound on and off again", () => {
    const { container } = render(<FeedPostVideo src="/clip.mp4" className="" controls />);
    const sound = screen.getByRole("button", { name: "Sound" });

    expect(sound).toHaveAttribute("aria-pressed", "false");
    expect(sound).toHaveTextContent("[ ♪ off ]");

    fireEvent.click(sound);

    expect(sound).toHaveAttribute("aria-pressed", "true");
    expect(sound).toHaveTextContent("[ ♪ on ]");
    expect(video(container).muted).toBe(false);

    fireEvent.click(sound);

    expect(video(container).muted).toBe(true);
  });

  it("draws how far the clip has played along the bottom while it plays", () => {
    const { container } = render(<FeedPostVideo src="/clip.mp4" className="" controls />);
    Object.defineProperty(video(container), "duration", { configurable: true, value: 20 });
    Object.defineProperty(video(container), "currentTime", { configurable: true, value: 5 });

    act(() => {
      for (const frame of frames.splice(0)) {
        frame(0);
      }
    });

    expect(
      container.querySelector<HTMLElement>("[data-feed-video-progress]")?.style.transform,
    ).toBe("scaleX(0.25)");
  });

  it("stays still for visitors who asked for less motion, until they press play", () => {
    mockReducedMotion.mockReturnValue(true);
    const { container } = render(<FeedPostVideo src="/clip.mp4" className="" controls />);

    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    expect(container.querySelector("[data-feed-video-paused]")).toHaveTextContent("[ ▶ ]");

    fireEvent.click(screen.getByRole("button", { name: "Play the video" }));

    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
  });
});
