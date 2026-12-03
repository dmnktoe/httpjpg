import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { getStoryblokApi } from "@httpjpg/storyblok-api";
import { CMS_TAGS } from "@httpjpg/storyblok-next";
import type { SbPostData } from "@httpjpg/storyblok-utils";
import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { STORYBLOK_SLUGS } from "../storyblok-slugs";

export const FEED_PAGE_SIZE = 12;

export interface FeedPostEntry {
  id: string;
  href: string;
  content: SbPostData;
}

export interface FeedPage {
  posts: FeedPostEntry[];
  page: number;
  hasMore: boolean;
  total: number;
}

interface PostStory {
  uuid: string;
  full_slug: string;
  content?: SbPostData;
}

export async function getFeedPage(page = 1): Promise<FeedPage> {
  try {
    return await readFeedPage(page);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error fetching feed posts:", error);
    captureServerException(error, { tags: { query: "feed" } });
    return { posts: [], page, hasMore: false, total: 0 };
  }
}

async function readFeedPage(page: number): Promise<FeedPage> {
  "use cache";
  cacheTag(CMS_TAGS.stories);

  const response = await getStoryblokApi({ draftMode: false }).getStories({
    starts_with: STORYBLOK_SLUGS.FEED_PREFIX,
    per_page: FEED_PAGE_SIZE,
    page,
    sort_by: "content.date:desc",
    version: "published",
    filter_query: { component: { in: "post" } },
  });

  const posts = toPostEntries((response.stories ?? []) as PostStory[]);

  if (posts.length) {
    cacheLife("cms");
  } else {
    cacheLife("seconds");
  }

  const total = Math.max(response.total ?? 0, posts.length);
  return { posts, page, hasMore: page * FEED_PAGE_SIZE < total, total };
}

export async function getRecentPosts(): Promise<FeedPostEntry[]> {
  try {
    return await readRecentPosts();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error fetching recent posts:", error);
    captureServerException(error, { tags: { query: "recent-posts" } });
    return [];
  }
}

async function readRecentPosts(): Promise<FeedPostEntry[]> {
  "use cache";
  cacheTag(CMS_TAGS.stories);

  const response = await getStoryblokApi({ draftMode: false }).getStories({
    starts_with: STORYBLOK_SLUGS.FEED_PREFIX,
    per_page: RECENT_POSTS,
    sort_by: "content.date:desc",
    version: "published",
    filter_query: { component: { in: "post" } },
  });
  const posts = toPostEntries((response.stories ?? []) as PostStory[]);
  if (posts.length) {
    cacheLife("cms");
  } else {
    cacheLife("seconds");
  }
  return posts;
}

function toPostEntries(stories: PostStory[]): FeedPostEntry[] {
  return stories
    .filter((story): story is PostStory & { content: SbPostData } =>
      Boolean(story.content && story.content.component === "post"),
    )
    .map((story) => ({ id: story.uuid, href: `/${story.full_slug}`, content: story.content }));
}

const RECENT_POSTS = 100;
