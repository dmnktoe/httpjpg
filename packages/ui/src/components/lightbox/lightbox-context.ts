"use client";

import { createContext, useContext, useEffect } from "react";

import type { LightboxItem } from "./lightbox";

export interface LightboxEntry extends LightboxItem {
  id: string;
}

export interface LightboxGalleryValue {
  openAt: (id: string) => void;
  registerItem: (item: LightboxEntry) => () => void;
}

export const LightboxGalleryContext = createContext<LightboxGalleryValue | null>(null);

export function useLightboxGallery(): LightboxGalleryValue | null {
  return useContext(LightboxGalleryContext);
}

export function useLightboxEntry(item: LightboxEntry | null): void {
  const registerItem = useLightboxGallery()?.registerItem;
  const serialized = item?.id && item.src ? JSON.stringify(item) : "";

  useEffect(() => {
    if (!registerItem || !serialized) {
      return;
    }
    return registerItem(JSON.parse(serialized) as LightboxEntry);
  }, [registerItem, serialized]);
}
