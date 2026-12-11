import { fetchWithTimeout, type HttpFailure, readJson } from "./http";
import { PIXEL_GRID, pixelateEach } from "./pixelate";

export interface ListenbrainzTrack {
  title: string;
  artist: string;
  album: string | null;
  url: string;
  image: string | null;
  nowPlaying: boolean;
  listenedAt: string | null;
  /** MusicBrainz recording. */
  mbid: string | null;
}

export interface ListenbrainzListens {
  tracks: ListenbrainzTrack[];
  total: number | null;
  /** All-time plays of the first track, as far as the daily stats know. */
  playCount: number | null;
}

/** Plays per recording: by MusicBrainz id, and by `artist\ntitle` for listens without one. */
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
    additional_info?: {
      recording_mbid?: string;
      release_mbid?: string;
      release_group_mbid?: string;
    };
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

const API_URL = "https://api.listenbrainz.org/1";
const DEFAULT_LIMIT = 4;
// The API's ceiling; the stats behind it are recomputed once a day.
const STATS_LIMIT = 1000;
const HINT = "Check listenbrainz_username in the Storyblok config story.";

const LISTENBRAINZ_USERNAME = /^[\w.-]{1,64}$/;
const MBID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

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
    image: coverUrl(meta),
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
  const user = `${API_URL}/user/${encodeURIComponent(username)}`;
  const request = { label: "ListenBrainz", hint: HINT, headers: { Accept: "application/json" } };
  const [nowResult, listensResult, countResult] = await Promise.all([
    fetchWithTimeout(`${user}/playing-now`, request),
    fetchWithTimeout(`${user}/listens?count=${Math.max(1, limit)}`, request),
    fetchWithTimeout(`${user}/listen-count`, request),
  ]);
  if (!listensResult.ok) {
    return listensResult;
  }

  const listens = await readJson<ListenbrainzListensResponse>(
    listensResult.response,
    "ListenBrainz",
  );
  if (!listens.ok) {
    return listens;
  }
  const now = nowResult.ok
    ? await readJson<ListenbrainzListensResponse>(nowResult.response, "ListenBrainz")
    : null;
  const count = countResult.ok
    ? await readJson<ListenbrainzCountResponse>(countResult.response, "ListenBrainz")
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

/** All-time plays of the most played recordings; `null` while ListenBrainz has no stats yet. */
export async function fetchListenbrainzPlayCounts(
  username: string,
): Promise<ListenbrainzPlayCounts | null> {
  const result = await fetchWithTimeout(
    `${API_URL}/stats/user/${encodeURIComponent(username)}/recordings?range=all_time&count=${STATS_LIMIT}`,
    { label: "ListenBrainz", headers: { Accept: "application/json" }, timeoutMs: 10_000 },
  );
  // 204: the stats have not been computed for this user yet.
  if (!result.ok || result.response.status === 204) {
    return null;
  }
  const body = await readJson<ListenbrainzRecordingStatsResponse>(result.response, "ListenBrainz");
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

/** How often the track was played, as far as the daily stats know. */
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

function coverUrl(meta: ListenbrainzListen["track_metadata"]): string | null {
  const mapping = meta?.mbid_mapping;
  if (mapping?.caa_release_mbid && mapping.caa_id) {
    return `https://coverartarchive.org/release/${mapping.caa_release_mbid}/${mapping.caa_id}-250.jpg`;
  }
  const release = meta?.additional_info?.release_mbid;
  if (isMbid(release)) {
    return `https://coverartarchive.org/release/${release}/front-250`;
  }
  const group = meta?.additional_info?.release_group_mbid;
  return isMbid(group) ? `https://coverartarchive.org/release-group/${group}/front-250` : null;
}

async function withLookedUpCover(
  track: ListenbrainzTrack,
  token: string,
): Promise<ListenbrainzTrack> {
  if (!track.nowPlaying || track.image) {
    return track;
  }
  const query = new URLSearchParams({ artist_name: track.artist, recording_name: track.title });
  if (track.album) {
    query.set("release_name", track.album);
  }
  const result = await fetchWithTimeout(`${API_URL}/metadata/lookup/?${query}`, {
    label: "ListenBrainz",
    headers: { Accept: "application/json", Authorization: `Token ${token}` },
  });
  if (!result.ok) {
    return track;
  }
  const body = await readJson<ListenbrainzLookupResponse>(result.response, "ListenBrainz");
  const release = body.ok ? body.data?.release_mbid : null;
  return isMbid(release)
    ? { ...track, image: `https://coverartarchive.org/release/${release}/front-250` }
    : track;
}

function isMbid(value: unknown): value is string {
  return typeof value === "string" && MBID.test(value);
}
