"use client";

import type { MouseEventHandler, ReactNode } from "react";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";

export interface FooterStatusLineProps {
  /** The colon is added here so every line punctuates the same way. */
  label?: string;
  /** Makes the whole line an external link. */
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  /** Holds the line's height while loading, so the footer does not jump when data lands. */
  loading?: boolean;
  children?: ReactNode;
  css?: SystemStyleObject;
}

export function FooterStatusLine({
  label,
  href,
  onClick,
  loading = false,
  children,
  css: cssProp,
}: FooterStatusLineProps) {
  const isLink = Boolean(href) && !loading;

  return (
    <Box
      as={isLink ? "a" : "div"}
      href={isLink ? href : undefined}
      target={isLink ? "_blank" : undefined}
      rel={isLink ? "noopener noreferrer" : undefined}
      onClick={onClick}
      css={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "2",
        minWidth: "0",
        maxWidth: "full",
        minHeight: "5",
        overflow: "hidden",
        color: "inherit",
        opacity: 80,
        fontFamily: "mono",
        fontSize: "xs",
        textDecoration: "none",
        ...cssProp,
      }}
    >
      {label && (
        <Box as="span" css={{ flexShrink: 0, opacity: 60 }}>
          {label}:
        </Box>
      )}
      {loading ? (
        <Box as="span" css={{ opacity: 50 }}>
          loading ...
        </Box>
      ) : (
        children
      )}
    </Box>
  );
}
