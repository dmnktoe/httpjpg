"use client";

import { useContext, useEffect } from "react";

import { PageActionsBar } from "./page-actions-bar";
import { PageActionsContext } from "./page-actions-context";

export interface PageActionsProps {
  href?: string | null;
  /** Visual Editor deep-link; only draft content carries one. */
  editHref?: string | null;
  /** Tints only the live-URL pill. */
  accentColor?: string | null;
  image?: string | null;
}

/** Publishes to `PageActionsProvider`; without one (Storybook, tests) it renders the bar itself. */
export function PageActions({
  href = null,
  editHref = null,
  accentColor = null,
  image = null,
}: PageActionsProps) {
  const setSlot = useContext(PageActionsContext);

  useEffect(() => {
    if (!setSlot) {
      return;
    }
    const slot = { href, editHref, accentColor, image };
    setSlot(slot);
    return () => setSlot((current) => (current === slot ? null : current));
  }, [setSlot, href, editHref, accentColor, image]);

  if (setSlot) {
    return null;
  }
  return <PageActionsBar href={href} editHref={editHref} accentColor={accentColor} />;
}
