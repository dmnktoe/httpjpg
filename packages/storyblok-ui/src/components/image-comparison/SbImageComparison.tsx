"use client";

import { trackComparisonInteract } from "@httpjpg/analytics";
import type { SbImageComparisonData } from "@httpjpg/storyblok-utils";
import { getResponsiveImage } from "@httpjpg/storyblok-utils";
import { Box, ImageComparisonSlider } from "@httpjpg/ui";
import { memo } from "react";

import { filledFields, toNumber } from "../../lib/blok-fields";
import {
  editableAttrs,
  mergeBlokStyles,
  sizesFromWidths,
  spacingStyle,
  widthStyle,
} from "../../lib/use-blok";
import { SbCaption, type SbCaptionProps } from "../caption/SbCaption";

export interface SbImageComparisonProps {
  blok: SbImageComparisonData;
}

export const SbImageComparison = memo(function SbImageComparison({ blok }: SbImageComparisonProps) {
  const {
    before,
    after,
    beforeAlt,
    afterAlt,
    caption,
    aspectRatio = "16/9",
    width = "100%",
    widthMd,
    widthLg,
    orientation = "horizontal",
    initialPosition,
    beforeLabel,
    afterLabel,
    showLabels = true,
    showPosition = true,
  } = filledFields(blok);
  const editable = editableAttrs(blok);

  const handleInteract = () => {
    trackComparisonInteract({ orientation });
  };

  if (!before?.filename || !after?.filename) {
    return null;
  }

  const beforeImage = getResponsiveImage(before.filename, {
    aspectRatio,
    focus: before.focus || "",
  });
  const afterImage = getResponsiveImage(after.filename, {
    aspectRatio,
    focus: after.focus || "",
  });
  const sizes = sizesFromWidths({ width, widthMd, widthLg });

  const media = mergeBlokStyles(
    widthStyle({ width, widthMd, widthLg }),
    spacingStyle(blok, { mb: "4" }),
  );

  return (
    <Box {...editable} css={media.css} style={media.style}>
      <ImageComparisonSlider
        beforeSrc={beforeImage.src}
        afterSrc={afterImage.src}
        beforeSrcSet={beforeImage.srcSet}
        afterSrcSet={afterImage.srcSet}
        sizes={sizes}
        beforeAlt={beforeAlt || before.alt || before.title || ""}
        afterAlt={afterAlt || after.alt || after.title || ""}
        beforeLabel={beforeLabel || "BEFORE"}
        afterLabel={afterLabel || "AFTER"}
        orientation={orientation}
        initialPosition={toNumber(initialPosition)}
        showLabels={showLabels}
        showPosition={showPosition}
        aspectRatio={aspectRatio}
        onInteract={handleInteract}
      />
      {!!caption?.content?.length && <SbCaption data={caption as SbCaptionProps["data"]} />}
    </Box>
  );
});

SbImageComparison.displayName = "SbImageComparison";
