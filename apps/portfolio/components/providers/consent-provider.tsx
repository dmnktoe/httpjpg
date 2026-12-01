"use client";

import { CookieBanner } from "@httpjpg/consent";
import { useSyncExternalStore } from "react";

/** Hidden in iframes: the Visual Editor reloads without `_storyblok*`, past the layout's gate. */
export function ConsentProvider() {
  const showBanner = useSyncExternalStore(subscribeNever, getIsTopWindow, getServerFalse);

  if (!showBanner) {
    return null;
  }

  return <CookieBanner />;
}

function subscribeNever() {
  return () => {};
}

function getIsTopWindow() {
  return window.self === window.top;
}

function getServerFalse() {
  return false;
}
