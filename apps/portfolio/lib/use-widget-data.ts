"use client";

import { useEffect, useState } from "react";

export interface UseWidgetDataOptions {
  /** Omitted, fetch once on mount; polling pauses while the tab is hidden. */
  pollMs?: number;
  enabled?: boolean;
}

export interface WidgetData<T> {
  data: T | null;
  /** Settled, successfully or not, so a widget whose endpoint is off (501) can collapse. */
  loaded: boolean;
}

export function useWidgetData<T>(
  url: string,
  { pollMs, enabled = true }: UseWidgetDataOptions = {},
): WidgetData<T> {
  const [data, setData] = useState<T | null>(null);
  const [fetched, setFetched] = useState(false);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      if (pollMs === undefined || controller.signal.aborted) {
        return;
      }
      timer = setTimeout(run, pollMs);
    };

    async function run() {
      // Hidden tab: skip this round trip; the visibility listener catches a quick return.
      if (document.visibilityState === "hidden") {
        schedule();
        return;
      }

      try {
        const response = await fetch(url, { signal: controller.signal });
        if (response.ok) {
          setData((await response.json()) as T);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        console.error(`Failed to fetch ${url}:`, error);
      }

      if (!controller.signal.aborted) {
        setFetched(true);
        schedule();
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && pollMs !== undefined) {
        clearTimeout(timer);
        run();
      }
    };

    run();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [url, enabled, pollMs]);

  return { data, loaded: !enabled || fetched };
}
