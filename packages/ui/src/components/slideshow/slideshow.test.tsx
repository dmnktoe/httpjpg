import { act, fireEvent, render, waitFor } from "@testing-library/react";

import { Slideshow, type SlideshowImage, VIDEO_START_TIMEOUT_MS } from "./slideshow";

const { mockReducedMotion, mockInView } = vi.hoisted(() => ({
  mockReducedMotion: vi.fn<() => boolean | null>(() => false),
  mockInView: vi.fn<() => boolean>(() => true),
}));

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();
  return {
    ...actual,
    useReducedMotion: () => mockReducedMotion(),
    useInView: () => mockInView(),
  };
});

const CLIP_A = "https://a.storyblok.com/f/1/clip-a.mp4";
const CLIP_B = "https://a.storyblok.com/f/1/clip-b.mp4";

const VIDEO_A: SlideshowImage = { url: "", alt: "Clip A", videoUrl: CLIP_A };
const VIDEO_B: SlideshowImage = { url: "", alt: "Clip B", videoUrl: CLIP_B };
const IMAGE_A: SlideshowImage = { url: "https://a.storyblok.com/f/1/a.jpg", alt: "Photo A" };
const IMAGE_B: SlideshowImage = { url: "https://a.storyblok.com/f/1/b.jpg", alt: "Photo B" };

const AUTOPLAY_DELAY = 40;
const SETTLE = 250;
const NO_AUTOPLAY = 100_000;

let playedSources: string[];
let pausedSources: string[];

function renderSlideshow(
  images: SlideshowImage[],
  props?: Partial<Parameters<typeof Slideshow>[0]>,
) {
  return render(
    <Slideshow images={images} showCounter speed={0} autoplayDelay={AUTOPLAY_DELAY} {...props} />,
  );
}

function activeSlide(container: HTMLElement): string {
  return container.textContent?.slice(0, 2) ?? "";
}

function videoFor(container: HTMLElement, src: string): HTMLVideoElement {
  const video = container.querySelector<HTMLVideoElement>(`video[src="${src}"]`);
  if (!video) {
    throw new Error(`No video rendered for ${src}`);
  }
  return video;
}

async function expectSlide(container: HTMLElement, slide: string) {
  await waitFor(() => expect(activeSlide(container)).toBe(slide));
}

async function expectStuckOn(container: HTMLElement, slide: string) {
  await expect(
    waitFor(() => expect(activeSlide(container)).not.toBe(slide), { timeout: SETTLE }),
  ).rejects.toThrow();
}

beforeEach(() => {
  mockReducedMotion.mockReturnValue(false);
  mockInView.mockReturnValue(true);
  playedSources = [];
  pausedSources = [];

  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    playedSources.push(this.src);
    return Promise.resolve(undefined);
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    pausedSources.push(this.src);
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Slideshow autoplay", () => {
  it("rotates through image slides on its own", async () => {
    const { container } = renderSlideshow([IMAGE_A, IMAGE_B]);

    expect(activeSlide(container)).toBe("01");
    await expectSlide(container, "02");
  });

  it("holds still while paused and runs on once it is not", async () => {
    const { container, rerender } = renderSlideshow([IMAGE_A, IMAGE_B], { paused: true });

    await expectStuckOn(container, "01");
    rerender(
      <Slideshow
        images={[IMAGE_A, IMAGE_B]}
        showCounter
        speed={0}
        autoplayDelay={AUTOPLAY_DELAY}
      />,
    );

    await expectSlide(container, "02");
  });

  it("holds still off screen and runs on once it scrolls back in", async () => {
    mockInView.mockReturnValue(false);
    const { container, rerender } = renderSlideshow([IMAGE_A, IMAGE_B]);

    await expectStuckOn(container, "01");
    mockInView.mockReturnValue(true);
    rerender(
      <Slideshow
        images={[IMAGE_A, IMAGE_B]}
        showCounter
        speed={0}
        autoplayDelay={AUTOPLAY_DELAY}
      />,
    );

    await expectSlide(container, "02");
  });

  it("holds on a video slide instead of swiping mid-clip", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A]);

    await expectStuckOn(container, "01");
  });

  it("stops autoplay when a video slide is reached mid-rotation", async () => {
    const { container, getByLabelText } = renderSlideshow([IMAGE_A, VIDEO_A, IMAGE_B]);

    fireEvent.click(getByLabelText("Next slide"));
    await expectSlide(container, "02");

    await expectStuckOn(container, "02");
  });

  it("advances once the clip played through", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A], { autoplayDelay: NO_AUTOPLAY });

    await expectStuckOn(container, "01");
    fireEvent.ended(videoFor(container, CLIP_A));

    await expectSlide(container, "02");
  });

  it("resumes autoplay on the slide after the clip", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A, IMAGE_B]);

    fireEvent.ended(videoFor(container, CLIP_A));
    await expectSlide(container, "02");

    await expectSlide(container, "03");
  });

  it("resumes autoplay when the user navigates off the video manually", async () => {
    const { container, getByLabelText } = renderSlideshow([VIDEO_A, IMAGE_A, IMAGE_B]);

    await expectStuckOn(container, "01");
    fireEvent.click(getByLabelText("Next slide"));
    await expectSlide(container, "02");

    await expectSlide(container, "03");
  });

  it("holds again when the user navigates back onto the video", async () => {
    const { container, getByLabelText } = renderSlideshow([VIDEO_A, IMAGE_A, IMAGE_B], {
      autoplayDelay: NO_AUTOPLAY,
    });

    fireEvent.click(getByLabelText("Next slide"));
    await expectSlide(container, "02");

    fireEvent.click(getByLabelText("Previous slide"));
    await expectSlide(container, "01");

    await waitFor(() => expect(playedSources).toContain(CLIP_A));
    await expectStuckOn(container, "01");
  });

  it("chains straight into a following video slide", async () => {
    const { container } = renderSlideshow([VIDEO_A, VIDEO_B]);

    fireEvent.ended(videoFor(container, CLIP_A));
    await expectSlide(container, "02");

    expect(playedSources).toContain(CLIP_B);
    await expectStuckOn(container, "02");
  });
});

