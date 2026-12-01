import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";

export interface ThrobberProps {
  /** `sm` sits on a line of text (1rem), `md` is the sprite's own 32px (2rem). @default "md" */
  size?: "sm" | "md";
  /** Announced to screen readers; without it the throbber is decoration beside a visible label. */
  label?: string;
  css?: SystemStyleObject;
}

/** `apps/portfolio/public/images/loader/battlelog.png`: 15 frames of 32×32 in one strip, white on clear. */
export const THROBBER_SRC = "/images/loader/battlelog.png";

/**
 * Battlelog's loading bars. The sprite is a mask, so the throbber takes the
 * text colour of wherever it sits, on a light page as on a dark one.
 */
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
        // 15 frames side by side; 0%…100% walks the strip one frame per step.
        maskSize: "1500% 100%",
        maskPosition: "0% 0",
        animation: "throbber 0.9s steps(15, jump-none) infinite",
        _motionReduce: { animation: "none", maskPosition: "78.57% 0" },
        ...cssProp,
      }}
    />
  );
}
