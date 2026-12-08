import { getStoryblokApi } from "@httpjpg/storyblok-api";
import { CMS_TAGS } from "@httpjpg/storyblok-next";
import { firstImage, resolveWorkTags } from "@httpjpg/storyblok-utils";
import { cacheLife, cacheTag } from "next/cache";

import type { SearchDocument, SearchFeatured } from "../search/ranking";
import { collectStoryMedia } from "../search/story-media";
import { collectStoryText } from "../search/story-text";
import { STORYBLOK_SLUGS } from "../storyblok-slugs";

interface IndexableStory {
  uuid: string;
  slug: string;
  full_slug?: string;
  name: string;
  content?: {
    component?: string;
    title?: string;
    date?: string;
    external_only?: boolean;
    tags?: string[];
    link?: { url?: string; cached_url?: string };
    images?: Array<{ filename?: string; content_type?: string; focus?: string }>;
  } & Record<string, unknown>;
}

const PER_PAGE = 100;

/** Backstop against endless paging. */
const MAX_PAGES = 20;

const EXCLUDED_SLUGS = new Set<string>([STORYBLOK_SLUGS.CONFIG]);

function toHref(story: IndexableStory): string {
  const fullSlug = story.full_slug || story.slug;

  if (story.content?.external_only === true) {
    const externalUrl = story.content.link?.url || story.content.link?.cached_url;
    if (externalUrl) {
      return externalUrl;
    }
  }

  return fullSlug === STORYBLOK_SLUGS.HOME ? "/" : `/${fullSlug}`;
}

const BODY_LENGTH = 8000;

function toSearchDocument(story: IndexableStory): SearchDocument {
  const curated = resolveWorkTags(story.content?.tags);
  const featured = toFeatured(story.content?.images);
  const excerpt = collectStoryText(story.content);
  const body = collectStoryText(story.content, BODY_LENGTH);

  return {
    id: story.uuid,
    href: toHref(story),
    title: story.content?.title || story.name,
    kind: story.content?.component === "work" ? "work" : "page",
    tags: curated.map((tag) => tag.label),
    tagValues: curated.map((tag) => tag.value),
    excerpt,
    ...(body !== excerpt ? { body } : {}),
    date: story.content?.date,
    media: collectStoryMedia(story.content),
    ...(featured ? { featured } : {}),
  };
}

function toFeatured(
  images: Array<{ filename?: string; content_type?: string; focus?: string }> | undefined,
): SearchFeatured | undefined {
  const image = firstImage(images);
  if (!image?.filename) {
    return undefined;
  }
  return { source: image.filename, focus: image.focus };
}

/** The one corpus for search, ask and related work. */
export async function getSearchIndex(): Promise<SearchDocument[]> {
  "use cache";
  cacheLife("cms");
  cacheTag(CMS_TAGS.stories);

  const api = getStoryblokApi({ draftMode: false });
  const stories: IndexableStory[] = [];
  let expected = 0;

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const response = await api.getStories({
      per_page: PER_PAGE,
      page,
      version: "published",
    });
    stories.push(...((response.stories ?? []) as IndexableStory[]));

    const perPage = response.perPage || PER_PAGE;
    const total = response.total ?? stories.length;
    if (page === 1) {
      expected = Math.min(total, MAX_PAGES * perPage);
    }
    if (stories.length >= total || page * perPage >= total) {
      break;
    }
  }

  // An empty answer is an outage (`getStories` swallows errors): don't cache it.
  if (stories.length === 0) {
    throw new Error("Storyblok returned no published stories for the search index");
  }
  // So is a later page that came back empty: the index would miss its stories for the hour.
  if (stories.length < expected) {
    throw new Error(
      `Storyblok returned ${stories.length} of ${expected} published stories for the search index`,
    );
  }

  return stories
    .filter((story) => !EXCLUDED_SLUGS.has(story.full_slug || story.slug))
    .filter((story) => story.content?.component !== "post")
    .map(toSearchDocument)
    .filter((document) => Boolean(document.title));
}
