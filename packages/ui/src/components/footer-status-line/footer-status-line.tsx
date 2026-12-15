"use client";

import type { MouseEventHandler, ReactNode } from "react";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";

export interface FooterStatusLineProps {
  label?: string;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  onOpen?: () => void;
  openLabel?: string;
  loading?: boolean;
  children?: ReactNode;
  css?: SystemStyleObject;
}

export function FooterStatusLine({
  label,
  href,
  onClick,
  onOpen,
  openLabel,
  loading = false,
  children,
  css: cssProp,
}: FooterStatusLineProps) {
  const isLink = Boolean(href) && !loading;
  const open = loading ? undefined : onOpen;
  const isButton = Boolean(open) && !isLink;
  const hasOpener = Boolean(open) && isLink && Boolean(label);

  const content = loading ? (
    <Box as="span" css={{ opacity: 50 }}>
      loading ...
    </Box>
  ) : (
    children
  );

  if (hasOpener) {
    return (
      <Box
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
          ...cssProp,
        }}
      >
        <Box
          as="button"
          type="button"
          title={openLabel}
          onClick={open}
          css={{
            flexShrink: 0,
            padding: "0",
            color: "inherit",
            opacity: 60,
            fontFamily: "inherit",
            fontSize: "inherit",
            bg: "transparent",
            border: "none",
            cursor: "pointer",
            _hover: { opacity: 100 },
          }}
        >
          {label}:
        </Box>
        <Box
          as="a"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          css={{
            display: "flex",
            alignItems: "center",
            gap: "2",
            minWidth: "0",
            color: "inherit",
            textDecoration: "none",
            overflow: "hidden",
          }}
        >
          {content}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      as={isLink ? "a" : isButton ? "button" : "div"}
      type={isButton ? "button" : undefined}
      href={isLink ? href : undefined}
      target={isLink ? "_blank" : undefined}
      rel={isLink ? "noopener noreferrer" : undefined}
      title={isButton ? openLabel : undefined}
      onClick={isButton ? open : onClick}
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
        padding: isButton ? "0" : undefined,
        border: isButton ? "none" : undefined,
        bg: isButton ? "transparent" : undefined,
        cursor: isButton ? "pointer" : undefined,
        ...cssProp,
      }}
    >
      {label && (
        <Box as="span" css={{ flexShrink: 0, opacity: 60 }}>
          {label}:
        </Box>
      )}
      {content}
    </Box>
  );
}
