import { decodeEntities } from "./html";
import { fetchWithTimeout, readJson } from "./http";
import { PIXEL_GRID, pixelateImage } from "./pixelate";

export interface XProfile {
  id: string;
  username: string;
  name: string;
  avatar: string | null;
  photo: string | null;
  followerCount: number | null;
}

export interface XPost {
  id: string;
  text: string;
  url: string;
  createdAt: string | null;
  hasMedia: boolean;
  isSensitive: boolean;
  isQuote: boolean;
}

export interface XTimeline {
  profile: XProfile;
  posts: XPost[];
}

export type XFetchResult =
  | { ok: true; timeline: XTimeline }
  | { ok: false; status: number; message: string };

interface XfluxUser {
  id?: string;
  username?: string;
  name?: string;
  profile_image_url?: string;
  followers_count?: number;
}

interface XfluxReference {
  type?: string;
}

interface XfluxTweet {
  id?: string;
  text?: string;
  created_at?: string;
  author?: XfluxUser;
  referenced_tweets?: XfluxReference[];
  attachments?: { media_keys?: string[] };
  possibly_sensitive?: boolean;
}

interface XfluxTweetsResponse {
  data?: XfluxTweet[];
}

interface XfluxError {
  error?: string;
  code?: string;
}

const FETCH_LIMIT = 10;
const PHOTO_PX = 96;
const HINT = "Check XFLUX_API_KEY, the X username, and the plan's monthly quota.";

const X_USERNAME = /^\w{1,15}$/;

export function isXUsername(value: unknown): value is string {
  return typeof value === "string" && X_USERNAME.test(value);
}

export function cleanPostText(raw: string): string {
  return decodeEntities(raw)
    .replace(/\s*https:\/\/t\.co\/\w+\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function largeAvatar(url: string): string {
  return url.replace(/_(normal|bigger|mini)(\.[a-z]+)$/i, "_400x400$2");
}

export function toProfile(user: XfluxUser | undefined): XProfile | null {
  if (!user?.id || !user.username) {
    return null;
  }
  const followers = user.followers_count;
  return {
    id: user.id,
    username: user.username,
    name: user.name?.trim() || user.username,
    avatar: user.profile_image_url || null,
    photo: user.profile_image_url ? largeAvatar(user.profile_image_url) : null,
    followerCount:
      typeof followers === "number" && Number.isFinite(followers) && followers >= 0
        ? followers
        : null,
  };
}

export function toPost(tweet: XfluxTweet, fallbackUsername: string): XPost | null {
  const rawText = typeof tweet.text === "string" ? tweet.text : "";
  const references = Array.isArray(tweet.referenced_tweets) ? tweet.referenced_tweets : [];
  if (
    !tweet.id ||
    rawText.startsWith("RT @") ||
    references.some((reference) => reference?.type === "retweeted")
  ) {
    return null;
  }

  const text = cleanPostText(rawText);
  const hasMedia = (tweet.attachments?.media_keys?.length ?? 0) > 0;
  if (!text && !hasMedia) {
    return null;
  }

  const username = tweet.author?.username || fallbackUsername;

  return {
    id: tweet.id,
    text,
    url: `https://x.com/${username}/status/${tweet.id}`,
    createdAt: tweet.created_at ?? null,
    hasMedia,
    isSensitive: tweet.possibly_sensitive === true,
    isQuote: references.some((reference) => reference?.type === "quoted"),
  };
}

export interface XTimelineRequest {
  apiUrl: string;
  apiKey: string;
  username: string;
  limit?: number;
}

export async function fetchXTimeline({
  apiUrl,
  apiKey,
  username,
  limit = FETCH_LIMIT,
}: XTimelineRequest): Promise<XFetchResult> {
  const base = apiUrl.replace(/\/+$/, "");
  const response = await fetchWithTimeout(
    `${base}/users/${encodeURIComponent(username)}/tweets?limit=${FETCH_LIMIT}`,
    {
      label: "XFlux",
      hint: HINT,
      timeoutMs: 15_000,
      describeError: describeXfluxError,
      headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
    },
  );
  if (!response.ok) {
    return response;
  }

  const body = await readJson<XfluxTweetsResponse>(response.response, "XFlux");
  if (!body.ok) {
    return body;
  }
  if (!Array.isArray(body.data?.data)) {
    return {
      ok: false,
      status: 502,
      message: "Unexpected response from the XFlux timeline endpoint.",
    };
  }

  const tweets = body.data.data.filter(
    (tweet): tweet is XfluxTweet => typeof tweet === "object" && tweet !== null,
  );
  const profile = tweets.map((tweet) => toProfile(tweet.author)).find(Boolean) ?? null;
  if (!profile) {
    return { ok: false, status: 404, message: `XFlux has no public posts from @${username}.` };
  }

  const posts = tweets
    .map((tweet) => toPost(tweet, profile.username))
    .filter((post): post is XPost => post !== null)
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    .slice(0, limit);

  const [avatar, photo] = await Promise.all([
    pixelateImage(profile.avatar, { width: PIXEL_GRID.thumb, height: PIXEL_GRID.thumb }),
    pixelateImage(profile.photo, { width: PHOTO_PX, height: PHOTO_PX, format: "webp" }),
  ]);
  return { ok: true, timeline: { profile: { ...profile, avatar, photo }, posts } };
}

async function describeXfluxError(response: Response): Promise<string | null> {
  const body = (await response.json()) as XfluxError | null;
  if (typeof body?.code !== "string") {
    return null;
  }
  return `${body.code}. ${HINT}`;
}
