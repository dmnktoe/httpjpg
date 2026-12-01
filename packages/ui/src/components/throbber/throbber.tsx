import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";

export interface ThrobberProps {
  /** `sm` sits on a line of text (1rem), `md` is the sprite's own 32px (2rem). @default "md" */
  size?: "sm" | "md";
  /** Announced to screen readers; without it the throbber is decoration beside a visible label. */
  label?: string;
  css?: SystemStyleObject;
}

/** 30 frames of 64×64 (2x, hard pixel edges) in one strip, white on clear. */
export const THROBBER_SRC = "/images/loader/battlelog.png";

/** The sprite is a mask, so the throbber takes the surrounding text colour. */
export function Throbber({ size = "md", label, css: cssProp }: ThrobberProps) {
  return (
    <Box
      as="span"
      data-throbber=""
      {...(label ? { role: "status", "aria-label": label } : { "aria-hidden": true })}
      css={{
        display: "inline-block",
        flexShrink: 0,
        w: size === "sm" ? "1rem" : "2rem",
        h: size === "sm" ? "1rem" : "2rem",
        verticalAlign: "middle",
        bg: "currentColor",
        maskImage: "url(/images/loader/battlelog.png)",
        maskRepeat: "no-repeat",
        // 30 frames side by side; 0%…100% walks the strip one frame per step.
        maskSize: "3000% 100%",
        maskPosition: "0% 0",
        animation: "throbber 0.8s steps(30, jump-none) infinite",
        _motionReduce: { animation: "none", maskPosition: "75.86% 0" },
        ...cssProp,
      }}
    />
  );
}
