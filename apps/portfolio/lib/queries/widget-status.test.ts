// @vitest-environment node
const mockEnv = vi.hoisted(() => ({
  PSN_NPSSO: "npsso" as string | undefined,
  XFLUX_API_KEY: "key" as string | undefined,
  XFLUX_API_URL: "https://xflux.test/api/v1",
  STEAM_API_KEY: "steam-key" as string | undefined,
  YOUTUBE_API_KEY: "youtube-key" as string | undefined,
  GITHUB_API_TOKEN: undefined as string | undefined,
  DISCOGS_TOKEN: "discogs-token" as string | undefined,
  LISTENBRAINZ_TOKEN: "listenbrainz-token" as string | undefined,
  WAKATIME_API_KEY: "waka-key" as string | undefined,
  SPOTIFY_CLIENT_ID: "spotify-id",
  SPOTIFY_CLIENT_SECRET: "spotify-secret",
  SPOTIFY_REFRESH_TOKEN: "spotify-refresh",
}));

vi.mock("@httpjpg/env", () => ({ env: mockEnv }));

// `"use cache"` is inert under Vitest, so the loaders run directly.
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const {
  getConfig,
  fetchLetterboxdFilms,
  fetchDiscogsCollection,
  fetchSteamStatus,
  fetchYoutubeStatus,
  fetchGithubActivity,
  fetchXTimeline,
  fetchRecentTrophies,
  fetchSchalkeStatus,
  fetchWakatimeWeek,
  fetchListenbrainzListens,
  fetchListenbrainzPlayCounts,
  fetchListenbrainzTop,
  fetchListenbrainzActivity,
  fetchSpotifyStatus,
  fetchDiscordPresence,
  fetchGithubCommitDays,
  fetchWakatimeDays,
  isPlainUsername,
} = vi.hoisted(() => ({
  getConfig: vi.fn(),
  fetchLetterboxdFilms: vi.fn(),
  fetchDiscogsCollection: vi.fn(),
  fetchSteamStatus: vi.fn(),
  fetchYoutubeStatus: vi.fn(),
  fetchGithubActivity: vi.fn(),
  fetchXTimeline: vi.fn(),
  fetchRecentTrophies: vi.fn(),
  fetchSchalkeStatus: vi.fn(),
  fetchWakatimeWeek: vi.fn(),
  fetchListenbrainzListens: vi.fn(),
  fetchListenbrainzPlayCounts: vi.fn(),
  fetchListenbrainzTop: vi.fn(),
  fetchListenbrainzActivity: vi.fn(),
  fetchSpotifyStatus: vi.fn(),
  fetchDiscordPresence: vi.fn(),
  fetchGithubCommitDays: vi.fn(),
  fetchWakatimeDays: vi.fn(),
  isPlainUsername: (value: string) => !/[\s/\\]/.test(value),
}));

vi.mock("./config", () => ({ getConfig }));

vi.mock("../integrations/letterboxd", () => ({
  fetchLetterboxdFilms,
  isLetterboxdUsername: isPlainUsername,
}));
vi.mock("../integrations/discogs", () => ({
  fetchDiscogsCollection,
  isDiscogsUsername: isPlainUsername,
}));
vi.mock("../integrations/steam", () => ({ fetchSteamStatus, isSteamProfile: isPlainUsername }));
vi.mock("../integrations/youtube", () => ({
  fetchYoutubeStatus,
  isYoutubeChannelId: isPlainUsername,
}));
vi.mock("../integrations/discord", () => ({ fetchDiscordPresence }));
vi.mock("../integrations/github", () => ({
  fetchGithubActivity,
  fetchGithubCommitDays,
  isGithubUsername: isPlainUsername,
}));
vi.mock("../integrations/x-posts", () => ({
  fetchXTimeline,
  isXUsername: isPlainUsername,
}));
vi.mock("../integrations/schalke", () => ({ fetchSchalkeStatus }));
vi.mock("../integrations/wakatime", () => ({ fetchWakatimeWeek, fetchWakatimeDays }));
vi.mock("../integrations/listenbrainz", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../integrations/listenbrainz")>()),
  fetchListenbrainzListens,
  fetchListenbrainzPlayCounts,
}));
vi.mock("../integrations/listenbrainz-charts", () => ({
  fetchListenbrainzTop,
  fetchListenbrainzActivity,
}));
vi.mock("../integrations/spotify-status", () => ({ fetchSpotifyStatus }));
vi.mock("../integrations/psn-trophies", () => ({
  fetchRecentTrophies,
  isPsnUsername: isPlainUsername,
}));

