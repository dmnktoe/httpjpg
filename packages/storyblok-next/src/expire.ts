import { getStoryblokApi } from "@httpjpg/storyblok-api";
import { revalidateTag } from "next/cache";

import { CMS_TAGS } from "./tags";

export async function flushClientCache(): Promise<void> {
  await getStoryblokApi().client.flushCache();
}

export function expireStory(slug: string): string[] {
  return expireTags([CMS_TAGS.story(slug), CMS_TAGS.stories]);
}

export function expireConfig(): string[] {
  return expireTags([CMS_TAGS.config]);
}

function expireTags(tags: string[]): string[] {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  return tags;
}
