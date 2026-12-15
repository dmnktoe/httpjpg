import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const envMock = vi.hoisted(() => ({
  current: { NEXT_PUBLIC_WEATHER_TIMEZONE: "Europe/Berlin" } as {
    NEXT_PUBLIC_WEATHER_TIMEZONE?: string;
  },
}));

vi.mock("@httpjpg/env/public", () => ({
  get publicEnv() {
    return envMock.current;
  },
}));

const { useDockOpener } = vi.hoisted(() => ({
  useDockOpener: vi.fn<(id: string) => (() => void) | undefined>(),
}));
vi.mock("@/components/providers/dock-provider", () => ({ useDockOpener }));

import { WeatherTime } from "./weather-time-widget";

const VISITOR_TIMEZONE = "America/New_York";
const ORIGINAL_TZ = process.env.TZ;

function mockFetch(payload: unknown, ok = true) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    json: async () => payload,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function renderWithTimezone(timezone: string | undefined) {
  envMock.current = { NEXT_PUBLIC_WEATHER_TIMEZONE: timezone };
  vi.resetModules();
  const { WeatherTime: Widget } = await import("./weather-time-widget");
  render(<Widget />);
}

describe("WeatherTime", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    envMock.current = { NEXT_PUBLIC_WEATHER_TIMEZONE: "Europe/Berlin" };
  });

  afterEach(() => {
    cleanup();
    useDockOpener.mockReset();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    process.env.TZ = ORIGINAL_TZ;
  });

  afterAll(() => {
    vi.resetModules();
  });

  it("renders a ticking clock, UTC offset, and the weather condition", async () => {
    mockFetch({ temperature: 18.4, code: 2, emoji: "⛅", condition: "partly cloudy" });
    render(<WeatherTime />);

    await screen.findByText(/^\d{2}:\d{2}:\d{2}$/);
    expect(screen.getByText(/^UTC[+-]\d+$/)).toBeInTheDocument();

    expect(await screen.findByText("⛅")).toBeInTheDocument();
    expect(screen.getByText("partly cloudy")).toBeInTheDocument();
    expect(screen.getByText("18°")).toBeInTheDocument();
  });

  it("opens the weather dashboard from the weather, not from the clock", async () => {
    const open = vi.fn();
    useDockOpener.mockReturnValue(open);
    mockFetch({ temperature: 18.4, code: 2, emoji: "⛅", condition: "partly cloudy" });
    render(<WeatherTime />);

    const button = await screen.findByRole("button", { name: /partly cloudy/ });
    expect(useDockOpener).toHaveBeenCalledWith("weather");
    expect(button).toHaveAttribute("title", "Open the weather");
    expect(button).not.toHaveTextContent(/\d{2}:\d{2}:\d{2}/);

    fireEvent.click(button);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it("leaves the weather as text without a dock window", async () => {
    mockFetch({ temperature: 18.4, code: 2, emoji: "⛅", condition: "partly cloudy" });
    render(<WeatherTime />);

    expect(await screen.findByText("partly cloudy")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("still renders the clock when the weather request fails", async () => {
    mockFetch({}, false);
    render(<WeatherTime />);

    await waitFor(() => expect(screen.queryByText(/^\d{2}:\d{2}:\d{2}$/)).toBeInTheDocument());
    expect(screen.queryByText("⛅")).not.toBeInTheDocument();
  });

  it("shows Berlin time to a visitor in another timezone", async () => {
    process.env.TZ = VISITOR_TIMEZONE;
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date("2026-08-08T22:58:40Z"));
    mockFetch({}, false);

    await renderWithTimezone("Europe/Berlin");

    expect(screen.getByText("00:58:40")).toBeInTheDocument();
    expect(screen.getByText("UTC+2")).toBeInTheDocument();
  });

  it.each([
    ["unset", undefined],
    ["empty", ""],
    ["unknown", "Not/AZone"],
  ])("falls back to Berlin when the configured timezone is %s", async (_label, timezone) => {
    process.env.TZ = VISITOR_TIMEZONE;
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date("2026-08-08T22:58:40Z"));
    mockFetch({}, false);

    await renderWithTimezone(timezone);

    expect(screen.getByText("00:58:40")).toBeInTheDocument();
    expect(screen.getByText("UTC+2")).toBeInTheDocument();
  });
});
