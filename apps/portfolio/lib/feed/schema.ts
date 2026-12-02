import type { SbPostData } from "@httpjpg/storyblok-utils";
import type { ImageObject, SocialMediaPosting, Thing } from "schema-dts";

import { collectSchemaMedia } from "../schema-media";
import { generateSocialMediaPostingSchema } from "../schema-org";
import { clipText, plainTitle } from "../seo-text";

export interface PostSchemaInput {
  url: string;
  content: SbPostData;
  /** When the story was first published, for a post without its own date. */
  publishedAt?: string;
  modifiedAt?: string;
  author?: { "@id": string };
  inLanguage?: string;
  isPartOf?: { "@id": string };
  /** Only the first picture, for the profile's list of posts. */
  brief?: boolean;
}

const HEADLINE_LIMIT = 110;

export function generatePostSchema({
  url,
  content,
  publishedAt,
  modifiedAt,
  author,
  inLanguage,
  isPartOf,
  brief = false,
}: PostSchemaInput): SocialMediaPosting {
  const datePublished = postDateIso(content.date) ?? publishedAt;
  const text = content.caption?.trim() || postTrackLabel(content);
  const headline = postHeadline(text);
  const media = collectSchemaMedia(content, {
    name: headline ?? "Post",
    description: text,
    uploadDate: datePublished,
  });
  const pictures = media.images.length ? media.images : artworkImages(content, headline);
  const images: Thing[] = brief ? pictures.slice(0, 1) : pictures;

  return generateSocialMediaPostingSchema({
    url,
    headline,
    text: brief ? undefined : text,
    image: images,
    audio: brief ? undefined : media.recordings,
    datePublished,
    dateModified: brief ? undefined : modifiedAt,
    author,
    inLanguage,
    isPartOf,
  });
}

/** A post's Storyblok date (`2026-11-30 14:05`, UTC) as ISO 8601. */
export function postDateIso(date: string | undefined): string | undefined {
  const match = date?.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/);
  if (!match) {
    return undefined;
  }
  const parsed = new Date(`${match[1]}T${match[2] ?? "00:00"}:00Z`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

/** The caption's first line, cut to the length Google shows. */
export function postHeadline(caption: string | undefined): string | undefined {
  const line = caption
    ?.split("\n")
    .map((part) => plainTitle(part))
    .find(Boolean);
  return line ? clipText(line, HEADLINE_LIMIT) : undefined;
}

export function postTrackLabel(content: Pick<SbPostData, "music">): string | undefined {
  const track = content.music?.[0];
  const title = track?.title?.trim();
  if (!title) {
    return undefined;
  }
  const artist = track?.artist?.trim();
  return artist ? `${title} — ${artist}` : title;
}

function artworkImages(content: SbPostData, caption: string | undefined): ImageObject[] {
  const artwork = content.music?.[0]?.artwork?.trim();
  if (!artwork) {
    return [];
  }
  return [{ "@type": "ImageObject", contentUrl: artwork, ...(caption ? { caption } : {}) }];
}
