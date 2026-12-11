import { getStoryblokApi } from "@httpjpg/storyblok-api";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";

import { CMS_TAGS } from "./tags";

export interface ReadStoryOptions {
  draft?: boolean;
  relations?: readonly string[];
  language?: string;
}

export async function readStory(slug: string, options: ReadStoryOptions = {}) {
  const { draft = false, relations, language } = options;
  // The relations are sorted, so each relation set has one cache entry.
  const sortedRelations = relations ? [...relations].sort() : [];
  if (draft) {
    // An uncached read waits for request time, or the prerender pass aborts the fetch.
    await connection();
    return loadStory(slug, sortedRelations, language, true);
  }
  return readPublishedStory(slug, sortedRelations, language);
}

async function readPublishedStory(slug: string, relations: string[], language?: string) {
  "use cache";
  cacheTag(CMS_TAGS.story(slug), CMS_TAGS.stories);
  const story = await loadStory(slug, relations, language, false);
  if (!story) {
    // A miss or failed fetch is held for seconds, not the hour, because throwing would fail the prerender.
    cacheLife("seconds");
    return story;
  }
  cacheLife("cms");
  return story;
}

async function loadStory(
  slug: string,
  relations: string[],
  language: string | undefined,
  draft: boolean,
) {
  const api = getStoryblokApi({ draftMode: draft });
  const resolveRelations = relations.length > 0 ? relations : undefined;
  const story = await api.getStory({
    slug,
    resolve_relations: resolveRelations,
    ...(language ? { language } : {}),
  });
  // Until the space has the locale, `language=de` answers 404, so this falls back to the default.
  if (!story && language) {
    return api.getStory({ slug, resolve_relations: resolveRelations });
  }
  return story;
}
