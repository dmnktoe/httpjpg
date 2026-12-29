import { extractPlainText, isRichTextDoc } from "@httpjpg/storyblok-utils";

export interface AssetLike {
  filename?: string;
  alt?: string;
  title?: string;
  copyright?: string;
  focus?: string;
  content_type?: string;
}

export interface BlokLike extends Record<string, unknown> {
  component: string;
}

export function isBlok(value: unknown): value is BlokLike {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { component?: unknown }).component === "string"
  );
}

export function isAsset(value: unknown): value is AssetLike {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { filename?: unknown }).filename === "string"
  );
}

export function captionText(value: unknown): string {
  return isRichTextDoc(value) ? extractPlainText(value).trim() : "";
}

export function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}
