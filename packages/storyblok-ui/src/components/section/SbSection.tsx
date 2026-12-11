import type { SbSectionData } from "@httpjpg/storyblok-utils";
import { Section } from "@httpjpg/ui";
import { memo } from "react";

import { StoryblokBlock } from "../../lib/blok-registry";
import { EntranceMotion } from "../../lib/entrance-motion";
import { editableAttrs, spacingStyle } from "../../lib/use-blok";

export interface SbSectionProps {
  blok: SbSectionData;
}

export const SbSection = memo(function SbSection({ blok }: SbSectionProps) {
  const { content, bgColor, useContainer, containerSize, containerAlign } = blok;
  // Section's default 16 is restated, so a tablet-only value does not drop it on mobile.
  const spacing = spacingStyle(blok, { pt: "16", pb: "16" });
  if (!content?.length) {
    return null;
  }
  return (
    <EntranceMotion blok={blok}>
      <Section
        {...editableAttrs(blok)}
        useContainer={useContainer}
        containerSize={containerSize}
        containerAlign={containerAlign}
        css={{ backgroundColor: bgColor, ...spacing.css }}
        style={spacing.style}
      >
        {content.map((child) => (
          <StoryblokBlock key={child._uid} block={child} />
        ))}
      </Section>
    </EntranceMotion>
  );
});

SbSection.displayName = "SbSection";
