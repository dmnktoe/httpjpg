import { env } from "@httpjpg/env";
import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { cacheLife } from "next/cache";

import {
  type DiscogsFetchResult,
  type DiscogsRelease,
  fetchDiscogsCollection,
  fetchDiscogsCrate,
  isDiscogsUsername,
} from "../integrations/discogs";
import { fetchDiscordPresence, type LanyardFetchResult } from "../integrations/discord";
import {
  fetchGithubActivity,
  fetchGithubCommitDays,
  type GithubDaysResult,
  type GithubFetchResult,
  type GithubStatus,
  isGithubUsername,
} from "../integrations/github";
import type { HttpFailure } from "../integrations/http";
import {
  fetchLetterboxdFilms,
  fetchLetterboxdShelf,
  isLetterboxdUsername,
  type LetterboxdFetchResult,
  type LetterboxdFilm,
} from "../integrations/letterboxd";
import {
  fetchListenbrainzListens,
  fetchListenbrainzPlayCounts,
  isListenbrainzUsername,
  type ListenbrainzListens,
  playCountOf,
} from "../integrations/listenbrainz";
import {
  type ChartKind,
  type ChartRange,
  fetchListenbrainzActivity,
  fetchListenbrainzTop,
  type ListenbrainzActivityResult,
  type ListenbrainzChart,
  type ListenbrainzCharts,
  type ListenbrainzTopResult,
} from "../integrations/listenbrainz-charts";
import { fetchRecentTrophies, isPsnUsername, type PsnTrophy } from "../integrations/psn-trophies";
import { readRedditKarma, type RedditKarma } from "../integrations/reddit";
import {
  fetchSchalkeStatus,
  type SchalkeFetchResult,
  type SchalkeStatus,
} from "../integrations/schalke";
import {
  fetchSpotifyStatus,
  type SpotifyStatusResult,
  type SpotifyTrackStatus,
} from "../integrations/spotify-status";
import {
  fetchSteamStatus,
  isSteamProfile,
  type SteamFetchResult,
  type SteamStatus,
} from "../integrations/steam";
import {
  fetchWakatimeDays,
  fetchWakatimeWeek,
  type WakatimeDaysResult,
  type WakatimeFetchResult,
  type WakatimeWeek,
} from "../integrations/wakatime";
import { fetchWeatherForecast, type WeatherForecastResult } from "../integrations/weather";
import { fetchXTimeline, isXUsername, type XTimeline } from "../integrations/x-posts";
import {
  fetchYoutubeStatus,
  isYoutubeChannelId,
  type YoutubeFetchResult,
  type YoutubeStatus,
} from "../integrations/youtube";
import { getConfig } from "./config";

export const WIDGET_MAX_AGE = {
  discord: 30,
  weather: 900,
  letterboxd: 300,
  discogs: 900,
  listenbrainz: 60,
  spotify: 30,
  steam: 60,
  youtube: 3600,
  github: 900,
  psnTrophies: 300,
  x: 3600,
  cloudflare: 900,
  schalke: 900,
  wakatime: 1800,
  visitors: 300,
  listenbrainzStats: 3600,
  activity: 900,
} as const;

export const WIDGET_STATUS_MAX_AGE = 60;

export const WIDGET_FAILURE_MAX_AGE = 60;

export interface WidgetStatus {
  letterboxd: { films: LetterboxdFilm[] } | null;
  discogs: { releases: DiscogsRelease[] } | null;
  listenbrainz: ListenbrainzListens | null;
  spotify: SpotifyTrackStatus | null;
  steam: SteamStatus | null;
  youtube: YoutubeStatus | null;
  github: GithubStatus | null;
  reddit: RedditKarma | null;
  x: XTimeline | null;
  trophies: { trophies: PsnTrophy[]; avatar: string | null } | null;
  schalke: SchalkeStatus | null;
  wakatime: WakatimeWeek | null;
}

export async function readWeatherForecast(
  latitude: number,
  longitude: number,
): Promise<WeatherForecastResult> {
  "use cache";
  const result = await fetchWeatherForecast(latitude, longitude);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.weather) });
  return result;
}

export async function readDiscordPresence(userId: string): Promise<LanyardFetchResult> {
  "use cache";
  const result = await fetchDiscordPresence(userId);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.discord) });
  return result;
}

export async function readLetterboxdFilms(username: string): Promise<LetterboxdFetchResult> {
  "use cache";
  const result = await fetchLetterboxdFilms(username);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.letterboxd) });
  return result;
}

async function readLetterboxd(username: string) {
  const result = await readLetterboxdFilms(username);
  return result.ok ? { films: result.films } : null;
}

