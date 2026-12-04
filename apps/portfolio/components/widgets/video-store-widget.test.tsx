import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";
import type { LetterboxdFilm } from "@/lib/integrations/letterboxd";

import { VideoStoreWidget } from "./video-store-widget";

const MINIMIZED_KEY = "httpjpg:video-store-minimized";

const FILMS: LetterboxdFilm[] = [
  {
    title: "Perfect Days",
    year: "2023",
    rating: 4.5,
    rewatch: false,
    liked: true,
    watchedDate: "2026-12-02",
    url: "https://letterboxd.com/dom/film/perfect-days/",
    poster: "data:image/webp;base64,AAAA",
  },
  {
    title: "Paris, Texas",
    year: "1984",
    rating: null,
    rewatch: true,
    liked: false,
    watchedDate: null,
    url: "https://letterboxd.com/dom/film/paris-texas/",
    poster: null,
  },
];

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

function stubShelf(films: LetterboxdFilm[]) {
  const fetchMock = vi.fn(async () => Response.json({ films }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderStore() {
  return render(
    <DockProvider>
      <VideoStoreWidget />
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
  stubViewport(true);
  window.sessionStorage.setItem(MINIMIZED_KEY, "0");
  playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

describe("VideoStoreWidget", () => {
  it("starts in the dock as a DVD case with the latest poster", async () => {
    window.sessionStorage.clear();
    stubShelf(FILMS);
    renderStore();

    const tile = await screen.findByRole("button", { name: "Open the video store again" });
    await waitFor(() =>
      expect(tile.querySelector("[data-dvd-miniature] image")).toHaveAttribute(
        "href",
        "data:image/webp;base64,AAAA",
      ),
    );
  });

  it("fills the pile from the Letterboxd route and takes out another film", async () => {
    const fetchMock = stubShelf(FILMS);
    renderStore();

    const dvdCase = await screen.findByRole("link", { name: "Perfect Days (2023) on Letterboxd" });
    expect(fetchMock).toHaveBeenCalledWith("/api/letterboxd/shelf", expect.anything());
    expect(dvdCase).toHaveAttribute("href", "https://letterboxd.com/dom/film/perfect-days/");
    expect(screen.getByText("2023 · ★★★★½ ♥ · seen 2 Dec")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Take out Paris, Texas (1984)" }));
    expect(
      screen.getByRole("link", { name: "Paris, Texas (1984) on Letterboxd" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1984 · ↻")).toBeInTheDocument();
  });

  it("says when nothing was watched", async () => {
    stubShelf([]);
    renderStore();

    expect(await screen.findByText("Nothing watched yet.")).toBeInTheDocument();
  });

  it("pours itself into the dock through its minimize badge", async () => {
    stubShelf(FILMS);
    renderStore();

    fireEvent.click(screen.getByRole("button", { name: "Minimize the video store" }));

    expect(await screen.findByRole("button", { name: "Open the video store again" })).toBeVisible();
    expect(playGenie).toHaveBeenCalled();
    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away and fetches nothing below lg", () => {
    stubViewport(false);
    const fetchMock = stubShelf(FILMS);
    renderStore();

    expect(document.querySelector("[data-video-store]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open the video store again" })).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
