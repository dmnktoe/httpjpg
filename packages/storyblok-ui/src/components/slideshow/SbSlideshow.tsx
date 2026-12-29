import { type SbSlideshowData, toSlideshowImage } from "@httpjpg/storyblok-utils";
import { Box, Slideshow } from "@httpjpg/ui";
import { memo } from "react";

import { filledFields, toNumber } from "../../lib/blok-fields";
import { EntranceMotion } from "../../lib/entrance-motion";
import { editableAttrs, spacingStyle } from "../../lib/use-blok";

export interface SbSlideshowProps {
  blok: SbSlideshowData;
}

export const SbSlideshow = memo(function SbSlideshow({ blok }: SbSlideshowProps) {
  const {
    images,
    aspectRatio = "16/9",
    effect = "slide",
    autoplayDelay,
    speed,
    showNavigation = true,
    overlay = "random",
    overlayInset,
    showCounter = true,
  } = filledFields(blok);
  const editable = editableAttrs(blok);

  if (!images?.length) {
    return null;
  }

  return (
    <EntranceMotion blok={blok}>
      <Box {...editable} {...spacingStyle(blok)}>
        <Slideshow
          images={images.map((img) => toSlideshowImage(img, ""))}
          aspectRatio={aspectRatio}
          effect={effect}
          autoplayDelay={toNumber(autoplayDelay)}
          speed={toNumber(speed)}
          showNavigation={showNavigation}
          overlay={overlay}
          overlayInset={toNumber(overlayInset)}
          showCounter={showCounter}
        />
      </Box>
    </EntranceMotion>
  );
});

SbSlideshow.displayName = "SbSlideshow";
