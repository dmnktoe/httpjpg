"use client";

import { useSyncExternalStore } from "react";

export interface VisitFlag {
  subscribe: (listener: () => void) => () => void;
  read: () => boolean;
  readInitial: () => boolean;
  write: (value: boolean) => void;
}

export function createVisitFlag(key: string, initial = false): VisitFlag {
  const listeners = new Set<() => void>();
  let inMemory = initial;
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read() {
      try {
        const stored = window.sessionStorage.getItem(key);
        return stored === null ? initial : stored === "1";
      } catch {
        return inMemory;
      }
    },
    readInitial() {
      return initial;
    },
    write(value) {
      inMemory = value;
      try {
        if (value === initial) {
          window.sessionStorage.removeItem(key);
        } else {
          window.sessionStorage.setItem(key, value ? "1" : "0");
        }
      } catch {}
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

export function useVisitFlag(flag: VisitFlag): boolean {
  return useSyncExternalStore(flag.subscribe, flag.read, flag.readInitial);
}