describe("Slideshow video playback", () => {
  it("plays the active clip and leaves inactive ones paused", async () => {
    renderSlideshow([VIDEO_A, VIDEO_B]);

    await waitFor(() => expect(playedSources).toContain(CLIP_A));
    expect(playedSources).not.toContain(CLIP_B);
    expect(pausedSources).toContain(CLIP_B);
  });

  it("plays a clip once rather than looping it", () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A]);

    expect(videoFor(container, CLIP_A).loop).toBe(false);
  });

  it("rewinds and pauses the clip when its slide is left", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A]);

    const video = videoFor(container, CLIP_A);
    video.currentTime = 5;
    fireEvent.ended(video);
    await expectSlide(container, "02");

    expect(video.currentTime).toBe(0);
    expect(pausedSources).toContain(CLIP_A);
  });

  it("replays from the top when the slide comes back around", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A]);

    await waitFor(() => expect(playedSources).toContain(CLIP_A));
    const plays = playedSources.filter((src) => src === CLIP_A).length;
    const video = videoFor(container, CLIP_A);
    video.currentTime = 5;

    fireEvent.ended(video);
    await expectSlide(container, "02");
    await expectSlide(container, "01");

    await waitFor(() =>
      expect(playedSources.filter((src) => src === CLIP_A).length).toBeGreaterThan(plays),
    );
    expect(video.currentTime).toBe(0);
  });

  it("still plays when rewinding throws before metadata is ready", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "currentTime", "set").mockImplementation(() => {
      throw new DOMException("The element's readyState is HAVE_NOTHING", "InvalidStateError");
    });

    renderSlideshow([VIDEO_A, IMAGE_A], { autoplayDelay: NO_AUTOPLAY });

    await waitFor(() => expect(playedSources).toContain(CLIP_A));
  });
});

describe("Slideshow video slide rendering", () => {
  it("labels a video slide with its copyright, dark by default", () => {
    const { getByText } = renderSlideshow([{ ...VIDEO_A, copyright: "Studio" }, IMAGE_A]);

    expect(getByText(/Studio/)).toHaveClass("jpg-c_black");
  });

  it("honors an explicit copyright position on a video slide", () => {
    const { getByText } = renderSlideshow([
      { ...VIDEO_A, copyright: "Studio", copyrightPosition: "inline-white" },
      IMAGE_A,
    ]);

    expect(getByText(/Studio/)).toHaveClass("jpg-c_white");
  });

  it("renders no copyright label on a video slide without one", () => {
    const { queryByText } = renderSlideshow([VIDEO_A, IMAGE_A]);

    expect(queryByText(/©/)).toBeNull();
  });

  it("holds the clip under a transition effect too", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A], { effect: "fade" });

    await expectStuckOn(container, "01");
    fireEvent.ended(videoFor(container, CLIP_A));

    await expectSlide(container, "02");
  });
});

