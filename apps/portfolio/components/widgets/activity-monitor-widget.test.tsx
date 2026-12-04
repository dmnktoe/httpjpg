import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";

import { ActivityMonitorWidget } from "./activity-monitor-widget";

const MINIMIZED_KEY = "httpjpg:activity-monitor-minimized";

const PAYLOAD = {
  commits: [
    { date: "2026-12-01", commits: 3 },
    { date: "2026-12-02", commits: 1 },
  ],
  coding: [{ date: "2026-12-02", seconds: 7200 }],
  profileUrl: "https://github.com/dmnktoe",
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

function renderMonitor() {
  return render(
    <DockProvider>
      <ActivityMonitorWidget />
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
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(PAYLOAD)),
  );
  playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

describe("ActivityMonitorWidget", () => {
  it("graphs commits and coding hours with their totals", async () => {
    renderMonitor();

    await waitFor(() => expect(screen.getByText("Commits — 14 days")).toBeInTheDocument());
    expect(screen.getByText("Coding hours — 7 days")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getAllByText("2h 0m")).toHaveLength(2);
    expect(fetch).toHaveBeenCalledWith("/api/activity", expect.anything());
  });

  it("starts in the dock as a dial with a wedge for each of 14 days, today last", async () => {
    window.sessionStorage.clear();
    renderMonitor();

    const tile = await screen.findByRole("button", { name: "Open the activity monitor again" });
    await waitFor(() =>
      expect(
        tile.querySelector("[data-activity-miniature]")?.querySelectorAll("[data-activity-bar]"),
      ).toHaveLength(14),
    );
    const bars = tile
      .querySelector("[data-activity-miniature]")
      ?.querySelectorAll("[data-activity-bar]");
    expect(bars?.[13]).toHaveAttribute("data-newest");
  });

  it("leaves a graph out when its half is missing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ ...PAYLOAD, coding: null })),
    );
    renderMonitor();

    await waitFor(() => expect(screen.getByText("Commits — 14 days")).toBeInTheDocument());
    expect(screen.queryByText("Coding hours — 7 days")).toBeNull();
  });

  it("goes back into the dock with the red light", async () => {
    renderMonitor();

    fireEvent.click(screen.getByRole("button", { name: "Close the activity monitor window" }));

    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away below lg and asks for nothing", () => {
    stubViewport(false);
    renderMonitor();

    expect(document.querySelector("[data-activity-window]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open the activity monitor again" })).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
