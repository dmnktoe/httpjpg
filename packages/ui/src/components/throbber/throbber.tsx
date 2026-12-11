import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";

export interface ThrobberProps {
  size?: "sm" | "md";
  label?: string;
  css?: SystemStyleObject;
}

// The sprite is 30 frames of 64×64 (2x, hard pixel edges) in one strip, white on clear.
export const THROBBER_SRC = "/images/loader/battlelog.png";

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
        maskSize: "3000% 100%",
        maskPosition: "0% 0",
        animation: "throbber 0.8s steps(30, jump-none) infinite",
        _motionReduce: { animation: "none", maskPosition: "75.86% 0" },
        ...cssProp,
      }}
    />
  );
}
