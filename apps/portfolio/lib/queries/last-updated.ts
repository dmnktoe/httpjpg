import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { getStoryblokApi } from "@httpjpg/storyblok-api";
import { CMS_TAGS } from "@httpjpg/storyblok-next";
import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

export async function getLastUpdated(): Promise<string | undefined> {
  try {
    return await readLastPublishedAt();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error fetching last-updated timestamp:", error);
    captureServerException(error, { tags: { query: "last-updated" } });
    return undefined;
  }
}

async function readLastPublishedAt(): Promise<string | undefined> {
  "use cache";
  cacheTag(CMS_TAGS.stories);
  const res = await getStoryblokApi({ draftMode: false }).getStories({
    per_page: 1,
    sort_by: "published_at:desc",
    version: "published",
  });
  const story = res.stories?.[0] as { published_at?: string } | undefined;
  // The client answers a failed read with no stories, so that stays out of the cms hour.
  if (story?.published_at) {
    cacheLife("cms");
  } else {
    cacheLife("seconds");
  }
  return story?.published_at;
}
