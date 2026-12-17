"use client";

import { CookieBanner } from "@httpjpg/consent";
import { useSyncExternalStore } from "react";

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
