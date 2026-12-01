"use client";

import { useMemo } from "react";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";
import { OVERLAY_PATTERNS, type OverlayPattern, pickPattern } from "./patterns";

export interface ImageOverlayProps {
  /** `"random"` picks one from `seed`; `"none"` renders nothing. @default "random" */
  pattern?: OverlayPattern;
  seed?: string;
  /** Particle font size. @default "1rem" */
  size?: string;
  color?: string;
  /** @default 0.7 */
  opacity?: number;
  /** Percentage the particles are pushed inward from the edges. @default 0 */
  inset?: number;
  css?: SystemStyleObject;
}

export function ImageOverlay({
  pattern = "random",
  seed,
  size = "1rem",
  color = "currentColor",
  opacity = 0.7,
  inset = 0,
  css: cssProp,
}: ImageOverlayProps) {
  const resolvedPattern = useMemo<Exclude<OverlayPattern, "random">>(() => {
    if (pattern === "random") {
      return pickPattern(seed);
    }
    if (pattern !== "none" && !Object.prototype.hasOwnProperty.call(OVERLAY_PATTERNS, pattern)) {
      return pickPattern(seed);
    }
    return pattern;
  }, [pattern, seed]);

  if (resolvedPattern === "none") {
    return null;
  }

  const particles = OVERLAY_PATTERNS[resolvedPattern];

  const insetValue = inset > 0 ? `${inset}%` : "0";

  return (
    <Box
      aria-hidden="true"
      css={{
        position: "absolute",
        pointerEvents: "none",
        zIndex: 1,
        ...cssProp,
      }}
      style={{ top: insetValue, right: insetValue, bottom: insetValue, left: insetValue }}
      data-overlay-pattern={resolvedPattern}
    >
      {particles.map((p, i) => (
        <Box
          // biome-ignore lint: positional + char is enough of a key in a static array
          key={`${p.char}-${i}`}
          as="span"
          css={{
            position: "absolute",
            fontFamily: "mono",
            fontWeight: "bold",
            lineHeight: 1,
            whiteSpace: "nowrap",
            userSelect: "none",
          }}
          style={{
            top: p.top,
            left: p.left,
            right: p.right,
            bottom: p.bottom,
            fontSize: p.scale ? `calc(${size} * ${p.scale})` : size,
            color,
            opacity: (p.opacity ?? 1) * opacity,
            transform: p.rotate ? `rotate(${p.rotate}deg)` : undefined,
          }}
        >
          {p.char}
        </Box>
      ))}
    </Box>
  );
}

ImageOverlay.displayName = "ImageOverlay";

export { type OverlayPattern, OVERLAY_PATTERNS, pickPattern } from "./patterns";
