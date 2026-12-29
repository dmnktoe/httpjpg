"use client";

import {
  Lightbox,
  type LightboxEntry,
  useLightbox,
  useLightboxEntry,
  useLightboxGallery,
} from "@httpjpg/ui";
import type { ReactNode } from "react";

export interface BlokLightbox {
  openEntry: (id: string) => void;
  lightbox: ReactNode;
}

/** Joins the page's gallery, or brings its own lightbox where there is none. */
export function useBlokLightbox(entries: LightboxEntry[]): BlokLightbox {
  const gallery = useLightboxGallery();
  const viewer = useLightbox();

  const openEntry = (id: string) => {
    const position = entries.findIndex((entry) => entry.id === id);
    if (position < 0) {
      return;
    }
    if (gallery) {
      gallery.openAt(id);
      return;
    }
    viewer.openAt(position);
  };

  const lightbox = (
    <>
      {entries.map((entry) => (
        <GalleryEntry key={entry.id} entry={entry} />
      ))}
      {!gallery && entries.length > 0 && (
        <Lightbox
          open={viewer.open}
          items={entries}
          index={viewer.index}
          onClose={viewer.close}
          onIndexChange={viewer.setIndex}
        />
      )}
    </>
  );

  return { openEntry, lightbox };
}

function GalleryEntry({ entry }: { entry: LightboxEntry }) {
  useLightboxEntry(entry);
  return null;
}
