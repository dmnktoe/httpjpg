"use client";

import type { HTMLAttributes } from "react";

import { Box } from "../box/box";

export type FooterStatusLineThumbShape = "square" | "rounded" | "circle";

export interface FooterStatusLineThumbProps extends HTMLAttributes<HTMLSpanElement> {
  src: string;
  alt?: string;
  size?: string;
  aspect?: "square" | "auto";
  shape?: FooterStatusLineThumbShape;
  fit?: "cover" | "contain";
  pixelated?: boolean;
}

const RADIUS = { square: "none", rounded: "sm", circle: "full" } as const;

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
