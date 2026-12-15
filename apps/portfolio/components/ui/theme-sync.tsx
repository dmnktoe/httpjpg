"use client";

import { applyPageScale, applyWorkAccent, type PageScale } from "@httpjpg/ui";
import { useEffect, useLayoutEffect } from "react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface ThemeSyncProps {
  theme: "light" | "dark";
  accent?: string | null;
  scale?: PageScale | null;
}

export function ThemeSync({ theme, accent, scale }: ThemeSyncProps) {
  const desktop = scale?.desktop;
  const tablet = scale?.tablet;
  const mobile = scale?.mobile;

  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    applyWorkAccent(root, accent, theme === "dark");
    const scale = desktop && tablet && mobile ? { desktop, tablet, mobile } : null;
    applyPageScale(root, scale);
    if (!scale) {
      return;
    }
    return () => applyPageScale(root, null);
  }, [theme, accent, desktop, tablet, mobile]);
  return null;
}
