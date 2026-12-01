"use client";

import { useCallback, useSyncExternalStore } from "react";
import { token } from "styled-system/tokens";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";
import { ShimmeringText } from "../shimmering-text/shimmering-text";

/** Dispatched on `window` to ask the command palette to open. */
export const OPEN_SEARCH_EVENT = "openSearch";

declare global {
  interface WindowEventMap {
    openSearch: CustomEvent<void>;
  }
}

export interface SearchTriggerProps {
  /** Replaces the default `window` event. */
  onTrigger?: () => void;
  /** Shown where there is no keyboard to press. */
  label?: string;
  css?: SystemStyleObject;
}

export function SearchTrigger({ onTrigger, label = "search", css: cssProp }: SearchTriggerProps) {
  // Undefined until the platform is known; rendering a guess would swap the text under the reader.
  const isCoarse = useSyncExternalStore(subscribePointer, getCoarseSnapshot, getServerUnknown);
  const isApple = useSyncExternalStore(subscribeNever, getAppleSnapshot, getServerUnknown);

  const handleClick = useCallback(() => {
    if (onTrigger) {
      onTrigger();
      return;
    }
    window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT));
  }, [onTrigger]);

  if (isCoarse === null || isApple === null) {
    return null;
  }

  const caption = isCoarse ? label : `${isApple ? "⌘" : "^"}+𝙆`;

  return (
    <Box
      as="button"
      type="button"
      onClick={handleClick}
      aria-label="Open search"
      aria-keyshortcuts="Meta+K Control+K"
      css={{
        display: "inline",
        p: "0",
        color: "primary.500",
        font: "inherit",
        bg: "transparent",
        border: "none",
        cursor: "pointer",
        pointerEvents: "auto",
        // Undecorated until hovered, like the nav links; the bullet is outside, out of the underline.
        textDecoration: "none",
        animation: "fadeInUp 150ms ease-out",
        _motionReduce: { animation: "none" },
        _hover: { textDecoration: "underline" },
        _focusVisible: { outline: "2px solid", outlineColor: "primary.500", outlineOffset: "2px" },
        ...cssProp,
      }}
    >
      <ShimmeringText
        text={caption}
        repeat={false}
        startOnView={false}
        duration={1.2}
        delay={0.15}
        color={token.var("colors.primary.500")}
        shimmerColor={token.var("colors.primary.200")}
      />
    </Box>
  );
}

function subscribePointer(onStoreChange: () => void) {
  const media = window.matchMedia("(pointer: coarse)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function subscribeNever() {
  return () => {};
}

function getCoarseSnapshot(): boolean | null {
  return window.matchMedia("(pointer: coarse)").matches;
}

function getAppleSnapshot(): boolean | null {
  return /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
}

function getServerUnknown(): boolean | null {
  return null;
}