import { cacheLife } from "next/cache";

import {
  getWidgetStatus,
  readDiscogsCollection,
  readDiscordPresence,
  readGithubActivity,
  readGithubCommitDays,
  readLetterboxdFilms,
  readListenbrainzCharts,
  readListenbrainzListens,
  readWakatimeDays,
  readWakatimeWeek,
  readX,
  WIDGET_FAILURE_MAX_AGE,
  WIDGET_MAX_AGE,
} from "./widget-status";

const SPOTIFY_TRACK = {
  title: "Angel",
  artist: "Massive Attack",
  image: null,
  url: "https://open.spotify.com/track/1",
  isPlaying: true,
};

const ALL_ENABLED = {
  letterboxd_enabled: true,
  letterboxd_username: "user",
  discogs_enabled: true,
  discogs_username: "user",
  listenbrainz_enabled: true,
  listenbrainz_username: "user",
  spotify_status_enabled: true,
  steam_enabled: true,
  steam_id: "76561197960435530",
  youtube_enabled: true,
  youtube_channel_id: "UC_channel",
  github_enabled: true,
  github_username: "user",
  reddit_enabled: true,
  reddit_username: "dmnktoe",
  reddit_karma: "12345",
  x_enabled: true,
  x_username: "user",
  psn_trophy_enabled: true,
  psn_username: "player",
  schalke_enabled: true,
  wakatime_enabled: true,
};

