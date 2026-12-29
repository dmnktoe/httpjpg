import type { SbContainerData } from "@httpjpg/storyblok-utils";
import { Container } from "@httpjpg/ui";
import { memo } from "react";

import { filledFields } from "../../lib/blok-fields";
import { StoryblokBlock } from "../../lib/blok-registry";
import { EntranceMotion } from "../../lib/entrance-motion";
import { editableAttrs, spacingStyle } from "../../lib/use-blok";

export interface SbContainerProps {
  blok: SbContainerData;
}

export const SbContainer = memo(function SbContainer({ blok }: SbContainerProps) {
  const { body, width = "lg", center = true, bgColor } = filledFields(blok);
  const spacing = spacingStyle(blok);
  if (!body?.length) {
    return null;
  }
  return (
    <EntranceMotion blok={blok}>
      <Container
        {...editableAttrs(blok)}
        size={width}
        center={center}
        css={{ backgroundColor: bgColor, ...spacing.css }}
        style={spacing.style}
      >
        {body.map((child) => (
          <StoryblokBlock key={child._uid} block={child} />
        ))}
      </Container>
    </EntranceMotion>
  );
});

SbContainer.displayName = "SbContainer";
