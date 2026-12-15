import { API_USER_AGENT, fetchWithTimeout, type HttpFailure, readJson } from "./http";
import { PIXEL_GRID, pixelateEach } from "./pixelate";

export interface ListenbrainzTrack {
  title: string;
  artist: string;
  album: string | null;
  url: string;
  image: string | null;
  nowPlaying: boolean;
  listenedAt: string | null;
  mbid: string | null;
}

export interface ListenbrainzListens {
  tracks: ListenbrainzTrack[];
  total: number | null;
  playCount: number | null;
}

export type ListenbrainzPlayCounts = Record<string, number>;

export type ListenbrainzFetchResult =
  | ({ ok: true } & Omit<ListenbrainzListens, "playCount">)
  | HttpFailure;

interface ListenbrainzMapping {
  recording_mbid?: string;
  caa_id?: number;
  caa_release_mbid?: string;
}

interface ListenbrainzListen {
  listened_at?: number;
  playing_now?: boolean;
  track_metadata?: {
    track_name?: string;
    artist_name?: string;
    release_name?: string;
    mbid_mapping?: ListenbrainzMapping;
    additional_info?: { recording_mbid?: string };
  };
}

interface ListenbrainzListensResponse {
  payload?: { listens?: ListenbrainzListen[]; count?: number };
}

interface ListenbrainzCountResponse {
  payload?: { count?: number };
}

interface ListenbrainzLookupResponse {
  release_mbid?: string;
}

interface ListenbrainzRecordingStat {
  track_name?: string;
  artist_name?: string;
  recording_mbid?: string;
  listen_count?: number;
}

interface ListenbrainzRecordingStatsResponse {
  payload?: { recordings?: ListenbrainzRecordingStat[] };
}

export const LISTENBRAINZ_API_URL = "https://api.listenbrainz.org/1";
const DEFAULT_LIMIT = 4;
// The API allows no more, and the stats behind it are recomputed once a day.
const STATS_LIMIT = 1000;
const HINT = "Check listenbrainz_username in the Storyblok config story.";
const JSON_HEADERS = { Accept: "application/json", "User-Agent": API_USER_AGENT };
const BROWSER_CHECK = "ListenBrainz answered with its browser check instead of JSON.";

const LISTENBRAINZ_USERNAME = /^[\w.-]{1,64}$/;

export function isListenbrainzUsername(value: unknown): value is string {
  return typeof value === "string" && LISTENBRAINZ_USERNAME.test(value);
}

export function listenbrainzProfileUrl(username: string): string {
  return `https://listenbrainz.org/user/${encodeURIComponent(username)}/`;
}

export function toTrack(listen: ListenbrainzListen, username: string): ListenbrainzTrack | null {
  const meta = listen.track_metadata;
  const title = meta?.track_name?.trim();
  const artist = meta?.artist_name?.trim();
  if (!title || !artist) {
    return null;
  }
  const mapping = meta?.mbid_mapping;
  const mbid = mapping?.recording_mbid || meta?.additional_info?.recording_mbid || null;
  return {
    title,
    artist,
    album: meta?.release_name?.trim() || null,
    url: mbid ? `https://musicbrainz.org/recording/${mbid}` : listenbrainzProfileUrl(username),
    image:
      mapping?.caa_release_mbid && mapping.caa_id
        ? `https://coverartarchive.org/release/${mapping.caa_release_mbid}/${mapping.caa_id}-250.jpg`
        : null,
    nowPlaying: listen.playing_now === true,
    listenedAt:
      typeof listen.listened_at === "number"
        ? new Date(listen.listened_at * 1000).toISOString()
        : null,
    mbid,
  };
}

