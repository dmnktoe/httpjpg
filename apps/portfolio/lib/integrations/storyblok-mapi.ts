import { env } from "@httpjpg/env";

const STORYBLOK_MAPI = "https://mapi.storyblok.com/v1";
const MAPI_TIMEOUT_MS = 20_000;

export interface MapiConfig {
  token: string;
  spaceId: string;
}

export class StoryblokMapiError extends Error {
  readonly status: number;
  readonly code: string | null;

  constructor(status: number, message: string, code: string | null = null) {
    super(message);
    this.name = "StoryblokMapiError";
    this.status = status;
    this.code = code;
  }
}

// The composer posts Storyblok uploads `no-cors` and cannot read the answer, so a failed one
// shows only here; it tells the client to upload its files again instead of reusing them.
export class UnfinishedUploadError extends StoryblokMapiError {
  readonly assetId: number;

  constructor(assetId: number, status: number, message: string, code: string | null = null) {
    super(status, message, code);
    this.name = "UnfinishedUploadError";
    this.assetId = assetId;
  }
}

export function mapiConfig(): MapiConfig | null {
  const token = env.STORYBLOK_MANAGEMENT_TOKEN;
  const spaceId = env.STORYBLOK_SPACE_ID;
  return token && spaceId ? { token, spaceId } : null;
}

export interface SignedAssetUpload {
  id: number;
  uploadUrl: string;
  fields: Record<string, string>;
}

export async function signAssetUpload(
  config: MapiConfig,
  upload: { filename: string; size?: string },
): Promise<SignedAssetUpload> {
  const signed = await mapiRequest<{
    id?: number;
    post_url?: string;
    fields?: Record<string, string>;
  }>(config, "/assets/", {
    method: "POST",
    body: JSON.stringify({
      filename: upload.filename,
      ...(upload.size ? { size: upload.size } : {}),
      validate_upload: 1,
    }),
  });
  if (!signed.id || !signed.post_url || !signed.fields) {
    throw new StoryblokMapiError(502, "Storyblok returned a malformed signed upload");
  }
  return { id: signed.id, uploadUrl: signed.post_url, fields: signed.fields };
}

interface MapiAsset {
  id?: number;
  filename?: string;
}

export async function finishAssetUpload(config: MapiConfig, assetId: number): Promise<string> {
  try {
    const finished = await mapiRequest<MapiAsset & { asset?: MapiAsset }>(
      config,
      `/assets/${assetId}/finish_upload`,
    );
    const filename =
      assetFilename(finished) ??
      assetFilename(
        await mapiRequest<MapiAsset & { asset?: MapiAsset }>(config, `/assets/${assetId}`),
      );
    if (!filename) {
      throw new StoryblokMapiError(502, `Storyblok asset ${assetId} has no file`);
    }
    return filename;
  } catch (error) {
    if (!(error instanceof StoryblokMapiError) || isRefusal(error.status)) {
      throw error;
    }
    throw new UnfinishedUploadError(assetId, error.status, error.message, error.code);
  }
}

// A refused token or a rate limit says nothing about the file itself.
function isRefusal(status: number): boolean {
  return status === 401 || status === 403 || status === 429;
}

export async function ensureFolder(
  config: MapiConfig,
  folder: { slug: string; name: string },
): Promise<number> {
  const found = await mapiRequest<{ stories?: Array<{ id: number; is_folder?: boolean }> }>(
    config,
    `/stories?with_slug=${encodeURIComponent(folder.slug)}`,
  );
  const existing = found.stories?.find((story) => story.is_folder);
  if (existing) {
    return existing.id;
  }
  const created = await mapiRequest<{ story?: { id?: number } }>(config, "/stories", {
    method: "POST",
    body: JSON.stringify({
      story: { name: folder.name, slug: folder.slug, is_folder: true, parent_id: 0 },
    }),
  });
  if (!created.story?.id) {
    throw new StoryblokMapiError(502, `Storyblok did not create the "${folder.slug}" folder`);
  }
  return created.story.id;
}

export async function findStory(
  config: MapiConfig,
  fullSlug: string,
): Promise<CreatedStory | null> {
  const found = await mapiRequest<{
    stories?: Array<{ id: number; full_slug?: string; is_folder?: boolean }>;
  }>(config, `/stories?with_slug=${encodeURIComponent(fullSlug)}`);
  const story = found.stories?.find((entry) => !entry.is_folder && entry.full_slug === fullSlug);
  return story ? { id: story.id, fullSlug } : null;
}

export interface CreatedStory {
  id: number;
  fullSlug: string;
}

