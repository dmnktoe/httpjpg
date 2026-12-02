// @vitest-environment node
import { beforeEach, type MockedFunction, vi } from "vitest";

import {
  fetchVisitorCount,
  isUmamiWebsiteId,
  parseUmamiActive,
  parseUmamiStats,
  umamiApiUrl,
} from "./umami";

global.fetch = vi.fn() as MockedFunction<typeof fetch>;
const mockFetch = global.fetch as MockedFunction<typeof fetch>;

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return { ok, status, json: async () => body } as Response;
}

const WEBSITE_ID = "5f1c2b9a-1d2e-4f3a-9b8c-7d6e5f4a3b2c";
const CONFIG = {
  apiUrl: "https://analytics.test/api",
  websiteId: WEBSITE_ID,
  apiKey: "umami_key",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("umamiApiUrl", () => {
  it("sits next to the tracking script unless told otherwise", () => {
    expect(umamiApiUrl(undefined, "https://analytics.test/script.js")).toBe(
      "https://analytics.test/api",
    );
    expect(umamiApiUrl("https://umami.test/api/", "https://analytics.test/script.js")).toBe(
      "https://umami.test/api",
    );
    expect(umamiApiUrl(undefined, "not a url")).toBeNull();
  });
});

describe("isUmamiWebsiteId", () => {
  it("accepts a website's uuid only", () => {
    expect(isUmamiWebsiteId(WEBSITE_ID)).toBe(true);
    expect(isUmamiWebsiteId("../users")).toBe(false);
    expect(isUmamiWebsiteId(undefined)).toBe(false);
  });
});

describe("parseUmamiStats", () => {
  it("reads Umami 2's value pairs and Umami 3's bare numbers", () => {
    expect(parseUmamiStats({ visitors: { value: 12 }, pageviews: { value: 40 } })).toEqual({
      visitors: 12,
      pageviews: 40,
    });
    expect(parseUmamiStats({ visitors: 12, pageviews: 40 })).toEqual({
      visitors: 12,
      pageviews: 40,
    });
    expect(parseUmamiStats({ visitors: 12 })).toBeNull();
  });
});

describe("parseUmamiActive", () => {
  it("reads every shape the active endpoint has had", () => {
    expect(parseUmamiActive({ visitors: 3 })).toBe(3);
    expect(parseUmamiActive({ x: 2 })).toBe(2);
    expect(parseUmamiActive([{ x: 1 }])).toBe(1);
    expect(parseUmamiActive({})).toBeNull();
    expect(parseUmamiActive(null)).toBeNull();
  });
});

describe("fetchVisitorCount", () => {
  it("reads every visitor since the start and who is online with the API key as a bearer", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ visitors: 13370, pageviews: 42000 }))
      .mockResolvedValueOnce(jsonResponse({ visitors: 3 }));

    const result = await fetchVisitorCount(CONFIG, 1_700_000_000_000);

    expect(result).toEqual({ ok: true, visitors: 13370, pageviews: 42000, online: 3 });
    expect(mockFetch.mock.calls[0]?.[0]).toBe(
      `https://analytics.test/api/websites/${WEBSITE_ID}/stats?startAt=0&endAt=1700000000000`,
    );
    expect(mockFetch.mock.calls[0]?.[1]).toMatchObject({
      headers: expect.objectContaining({ Authorization: "Bearer umami_key" }),
    });
    expect(mockFetch.mock.calls[1]?.[0]).toBe(
      `https://analytics.test/api/websites/${WEBSITE_ID}/active`,
    );
  });

  it("counts without the online figure when that request fails", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ visitors: { value: 5 }, pageviews: { value: 9 } }))
      .mockResolvedValueOnce(jsonResponse({}, false, 500));

    expect(await fetchVisitorCount(CONFIG)).toEqual({
      ok: true,
      visitors: 5,
      pageviews: 9,
      online: null,
    });
  });

  it("names the key when Umami refuses it", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({}, false, 401))
      .mockResolvedValueOnce(jsonResponse({}, false, 401));

    const result = await fetchVisitorCount(CONFIG);

    expect(result).toMatchObject({ ok: false, status: 401 });
    expect(!result.ok && result.message).toContain("UMAMI_API_KEY");
  });

  it("fails on stats it cannot read", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ visitors: "many" }))
      .mockResolvedValueOnce(jsonResponse({ visitors: 1 }));

    expect(await fetchVisitorCount(CONFIG)).toEqual({
      ok: false,
      status: 502,
      message: "Malformed Umami stats.",
    });
  });

  it("passes a refused stats request on", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({}, false, 403))
      .mockResolvedValueOnce(jsonResponse({ visitors: 1 }));

    expect(await fetchVisitorCount(CONFIG)).toMatchObject({ ok: false, status: 403 });
  });
});
