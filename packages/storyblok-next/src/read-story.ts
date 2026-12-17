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
  const sortedRelations = relations ? [...relations].sort() : [];
  if (draft) {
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
  if (!story && language) {
    return api.getStory({ slug, resolve_relations: resolveRelations });
  }
  return story;
}