export async function readLetterboxdShelf(username: string): Promise<LetterboxdFetchResult> {
  "use cache";
  const result = await fetchLetterboxdShelf(username);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.letterboxd) });
  return result;
}

export async function readDiscogsCollection(
  username: string,
  token: string | undefined,
): Promise<DiscogsFetchResult> {
  "use cache";
  const result = await fetchDiscogsCollection(username, token);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.discogs) });
  return result;
}

async function readDiscogs(username: string, token: string | undefined) {
  const result = await readDiscogsCollection(username, token);
  return result.ok ? { releases: result.releases } : null;
}

export async function readDiscogsCrate(
  username: string,
  token: string | undefined,
): Promise<DiscogsFetchResult> {
  "use cache";
  const result = await fetchDiscogsCrate(username, token);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.discogs) });
  return result;
}

async function readListenbrainz(username: string, token: string | undefined) {
  "use cache";
  const result = await fetchListenbrainzListens(username, token);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.listenbrainz) });
  return result.ok ? { tracks: result.tracks, total: result.total } : null;
}

async function readListenbrainzPlayCounts(username: string, token: string | undefined) {
  "use cache";
  const counts = await fetchListenbrainzPlayCounts(username, token);
  cacheLife({ revalidate: counts ? WIDGET_MAX_AGE.listenbrainzStats : WIDGET_FAILURE_MAX_AGE });
  return counts;
}

interface HeldListenbrainz {
  username: string;
  tracks: ListenbrainzListens["tracks"];
  total: ListenbrainzListens["total"];
}

let lastListenbrainz: HeldListenbrainz | null = null;

export async function readListenbrainzListens(
  username: string,
  token: string | undefined,
): Promise<ListenbrainzListens | null> {
  const [fresh, counts] = await Promise.all([
    readListenbrainz(username, token),
    readListenbrainzPlayCounts(username, token).catch(() => null),
  ]);
  if (fresh) {
    lastListenbrainz = { username, ...fresh };
  }
  const listens = fresh ?? heldListenbrainz(username);
  if (!listens) {
    return null;
  }
  return { ...listens, playCount: playCountOf(listens.tracks[0], counts) };
}

function heldListenbrainz(username: string): Omit<ListenbrainzListens, "playCount"> | null {
  if (lastListenbrainz?.username !== username) {
    return null;
  }
  const tracks = lastListenbrainz.tracks.filter((track) => !track.nowPlaying);
  return tracks.length > 0 ? { tracks, total: lastListenbrainz.total } : null;
}

export type ListenbrainzChartsResult = { ok: true; charts: ListenbrainzCharts } | HttpFailure;

export async function readListenbrainzCharts(
  username: string,
  token: string | undefined,
): Promise<ListenbrainzChartsResult> {
  const week = await readListenbrainzChart(username, token, "this_week");
  const month = await readListenbrainzChart(username, token, "this_month");
  const allTime = await readListenbrainzChart(username, token, "all_time");
  const failure = week.failure ?? month.failure ?? allTime.failure;
  if (failure && !week.read && !month.read && !allTime.read) {
    return failure;
  }
  return { ok: true, charts: { week: week.chart, month: month.chart, allTime: allTime.chart } };
}

interface ReadChart {
  chart: ListenbrainzChart;
  read: boolean;
  failure: HttpFailure | null;
}

async function readListenbrainzChart(
  username: string,
  token: string | undefined,
  range: ChartRange,
): Promise<ReadChart> {
  const [artists, releases, recordings, activity] = await Promise.all([
    readListenbrainzTop(username, token, "artists", range),
    readListenbrainzTop(username, token, "releases", range),
    readListenbrainzTop(username, token, "recordings", range),
    readListenbrainzActivity(username, token, range),
  ]);
  const tops = [artists, releases, recordings];
  return {
    chart: {
      artists: artists.ok ? artists.entries : [],
      releases: releases.ok ? releases.entries : [],
      recordings: recordings.ok ? recordings.entries : [],
      activity: activity.ok ? activity.points : [],
      cover: releases.ok ? releases.cover : null,
    },
    read: tops.some((top) => top.ok),
    failure: tops.find((top): top is HttpFailure => !top.ok) ?? null,
  };
}

async function readListenbrainzTop(
  username: string,
  token: string | undefined,
  kind: ChartKind,
  range: ChartRange,
): Promise<ListenbrainzTopResult> {
  "use cache";
  const result = await fetchListenbrainzTop(username, kind, range, token);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.listenbrainzStats) });
  return result;
}

