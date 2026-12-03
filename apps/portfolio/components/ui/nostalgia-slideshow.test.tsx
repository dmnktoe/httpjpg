import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

interface SlideshowImage {
  url: string;
  alt: string;
}

const { playGenie, slideshow } = vi.hoisted(() => ({
  playGenie: vi.fn(),
  slideshow: vi.fn(),
}));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
  Slideshow: (props: { images: SlideshowImage[]; effect: string; showNavigation: boolean }) => {
    slideshow(props);
    return <div data-testid="slideshow" />;
  },
}));

import { DockProvider } from "@/components/providers/dock-provider";

import { NostalgiaSlideshow } from "./nostalgia-slideshow";

const MINIMIZED_KEY = "httpjpg:nostalgia-minimized";

function stubViewport(floating: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("min-width") ? floating : false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
}

function widget(): HTMLElement {
  return document.querySelector("[data-nostalgia]") as HTMLElement;
}

function renderDocked() {
  return render(
    <DockProvider>
      <NostalgiaSlideshow />
    </DockProvider>,
  );
}

beforeAll(() =>
  Promise.all([
    import("@/components/providers/dock-stage"),
    import("@/components/providers/dock-tiles"),
  ]),
);

beforeEach(() => {
  window.sessionStorage.setItem(MINIMIZED_KEY, "0");
  playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

describe("NostalgiaSlideshow", () => {
  it("flips through the nostalgia icons without navigation", () => {
    stubViewport(true);
    renderDocked();

    const props = slideshow.mock.lastCall?.[0];
    expect(props?.effect).toBe("flip");
    expect(props?.showNavigation).toBe(false);
    expect(props?.images.map((image: SlideshowImage) => image.url)).toEqual([
      "/images/nostalgia/punkbuster.png",
      "/images/nostalgia/hamachi.jpg",
      "/images/nostalgia/m2.jpg",
      "/images/nostalgia/mobileme.jpg",
    ]);
    for (const image of props?.images ?? []) {
      expect(image.alt.length).toBeGreaterThan(0);
    }
  });

  it("offers a minimize but no maximize, and only where it floats", () => {
    stubViewport(false);
    const { unmount } = renderDocked();

    expect(screen.queryByRole("button", { name: "Minimize the nostalgia slideshow" })).toBeNull();

    unmount();
    stubViewport(true);
    renderDocked();

    expect(
      screen.getByRole("button", { name: "Minimize the nostalgia slideshow" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("pours into a little monitor in the dock and comes back", async () => {
    stubViewport(true);
    renderDocked();

    fireEvent.click(screen.getByRole("button", { name: "Minimize the nostalgia slideshow" }));

    const dock = await screen.findByRole("button", { name: "Open the nostalgia slideshow again" });
    await waitFor(() => expect(dock).toHaveFocus());
    expect(playGenie).toHaveBeenCalledWith(widget(), expect.anything(), {
      direction: "minimize",
      bleed: undefined,
    });
    expect(widget()).toHaveAttribute("data-minimized");
    expect(widget()).toHaveAttribute("inert");
    await waitFor(() =>
      expect(
        dock.querySelectorAll("[data-dock-slot] [data-nostalgia-miniature] image"),
      ).toHaveLength(4),
    );
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull();

    fireEvent.click(dock);

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Minimize the nostalgia slideshow" }),
      ).toHaveFocus(),
    );
    expect(widget()).not.toHaveAttribute("data-minimized");
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBe("0");
  });

  it("starts in the dock on a visit's first page, hidden before the dock has loaded", async () => {
    window.sessionStorage.clear();
    stubViewport(true);
    renderDocked();

    expect(widget()).toHaveAttribute("data-docked");
    expect(
      await screen.findByRole("button", { name: "Open the nostalgia slideshow again" }),
    ).not.toHaveAttribute("data-empty");
    expect(widget()).toHaveAttribute("data-minimized");
    expect(playGenie).not.toHaveBeenCalled();
  });
});
