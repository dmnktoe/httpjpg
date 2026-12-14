import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";
import type { ListenbrainzChart, ListenbrainzCharts } from "@/lib/integrations/listenbrainz-charts";

import { JukeboxWidget } from "./jukebox-widget";

const MINIMIZED_KEY = "httpjpg:jukebox-minimized";

const EMPTY: ListenbrainzChart = {
  artists: [],
  releases: [],
  recordings: [],
  activity: [],
  cover: null,
};

const MONTH: ListenbrainzChart = {
  artists: [
    { name: "Massive Attack", artist: null, count: 40, url: "https://musicbrainz.org/artist/1" },
  ],
  releases: [{ name: "Mezzanine", artist: "Massive Attack", count: 20, url: null }],
  recordings: [],
  activity: [{ label: "Tuesday 1 December 2026", count: 12 }],
  cover: "data:image/webp;base64,AAAA",
};

const CHARTS: ListenbrainzCharts = {
  week: EMPTY,
  month: MONTH,
  allTime: { ...EMPTY, artists: [{ name: "Burial", artist: null, count: 90, url: null }] },
};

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

function stubCharts(charts: ListenbrainzCharts | null) {
  const fetchMock = vi.fn(async () =>
    charts
      ? Response.json({ ...charts, profileUrl: "https://listenbrainz.org/user/user/" })
      : new Response(null, { status: 503 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderJukebox() {
  return render(
    <DockProvider>
      <JukeboxWidget />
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

describe("JukeboxWidget", () => {
  it("starts in the dock as a jukebox that turns the number one album", async () => {
    window.sessionStorage.clear();
    stubCharts(CHARTS);
    renderJukebox();

    const tile = await screen.findByRole("button", { name: "Open the jukebox again" });
    await waitFor(() =>
      expect(tile.querySelector("[data-jukebox-miniature] image")).toHaveAttribute(
        "href",
        "data:image/webp;base64,AAAA",
      ),
    );
  });

  it("opens on the first range with plays and reads the charts route", async () => {
    const fetchMock = stubCharts(CHARTS);
    renderJukebox();

    expect(
      await screen.findByRole("link", { name: "Massive Attack, 40 plays, on MusicBrainz" }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/listenbrainz/charts", expect.anything());
    expect(screen.getByRole("button", { name: "month" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "week" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "The charts on ListenBrainz" })).toHaveAttribute(
      "href",
      "https://listenbrainz.org/user/user/",
    );
    expect(
      screen.getByRole("figure", {
        name: "Listening activity, most on Tuesday 1 December 2026: 12",
      }),
    ).toBeInTheDocument();
  });

  it("switches the chart and the range with its keys", async () => {
    stubCharts(CHARTS);
    renderJukebox();
    await screen.findByRole("link", { name: "Massive Attack, 40 plays, on MusicBrainz" });

    fireEvent.click(screen.getByRole("button", { name: "albums" }));
    expect(screen.getByRole("list", { name: "Top albums of the month" })).toHaveTextContent(
      "Mezzanine",
    );

    fireEvent.click(screen.getByRole("button", { name: "all time" }));
    fireEvent.click(screen.getByRole("button", { name: "artists" }));
    expect(screen.getByRole("list", { name: "Top artists of all time" })).toHaveTextContent(
      "Burial90 plays",
    );
  });

  it("says that nothing was counted when the charts cannot be read", async () => {
    stubCharts(null);
    renderJukebox();

    expect(await screen.findByText("No plays counted yet.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "The charts on ListenBrainz" })).toBeNull();
  });

  it("pours itself into the dock through its minimize badge", async () => {
    stubCharts(CHARTS);
    renderJukebox();

    fireEvent.click(screen.getByRole("button", { name: "Minimize the jukebox" }));

    expect(await screen.findByRole("button", { name: "Open the jukebox again" })).toBeVisible();
    expect(playGenie).toHaveBeenCalled();
    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away and fetches nothing below lg", () => {
    stubViewport(false);
    const fetchMock = stubCharts(CHARTS);
    renderJukebox();

    expect(document.querySelector("[data-jukebox-widget]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open the jukebox again" })).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
