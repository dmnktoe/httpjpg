import type { SbMarqueeData } from "@httpjpg/storyblok-utils";
import { Box, Marquee } from "@httpjpg/ui";
import { memo } from "react";

import { filledFields, toNumber } from "../../lib/blok-fields";
import { editableAttrs, spacingStyle } from "../../lib/use-blok";

export interface SbMarqueeProps {
  blok: SbMarqueeData;
}

export const SbMarquee = memo(function SbMarquee({ blok }: SbMarqueeProps) {
  const {
    text,
    speed,
    direction = "left",
    pauseOnHover,
    repeat,
    iosStyle,
    pauseDuration,
    bgColor,
    textColor,
  } = filledFields(blok);
  const spacing = spacingStyle(blok);
  const editable = editableAttrs(blok);

  if (!text) {
    return null;
  }

  return (
    <Box {...editable}>
      <Marquee
        speed={toNumber(speed)}
        direction={direction}
        pauseOnHover={pauseOnHover}
        repeat={toNumber(repeat)}
        iosStyle={iosStyle}
        pauseDuration={toNumber(pauseDuration)}
        css={{ backgroundColor: bgColor, color: textColor, ...spacing.css }}
        style={spacing.style}
      >
        {text}
      </Marquee>
    </Box>
  );
});

SbMarquee.displayName = "SbMarquee";
