import { env } from "@httpjpg/env";
import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { getStoryblokApi } from "@httpjpg/storyblok-api";
import { CMS_TAGS } from "@httpjpg/storyblok-next";
import {
  extractPlainText,
  firstImageFilename,
  imagePreset,
  type StoryblokRichText,
} from "@httpjpg/storyblok-utils";
import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";

import { getSiteConfig } from "@/lib/queries/config";
import { getFeatureFlags } from "@/lib/queries/widgets";
import { clipText, plainTitle } from "@/lib/seo-text";

interface FeedStory {
  slug: string;
  full_slug?: string;
  name?: string;
  published_at?: string;
  first_published_at?: string;
  content?: {
    title?: string;
    description?: StoryblokRichText;
    images?: Array<{ filename?: string; content_type?: string }>;
    date?: string;
  };
}

const FEED_TITLE = "httpjpg / work";
const FEED_DESCRIPTION = "Latest work — httpjpg portfolio";
const ITEM_DESCRIPTION_LIMIT = 500;

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  await connection();
  const flags = await getFeatureFlags();
  if (!flags.rssFeedEnabled) {
    return new Response("RSS feed disabled", { status: 404 });
  }

  const base = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  let workStories: FeedStory[];
  try {
    workStories = await readWorkStories();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error building work feed:", error);
    captureServerException(error, { tags: { route: "work-feed" } });
    // A 503 makes readers retry, where an empty channel would make them drop every item.
    return new Response("Work feed temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }

  const stories = workStories.filter((s) => {
    const full = s.full_slug || s.slug;
    const rest = full.replace(/^work\//, "");
    return rest && !rest.includes("/");
  });

  const items = stories
    .map((s) => {
      const title = escapeXml(plainTitle(s.content?.title || s.name || s.slug));
      const link = `${base}/work/${s.slug}`;
      const pubDate = new Date(
        s.content?.date || s.published_at || s.first_published_at || Date.now(),
      ).toUTCString();
      const desc = escapeXml(
        clipText(extractPlainText(s.content?.description), ITEM_DESCRIPTION_LIMIT),
      );
      const img = firstImageFilename(s.content?.images);
      const enclosure = img
        ? `\n      <enclosure url="${escapeXml(imagePreset.og(img))}" type="image/jpeg"/>`
        : "";
      return `    <item>
      <title>${title}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${desc}</description>${enclosure}
    </item>`;
    })
    .join("\n");
  const { language } = await getSiteConfig();
  const languageTag = language
    ? `\n    <language>${escapeXml(language.toLowerCase())}</language>`
    : "";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(FEED_TITLE)}</title>
    <link>${base}/work</link>
    <atom:link href="${base}/work/feed.xml" rel="self" type="application/rss+xml"/>
    <description>${escapeXml(FEED_DESCRIPTION)}</description>${languageTag}
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}

async function readWorkStories(): Promise<FeedStory[]> {
  "use cache";
  cacheLife("cms");
  cacheTag(CMS_TAGS.stories);
  const res = await getStoryblokApi({ draftMode: false }).getStories({
    starts_with: "work/",
    per_page: 50,
    sort_by: "content.date:desc",
    version: "published",
  });
  // `getStories` swallows errors, so an empty answer is an outage and must not be cached.
  if (!res.stories?.length) {
    throw new Error("Storyblok returned no work stories for the feed");
  }
  return res.stories as FeedStory[];
}