async function readListenbrainzActivity(
  username: string,
  token: string | undefined,
  range: ChartRange,
): Promise<ListenbrainzActivityResult> {
  "use cache";
  const result = await fetchListenbrainzActivity(username, range, token);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.listenbrainzStats) });
  return result;
}

export async function readSpotifyStatus(
  clientId: string,
  clientSecret: string,
  refreshToken: string,
): Promise<SpotifyStatusResult> {
  "use cache";
  const result = await fetchSpotifyStatus(clientId, clientSecret, refreshToken);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.spotify) });
  return result;
}

async function readSpotify(clientId: string, clientSecret: string, refreshToken: string) {
  const result = await readSpotifyStatus(clientId, clientSecret, refreshToken);
  return result.ok ? result.track : null;
}

export async function readSteamStatus(steamId: string, apiKey: string): Promise<SteamFetchResult> {
  "use cache";
  const result = await fetchSteamStatus(steamId, apiKey);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.steam) });
  return result;
}

async function readSteam(steamId: string, apiKey: string) {
  const result = await readSteamStatus(steamId, apiKey);
  return result.ok ? result.status : null;
}

export async function readYoutubeStatus(
  channelId: string,
  apiKey: string,
): Promise<YoutubeFetchResult> {
  "use cache";
  const result = await fetchYoutubeStatus(channelId, apiKey);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.youtube) });
  return result;
}

async function readYoutube(channelId: string, apiKey: string) {
  const result = await readYoutubeStatus(channelId, apiKey);
  return result.ok ? result.status : null;
}

export async function readGithubActivity(
  username: string,
  token: string | undefined,
): Promise<GithubFetchResult> {
  "use cache";
  const result = await fetchGithubActivity(username, token);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.github) });
  return result;
}

async function readGithub(username: string, token: string | undefined) {
  const result = await readGithubActivity(username, token);
  return result.ok ? result.status : null;
}

export async function readGithubCommitDays(
  username: string,
  token: string | undefined,
): Promise<GithubDaysResult> {
  "use cache";
  const result = await fetchGithubCommitDays(username, token);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.activity) });
  return result;
}

export async function readX(
  username: string,
  apiUrl: string,
  apiKey: string,
): Promise<XTimeline | null> {
  "use cache";
  const result = await fetchXTimeline({ apiUrl, apiKey, username });
  cacheLife({ revalidate: WIDGET_MAX_AGE.x });
  return result.ok ? result.timeline : null;
}

export type PsnTrophiesReadResult =
  | { ok: true; trophies: PsnTrophy[]; avatar: string | null }
  | { ok: false; status: number; reason: "auth" | "upstream"; message: string };

// The failure is reported inside the cache scope, so a held failure is reported once and not per request.
export async function readPsnTrophies(
  npsso: string,
  username?: string,
): Promise<PsnTrophiesReadResult> {
  "use cache";
  const result = await fetchRecentTrophies(npsso, username);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.psnTrophies) });
  if (result.ok) {
    return { ok: true, trophies: result.trophies, avatar: result.avatar };
  }
  if (result.reportable) {
    console.warn(`PSN trophy fetch failed (${result.reason}): ${result.message}`, result.error);
    captureServerException(result.error, {
      tags: { route: "psn-trophies", reason: result.reason },
    });
  }
  const { status, reason, message } = result;
  return { ok: false, status, reason, message };
}

async function readTrophies(npsso: string, username?: string) {
  const result = await readPsnTrophies(npsso, username);
  return result.ok ? { trophies: result.trophies, avatar: result.avatar } : null;
}

export async function readSchalkeStatus(): Promise<SchalkeFetchResult> {
  "use cache";
  const result = await fetchSchalkeStatus();
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.schalke) });
  return result;
}

async function readSchalke() {
  const result = await readSchalkeStatus();
  if (!result.ok) {
    return null;
  }
  const { fixture, upcoming, standing, url } = result;
  return { fixture, upcoming, standing, url };
}

export async function readWakatimeWeek(apiKey: string): Promise<WakatimeFetchResult> {
  "use cache";
  const result = await fetchWakatimeWeek(apiKey);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.wakatime) });
  return result;
}

export async function readWakatimeDays(apiKey: string): Promise<WakatimeDaysResult> {
  "use cache";
  const result = await fetchWakatimeDays(apiKey);
  cacheLife({ revalidate: widgetLifetime(result, WIDGET_MAX_AGE.activity) });
  return result;
}

