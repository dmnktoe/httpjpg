"use client";

import { Box } from "../box/box";
import { CopyrightLabel } from "../copyright-label/copyright-label";

export interface LightboxCaptionProps {
  caption?: string;
  copyright?: string;
  copyrightSource?: string;
}

/** Always the `below` credit: the rotated `inline-*` ones fight a contained full-size view. */
export function LightboxCaption({ caption, copyright, copyrightSource }: LightboxCaptionProps) {
  if (!caption && !copyright && !copyrightSource) {
    return null;
  }

  return (
    <Box
      css={{
        display: "flex",
        flexShrink: 0,
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: "baseline",
        gap: "2",
        px: "3",
        py: "2",
        color: "pageFg",
        borderColor: "pageBorder",
        borderTop: "1px solid",
      }}
    >
      {caption && (
        <Box as="p" css={{ margin: 0, opacity: 0.8, fontFamily: "sans", fontSize: "sm" }}>
          {caption}
        </Box>
      )}
      {(copyright || copyrightSource) && (
        <CopyrightLabel
          text={copyright}
          source={copyrightSource}
          position="below"
          css={{ ml: "auto", py: 0, fontFamily: "mono" }}
        />
      )}
    </Box>
  );
}
