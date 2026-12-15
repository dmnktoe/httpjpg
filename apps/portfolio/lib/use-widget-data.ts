"use client";

import { useEffect, useState } from "react";

export interface UseWidgetDataOptions {
  pollMs?: number;
  enabled?: boolean;
}

export interface WidgetData<T> {
  data: T | null;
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
    let isRunning = false;
    let hasRun = false;

    const schedule = () => {
      if (pollMs === undefined || controller.signal.aborted) {
        return;
      }
      timer = setTimeout(run, pollMs);
    };

    async function run() {
      if (document.visibilityState === "hidden") {
        schedule();
        return;
      }

      isRunning = true;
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
      } finally {
        isRunning = false;
      }

      hasRun = true;
      if (!controller.signal.aborted) {
        setFetched(true);
        schedule();
      }
    }

    const handleVisibilityChange = () => {
      // A running request schedules the next one itself; a second run would start a second loop.
      if (
        document.visibilityState === "visible" &&
        !isRunning &&
        (pollMs !== undefined || !hasRun)
      ) {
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
