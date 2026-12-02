"use client";

import { useSyncExternalStore } from "react";

export interface VisitFlag {
  subscribe: (listener: () => void) => () => void;
  read: () => boolean;
  write: (value: boolean) => void;
}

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
      } catch {}
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

export function useVisitFlag(flag: VisitFlag): boolean {
  return useSyncExternalStore(flag.subscribe, flag.read, readServerFlag);
}

function readServerFlag(): boolean {
  return false;
}
