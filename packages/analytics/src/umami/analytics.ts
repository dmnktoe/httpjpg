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
