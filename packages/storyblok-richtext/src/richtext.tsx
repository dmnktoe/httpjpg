import { Box } from "@httpjpg/ui";
import { createRichTextRenderer, type StoryblokRichTextDoc } from "@storyblok/react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { richTextComponents } from "./richtext-components";

export type ISbRichtext = StoryblokRichTextDoc;

const renderRichText = createRichTextRenderer({ components: richTextComponents });

export function renderStoryblokRichText(data?: ISbRichtext | null): ReactNode {
  if (!data) {
    return null;
  }
  return renderRichText(data);
}

export interface StoryblokRichTextProps extends ComponentProps<"div"> {
  data?: ISbRichtext | null;
  maxWidth?: string | boolean;
  color?: string;
}

const proseRhythm = {
  "& > *": { marginTop: 0, marginBottom: 0 },
  "& > * + *": { marginTop: "4" },
  "& > * + h1, & > * + h2, & > * + h3, & > * + h4": { marginTop: "8" },
  "& > h1 + *, & > h2 + *, & > h3 + *, & > h4 + *": { marginTop: "3" },
  "& li > p, & li > div": { marginBottom: "0", marginTop: "0" },
} as const;

const colorInherit = {
  "& p, & h1, & h2, & h3, & h4, & li, & blockquote, & strong, & em, & a, & li::before": {
    color: "inherit",
  },
} as const;

function resolveMaxWidth(value: string | boolean | undefined): string | undefined {
  if (value === undefined || value === false) {
    return undefined;
  }
  if (value === true) {
    return "65ch";
  }
  return value;
}

export function StoryblokRichText({
  data,
  maxWidth,
  color,
  style,
  ...props
}: StoryblokRichTextProps) {
  if (!data) {
    return null;
  }
  const resolvedMaxWidth = resolveMaxWidth(maxWidth);
  return (
    <Box
      {...props}
      style={
        {
          ...(color && { color }),
          ...(resolvedMaxWidth && { "--prose-max": resolvedMaxWidth }),
          ...style,
        } as CSSProperties
      }
      css={{
        ...proseRhythm,
        ...(color && colorInherit),
        // Any CMS width works: the class reads a variable instead of carrying the value.
        maxWidth: resolvedMaxWidth ? "var(--prose-max)" : undefined,
      }}
    >
      {renderStoryblokRichText(data)}
    </Box>
  );
}