describe("Slideshow video failure modes", () => {
  it("moves on when the clip fails to load", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A], { autoplayDelay: NO_AUTOPLAY });

    fireEvent.error(videoFor(container, CLIP_A));

    await expectSlide(container, "02");
  });

  it("moves on when the clip request neither loads nor fails", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A], { autoplayDelay: NO_AUTOPLAY });

    await expectStuckOn(container, "01");
    await act(async () => {
      vi.advanceTimersByTime(VIDEO_START_TIMEOUT_MS);
    });

    await expectSlide(container, "02");
  });

  it("advances only once when a clip both errors and ends", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A, IMAGE_B], {
      autoplayDelay: NO_AUTOPLAY,
    });

    const video = videoFor(container, CLIP_A);
    act(() => {
      video.dispatchEvent(new Event("error"));
      video.dispatchEvent(new Event("ended"));
    });

    await expectSlide(container, "02");
    await expectStuckOn(container, "02");
  });
});

describe("Slideshow waitForVideo opt-outs", () => {
  it("loops the clip and keeps rotating when waiting is disabled", async () => {
    const { container } = renderSlideshow([VIDEO_A, IMAGE_A], { waitForVideo: false });

    expect(videoFor(container, CLIP_A).loop).toBe(true);
    await expectSlide(container, "02");
  });

  it("loops a lone video, since there is nothing to advance to", () => {
    const { container } = renderSlideshow([VIDEO_A]);

    expect(videoFor(container, CLIP_A).loop).toBe(true);
  });

  it("does not pause or rewind a lone video", async () => {
    renderSlideshow([VIDEO_A]);

    await waitFor(() => expect(playedSources).toContain(CLIP_A));
    expect(pausedSources).toHaveLength(0);
  });
});

describe("Slideshow loading", () => {
  function photos(count: number): SlideshowImage[] {
    return Array.from({ length: count }, (_, i) => ({
      url: `https://a.storyblok.com/f/1/photo-${i}.jpg`,
      alt: `Photo ${i}`,
    }));
  }

  function loadingFor(container: HTMLElement, alt: string): string | null {
    return container.querySelector(`img[alt="${alt}"]`)?.getAttribute("loading") ?? null;
  }

  it("keeps non-priority slides lazy", () => {
    const { container } = renderSlideshow(photos(5), { autoplayDelay: NO_AUTOPLAY });

    expect(loadingFor(container, "Photo 1")).toBe("lazy");
    expect(loadingFor(container, "Photo 4")).toBe("lazy");
  });

  it("eager-loads the priority slide", () => {
    const { container } = renderSlideshow(photos(5), {
      autoplayDelay: NO_AUTOPLAY,
      priority: true,
    });

    expect(loadingFor(container, "Photo 0")).toBe("eager");
  });

  it("gives the poster of a leading video slide the priority, and no other poster", () => {
    const poster = (name: string) => `https://a.storyblok.com/f/1/${name}.jpg`;
    const { container } = renderSlideshow(
      [
        { ...VIDEO_A, videoPoster: poster("poster-a") },
        IMAGE_A,
        { ...VIDEO_B, videoPoster: poster("poster-b") },
      ],
      { autoplayDelay: NO_AUTOPLAY, priority: true },
    );

    const first = container.querySelector(`img[src="${poster("poster-a")}"]`);
    const later = container.querySelector(`img[src="${poster("poster-b")}"]`);
    expect(first).toHaveAttribute("fetchpriority", "high");
    expect(first).toHaveAttribute("loading", "eager");
    expect(later).toHaveAttribute("loading", "lazy");
  });

  it("eager-loads every slide under reduced motion", () => {
    mockReducedMotion.mockReturnValue(true);

    const { container } = renderSlideshow(photos(5), { autoplayDelay: NO_AUTOPLAY });

    expect(loadingFor(container, "Photo 0")).toBe("eager");
    expect(loadingFor(container, "Photo 2")).toBe("eager");
    expect(loadingFor(container, "Photo 4")).toBe("eager");
  });
});
