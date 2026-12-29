import { StoryblokRichText, type StoryblokRichTextProps } from "@httpjpg/storyblok-richtext";
import type {
  StoryblokRichText as RichTextDoc,
  StoryblokRichTextNode,
} from "@httpjpg/storyblok-utils";
import { Box } from "@httpjpg/ui";
import { memo } from "react";

export interface SbCaptionProps {
  data?: RichTextDoc;
}

export const SbCaption = memo(function SbCaption({ data }: SbCaptionProps) {
  if (!data?.content?.length || !hasText(data.content)) {
    return null;
  }

  return (
    <Box css={{ mt: "2", color: "neutral.600", fontSize: "sm", lineHeight: "1.5" }}>
      <StoryblokRichText data={data as StoryblokRichTextProps["data"]} />
    </Box>
  );
});

SbCaption.displayName = "SbCaption";

function hasText(nodes: StoryblokRichTextNode[]): boolean {
  return nodes.some(
    (node) =>
      (node.type === "text" && Boolean(node.text?.trim())) ||
      (Array.isArray(node.content) && hasText(node.content)),
  );
}
