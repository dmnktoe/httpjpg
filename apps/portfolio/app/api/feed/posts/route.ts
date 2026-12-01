import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { type NextRequest, NextResponse } from "next/server";

import { API_ERROR, jsonError } from "@/lib/api-error";
import { authorizeFeedRequest } from "@/lib/feed/auth";
import {
  buildPostContent,
  externalUrls,
  parsePublishRequest,
  postName,
  postSlug,
  publishAssetIds,
} from "@/lib/feed/publish";
import { foreignUrlMessage } from "@/lib/feed/uploads";
import {
  createPublishedStory,
  ensureFolder,
  findStory,
  finishAssetUpload,
  mapiConfig,
} from "@/lib/integrations/storyblok-mapi";
import { getFeedPage } from "@/lib/queries/feed";
import { enforceRateLimit } from "@/lib/rate-limit";
import { STORYBLOK_SLUGS } from "@/lib/storyblok-slugs";

const MAX_PAGE = 500;

function parsePage(raw: string | null): number {
  const parsed = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }
  return Math.min(parsed, MAX_PAGE);
}

export async function GET(request: NextRequest) {
  const limited = await enforceRateLimit(request);
  if (limited) {
    return limited;
  }
  const feed = await getFeedPage(parsePage(request.nextUrl.searchParams.get("page")));
  return NextResponse.json(feed, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimit(request);
  if (limited) {
    return limited;
  }
  const denied = authorizeFeedRequest(request);
  if (denied) {
    return denied;
  }
  const config = mapiConfig();
  if (!config) {
    return jsonError(API_ERROR.notConfigured, 503, {
      message: "Storyblok management access is not configured on this deployment",
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(API_ERROR.invalidJson, 400);
  }
  const parsed = parsePublishRequest(body);
  if (!parsed.ok) {
    return jsonError(API_ERROR.invalidBody, 400, { message: parsed.message });
  }
  const post = parsed.value;
  const foreign = foreignUrlMessage(externalUrls(post.images));
  if (foreign) {
    return jsonError(API_ERROR.invalidBody, 400, { message: foreign });
  }
  const date = post.date ?? new Date();

  const slug = postSlug(date, post.clientId);
  const fullSlug = `${STORYBLOK_SLUGS.FEED_PREFIX}${slug}`;

  try {
    if (post.clientId && post.date) {
      const existing = await findStory(config, fullSlug);
      if (existing) {
        return NextResponse.json(
          { id: existing.id, slug: existing.fullSlug, url: `/${existing.fullSlug}` },
          { status: 200, headers: { "Cache-Control": "no-store" } },
        );
      }
    }
    const assets = new Map<number, string>();
    for (const id of publishAssetIds(post)) {
      assets.set(id, await finishAssetUpload(config, id));
    }
    const parentId = await ensureFolder(config, { slug: STORYBLOK_SLUGS.FEED, name: "Feed" });
    const story = await createPublishedStory(config, {
      name: postName(post, date),
      slug,
      parentId,
      content: buildPostContent(post, assets, date),
    }).catch(async (error: unknown) => {
      const existing = post.clientId && post.date ? await findStory(config, fullSlug) : null;
      if (!existing) {
        throw error;
      }
      return existing;
    });
    return NextResponse.json(
      { id: story.id, slug: story.fullSlug, url: `/${story.fullSlug}` },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Feed publish failed:", error);
    captureServerException(error, { tags: { route: "feed-posts" } });
    return jsonError(API_ERROR.upstream, 502, { message: "Storyblok did not accept the post" });
  }
}
