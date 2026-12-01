import type { SbPostData } from "@httpjpg/storyblok-utils";
import type { SocialMediaPosting, Thing } from "schema-dts";

import { collectSchemaMedia } from "../schema-media";
import { generateSocialMediaPostingSchema } from "../schema-org";

interface PostAuthor {
  id: string;
  name: string;
  url?: string;
  sameAs?: string[];
  image?: string;
}

export interface PostSchemaInput {
  url: string;
  content: SbPostData;
  /** When the story was first published, for a post without its own date. */
  publishedAt?: string;
  modifiedAt?: string;
  author?: PostAuthor;
  inLanguage?: string;
  isPartOf?: { "@id": string };
  /** Only the first picture, for the profile's list of posts. */
  brief?: boolean;
}

const HEADLINE_LIMIT = 110;

/** A feed post as a `SocialMediaPosting`: its date is what search results show as "1 day ago". */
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
  const caption = content.caption?.trim() || undefined;
  const headline = postHeadline(caption);
  const media = collectSchemaMedia(content, {
    name: headline ?? "Post",
    description: caption,
    uploadDate: datePublished,
  });
  const images: Thing[] = brief ? media.images.slice(0, 1) : media.images;

  return generateSocialMediaPostingSchema({
    url,
    headline,
    text: brief ? undefined : caption,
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
    .map((part) => part.trim())
    .find(Boolean);
  if (!line) {
    return undefined;
  }
  const chars = Array.from(line);
  return chars.length > HEADLINE_LIMIT
    ? `${chars
        .slice(0, HEADLINE_LIMIT - 1)
        .join("")
        .trimEnd()}…`
    : line;
}
