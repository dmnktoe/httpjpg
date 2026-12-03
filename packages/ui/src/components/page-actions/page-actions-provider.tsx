"use client";

import { type ReactNode, useEffect, useState } from "react";

import type { PageActionsProps } from "./page-actions";
import { PageActionsBar } from "./page-actions-bar";
import { PageActionsContext } from "./page-actions-context";

export interface PagePreview {
  href: string;
  accentColor?: string | null;
  image?: string | null;
}

export interface PageActionsProviderProps {
  children?: ReactNode;
  /** Draft tools also show whenever the page publishes an `editHref`. */
  draft?: boolean;
  /** Inside the Storyblok Visual Editor iframe. */
  inEditor?: boolean;
  previewInDock?: boolean;
  onPreviewChange?: (preview: PagePreview | null) => void;
}

/** Owns the page's one `FloatingActionBar`; mount once in the root layout. */
export function PageActionsProvider({
  children,
  draft = false,
  inEditor = false,
  previewInDock = false,
  onPreviewChange,
}: PageActionsProviderProps) {
  const [slot, setSlot] = useState<PageActionsProps | null>(null);
  const href = slot?.href;
  const accentColor = slot?.accentColor;
  const image = slot?.image;

  useEffect(() => {
    onPreviewChange?.(href ? { href, accentColor, image } : null);
  }, [onPreviewChange, href, accentColor, image]);

  return (
    <PageActionsContext.Provider value={setSlot}>
      {children}
      <PageActionsBar {...slot} draft={draft} inEditor={inEditor} previewInDock={previewInDock} />
    </PageActionsContext.Provider>
  );
}
