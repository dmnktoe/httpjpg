import type { StoryblokRichTextNode } from "./types";

/** The one place that tolerates malformed `content`: callers only narrow on `type`. */
export function extractPlainText(
  richtext: { content?: StoryblokRichTextNode[] } | null | undefined,
  maxLength?: number,
): string {
  const content = richtext?.content;
  if (!Array.isArray(content)) {
    return "";
  }
  const walk = (nodes: StoryblokRichTextNode[]): string =>
    nodes
      .map((node) => {
        if (!node) {
          return "";
        }
        if (node.type === "text" && node.text) {
          return node.text;
        }
        return Array.isArray(node.content) ? walk(node.content) : "";
      })
      .join(" ")
      .trim();
  const text = walk(content);
  return maxLength ? text.slice(0, maxLength) : text;
}
