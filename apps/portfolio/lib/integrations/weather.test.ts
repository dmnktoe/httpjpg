// @vitest-environment node
import { beforeEach, type MockedFunction, vi } from "vitest";

import {
  fetchWeather,
  fetchWeatherForecast,
  weatherCondition,
  weatherEmoji,
  weatherKind,
} from "./weather";

global.fetch = vi.fn() as MockedFunction<typeof fetch>;
const mockFetch = global.fetch as MockedFunction<typeof fetch>;

function weatherResponse(body: unknown, ok = true, status = 200): Response {
  return { ok, status, json: async () => body } as Response;
}

function notJsonResponse(): Response {
  return new Response("<html>maintenance</html>", { status: 200 });
}

describe("weatherEmoji", () => {
  it("maps WMO codes to native emojis", () => {
    expect(weatherEmoji(0)).toBe("☀️");
    expect(weatherEmoji(2)).toBe("⛅");
    expect(weatherEmoji(3)).toBe("☁️");
    expect(weatherEmoji(48)).toBe("🌫️");
    expect(weatherEmoji(63)).toBe("🌧️");
    expect(weatherEmoji(73)).toBe("🌨️");
    expect(weatherEmoji(95)).toBe("⛈️");
  });

  it("falls back for unknown codes", () => {
    expect(weatherEmoji(4)).toBe("🌡️");
  });

  it("covers the remaining code ranges", () => {
    expect(weatherEmoji(1)).toBe("⛅");
    expect(weatherEmoji(45)).toBe("🌫️");
    expect(weatherEmoji(51)).toBe("🌦️");
    expect(weatherEmoji(57)).toBe("🌦️");
    expect(weatherEmoji(61)).toBe("🌧️");
    expect(weatherEmoji(71)).toBe("🌨️");
    expect(weatherEmoji(80)).toBe("🌧️");
    expect(weatherEmoji(82)).toBe("🌧️");
    expect(weatherEmoji(85)).toBe("🌨️");
    expect(weatherEmoji(86)).toBe("🌨️");
    expect(weatherEmoji(99)).toBe("⛈️");
  });

  it("swaps the sun for a moon after dark", () => {
    expect(weatherEmoji(0, false)).toBe("🌙");
    expect(weatherEmoji(1, false)).toBe("🌙");
    expect(weatherEmoji(2, false)).toBe("☁️");
    expect(weatherEmoji(51, false)).toBe("🌧️");
    expect(weatherEmoji(57, false)).toBe("🌧️");
  });

  it("keeps the sunless emojis identical at night", () => {
    for (const code of [3, 45, 48, 61, 67, 71, 77, 80, 82, 85, 86, 95, 99, 4]) {
      expect(weatherEmoji(code, false)).toBe(weatherEmoji(code, true));
    }
  });
});

describe("weatherCondition", () => {
  it("spells out the condition for WMO codes", () => {
    expect(weatherCondition(0)).toBe("clear");
    expect(weatherCondition(2)).toBe("partly cloudy");
    expect(weatherCondition(3)).toBe("overcast");
    expect(weatherCondition(63)).toBe("rain");
    expect(weatherCondition(95)).toBe("thunderstorm");
  });

  it("covers the remaining code ranges", () => {
    expect(weatherCondition(1)).toBe("mainly clear");
    expect(weatherCondition(45)).toBe("fog");
    expect(weatherCondition(48)).toBe("fog");
    expect(weatherCondition(51)).toBe("drizzle");
    expect(weatherCondition(57)).toBe("drizzle");
    expect(weatherCondition(67)).toBe("rain");
    expect(weatherCondition(71)).toBe("snow");
    expect(weatherCondition(77)).toBe("snow");
    expect(weatherCondition(80)).toBe("rain showers");
    expect(weatherCondition(85)).toBe("snow showers");
    expect(weatherCondition(86)).toBe("snow showers");
  });

  it("falls back for unknown codes", () => {
    expect(weatherCondition(4)).toBe("unknown");
  });
});

