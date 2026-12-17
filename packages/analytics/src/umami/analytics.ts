import { publicEnv } from "@httpjpg/env/public";

import "./types";

export interface UmamiEventData {
  [key: string]: string | number | boolean | null | undefined;
}

function isUmamiAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.umami !== "undefined" &&
    !!publicEnv.NEXT_PUBLIC_UMAMI_ID
  );
}

export function trackUmamiEvent(eventName: string, data?: UmamiEventData): void {
  if (!isUmamiAvailable()) {
    return;
  }

  try {
    window.umami!.track(eventName, data ?? {});
  } catch (error) {
    console.warn("Failed to track Umami event", error);
  }
}

const UMAMI_DISABLED_KEY = "umami.disabled";
const UMAMI_DISABLED_BY_CONSENT = "consent";

export function setUmamiDisabled(disabled: boolean): void {
  try {
    const current = window.localStorage.getItem(UMAMI_DISABLED_KEY);
    if (disabled && current === null) {
      window.localStorage.setItem(UMAMI_DISABLED_KEY, UMAMI_DISABLED_BY_CONSENT);
    } else if (!disabled && current === UMAMI_DISABLED_BY_CONSENT) {
      window.localStorage.removeItem(UMAMI_DISABLED_KEY);
    }
  } catch {}
}