async function readWakatime(apiKey: string) {
  const result = await readWakatimeWeek(apiKey);
  if (!result.ok) {
    return null;
  }
  const { totalSeconds, topLanguage, profileUrl } = result;
  return { totalSeconds, topLanguage, profileUrl };
}

function widgetLifetime(
  result: { ok: true } | { ok: false; status: number },
  maxAge: number,
): number {
  return result.ok || result.status === 429 ? maxAge : WIDGET_FAILURE_MAX_AGE;
}

function readSetting(
  value: string | undefined,
  validate: (candidate: string) => boolean,
): string | undefined {
  return value && validate(value) ? value : undefined;
}

async function settle<T>(label: string, loader: Promise<T | null> | null): Promise<T | null> {
  if (!loader) {
    return null;
  }
  try {
    return await loader;
  } catch (error) {
    console.warn(`Widget status: ${label} failed to load:`, error);
    return null;
  }
}

export async function getWidgetStatus(): Promise<WidgetStatus> {
  const config = await getConfig();

  const letterboxdUser = readSetting(config?.letterboxd_username, isLetterboxdUsername);
  const discogsUser = readSetting(config?.discogs_username, isDiscogsUsername);
  const listenbrainzUser = readSetting(config?.listenbrainz_username, isListenbrainzUsername);
  const steamId = readSetting(config?.steam_id, isSteamProfile);
  const youtubeChannel = readSetting(config?.youtube_channel_id, isYoutubeChannelId);
  const githubUser = readSetting(config?.github_username, isGithubUsername);
  const xUser = readSetting(config?.x_username, isXUsername);
  const psnUser = readSetting(config?.psn_username, isPsnUsername);

  const xApiKey = env.XFLUX_API_KEY;
  const steamApiKey = env.STEAM_API_KEY;
  const youtubeApiKey = env.YOUTUBE_API_KEY;
  const npsso = env.PSN_NPSSO;

  const letterboxdLoad =
    config?.letterboxd_enabled && letterboxdUser ? readLetterboxd(letterboxdUser) : null;
  const discogsLoad =
    config?.discogs_enabled && discogsUser ? readDiscogs(discogsUser, env.DISCOGS_TOKEN) : null;
  const listenbrainzLoad =
    config?.listenbrainz_enabled && listenbrainzUser
      ? readListenbrainzListens(listenbrainzUser, env.LISTENBRAINZ_TOKEN)
      : null;
  const spotifyLoad = config?.spotify_status_enabled
    ? readSpotify(env.SPOTIFY_CLIENT_ID, env.SPOTIFY_CLIENT_SECRET, env.SPOTIFY_REFRESH_TOKEN)
    : null;
  const steamLoad =
    config?.steam_enabled && steamId && steamApiKey ? readSteam(steamId, steamApiKey) : null;
  const youtubeLoad =
    config?.youtube_enabled && youtubeChannel && youtubeApiKey
      ? readYoutube(youtubeChannel, youtubeApiKey)
      : null;
  const githubLoad =
    config?.github_enabled && githubUser ? readGithub(githubUser, env.GITHUB_API_TOKEN) : null;
  const xLoad =
    config?.x_enabled && xUser && xApiKey ? readX(xUser, env.XFLUX_API_URL, xApiKey) : null;
  const trophiesLoad = config?.psn_trophy_enabled && npsso ? readTrophies(npsso, psnUser) : null;
  const schalkeLoad = config?.schalke_enabled ? readSchalke() : null;
  const wakatimeApiKey = env.WAKATIME_API_KEY;
  const wakatimeLoad =
    config?.wakatime_enabled && wakatimeApiKey ? readWakatime(wakatimeApiKey) : null;

  const [
    letterboxd,
    discogs,
    listenbrainz,
    spotify,
    steam,
    youtube,
    github,
    x,
    trophies,
    schalke,
    wakatime,
  ] = await Promise.all([
    settle("letterboxd", letterboxdLoad),
    settle("discogs", discogsLoad),
    settle("listenbrainz", listenbrainzLoad),
    settle("spotify", spotifyLoad),
    settle("steam", steamLoad),
    settle("youtube", youtubeLoad),
    settle("github", githubLoad),
    settle("x", xLoad),
    settle("psn-trophies", trophiesLoad),
    settle("schalke", schalkeLoad),
    settle("wakatime", wakatimeLoad),
  ]);

  const reddit = config?.reddit_enabled
    ? readRedditKarma(config.reddit_username, config.reddit_karma)
    : null;

  return {
    letterboxd,
    discogs,
    listenbrainz,
    spotify,
    steam,
    youtube,
    github,
    reddit,
    x,
    trophies,
    schalke,
    wakatime,
  };
}