beforeEach(() => {
  vi.clearAllMocks();
  mockEnv.PSN_NPSSO = "npsso";
  mockEnv.XFLUX_API_KEY = "key";
  mockEnv.STEAM_API_KEY = "steam-key";
  mockEnv.YOUTUBE_API_KEY = "youtube-key";
  mockEnv.GITHUB_API_TOKEN = undefined;
  mockEnv.WAKATIME_API_KEY = "waka-key";
  fetchWakatimeWeek.mockResolvedValue({
    ok: true,
    totalSeconds: 3600,
    topLanguage: "TypeScript",
    profileUrl: "https://wakatime.com/@user",
  });
  fetchSteamStatus.mockResolvedValue({ ok: true, status: { profile: {}, games: [] } });
  fetchYoutubeStatus.mockResolvedValue({ ok: true, status: { channel: {}, videos: [] } });
  fetchGithubActivity.mockResolvedValue({ ok: true, status: { profile: {}, activity: [] } });
  fetchLetterboxdFilms.mockResolvedValue({ ok: true, films: [{ title: "Stalker" }] });
  fetchDiscogsCollection.mockResolvedValue({ ok: true, releases: [{ title: "Endtroducing" }] });
  fetchListenbrainzListens.mockResolvedValue({
    ok: true,
    tracks: [{ title: "Teardrop", artist: "Massive Attack", mbid: "rec-1" }],
    total: 42,
  });
  fetchListenbrainzPlayCounts.mockResolvedValue(null);
  fetchSpotifyStatus.mockResolvedValue({ ok: true, track: SPOTIFY_TRACK });
  fetchXTimeline.mockResolvedValue({ ok: true, timeline: { profile: {}, posts: [] } });
  fetchRecentTrophies.mockResolvedValue({
    ok: true,
    trophies: [{ name: "Platinum" }],
    avatar: null,
  });
  fetchSchalkeStatus.mockResolvedValue({
    ok: true,
    fixture: null,
    upcoming: null,
    standing: { position: 17 },
    url: "https://schalke04.de",
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("getWidgetStatus", () => {
  it("returns every enabled widget's data in one envelope", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);

    await expect(getWidgetStatus()).resolves.toEqual({
      letterboxd: { films: [{ title: "Stalker" }] },
      discogs: { releases: [{ title: "Endtroducing" }] },
      listenbrainz: {
        tracks: [{ title: "Teardrop", artist: "Massive Attack", mbid: "rec-1" }],
        total: 42,
        playCount: null,
      },
      spotify: SPOTIFY_TRACK,
      steam: { profile: {}, games: [] },
      youtube: { channel: {}, videos: [] },
      github: { profile: {}, activity: [] },
      reddit: { username: "dmnktoe", karma: 12345, url: "https://www.reddit.com/user/dmnktoe/" },
      x: { profile: {}, posts: [] },
      trophies: { trophies: [{ name: "Platinum" }], avatar: null },
      schalke: {
        fixture: null,
        upcoming: null,
        standing: { position: 17 },
        url: "https://schalke04.de",
      },
      wakatime: {
        totalSeconds: 3600,
        topLanguage: "TypeScript",
        profileUrl: "https://wakatime.com/@user",
      },
    });
    expect(fetchWakatimeWeek).toHaveBeenCalledWith("waka-key");
  });

  it("counts the latest listen's plays from the daily stats", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    fetchListenbrainzPlayCounts.mockResolvedValueOnce({ "rec-1": 12 });

    const status = await getWidgetStatus();

    expect(status.listenbrainz).toMatchObject({ total: 42, playCount: 12 });
    expect(fetchListenbrainzListens).toHaveBeenCalledWith("user", "listenbrainz-token");
    expect(fetchListenbrainzPlayCounts).toHaveBeenCalledWith("user", "listenbrainz-token");
  });

  it("keeps the ListenBrainz line without play counts when the stats fail", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    fetchListenbrainzListens.mockResolvedValueOnce({
      ok: true,
      tracks: [{ title: "Teardrop", artist: "Massive Attack" }],
      total: 1,
    });
    fetchListenbrainzPlayCounts.mockRejectedValueOnce(new Error("timeout"));

    expect((await getWidgetStatus()).listenbrainz).toMatchObject({ playCount: null, total: 1 });
  });

  it("keeps the last listens when a later read fails, without what was playing", async () => {
    fetchListenbrainzListens.mockResolvedValueOnce({
      ok: true,
      tracks: [
        { title: "Angel", artist: "Massive Attack", mbid: null, nowPlaying: true },
        { title: "Teardrop", artist: "Massive Attack", mbid: "rec-1", nowPlaying: false },
      ],
      total: 42,
    });
    await readListenbrainzListens("held", undefined);

    fetchListenbrainzListens.mockResolvedValueOnce({
      ok: false,
      status: 503,
      message: "browser check",
    });
    fetchListenbrainzPlayCounts.mockResolvedValueOnce({ "rec-1": 12 });
    const held = await readListenbrainzListens("held", undefined);

    expect(held).toEqual({
      tracks: [{ title: "Teardrop", artist: "Massive Attack", mbid: "rec-1", nowPlaying: false }],
      total: 42,
      playCount: 12,
    });

    fetchListenbrainzListens.mockResolvedValueOnce({ ok: false, status: 503, message: "x" });
    expect(await readListenbrainzListens("someone-else", undefined)).toBeNull();
  });

  it("holds the play counts for the hour, and a failed stats read for a minute", async () => {
    vi.mocked(cacheLife).mockClear();
    fetchListenbrainzPlayCounts.mockResolvedValueOnce({ "rec-1": 12 });
    await readListenbrainzListens("user", undefined);
    expect(vi.mocked(cacheLife).mock.calls).toEqual([
      [{ revalidate: WIDGET_MAX_AGE.listenbrainz }],
      [{ revalidate: WIDGET_MAX_AGE.listenbrainzStats }],
    ]);

    vi.mocked(cacheLife).mockClear();
    fetchListenbrainzPlayCounts.mockResolvedValueOnce(null);
    await readListenbrainzListens("user", undefined);
    expect(vi.mocked(cacheLife).mock.calls).toEqual([
      [{ revalidate: WIDGET_MAX_AGE.listenbrainz }],
      [{ revalidate: WIDGET_FAILURE_MAX_AGE }],
    ]);
  });

  it("skips WakaTime without its key, and on a week it cannot read", async () => {
    mockEnv.WAKATIME_API_KEY = undefined;
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    expect((await getWidgetStatus()).wakatime).toBeNull();
    expect(fetchWakatimeWeek).not.toHaveBeenCalled();

    mockEnv.WAKATIME_API_KEY = "waka-key";
    fetchWakatimeWeek.mockResolvedValueOnce({ ok: false, status: 401, message: "no" });
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    expect((await getWidgetStatus()).wakatime).toBeNull();
  });

  it("holds a failed read for a minute and a good one for its widget's age", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    await getWidgetStatus();
    expect(cacheLife).toHaveBeenCalledWith({ revalidate: WIDGET_MAX_AGE.wakatime });

    vi.mocked(cacheLife).mockClear();
    fetchWakatimeWeek.mockResolvedValueOnce({ ok: false, status: 503, message: "pending" });
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    await getWidgetStatus();
    expect(cacheLife).toHaveBeenCalledWith({ revalidate: WIDGET_FAILURE_MAX_AGE });
    expect(cacheLife).not.toHaveBeenCalledWith({ revalidate: WIDGET_MAX_AGE.wakatime });
  });

  it("waits out a rate limit for the widget's age instead of asking again every minute", async () => {
    vi.mocked(cacheLife).mockClear();
    fetchWakatimeWeek.mockResolvedValueOnce({ ok: false, status: 429, message: "slow down" });
    getConfig.mockResolvedValueOnce(ALL_ENABLED);

    expect((await getWidgetStatus()).wakatime).toBeNull();
    expect(cacheLife).toHaveBeenCalledWith({ revalidate: WIDGET_MAX_AGE.wakatime });
  });

  it("holds a failed X read for the hour too, so the free XFlux quota lasts", async () => {
    vi.mocked(cacheLife).mockClear();
    fetchXTimeline.mockResolvedValueOnce({ ok: false, status: 404, message: "no posts" });

    await expect(readX("user", "https://xflux.test/api/v1", "key")).resolves.toBeNull();
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith({ revalidate: WIDGET_MAX_AGE.x });
  });

  it("reads the X timeline from XFlux with the configured handle", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);

    await getWidgetStatus();

    expect(fetchXTimeline).toHaveBeenCalledWith({
      apiUrl: "https://xflux.test/api/v1",
      apiKey: "key",
      username: "user",
    });
  });

  it("skips the upstreams the CMS has switched off", async () => {
    getConfig.mockResolvedValueOnce({ ...ALL_ENABLED, discogs_enabled: false, x_enabled: false });

    const status = await getWidgetStatus();

    expect(status.discogs).toBeNull();
    expect(status.x).toBeNull();
    expect(fetchDiscogsCollection).not.toHaveBeenCalled();
    expect(fetchXTimeline).not.toHaveBeenCalled();
    expect(status.letterboxd).not.toBeNull();
  });

  it("returns an empty envelope when the config story cannot be read", async () => {
    getConfig.mockResolvedValueOnce(null);

    await expect(getWidgetStatus()).resolves.toEqual({
      letterboxd: null,
      discogs: null,
      listenbrainz: null,
      spotify: null,
      steam: null,
      youtube: null,
      github: null,
      reddit: null,
      x: null,
      trophies: null,
      schalke: null,
      wakatime: null,
    });
  });

  it("drops a malformed username instead of passing it upstream", async () => {
    getConfig.mockResolvedValueOnce({ ...ALL_ENABLED, discogs_username: "../admin" });

    const status = await getWidgetStatus();

    expect(status.discogs).toBeNull();
    expect(fetchDiscogsCollection).not.toHaveBeenCalled();
  });

  it("still loads trophies without a username, which only narrows the lookup", async () => {
    getConfig.mockResolvedValueOnce({ ...ALL_ENABLED, psn_username: undefined });

    const status = await getWidgetStatus();

    expect(fetchRecentTrophies).toHaveBeenCalledWith("npsso", undefined);
    expect(status.trophies).not.toBeNull();
  });

  it("skips X and trophies when their server credentials are missing", async () => {
    mockEnv.XFLUX_API_KEY = undefined;
    mockEnv.PSN_NPSSO = undefined;
    getConfig.mockResolvedValueOnce(ALL_ENABLED);

    const status = await getWidgetStatus();

    expect(status.x).toBeNull();
    expect(status.trophies).toBeNull();
    expect(fetchXTimeline).not.toHaveBeenCalled();
    expect(fetchRecentTrophies).not.toHaveBeenCalled();
  });

  it("reads Discogs with the configured username and server token", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);

    await getWidgetStatus();

    expect(fetchDiscogsCollection).toHaveBeenCalledWith("user", "discogs-token");
  });

  it("skips ListenBrainz without a username", async () => {
    getConfig.mockResolvedValueOnce({ ...ALL_ENABLED, listenbrainz_username: "" });

    const status = await getWidgetStatus();

    expect(status.listenbrainz).toBeNull();
    expect(fetchListenbrainzListens).not.toHaveBeenCalled();
  });

  it("reads Spotify with the server credentials, and leaves it out while the line is off", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);

    await expect(getWidgetStatus()).resolves.toMatchObject({ spotify: SPOTIFY_TRACK });
    expect(fetchSpotifyStatus).toHaveBeenCalledWith(
      "spotify-id",
      "spotify-secret",
      "spotify-refresh",
    );
    expect(cacheLife).toHaveBeenCalledWith({ revalidate: WIDGET_MAX_AGE.spotify });

    fetchSpotifyStatus.mockClear();
    getConfig.mockResolvedValueOnce({ ...ALL_ENABLED, spotify_status_enabled: false });

    await expect(getWidgetStatus()).resolves.toMatchObject({ spotify: null });
    expect(fetchSpotifyStatus).not.toHaveBeenCalled();
  });

  it("leaves the Spotify line out when nothing is on or the read fails", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    fetchSpotifyStatus.mockResolvedValueOnce({ ok: true, track: null });

    await expect(getWidgetStatus()).resolves.toMatchObject({ spotify: null });

    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    fetchSpotifyStatus.mockResolvedValueOnce({ ok: false, status: 502, message: "x" });

    await expect(getWidgetStatus()).resolves.toMatchObject({ spotify: null });
    expect(cacheLife).toHaveBeenCalledWith({ revalidate: WIDGET_FAILURE_MAX_AGE });
  });

  it("passes each new widget its setting and server key", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);

    await getWidgetStatus();

    expect(fetchSteamStatus).toHaveBeenCalledWith("76561197960435530", "steam-key");
    expect(fetchYoutubeStatus).toHaveBeenCalledWith("UC_channel", "youtube-key");
    expect(fetchGithubActivity).toHaveBeenCalledWith("user", undefined);
  });

  it("skips Steam and YouTube without their keys but loads GitHub without a token", async () => {
    mockEnv.STEAM_API_KEY = undefined;
    mockEnv.YOUTUBE_API_KEY = undefined;
    getConfig.mockResolvedValueOnce(ALL_ENABLED);

    const status = await getWidgetStatus();

    expect(status.steam).toBeNull();
    expect(status.youtube).toBeNull();
    expect(status.github).not.toBeNull();
    expect(fetchSteamStatus).not.toHaveBeenCalled();
    expect(fetchYoutubeStatus).not.toHaveBeenCalled();
  });

  it("leaves Reddit out when it is off or has no usable karma", async () => {
    getConfig.mockResolvedValueOnce({ ...ALL_ENABLED, reddit_enabled: false });
    expect((await getWidgetStatus()).reddit).toBeNull();

    getConfig.mockResolvedValueOnce({ ...ALL_ENABLED, reddit_karma: undefined });
    expect((await getWidgetStatus()).reddit).toBeNull();
  });

  it("collapses an upstream failure to null", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    fetchDiscogsCollection.mockResolvedValueOnce({ ok: false, status: 404, message: "private" });

    const status = await getWidgetStatus();

    expect(status.discogs).toBeNull();
    expect(status.letterboxd).not.toBeNull();
  });

  it("keeps one thrown upstream from taking the envelope down", async () => {
    getConfig.mockResolvedValueOnce(ALL_ENABLED);
    fetchXTimeline.mockRejectedValueOnce(new Error("boom"));

    const status = await getWidgetStatus();

    expect(status.x).toBeNull();
    expect(status.discogs).not.toBeNull();
    expect(status.letterboxd).not.toBeNull();
    expect(status.trophies).not.toBeNull();
  });
});

