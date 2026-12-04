import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";

import { WeatherDashboardWidget } from "./weather-dashboard-widget";

const MINIMIZED_KEY = "httpjpg:weather-minimized";

const FORECAST = {
  place: "Kassel",
  temperature: -1.6,
  kind: "clear",
  condition: "clear",
  isDay: false,
  high: 3,
  low: -4,
  days: [
    { date: "2026-12-04", kind: "rain", high: 8, low: 3 },
    { date: "2026-12-05", kind: "snow", high: 1, low: -4 },
  ],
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

function stubForecast(body: unknown, status = 200) {
  const fetchMock = vi.fn(async () => Response.json(body, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderWeather() {
  return render(
    <DockProvider>
      <WeatherDashboardWidget />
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

describe("WeatherDashboardWidget", () => {
  it("starts in the dock with the temperature on its tile", async () => {
    window.sessionStorage.clear();
    stubForecast(FORECAST);
    renderWeather();

    const tile = await screen.findByRole("button", { name: "Open the weather again" });
    await waitFor(() =>
      expect(tile.querySelector("[data-weather-miniature-temperature]")).toHaveTextContent("−2°"),
    );
    expect(tile.querySelector("[data-sky]")).toHaveAttribute("data-sky", "night");
  });

  it("shows the sky now and the days ahead from the forecast route", async () => {
    const fetchMock = stubForecast(FORECAST);
    renderWeather();

    const now = await screen.findByRole("button", { name: "Kassel, −2°, clear" });
    expect(fetchMock).toHaveBeenCalledWith("/api/weather/forecast", expect.anything());
    expect(
      screen.getByText("H 3° L −4°", { normalizer: (text) => text.replace(/\s+/g, " ") }),
    ).toBeInTheDocument();
    expect(screen.getByText("Fri")).toBeInTheDocument();
    expect(screen.getByText("Sat")).toBeInTheDocument();
    expect(document.querySelector("[data-weather-dashboard-panel]")).toHaveAttribute(
      "data-sky",
      "night",
    );

    fireEvent.click(now);
    expect(now).toHaveAttribute("aria-expanded", "false");
  });

  it("says when the weather cannot be read", async () => {
    stubForecast({ error: "upstream" }, 502);
    renderWeather();

    expect(await screen.findByText("No weather right now.")).toBeInTheDocument();
  });

  it("pours itself into the dock through its minimize badge", async () => {
    stubForecast(FORECAST);
    renderWeather();

    fireEvent.click(screen.getByRole("button", { name: "Minimize the weather" }));

    expect(await screen.findByRole("button", { name: "Open the weather again" })).toBeVisible();
    expect(playGenie).toHaveBeenCalled();
    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away and fetches nothing below lg", () => {
    stubViewport(false);
    const fetchMock = stubForecast(FORECAST);
    renderWeather();

    expect(document.querySelector("[data-weather-window]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open the weather again" })).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
