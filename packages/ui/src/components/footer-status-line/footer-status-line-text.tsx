"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { token } from "styled-system/tokens";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";
import { ShimmeringText } from "../shimmering-text/shimmering-text";

export interface FooterStatusLineTextProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "css" | "children"
> {
  maxWidth?: string;
  /** Detail that should not shrink, like a year or a rating. */
  fixed?: boolean;
  dim?: boolean;
  /** Text children get the search trigger's lime sweep. */
  live?: boolean;
  children: ReactNode;
  css?: SystemStyleObject;
}

/** Truncates by default: wrapping would push the footer onto a second row. */
export function FooterStatusLineText({
  maxWidth = "200px",
  fixed = false,
  dim = false,
  live = false,
  children,
  css: cssProp,
  ...props
}: FooterStatusLineTextProps) {
  return (
    <Box
      as="span"
      {...props}
      css={{
        ...(fixed
          ? { flexShrink: 0, whiteSpace: "nowrap" }
          : {
              minWidth: "0",
              maxWidth,
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              overflow: "hidden",
            }),
        opacity: dim ? 50 : 70,
        ...cssProp,
      }}
    >
      {live && typeof children === "string" ? (
        <ShimmeringText
          text={children}
          duration={1.6}
          repeatDelay={2}
          shimmerColor={token.var("colors.accent.400")}
        />
      ) : (
        children
      )}
    </Box>
  );
}
