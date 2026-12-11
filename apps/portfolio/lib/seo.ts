import {
  extractPlainText,
  imagePreset,
  type SbPostData,
  type StoryblokRichTextNode,
  workTagLabels,
} from "@httpjpg/storyblok-utils";
import type { Metadata } from "next";

import { postDateIso, postTrackLabel } from "./feed/schema";
import { captionLead, clipText, plainTitle } from "./seo-text";

type Alternates = NonNullable<Metadata["alternates"]>;

interface SeoAsset {
  filename?: string | null;
  alt?: string | null;
  focus?: string | null;
}

interface StoryShape {
  name: string;
  slug?: string;
  full_slug?: string;
  first_published_at?: string | null;
  published_at?: string | null;
  content?: {
    component?: string;
    title?: string;
    description?: string | { content?: StoryblokRichTextNode[] };
    caption?: string;
    date?: string;
    tags?: string[];
    images?: Array<{ filename?: string; alt?: string; focus?: string; image?: { alt?: string } }>;
    music?: SbPostData["music"];
    seo_title?: string;
    seo_description?: string;
    og_image?: SeoAsset | null;
    noindex?: boolean;
  };
}

interface OgImage {
  url: string;
  alt: string;
}

interface ArticleMetadata {
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
}

interface PageMetadata {
  title: string;
  description?: string;
  ogImage?: OgImage;
  noindex?: boolean;
  article?: ArticleMetadata;
}

interface StoryMetadata extends PageMetadata {
  name: string;
  fullDescription?: string;
}

interface MetadataOptions {
  path: string;
  siteName?: string;
  locale?: string;
  creator?: string;
  alternates?: Omit<Alternates, "canonical">;
}

export const WORK_FEED_PATH = "/work/feed.xml";

export function extractStoryMetadata(story: StoryShape): StoryMetadata {
  const name = plainTitle(story.content?.title || story.name || "");
  const title = plainTitle(story.content?.seo_title ?? "") || name;
  const { lead, full } = storyText(story.content);
  const seoDescription = story.content?.seo_description?.trim() || undefined;
  const summary = seoDescription ?? lead;
  const fullDescription = full ?? seoDescription;

  const firstImage = story.content?.images?.[0];
  // Storyblok may omit `full_slug`, so the `work/` prefix is kept for the catch-all to resolve it.
  const path =
    story.full_slug ||
    (story.slug && (story.content?.component === "work" ? `work/${story.slug}` : story.slug));

  const chosenImage = storyOgImage(story.content);
  let ogImage: StoryMetadata["ogImage"];
  if (chosenImage) {
    ogImage = { url: chosenImage, alt: story.content?.og_image?.alt || name };
  } else if (path) {
    ogImage = { url: `/api/og/${path}`, alt: firstImage?.alt || firstImage?.image?.alt || name };
  }

  return {
    title,
    name,
    ...(summary ? { description: clipText(summary) } : {}),
    ...(fullDescription ? { fullDescription } : {}),
    ...(ogImage ? { ogImage } : {}),
    ...(story.content?.noindex === true ? { noindex: true } : {}),
    ...withArticle(story),
  };
}

// Next replaces `alternates` per segment, so every route that sets it has to restate this.
export function feedAlternates(enabled: boolean): Pick<Alternates, "types"> {
  return enabled ? { types: { "application/rss+xml": WORK_FEED_PATH } } : {};
}

export function toNextMetadata(
  meta: PageMetadata,
  { path, siteName, locale, creator, alternates = {} }: MetadataOptions,
): Metadata {
  const isSiteName = Boolean(siteName) && sameName(meta.title, siteName as string);
  const fullTitle = isSiteName ? meta.title : withSiteName(meta.title, siteName);
  const description = meta.description ? { description: meta.description } : {};
  const openGraph = {
    title: fullTitle,
    ...description,
    url: path,
    siteName,
    locale,
    images: meta.ogImage
      ? [{ url: meta.ogImage.url, width: 1200, height: 630, alt: meta.ogImage.alt }]
      : undefined,
  };
  return {
    title: isSiteName ? { absolute: meta.title } : meta.title,
    ...description,
    alternates: { canonical: path, ...alternates },
    ...(meta.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: meta.article
      ? { ...openGraph, type: "article", ...meta.article }
      : { ...openGraph, type: "website" },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      ...description,
      ...(creator ? { creator } : {}),
      images: meta.ogImage ? [meta.ogImage.url] : undefined,
    },
  };
}

export function titleTemplate(siteName?: string): string {
  return siteName ? `%s ${siteName}` : "%s";
}

export function storyOgImage(
  content: { og_image?: SeoAsset | null } | undefined,
): string | undefined {
  const asset = content?.og_image;
  return asset?.filename ? imagePreset.og(asset.filename, asset.focus ?? undefined) : undefined;
}

function storyText(content: StoryShape["content"]): { lead?: string; full?: string } {
  if (content?.component === "post") {
    const caption = content.caption?.trim() || undefined;
    const track = postTrackLabel(content);
    return { lead: captionLead(caption) ?? track, full: caption ?? track };
  }
  const description = content?.description;
  const text = typeof description === "string" ? description : extractPlainText(description);
  const full = text.replace(/\s+/g, " ").trim() || undefined;
  return { lead: full, full };
}

function withArticle(story: StoryShape): { article?: ArticleMetadata } {
  const content = story.content;
  if (content?.component !== "work" && content?.component !== "post") {
    return {};
  }
  const publishedTime =
    (content.component === "post" ? postDateIso(content.date) : undefined) ??
    (story.first_published_at || undefined);
  const tags = content.component === "work" ? workTagLabels(content.tags) : [];
  return {
    article: {
      ...(publishedTime ? { publishedTime } : {}),
      ...(story.published_at ? { modifiedTime: story.published_at } : {}),
      ...(tags.length ? { tags } : {}),
    },
  };
}

function withSiteName(title: string, siteName?: string): string {
  return titleTemplate(siteName).replace("%s", () => title);
}

function sameName(title: string | undefined, siteName: string): boolean {
  const plain = (value: string | undefined) =>
    (value ?? "").replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase();
  return plain(title) !== "" && plain(title) === plain(siteName);
}