describe("readListenbrainzCharts", () => {
  const BUSY = { ok: false, status: 503, message: "busy" };

  function entry(name: string) {
    return { name, artist: null, count: 3, url: null };
  }

  beforeEach(() => {
    fetchListenbrainzTop.mockImplementation(async (_username, kind, range) => ({
      ok: true,
      entries: [entry(`${kind} ${range}`)],
      cover: kind === "releases" ? `cover ${range}` : null,
    }));
    fetchListenbrainzActivity.mockImplementation(async (_username, range) => ({
      ok: true,
      points: [{ label: range, count: 2 }],
    }));
  });

  it("reads the three ranges with their lists, activity and cover", async () => {
    const result = await readListenbrainzCharts("user", "token");

    expect(result).toEqual({
      ok: true,
      charts: {
        week: {
          artists: [entry("artists this_week")],
          releases: [entry("releases this_week")],
          recordings: [entry("recordings this_week")],
          activity: [{ label: "this_week", count: 2 }],
          cover: "cover this_week",
        },
        month: expect.objectContaining({ cover: "cover this_month" }),
        allTime: expect.objectContaining({ artists: [entry("artists all_time")] }),
      },
    });
    expect(fetchListenbrainzTop).toHaveBeenCalledTimes(9);
    expect(fetchListenbrainzTop).toHaveBeenCalledWith("user", "releases", "this_month", "token");
    expect(fetchListenbrainzActivity).toHaveBeenCalledWith("user", "all_time", "token");
    expect(vi.mocked(cacheLife).mock.calls).toEqual(
      Array.from({ length: 12 }, () => [{ revalidate: WIDGET_MAX_AGE.listenbrainzStats }]),
    );
  });

  it("keeps what it read when one list or the activity fails", async () => {
    fetchListenbrainzTop.mockResolvedValueOnce(BUSY);
    fetchListenbrainzActivity.mockResolvedValueOnce(BUSY);

    const result = await readListenbrainzCharts("user", undefined);

    expect(result).toMatchObject({
      ok: true,
      charts: { week: { artists: [], activity: [], releases: [entry("releases this_week")] } },
    });
    expect(vi.mocked(cacheLife)).toHaveBeenCalledWith({ revalidate: WIDGET_FAILURE_MAX_AGE });
  });

  it("answers the failure when no list could be read", async () => {
    fetchListenbrainzTop.mockResolvedValue(BUSY);

    await expect(readListenbrainzCharts("user", undefined)).resolves.toEqual(BUSY);
  });
});

