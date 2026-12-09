const NUMERIC_ID = /^\d+$/;

// Storyblok sends `_editable` only for drafts, as `<!--#storyblok#{"space":"123","id":"456",…}-->` where `id` is the story.
export function storyblokEditHref(editable: unknown): string | null {
  if (typeof editable !== "string") {
    return null;
  }
  const start = editable.indexOf("{");
  const end = editable.lastIndexOf("}");
  if (start < 0 || end <= start) {
    return null;
  }
  try {
    const { space, id } = JSON.parse(editable.slice(start, end + 1)) as {
      space?: unknown;
      id?: unknown;
    };
    const spaceId = String(space ?? "");
    const storyId = String(id ?? "");
    if (!NUMERIC_ID.test(spaceId) || !NUMERIC_ID.test(storyId)) {
      return null;
    }
    return `https://app.storyblok.com/#/me/spaces/${spaceId}/stories/0/0/${storyId}`;
  } catch {
    return null;
  }
}
