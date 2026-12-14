// @vitest-environment node
import { beforeEach, type MockedFunction, vi } from "vitest";

import { API_USER_AGENT } from "./http";
import {
  fetchListenbrainzPlayCounts,
  fetchListenbrainzListens,
  isListenbrainzUsername,
  playCountOf,
  toTrack,
} from "./listenbrainz";
import { pixelateEach } from "./pixelate";

vi.mock("./pixelate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./pixelate")>()),
  pixelateEach: vi.fn(async (items: unknown[]) => items),
}));

global.fetch = vi.fn() as MockedFunction<typeof fetch>;
const mockFetch = global.fetch as MockedFunction<typeof fetch>;

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  const headers = new Headers({ "content-type": "application/json" });
  return { ok, status, headers, json: async () => body } as Response;
}

function browserCheckResponse(): Response {
  const headers = new Headers({ "content-type": "text/html; charset=utf-8" });
  return {
    ok: true,
    status: 200,
    headers,
    json: async () => {
      throw new SyntaxError("Unexpected token '<'");
    },
  } as unknown as Response;
}

const LISTEN = {
  listened_at: 1_764_600_000,
  track_metadata: {
    track_name: "Teardrop",
    artist_name: "Massive Attack",
    release_name: "Mezzanine",
    mbid_mapping: { recording_mbid: "rec-1", caa_release_mbid: "rel-1", caa_id: 42 },
  },
};

const PLAYING = {
  playing_now: true,
  track_metadata: { track_name: "Angel", artist_name: "Massive Attack" },
};

function routeFetch(responses: Record<string, Response>) {
  mockFetch.mockImplementation(async (input) => {
    const url = String(input);
    const key = Object.keys(responses).find((path) => url.includes(path));
    return key ? (responses[key] as Response) : jsonResponse({}, false, 404);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("isListenbrainzUsername", () => {
  it("accepts names and refuses paths", () => {
    expect(isListenbrainzUsername("dmnktoe")).toBe(true);
    expect(isListenbrainzUsername("a.b-c_d")).toBe(true);
    expect(isListenbrainzUsername("../stats")).toBe(false);
    expect(isListenbrainzUsername("")).toBe(false);
  });
});

describe("toTrack", () => {
  it("links the recording and its cover from the MusicBrainz mapping", () => {
    expect(toTrack(LISTEN, "dom")).toEqual({
      title: "Teardrop",
      artist: "Massive Attack",
      album: "Mezzanine",
      url: "https://musicbrainz.org/recording/rec-1",
      image: "https://coverartarchive.org/release/rel-1/42-250.jpg",
      nowPlaying: false,
      listenedAt: new Date(1_764_600_000 * 1000).toISOString(),
      mbid: "rec-1",
    });
  });

  it("falls back to the profile without a mapping, and drops a listen without a name", () => {
    expect(toTrack(PLAYING, "dom")).toMatchObject({
      url: "https://listenbrainz.org/user/dom/",
      image: null,
      nowPlaying: true,
      listenedAt: null,
      mbid: null,
    });
    expect(toTrack({ track_metadata: { track_name: "x" } }, "dom")).toBeNull();
  });
});

describe("fetchListenbrainzListens", () => {
  it("puts what is playing first and counts every listen", async () => {
    routeFetch({
      "/playing-now": jsonResponse({ payload: { listens: [PLAYING] } }),
      "/listens?count=4": jsonResponse({ payload: { listens: [LISTEN] } }),
      "/listen-count": jsonResponse({ payload: { count: 48213 } }),
    });

    const result = await fetchListenbrainzListens("dom");

    expect(result).toMatchObject({ ok: true, total: 48213 });
    expect(result.ok && result.tracks.map((track) => track.title)).toEqual(["Angel", "Teardrop"]);
    expect(pixelateEach).toHaveBeenCalledWith(expect.any(Array), "image", {
      width: 12,
      height: 12,
    });
  });

  it("sends the token with every request once it is set", async () => {
    routeFetch({
      "/playing-now": jsonResponse({ payload: { listens: [PLAYING] } }),
      "/listens?count=4": jsonResponse({ payload: { listens: [] } }),
      "/metadata/lookup/": jsonResponse({}),
    });

    await fetchListenbrainzListens("dom", "tok");
    await fetchListenbrainzPlayCounts("dom", "tok");
    expect(mockFetch.mock.calls.length).toBeGreaterThan(0);
    for (const [, init] of mockFetch.mock.calls) {
      expect(init?.headers).toMatchObject({ Authorization: "Token tok" });
    }

    mockFetch.mockClear();
    await fetchListenbrainzListens("dom");
    await fetchListenbrainzPlayCounts("dom");
    for (const [, init] of mockFetch.mock.calls) {
      expect(init?.headers).not.toHaveProperty("Authorization");
    }
  });

  it("names the site in the user agent of every request", async () => {
    routeFetch({
      "/playing-now": jsonResponse({ payload: { listens: [PLAYING] } }),
      "/listens?count=4": jsonResponse({ payload: { listens: [] } }),
      "/metadata/lookup/": jsonResponse({}),
    });

    await fetchListenbrainzListens("dom", "tok");
    await fetchListenbrainzPlayCounts("dom");

    expect(mockFetch.mock.calls.length).toBeGreaterThan(0);
    for (const [, init] of mockFetch.mock.calls) {
      expect(init?.headers).toMatchObject({ "User-Agent": API_USER_AGENT });
    }
  });

  it("keeps the listens when the count and what is playing fail", async () => {
    routeFetch({ "/listens?count=4": jsonResponse({ payload: { listens: [LISTEN] } }) });

    const result = await fetchListenbrainzListens("dom");

    expect(result).toMatchObject({ ok: true, total: null });
    expect(result.ok && result.tracks).toHaveLength(1);
  });

  it("looks up a listen without a cover by name when a token is set", async () => {
    const release = "e37dac2d-c46b-4f1f-9dde-f390a4618f6f";
    routeFetch({
      "/playing-now": jsonResponse({
        payload: {
          listens: [
            {
              ...PLAYING,
              track_metadata: { ...PLAYING.track_metadata, release_name: "Mezzanine" },
            },
          ],
        },
      }),
      "/listens?count=4": jsonResponse({ payload: { listens: [LISTEN] } }),
      "/metadata/lookup/": jsonResponse({ release_mbid: release }),
    });

    const result = await fetchListenbrainzListens("dom", "tok");

    expect(result.ok && result.tracks.map((track) => track.image)).toEqual([
      `https://coverartarchive.org/release/${release}/front-250`,
      "https://coverartarchive.org/release/rel-1/42-250.jpg",
    ]);
    const lookups = mockFetch.mock.calls.filter(([url]) => String(url).includes("/lookup/"));
    expect(lookups).toHaveLength(1);
    expect(String(lookups[0]?.[0])).toContain(
      "artist_name=Massive+Attack&recording_name=Angel&release_name=Mezzanine",
    );
    expect(lookups[0]?.[1]).toMatchObject({ headers: { Authorization: "Token tok" } });
  });

  it("leaves the glyph when the lookup finds nothing, fails or has no token", async () => {
    const listens = {
      "/playing-now": jsonResponse({ payload: { listens: [PLAYING] } }),
      "/listens?count=4": jsonResponse({ payload: { listens: [] } }),
    };

    routeFetch({ ...listens, "/metadata/lookup/": jsonResponse({}) });
    const unmatched = await fetchListenbrainzListens("dom", "tok");
    expect(unmatched.ok && unmatched.tracks[0]?.image).toBeNull();

    routeFetch({ ...listens, "/metadata/lookup/": jsonResponse({}, false, 401) });
    const refused = await fetchListenbrainzListens("dom", "tok");
    expect(refused.ok && refused.tracks[0]?.image).toBeNull();

    mockFetch.mockClear();
    routeFetch({ ...listens, "/metadata/lookup/": jsonResponse({ release_mbid: "x" }) });
    await fetchListenbrainzListens("dom");
    expect(mockFetch.mock.calls.some(([url]) => String(url).includes("/lookup/"))).toBe(false);
  });

  it("tells the browser check apart from a malformed answer and warns about it", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    routeFetch({
      "/playing-now": browserCheckResponse(),
      "/listens?count=4": browserCheckResponse(),
    });

    const result = await fetchListenbrainzListens("dom");

    expect(result).toMatchObject({ ok: false, status: 503 });
    expect(!result.ok && result.message).toContain("browser check");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("ListenBrainz listens"));
    warn.mockRestore();
  });

  it("keeps the listens when only what is playing hits the browser check", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    routeFetch({
      "/playing-now": browserCheckResponse(),
      "/listens?count=4": jsonResponse({ payload: { listens: [LISTEN] } }),
      "/listen-count": jsonResponse({ payload: { count: 7 } }),
    });

    const result = await fetchListenbrainzListens("dom");

    expect(result).toMatchObject({ ok: true, total: 7 });
    expect(result.ok && result.tracks.map((track) => track.title)).toEqual(["Teardrop"]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("ListenBrainz playing-now"));
    warn.mockRestore();
  });

  it("names the config field when the user does not exist", async () => {
    routeFetch({});

    const result = await fetchListenbrainzListens("ghost");

    expect(result).toMatchObject({ ok: false, status: 404 });
    expect(!result.ok && result.message).toContain("listenbrainz_username");
  });
});