describe("route readers", () => {
  const FAILURE = { ok: false, status: 503, message: "down" };

  it("hold Discord's presence for its age and a failed read for a minute", async () => {
    const presence = { ok: true, presence: { status: "online" } };
    fetchDiscordPresence.mockResolvedValueOnce(presence);

    await expect(readDiscordPresence("123")).resolves.toEqual(presence);
    expect(fetchDiscordPresence).toHaveBeenCalledWith("123");
    expect(cacheLife).toHaveBeenLastCalledWith({ revalidate: WIDGET_MAX_AGE.discord });

    fetchDiscordPresence.mockResolvedValueOnce(FAILURE);

    await expect(readDiscordPresence("123")).resolves.toEqual(FAILURE);
    expect(cacheLife).toHaveBeenLastCalledWith({ revalidate: WIDGET_FAILURE_MAX_AGE });
  });

  it("hold the activity monitor's two histories for its age", async () => {
    const commits = { ok: true, days: [{ date: "2026-12-02", commits: 3 }], profileUrl: "u" };
    const coding = { ok: true, days: [{ date: "2026-12-02", seconds: 3600 }] };
    fetchGithubCommitDays.mockResolvedValueOnce(commits);
    fetchWakatimeDays.mockResolvedValueOnce(coding);

    await expect(readGithubCommitDays("user", "token")).resolves.toEqual(commits);
    expect(fetchGithubCommitDays).toHaveBeenCalledWith("user", "token");
    expect(cacheLife).toHaveBeenLastCalledWith({ revalidate: WIDGET_MAX_AGE.activity });

    await expect(readWakatimeDays("waka-key")).resolves.toEqual(coding);
    expect(fetchWakatimeDays).toHaveBeenCalledWith("waka-key");
    expect(cacheLife).toHaveBeenLastCalledWith({ revalidate: WIDGET_MAX_AGE.activity });
  });

  it("hand a route the failure the envelope turns into an empty line", async () => {
    fetchLetterboxdFilms.mockResolvedValueOnce(FAILURE);
    fetchDiscogsCollection.mockResolvedValueOnce(FAILURE);
    fetchGithubActivity.mockResolvedValueOnce(FAILURE);
    fetchWakatimeWeek.mockResolvedValueOnce(FAILURE);

    await expect(readLetterboxdFilms("user")).resolves.toEqual(FAILURE);
    await expect(readDiscogsCollection("user", "token")).resolves.toEqual(FAILURE);
    await expect(readGithubActivity("user", undefined)).resolves.toEqual(FAILURE);
    await expect(readWakatimeWeek("waka-key")).resolves.toEqual(FAILURE);
  });
});