describe("fetchWeather", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the current temperature and emoji", async () => {
    mockFetch.mockResolvedValueOnce(
      weatherResponse({ current: { temperature_2m: 18.4, weather_code: 2, is_day: 1 } }),
    );

    const result = await fetchWeather(51.3127, 9.4797);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("latitude=51.3127&longitude=9.4797"),
      expect.objectContaining({ cache: "no-store" }),
    );
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("current=temperature_2m,weather_code,is_day"),
      expect.anything(),
    );
    expect(result).toEqual({
      ok: true,
      temperature: 18.4,
      code: 2,
      emoji: "⛅",
      condition: "partly cloudy",
      isDay: true,
    });
  });

  it("picks the night emoji when the API reports darkness", async () => {
    mockFetch.mockResolvedValueOnce(
      weatherResponse({ current: { temperature_2m: 12, weather_code: 0, is_day: 0 } }),
    );

    const result = await fetchWeather(51.3127, 9.4797);

    expect(result).toEqual({
      ok: true,
      temperature: 12,
      code: 0,
      emoji: "🌙",
      condition: "clear",
      isDay: false,
    });
  });

  it("assumes daylight when is_day is missing", async () => {
    mockFetch.mockResolvedValueOnce(
      weatherResponse({ current: { temperature_2m: 12, weather_code: 0 } }),
    );

    const result = await fetchWeather(51.3127, 9.4797);

    expect(result).toMatchObject({ ok: true, emoji: "☀️", isDay: true });
  });

  it("surfaces a non-200 response as a failure", async () => {
    mockFetch.mockResolvedValueOnce(weatherResponse("", false, 503));
    const result = await fetchWeather(0, 0);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(503);
    }
  });

  it("fails on a malformed payload", async () => {
    mockFetch.mockResolvedValueOnce(weatherResponse({ current: {} }));
    const result = await fetchWeather(0, 0);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(502);
    }
  });

  it("fails on a payload without a current block", async () => {
    mockFetch.mockResolvedValueOnce(weatherResponse({}));

    const result = await fetchWeather(0, 0);

    expect(result).toMatchObject({ ok: false, status: 502 });
  });

  it("answers a body that is not JSON with a 502 instead of throwing", async () => {
    mockFetch.mockResolvedValueOnce(notJsonResponse());

    await expect(fetchWeather(0, 0)).resolves.toMatchObject({ ok: false, status: 502 });
  });

  it("reports a timeout as a 504", async () => {
    mockFetch.mockRejectedValueOnce(new DOMException("aborted", "AbortError"));

    const result = await fetchWeather(0, 0);

    expect(result).toEqual({
      ok: false,
      status: 504,
      message: "Weather request timed out.",
    });
  });

  it("re-throws unexpected network errors", async () => {
    mockFetch.mockRejectedValueOnce(new TypeError("network down"));

    await expect(fetchWeather(0, 0)).rejects.toThrow("network down");
  });

  it("aborts the request once the timeout elapses", async () => {
    vi.useFakeTimers();
    mockFetch.mockImplementationOnce((_url, init) => {
      const signal = (init as RequestInit).signal as AbortSignal;
      return new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      });
    });

    const pending = fetchWeather(0, 0);
    await vi.advanceTimersByTimeAsync(5000);

    await expect(pending).resolves.toMatchObject({ ok: false, status: 504 });
    vi.useRealTimers();
  });
});

describe("weatherKind", () => {
  it("sorts WMO codes into the skies the glyphs draw", () => {
    expect(weatherKind(0)).toBe("clear");
    expect(weatherKind(1)).toBe("partly");
    expect(weatherKind(2)).toBe("partly");
    expect(weatherKind(3)).toBe("cloudy");
    expect(weatherKind(45)).toBe("fog");
    expect(weatherKind(53)).toBe("drizzle");
    expect(weatherKind(63)).toBe("rain");
    expect(weatherKind(81)).toBe("rain");
    expect(weatherKind(75)).toBe("snow");
    expect(weatherKind(86)).toBe("snow");
    expect(weatherKind(96)).toBe("storm");
    expect(weatherKind(4)).toBe("cloudy");
  });
});

