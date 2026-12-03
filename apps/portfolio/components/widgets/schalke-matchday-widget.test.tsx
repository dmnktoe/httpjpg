import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";
import type { SchalkeMatchday } from "@/lib/integrations/schalke";

import { SchalkeMatchdayWidget } from "./schalke-matchday-widget";

const MINIMIZED_KEY = "httpjpg:schalke-minimized";

const MATCHDAY: SchalkeMatchday = {
  last: {
    home: "Hoffenheim",
    away: "S04",
    homeGoals: 2,
    awayGoals: 1,
    homeCrest: null,
    awayCrest: "data:image/png;base64,AA",
    outcome: "loss",
    competition: "bl1",
    playedAt: "2026-11-08T18:30:00Z",
  },
  next: {
    home: "S04",
    away: "Köln",
    homeCrest: null,
    awayCrest: null,
    competition: "bl1",
    kickoff: "2026-11-21T17:30:00Z",
  },
  standing: {
    position: 17,
    previousPosition: 16,
    trend: "down",
    points: 6,
    teams: 18,
    league: "bl1",
  },
  url: "https://schalke04.de",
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

function stubMatchday(body: SchalkeMatchday) {
  const fetchMock = vi.fn(async () => Response.json(body));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderBoard() {
  return render(
    <DockProvider>
      <SchalkeMatchdayWidget />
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
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-18T11:00:00Z"));
  stubViewport(true);
  window.sessionStorage.setItem(MINIMIZED_KEY, "0");
  playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

describe("SchalkeMatchdayWidget", () => {
  it("counts down to the next kick-off from the matchday route", async () => {
    const fetchMock = stubMatchday(MATCHDAY);
    renderBoard();

    const timer = await screen.findByRole("timer");
    expect(fetchMock).toHaveBeenCalledWith("/api/schalke/matchday", expect.anything());
    expect(timer).toHaveAccessibleName("3 days, 6 hours, 30 minutes until kick-off");
    expect(screen.getByText("next match · Bundesliga")).toBeInTheDocument();
    expect(screen.getByText("Sat 21 Nov · 18:30")).toBeInTheDocument();
    expect(screen.getByText("2:1")).toHaveAttribute("data-tone", "loss");
    expect(screen.getByText("6 pts")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "FC Schalke 04" })).toHaveAttribute(
      "href",
      "https://schalke04.de",
    );
  });

  it("lights the lamp on matchday in Gelsenkirchen's time", async () => {
    vi.setSystemTime(new Date("2026-11-21T09:00:00Z"));
    stubMatchday(MATCHDAY);
    const { container } = renderBoard();

    await screen.findByRole("timer");
    expect(container.querySelector("[data-matchday-board]")).toHaveAttribute(
      "data-lamp",
      "matchday",
    );
  });

  it("goes live at kick-off", async () => {
    vi.setSystemTime(new Date("2026-11-21T18:00:00Z"));
    stubMatchday(MATCHDAY);
    const { container } = renderBoard();

    await waitFor(() =>
      expect(container.querySelector("[data-matchday-board]")).toHaveAttribute("data-lamp", "live"),
    );
    expect(screen.queryByRole("timer")).toBeNull();
  });

  it("starts in the dock as a ball that wiggles on matchday", async () => {
    window.sessionStorage.clear();
    vi.setSystemTime(new Date("2026-11-21T09:00:00Z"));
    stubMatchday(MATCHDAY);
    renderBoard();

    const tile = await screen.findByRole("button", { name: "Open the matchday board again" });
    await waitFor(() =>
      expect(tile.querySelector("[data-schalke-miniature]")).toHaveAttribute(
        "data-mood",
        "matchday",
      ),
    );
  });

  it("keeps the ball still on other days", async () => {
    window.sessionStorage.clear();
    stubMatchday(MATCHDAY);
    renderBoard();

    const tile = await screen.findByRole("button", { name: "Open the matchday board again" });
    await act(async () => {});
    expect(tile.querySelector("[data-schalke-miniature]")).not.toHaveAttribute("data-mood");
  });

  it("pours itself into the dock through its minimize badge", async () => {
    stubMatchday(MATCHDAY);
    renderBoard();

    fireEvent.click(screen.getByRole("button", { name: "Minimize the matchday board" }));

    expect(
      await screen.findByRole("button", { name: "Open the matchday board again" }),
    ).toBeVisible();
    expect(playGenie).toHaveBeenCalled();
    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away and fetches nothing below lg", () => {
    stubViewport(false);
    const fetchMock = stubMatchday(MATCHDAY);
    renderBoard();

    expect(screen.queryByRole("button", { name: "Open the matchday board again" })).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
