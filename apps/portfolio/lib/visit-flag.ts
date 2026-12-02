"use client";

import { useSyncExternalStore } from "react";

/** A yes/no that lasts for the visit: across client navigations and reloads, not new tabs. */
export interface VisitFlag {
  subscribe: (listener: () => void) => () => void;
  read: () => boolean;
  write: (value: boolean) => void;
}

/** Kept in `sessionStorage`, or in memory where storage is refused. */
export function createVisitFlag(key: string): VisitFlag {
  const listeners = new Set<() => void>();
  let inMemory = false;
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read() {
      try {
        return window.sessionStorage.getItem(key) === "1";
      } catch {
        return inMemory;
      }
    },
    write(value) {
      inMemory = value;
      try {
        if (value) {
          window.sessionStorage.setItem(key, "1");
        } else {
          window.sessionStorage.removeItem(key);
        }
      } catch {
        // Quota or private-mode failures fall back to `inMemory`.
      }
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

/** The server and the hydration pass read every flag as unset. */
export function useVisitFlag(flag: VisitFlag): boolean {
  return useSyncExternalStore(flag.subscribe, flag.read, readServerFlag);
}

function readServerFlag(): boolean {
  return false;
}
