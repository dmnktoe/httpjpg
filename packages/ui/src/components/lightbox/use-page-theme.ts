"use client";

import { useSyncExternalStore } from "react";

export type PageTheme = "light" | "dark";

const THEME_MIRROR_ATTRIBUTE = "data-theme-mirror";

const THEME_HOST_SELECTOR = `[data-theme]:not([${THEME_MIRROR_ATTRIBUTE}])`;

/** Reads `data-theme` (on `<html>`, or a Storybook decorator) for portals to restate. */
export function usePageTheme(override?: PageTheme): PageTheme {
  const observed = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerTheme);
  return override ?? observed;
}

function subscribeTheme(onStoreChange: () => void) {
  const observer = new MutationObserver((records) => {
    if (records.some((record) => !isThemeMirror(record.target))) {
      onStoreChange();
    }
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
    subtree: true,
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): PageTheme {
  const host = document.querySelector(THEME_HOST_SELECTOR);
  return host?.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function isThemeMirror(node: Node): boolean {
  return node instanceof Element && node.hasAttribute(THEME_MIRROR_ATTRIBUTE);
}

function getServerTheme(): PageTheme {
  return "light";
}
