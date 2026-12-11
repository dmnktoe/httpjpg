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
  fixed?: boolean;
  dim?: boolean;
  live?: boolean;
  children: ReactNode;
  css?: SystemStyleObject;
}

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
