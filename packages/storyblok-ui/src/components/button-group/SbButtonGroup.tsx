import type { SbButtonGroupData } from "@httpjpg/storyblok-utils";
import { ButtonGroup } from "@httpjpg/ui";
import { memo } from "react";

import { filledFields } from "../../lib/blok-fields";
import { StoryblokBlock } from "../../lib/blok-registry";
import { editableAttrs, spacingStyle } from "../../lib/use-blok";

export interface SbButtonGroupProps {
  blok: SbButtonGroupData;
}

const STRETCH_THROUGH_WRAPPER = { "& > * > *": { width: "100%" } };

export const SbButtonGroup = memo(function SbButtonGroup({ blok }: SbButtonGroupProps) {
  const { buttons, direction, align, justify, gap, wrap, stretch } = filledFields(blok);
  const spacing = spacingStyle(blok);

  if (!buttons?.length) {
    return null;
  }

  return (
    <ButtonGroup
      {...editableAttrs(blok)}
      direction={direction}
      align={align}
      justify={justify}
      gap={gap || undefined}
      wrap={wrap}
      stretch={stretch}
      css={{ ...(stretch && STRETCH_THROUGH_WRAPPER), ...spacing.css }}
      style={spacing.style}
    >
      {buttons.map((button) => (
        <StoryblokBlock key={button._uid} block={button} />
      ))}
    </ButtonGroup>
  );
});

SbButtonGroup.displayName = "SbButtonGroup";
