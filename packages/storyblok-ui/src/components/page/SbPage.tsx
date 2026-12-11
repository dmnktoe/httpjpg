import { type SbPageData, storyblokEditHref } from "@httpjpg/storyblok-utils";
import { Box, PageActions } from "@httpjpg/ui";
import { memo } from "react";

import { StoryblokBlock } from "../../lib/blok-registry";
import { editableAttrs } from "../../lib/use-blok";

export interface SbPageProps {
  blok: SbPageData;
}

export const SbPage = memo(function SbPage({ blok }: SbPageProps) {
  const { body, isDark } = blok;
  return (
    <Box
      {...editableAttrs(blok)}
      css={{ color: isDark ? "white" : "black", backgroundColor: isDark ? "black" : "white" }}
    >
      {body?.map((child) => (
        <StoryblokBlock key={child._uid} block={child} />
      ))}
      <PageActions editHref={storyblokEditHref(blok._editable)} />
    </Box>
  );
});

SbPage.displayName = "SbPage";
