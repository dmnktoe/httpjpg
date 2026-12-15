// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));
vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { env } = vi.hoisted(() => ({
  env: { WAKATIME_API_KEY: "waka_key", GITHUB_API_TOKEN: undefined } as Record<
    string,
    string | undefined
  >,
}));
vi.mock("@httpjpg/env", () => ({ env }));

const { enforceRateLimit, getConfig, readGithubCommitDays, readWakatimeDays } = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  getConfig: vi.fn(),
  readGithubCommitDays: vi.fn(),
  readWakatimeDays: vi.fn(),
}));

vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/queries/widget-status", () => ({
  WIDGET_MAX_AGE: { activity: 900 },
  readGithubCommitDays,
  readWakatimeDays,
}));

import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;
const COMMITS = [{ date: "2026-12-02", commits: 3 }];
const CODING = [{ date: "2026-12-02", seconds: 3600 }];

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ activityMonitorEnabled: true });
  env.WAKATIME_API_KEY = "waka_key";
  getConfig.mockResolvedValue({ github_username: "dmnktoe" });
  readGithubCommitDays.mockResolvedValue({
    ok: true,
    days: COMMITS,
    profileUrl: "https://github.com/dmnktoe",
  });
  readWakatimeDays.mockResolvedValue({ ok: true, days: CODING });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("GET /api/activity", () => {
  it("answers 501 without asking upstream while it is switched off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ activityMonitorEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readGithubCommitDays).not.toHaveBeenCalled();
  });

  it("returns both histories", async () => {
    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      commits: COMMITS,
      coding: CODING,
      profileUrl: "https://github.com/dmnktoe",
    });
    expect(readGithubCommitDays).toHaveBeenCalledWith("dmnktoe", undefined);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=900");
  });

  it("answers with the half it has", async () => {
    env.WAKATIME_API_KEY = undefined;
    const withoutKey = await GET(request);
    await expect(withoutKey.json()).resolves.toMatchObject({ commits: COMMITS, coding: null });

    env.WAKATIME_API_KEY = "waka_key";
    readWakatimeDays.mockResolvedValueOnce({ ok: false, status: 403, message: "scope" });
    const refused = await GET(request);
    expect(refused.status).toBe(200);
    await expect(refused.json()).resolves.toMatchObject({ commits: COMMITS, coding: null });
  });

  it("is off with neither a username nor a key, and fails when both fail", async () => {
    env.WAKATIME_API_KEY = undefined;
    getConfig.mockResolvedValueOnce({});
    expect((await GET(request)).status).toBe(501);

    env.WAKATIME_API_KEY = "waka_key";
    readGithubCommitDays.mockResolvedValueOnce({ ok: false, status: 504, message: "timeout" });
    readWakatimeDays.mockResolvedValueOnce({ ok: false, status: 403, message: "scope" });
    expect((await GET(request)).status).toBe(504);

    getConfig.mockResolvedValueOnce(null);
    expect((await GET(request)).status).toBe(503);
  });
});
