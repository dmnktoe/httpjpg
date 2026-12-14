"use client";

import type { MouseEvent, MouseEventHandler, ReactNode } from "react";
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

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (open && !isModifiedClick(event)) {
      event.preventDefault();
      open();
      return;
    }
    onClick?.(event);
  }

  return (
    <Box
      as={isLink ? "a" : isButton ? "button" : "div"}
      type={isButton ? "button" : undefined}
      href={isLink ? href : undefined}
      target={isLink ? "_blank" : undefined}
      rel={isLink ? "noopener noreferrer" : undefined}
      title={open ? openLabel : undefined}
      onClick={handleClick}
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

function isModifiedClick(event: MouseEvent<HTMLElement>): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
