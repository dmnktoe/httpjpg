"use client";

import type { HTMLAttributes } from "react";

import { Box } from "../box/box";

export type FooterStatusLineThumbShape = "square" | "rounded" | "circle";

export interface FooterStatusLineThumbProps extends HTMLAttributes<HTMLSpanElement> {
  src: string;
  /** Empty by default: the text beside it already names the thing. */
  alt?: string;
  /** Width token. The height matches unless `aspect` is `auto`. */
  size?: string;
  aspect?: "square" | "auto";
  shape?: FooterStatusLineThumbShape;
  fit?: "cover" | "contain";
  pixelated?: boolean;
}

const RADIUS = { square: "none", rounded: "sm", circle: "full" } as const;

/** Keeps status-line image sizes on the token scale instead of drifting per widget. */
export function FooterStatusLineThumb({
  src,
  alt = "",
  size = "3",
  aspect = "square",
  shape = "rounded",
  fit = "cover",
  pixelated = true,
  ...props
}: FooterStatusLineThumbProps) {
  return (
    <Box
      as="span"
      {...props}
      css={{
        display: "inline-block",
        flexShrink: 0,
        width: size,
        height: aspect === "auto" ? "auto" : size,
        verticalAlign: "middle",
        borderRadius: RADIUS[shape],
        overflow: "hidden",
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          width: "100%",
          height: "100%",
          objectFit: fit,
          display: "block",
          imageRendering: pixelated ? "pixelated" : undefined,
        }}
      />
    </Box>
  );
}
