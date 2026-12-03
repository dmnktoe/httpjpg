import { env } from "@httpjpg/env";
import { validateStoryblokPreviewToken } from "@httpjpg/storyblok-utils";
import { connection } from "next/server";

export type PageSearchParams = Record<string, string | string[] | undefined>;

const TOKEN_KEYS = [
  "_storyblok_tk[space_id]",
  "_storyblok_tk[timestamp]",
  "_storyblok_tk[token]",
] as const;

export async function isVisualEditorRequest(
  search: PageSearchParams,
  isDraftMode: boolean,
): Promise<boolean> {
  if (!search._storyblok && !search._draft) {
    return false;
  }
  if (isDraftMode || process.env.NODE_ENV === "development") {
    return true;
  }
  return hasSignedStoryblokToken(search);
}

export async function hasSignedStoryblokToken(search: PageSearchParams): Promise<boolean> {
  const params = new URLSearchParams();
  for (const key of TOKEN_KEYS) {
    const value = search[key];
    if (typeof value !== "string") {
      return false;
    }
    params.set(key, value);
  }
  await connection();
  return validateStoryblokPreviewToken(params, env.STORYBLOK_PREVIEW_TOKEN);
}

/** The signature of a Visual Editor request, as a live render hands it back to the server. */
export type PreviewAccess = Partial<Record<(typeof TOKEN_KEYS)[number], string>>;

/** Only the signature: the rest of the query never travels into the action. */
export function previewAccess(search: PageSearchParams): PreviewAccess {
  const access: PreviewAccess = {};
  for (const key of TOKEN_KEYS) {
    const value = search[key];
    if (typeof value === "string") {
      access[key] = value;
    }
  }
  return access;
}
