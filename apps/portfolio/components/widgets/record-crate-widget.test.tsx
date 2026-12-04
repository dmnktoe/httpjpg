import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";
import type { DiscogsRelease } from "@/lib/integrations/discogs";

import { RecordCrateWidget } from "./record-crate-widget";

const MINIMIZED_KEY = "httpjpg:record-crate-minimized";

const RELEASES: DiscogsRelease[] = [
  {
    title: "Endtroducing.....",
    artist: "DJ Shadow",
    year: "1996",
    format: "Vinyl LP",
    addedAt: "2026-11-30T10:00:00-08:00",
    url: "https://www.discogs.com/release/1",
    thumb: "data:image/webp;base64,AAAA",
  },
  {
    title: "Mezzanine",
    artist: "Massive Attack",
    year: null,
    format: null,
    addedAt: null,
    url: "https://www.discogs.com/release/2",
    thumb: null,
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

function stubCrate(releases: DiscogsRelease[]) {
  const fetchMock = vi.fn(async () => Response.json({ releases }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderCrate() {
  return render(
    <DockProvider>
      <RecordCrateWidget />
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

describe("RecordCrateWidget", () => {
  it("starts in the dock as a crate with the newest sleeve in front", async () => {
    window.sessionStorage.clear();
    stubCrate(RELEASES);
    renderCrate();

    const tile = await screen.findByRole("button", { name: "Open the record crate again" });
    await waitFor(() =>
      expect(tile.querySelector("[data-record-crate-miniature] image")).toHaveAttribute(
        "href",
        "data:image/webp;base64,AAAA",
      ),
    );
  });

  it("fills the crate from the Discogs route and flips through it", async () => {
    const fetchMock = stubCrate(RELEASES);
    renderCrate();

    const front = await screen.findByRole("link", {
      name: "Endtroducing..... by DJ Shadow on Discogs",
    });
    expect(fetchMock).toHaveBeenCalledWith("/api/discogs/crate", expect.anything());
    expect(front).toHaveAttribute("href", "https://www.discogs.com/release/1");
    expect(screen.getByText("DJ Shadow · 1996 · Vinyl LP")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next record" }));
    expect(
      screen.getByRole("link", { name: "Mezzanine by Massive Attack on Discogs" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Massive Attack")).toBeInTheDocument();
  });

  it("says when the crate is empty", async () => {
    stubCrate([]);
    renderCrate();

    expect(await screen.findByText("The crate is empty.")).toBeInTheDocument();
  });

  it("pours itself into the dock through its minimize badge", async () => {
    stubCrate(RELEASES);
    renderCrate();

    fireEvent.click(screen.getByRole("button", { name: "Minimize the record crate" }));

    expect(
      await screen.findByRole("button", { name: "Open the record crate again" }),
    ).toBeVisible();
    expect(playGenie).toHaveBeenCalled();
    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away and fetches nothing below lg", () => {
    stubViewport(false);
    const fetchMock = stubCrate(RELEASES);
    renderCrate();

    expect(document.querySelector("[data-record-crate-window]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open the record crate again" })).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