export async function fetchListenbrainzListens(
  username: string,
  token?: string,
  limit = DEFAULT_LIMIT,
): Promise<ListenbrainzFetchResult> {
  const user = `${LISTENBRAINZ_API_URL}/user/${encodeURIComponent(username)}`;
  const request = { label: "ListenBrainz", hint: HINT, headers: listenbrainzHeaders(token) };
  const [nowResult, listensResult, countResult] = await Promise.all([
    fetchWithTimeout(`${user}/playing-now`, request),
    fetchWithTimeout(`${user}/listens?count=${Math.max(1, limit)}`, request),
    fetchWithTimeout(`${user}/listen-count`, request),
  ]);
  if (!listensResult.ok) {
    return listensResult;
  }

  const listens = await readListenbrainzJson<ListenbrainzListensResponse>(
    listensResult.response,
    "listens",
  );
  if (!listens.ok) {
    return listens;
  }
  const now = nowResult.ok
    ? await readListenbrainzJson<ListenbrainzListensResponse>(nowResult.response, "playing-now")
    : null;
  const count = countResult.ok
    ? await readListenbrainzJson<ListenbrainzCountResponse>(countResult.response, "listen-count")
    : null;

  const playing = now?.ok ? (now.data?.payload?.listens ?? []) : [];
  const tracks = [...playing, ...(listens.data?.payload?.listens ?? [])]
    .map((listen) => toTrack(listen, username))
    .filter((track): track is ListenbrainzTrack => track !== null)
    .slice(0, Math.max(1, limit));
  const covered = token
    ? await Promise.all(tracks.map((track) => withLookedUpCover(track, token)))
    : tracks;
  const total = count?.ok ? count.data?.payload?.count : undefined;

  return {
    ok: true,
    total: typeof total === "number" && Number.isFinite(total) ? total : null,
    tracks: await pixelateEach(covered, "image", {
      width: PIXEL_GRID.thumb,
      height: PIXEL_GRID.thumb,
    }),
  };
}

export async function fetchListenbrainzPlayCounts(
  username: string,
  token?: string,
): Promise<ListenbrainzPlayCounts | null> {
  const result = await fetchWithTimeout(
    `${LISTENBRAINZ_API_URL}/stats/user/${encodeURIComponent(username)}/recordings?range=all_time&count=${STATS_LIMIT}`,
    { label: "ListenBrainz", headers: listenbrainzHeaders(token), timeoutMs: 10_000 },
  );
  // ListenBrainz answers 204 until it has computed the stats for this user.
  if (!result.ok || result.response.status === 204) {
    return null;
  }
  const body = await readListenbrainzJson<ListenbrainzRecordingStatsResponse>(
    result.response,
    "stats",
  );
  if (!body.ok) {
    return null;
  }

  const counts: ListenbrainzPlayCounts = {};
  for (const stat of body.data?.payload?.recordings ?? []) {
    if (typeof stat.listen_count !== "number") {
      continue;
    }
    if (stat.recording_mbid) {
      counts[stat.recording_mbid] = stat.listen_count;
    }
    if (stat.artist_name && stat.track_name) {
      counts[nameKey(stat.artist_name, stat.track_name)] = stat.listen_count;
    }
  }
  return counts;
}

export function playCountOf(
  track: ListenbrainzTrack | undefined,
  counts: ListenbrainzPlayCounts | null,
): number | null {
  if (!track || !counts) {
    return null;
  }
  return (track.mbid && counts[track.mbid]) || counts[nameKey(track.artist, track.title)] || null;
}

function nameKey(artist: string, title: string): string {
  return `${artist.trim().toLowerCase()}\n${title.trim().toLowerCase()}`;
}

async function withLookedUpCover(
  track: ListenbrainzTrack,
  token: string,
): Promise<ListenbrainzTrack> {
  if (track.image) {
    return track;
  }
  const query = new URLSearchParams({ artist_name: track.artist, recording_name: track.title });
  if (track.album) {
    query.set("release_name", track.album);
  }
  const result = await fetchWithTimeout(`${LISTENBRAINZ_API_URL}/metadata/lookup/?${query}`, {
    label: "ListenBrainz",
    headers: listenbrainzHeaders(token),
  });
  if (!result.ok) {
    return track;
  }
  const body = await readListenbrainzJson<ListenbrainzLookupResponse>(
    result.response,
    "metadata lookup",
  );
  const release = body.ok ? body.data?.release_mbid : null;
  return release
    ? { ...track, image: `https://coverartarchive.org/release/${release}/front-250` }
    : track;
}

export function listenbrainzHeaders(token: string | undefined): Record<string, string> {
  return token ? { ...JSON_HEADERS, Authorization: `Token ${token}` } : JSON_HEADERS;
}

export async function readListenbrainzJson<T>(
  response: Response,
  endpoint: string,
): Promise<{ ok: true; data: T } | HttpFailure> {
  if (response.headers.get("content-type")?.includes("text/html")) {
    console.warn(`ListenBrainz ${endpoint}: ${BROWSER_CHECK}`);
    return { ok: false, status: 503, message: BROWSER_CHECK };
  }
  return readJson<T>(response, "ListenBrainz");
}
