// @vitest-environment node
import { beforeEach, type MockedFunction, vi } from "vitest";

import {
  fetchWakatimeDays,
  fetchWakatimeWeek,
  formatCodingTime,
  parseWakatimeDays,
  parseWakatimeStats,
} from "./wakatime";

global.fetch = vi.fn() as MockedFunction<typeof fetch>;
const mockFetch = global.fetch as MockedFunction<typeof fetch>;

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return { ok, status, json: async () => body } as Response;
}

const WEEK = {
  data: {
    username: "dmnktoe",
    total_seconds: 87180.5,
    languages: [
      { name: "JSON", total_seconds: 90000 },
      { name: "Swift", total_seconds: 20000 },
      { name: "TypeScript", total_seconds: 50000 },
    ],
  },
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("parseWakatimeStats", () => {
  it("reads the week's total, the top real language and the profile", () => {
    expect(parseWakatimeStats(WEEK)).toEqual({
      totalSeconds: 87180.5,
      topLanguage: "TypeScript",
      profileUrl: "https://wakatime.com/@dmnktoe",
    });
  });

  it("tolerates a week without languages or a username", () => {
    expect(parseWakatimeStats({ data: { total_seconds: 60, username: null } })).toEqual({
      totalSeconds: 60,
      topLanguage: null,
      profileUrl: null,
    });
  });

  it("has nothing while WakaTime still adds the week up", () => {
    expect(parseWakatimeStats({ data: { is_up_to_date: false } })).toBeNull();
    expect(parseWakatimeStats({})).toBeNull();
  });
});

describe("fetchWakatimeWeek", () => {
  it("asks for the last seven days with the OAuth token as a bearer", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse(WEEK));

    const result = await fetchWakatimeWeek("waka_tok_key");

    expect(mockFetch).toHaveBeenCalledWith(
      "https://wakatime.com/api/v1/users/current/stats/last_7_days",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer waka_tok_key",
        }),
      }),
    );
    expect(result).toMatchObject({ ok: true, topLanguage: "TypeScript" });
  });

  it("is unavailable while the week is being added up", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ data: { is_up_to_date: false } }, true, 202));

    expect(await fetchWakatimeWeek("waka_key")).toEqual({
      ok: false,
      status: 503,
      message: "WakaTime has not added up the week yet.",
    });
  });

  it("asks for the OAuth token when WakaTime refuses an API key", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({}, false, 403));

    const result = await fetchWakatimeWeek("waka_write_only");

    expect(result).toMatchObject({ ok: false, status: 403 });
    expect(!result.ok && result.message).toContain("waka_tok_");
  });

  it("reports a body that is not JSON", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError("Unexpected token");
      },
    } as unknown as Response);

    expect(await fetchWakatimeWeek("waka_key")).toMatchObject({ ok: false, status: 502 });
  });
});

describe("formatCodingTime", () => {
  it("writes hours and minutes, or minutes alone", () => {
    expect(formatCodingTime(87180.5)).toBe("24h 13m");
    expect(formatCodingTime(540)).toBe("9m");
    expect(formatCodingTime(-5)).toBe("0m");
  });
});

describe("WakaTime days", () => {
  const SUMMARIES = {
    data: [
      { grand_total: { total_seconds: 3600 }, range: { date: "2026-11-30" } },
      { grand_total: { total_seconds: 5400.5 }, range: { date: "2026-12-01" } },
      { grand_total: {}, range: { date: "2026-12-02" } },
    ],
  };

  it("reads each day's seconds and skips a day without them", () => {
    expect(parseWakatimeDays(SUMMARIES)).toEqual([
      { date: "2026-11-30", seconds: 3600 },
      { date: "2026-12-01", seconds: 5400.5 },
    ]);
    expect(parseWakatimeDays({})).toBeNull();
  });

  it("asks the summaries of the last seven days with the token", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse(SUMMARIES));

    const result = await fetchWakatimeDays("waka_tok_key");

    expect(mockFetch).toHaveBeenCalledWith(
      "https://wakatime.com/api/v1/users/current/summaries?range=last_7_days",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer waka_tok_key" }),
      }),
    );
    expect(result).toMatchObject({ ok: true, days: [{ seconds: 3600 }, { seconds: 5400.5 }] });
  });

  it("passes refusals and odd bodies on", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({}, false, 403));
    expect(await fetchWakatimeDays("waka_tok_key")).toMatchObject({ ok: false, status: 403 });

    mockFetch.mockResolvedValueOnce(jsonResponse({ data: "nope" }));
    expect(await fetchWakatimeDays("waka_tok_key")).toMatchObject({ ok: false, status: 502 });
  });
});
