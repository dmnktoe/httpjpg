export type TweetSegmentKind = "text" | "mention" | "hashtag" | "link";

export interface TweetSegment {
  kind: TweetSegmentKind;
  value: string;
}

export function tweetSegments(text: string): TweetSegment[] {
  const segments: TweetSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) {
      segments.push({ kind: "text", value: text.slice(last, index) });
    }
    const value = match[0];
    segments.push({ kind: tokenKind(value), value: displayToken(value) });
    last = index + value.length;
  }
  if (last < text.length) {
    segments.push({ kind: "text", value: text.slice(last) });
  }
  return segments;
}

export function tweetTime(iso: string | null | undefined, now: number): string | null {
  if (!iso || !now) {
    return null;
  }
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) {
    return null;
  }

  const elapsed = now - timestamp;
  if (elapsed < MINUTE) {
    return "now";
  }
  if (elapsed < HOUR) {
    return `${Math.floor(elapsed / MINUTE)}m`;
  }
  if (elapsed < DAY) {
    return `${Math.floor(elapsed / HOUR)}h`;
  }
  if (elapsed < WEEK) {
    return `${Math.floor(elapsed / DAY)}d`;
  }
  const sameYear = new Date(timestamp).getUTCFullYear() === new Date(now).getUTCFullYear();
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
    timeZone: "UTC",
  });
}

export function formatFollowers(count: number): string {
  const compact = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(count);
  return `${compact} ${count === 1 ? "follower" : "followers"}`;
}

function tokenKind(value: string): TweetSegmentKind {
  if (value.startsWith("@")) {
    return "mention";
  }
  if (value.startsWith("#")) {
    return "hashtag";
  }
  return "link";
}

function displayToken(value: string): string {
  if (!value.startsWith("http")) {
    return value;
  }
  const bare = value.replace(/^https?:\/\/(www\.)?/, "");
  return bare.length > LINK_LENGTH ? `${bare.slice(0, LINK_LENGTH - 1)}…` : bare;
}

const TOKEN = /https?:\/\/\S+|(?<![\w@])@\w{1,15}|(?<![\w&#])#[\p{L}\p{N}_]+/gu;
const LINK_LENGTH = 26;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
