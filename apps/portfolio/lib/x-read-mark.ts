"use client";

import { useSyncExternalStore } from "react";

export const X_READ_KEY = "httpjpg.x-read";

const listeners = new Set<() => void>();
let inMemory: string | null = null;

export function useXReadMark(): string | null {
  return useSyncExternalStore(subscribe, readXReadMark, () => null);
}

export function readXReadMark(): string | null {
  try {
    return window.localStorage.getItem(X_READ_KEY);
  } catch {
    return inMemory;
  }
}

export function markXRead(createdAt: string): void {
  if (!isNewer(createdAt, readXReadMark())) {
    return;
  }
  inMemory = createdAt;
  try {
    window.localStorage.setItem(X_READ_KEY, createdAt);
  } catch {}
  for (const listener of listeners) {
    listener();
  }
}

export function isUnread(createdAt: string | null, mark: string | null): boolean {
  return createdAt !== null && isNewer(createdAt, mark);
}

export function newestPostTime(posts: readonly { createdAt: string | null }[]): string | null {
  let newest: string | null = null;
  for (const post of posts) {
    if (post.createdAt && isNewer(post.createdAt, newest)) {
      newest = post.createdAt;
    }
  }
  return newest;
}

function isNewer(createdAt: string, mark: string | null): boolean {
  const time = Date.parse(createdAt);
  if (Number.isNaN(time)) {
    return false;
  }
  const markTime = mark === null ? Number.NaN : Date.parse(mark);
  return Number.isNaN(markTime) || time > markTime;
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}