export async function createPublishedStory(
  config: MapiConfig,
  story: { name: string; slug: string; parentId: number; content: Record<string, unknown> },
): Promise<CreatedStory> {
  const created = await mapiRequest<{ story?: { id?: number; full_slug?: string } }>(
    config,
    "/stories?publish=1",
    {
      method: "POST",
      body: JSON.stringify({
        story: {
          name: story.name,
          slug: story.slug,
          parent_id: story.parentId,
          content: story.content,
        },
        publish: 1,
      }),
    },
  );
  if (!created.story?.id || !created.story.full_slug) {
    throw new StoryblokMapiError(502, "Storyblok returned a malformed story");
  }
  return { id: created.story.id, fullSlug: created.story.full_slug };
}

export interface StoryDetail extends CreatedStory {
  name: string;
  content: Record<string, unknown>;
}

export async function getStory(config: MapiConfig, id: number): Promise<StoryDetail> {
  const found = await mapiRequest<{
    story?: { id?: number; name?: string; full_slug?: string; content?: Record<string, unknown> };
  }>(config, `/stories/${id}`);
  const story = found.story;
  if (!story?.id || !story.full_slug || !story.content) {
    throw new StoryblokMapiError(502, "Storyblok returned a malformed story");
  }
  return {
    id: story.id,
    fullSlug: story.full_slug,
    name: story.name ?? "",
    content: story.content,
  };
}

export async function updatePublishedStory(
  config: MapiConfig,
  id: number,
  story: { name: string; content: Record<string, unknown> },
): Promise<CreatedStory> {
  const updated = await mapiRequest<{ story?: { id?: number; full_slug?: string } }>(
    config,
    `/stories/${id}?publish=1`,
    {
      method: "PUT",
      body: JSON.stringify({ story: { name: story.name, content: story.content }, publish: 1 }),
    },
  );
  if (!updated.story?.id || !updated.story.full_slug) {
    throw new StoryblokMapiError(502, "Storyblok returned a malformed story");
  }
  return { id: updated.story.id, fullSlug: updated.story.full_slug };
}

export async function deleteStory(config: MapiConfig, id: number): Promise<void> {
  await mapiRequest<unknown>(config, `/stories/${id}`, { method: "DELETE" });
}

export async function deleteAsset(config: MapiConfig, id: number): Promise<void> {
  await mapiRequest<unknown>(config, `/assets/${id}`, { method: "DELETE" });
}

export async function isAssetUsedElsewhere(
  config: MapiConfig,
  filename: string,
  storyId: number,
): Promise<boolean> {
  const needle = assetSearchTerm(filename);
  if (!needle) {
    return true;
  }
  const found = await mapiRequest<{ stories?: Array<{ id: number }> }>(
    config,
    `/stories?text_search=${encodeURIComponent(needle)}&per_page=${ASSET_USAGE_PAGE}`,
  );
  const ids = (found.stories ?? []).map((story) => story.id);
  return !ids.includes(storyId) || ids.some((id) => id !== storyId);
}

function assetSearchTerm(filename: string): string | null {
  const segments = filename.split("/").filter(Boolean);
  const r2Id = segments.at(-1)?.match(R2_UPLOAD_NAME)?.[1];
  if (r2Id) {
    return r2Id;
  }
  const hash = segments.at(-2);
  return hash && /^[a-z0-9]{8,}$/i.test(hash) ? hash : null;
}

const R2_UPLOAD_NAME = /^\d{8}-([0-9a-f]{12})-/;

const ASSET_USAGE_PAGE = 5;

async function mapiRequest<T>(
  config: MapiConfig,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${STORYBLOK_MAPI}/spaces/${config.spaceId}${path}`, {
    ...init,
    headers: { Authorization: config.token, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(MAPI_TIMEOUT_MS),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new StoryblokMapiError(
      response.status,
      `Storyblok ${init.method ?? "GET"} ${path} failed (${response.status}): ${body.slice(0, 300)}`,
      errorCode(body),
    );
  }
  const text = await response.text();
  return (text ? JSON.parse(text) : {}) as T;
}

function errorCode(body: string): string | null {
  try {
    const parsed = JSON.parse(body) as { error_code?: unknown };
    return typeof parsed.error_code === "string" ? parsed.error_code : null;
  } catch {
    return null;
  }
}

function assetFilename(response: MapiAsset & { asset?: MapiAsset }): string | undefined {
  const filename = response.asset?.filename ?? response.filename;
  return filename ? toCdnUrl(filename) : undefined;
}

function toCdnUrl(filename: string): string {
  return filename
    .replace(/^https?:\/\/s3\.amazonaws\.com\/a\.storyblok\.com\//, "https://a.storyblok.com/")
    .replace(/^\/\/a\.storyblok\.com\//, "https://a.storyblok.com/");
}