describe("fetchWeatherForecast", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const daily = {
    time: [
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
    ],
    weather_code: [2, 61, 3, 71, 0, 45, 95],
    temperature_2m_max: [9.1, 8, 6.5, 1.2, 4, 5, 7],
    temperature_2m_min: [2.4, 3, 1, -3.5, -1, 0, 2],
  };

  it("reads the sky now, today's range and six days ahead in local days", async () => {
    mockFetch.mockResolvedValueOnce(
      weatherResponse({ current: { temperature_2m: 7.4, weather_code: 2, is_day: 0 }, daily }),
    );

    const result = await fetchWeatherForecast(51.3127, 9.4797);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("daily=weather_code,temperature_2m_max,temperature_2m_min"),
      expect.anything(),
    );
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("timezone=auto&forecast_days=7"),
      expect.anything(),
    );
    expect(result).toEqual({
      ok: true,
      temperature: 7.4,
      kind: "partly",
      condition: "partly cloudy",
      isDay: false,
      high: 9.1,
      low: 2.4,
      days: [
        { date: "2026-12-04", kind: "rain", high: 8, low: 3 },
        { date: "2026-12-05", kind: "cloudy", high: 6.5, low: 1 },
        { date: "2026-12-06", kind: "snow", high: 1.2, low: -3.5 },
        { date: "2026-12-07", kind: "clear", high: 4, low: -1 },
        { date: "2026-12-08", kind: "fog", high: 5, low: 0 },
        { date: "2026-12-09", kind: "storm", high: 7, low: 2 },
      ],
    });
  });

  it("skips a day with a gap instead of reading it as zero", async () => {
    mockFetch.mockResolvedValueOnce(
      weatherResponse({
        current: { temperature_2m: 7, weather_code: 3, is_day: 1 },
        daily: {
          time: ["2026-12-03", "2026-12-04", "2026-12-05"],
          weather_code: [3, null, 61],
          temperature_2m_max: [null, 8, 6],
          temperature_2m_min: [2, 3, 1],
        },
      }),
    );

    const result = await fetchWeatherForecast(0, 0);

    expect(result).toMatchObject({
      ok: true,
      high: undefined,
      low: undefined,
      days: [{ date: "2026-12-05", kind: "rain", high: 6, low: 1 }],
    });
  });

  it("shows the sky now when the daily table is missing", async () => {
    mockFetch.mockResolvedValueOnce(
      weatherResponse({ current: { temperature_2m: 7, weather_code: 0, is_day: 1 } }),
    );

    const result = await fetchWeatherForecast(0, 0);

    expect(result).toEqual({
      ok: true,
      temperature: 7,
      kind: "clear",
      condition: "clear",
      isDay: true,
      high: undefined,
      low: undefined,
      days: [],
    });
  });

  it("fails on a payload without a current block", async () => {
    mockFetch.mockResolvedValueOnce(weatherResponse({ daily }));

    const result = await fetchWeatherForecast(0, 0);

    expect(result).toMatchObject({ ok: false, status: 502 });
  });

  it("answers a body that is not JSON with a 502 instead of throwing", async () => {
    mockFetch.mockResolvedValueOnce(notJsonResponse());

    await expect(fetchWeatherForecast(0, 0)).resolves.toMatchObject({ ok: false, status: 502 });
  });

  it("surfaces a non-200 response as a failure", async () => {
    mockFetch.mockResolvedValueOnce(weatherResponse("", false, 503));

    const result = await fetchWeatherForecast(0, 0);

    expect(result).toMatchObject({ ok: false, status: 503 });
  });
});