describe("fetchListenbrainzPlayCounts", () => {
  it("indexes the all-time stats by recording and by name", async () => {
    routeFetch({
      "/stats/user/dom/recordings": jsonResponse({
        payload: {
          recordings: [
            {
              recording_mbid: "rec-1",
              artist_name: "Massive Attack",
              track_name: "Teardrop",
              listen_count: 12,
            },
            { artist_name: "Massive Attack", track_name: "Angel", listen_count: 3 },
            { artist_name: "Nobody", track_name: "Nothing" },
          ],
        },
      }),
    });

    const counts = await fetchListenbrainzPlayCounts("dom");

    expect(counts).toEqual({
      "rec-1": 12,
      "massive attack\nteardrop": 12,
      "massive attack\nangel": 3,
    });
    expect(String(mockFetch.mock.calls[0]?.[0])).toContain("range=all_time&count=1000");
  });

  it("has nothing while the stats are not computed yet", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse(null, true, 204));
    expect(await fetchListenbrainzPlayCounts("dom")).toBeNull();

    mockFetch.mockResolvedValueOnce(jsonResponse({}, false, 404));
    expect(await fetchListenbrainzPlayCounts("ghost")).toBeNull();
  });
});

describe("playCountOf", () => {
  const counts = { "rec-1": 12, "massive attack\nangel": 3 };

  it("matches by recording, then by artist and title", () => {
    expect(playCountOf({ title: "Teardrop", artist: "x", mbid: "rec-1" } as never, counts)).toBe(
      12,
    );
    expect(playCountOf({ title: " Angel", artist: "MASSIVE ATTACK" } as never, counts)).toBe(3);
  });

  it("has no count for an unknown track or without stats", () => {
    expect(playCountOf({ title: "New", artist: "Band" } as never, counts)).toBeNull();
    expect(playCountOf(undefined, counts)).toBeNull();
    expect(playCountOf({ title: "Angel", artist: "Massive Attack" } as never, null)).toBeNull();
  });
});
