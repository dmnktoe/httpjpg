"use client";

import { publicEnv } from "@httpjpg/env/public";
import { Box } from "@httpjpg/ui";
import { useEffect, useState, useSyncExternalStore } from "react";

import { useDockOpener } from "@/components/providers/dock-provider";

const HOME_TIMEZONE = "Europe/Berlin";

// Intl throws on an unknown zone and an unset one means the visitor's, so this always names the home zone.
function resolveTimezone(timezone: string | undefined): string {
  if (!timezone) {
    return HOME_TIMEZONE;
  }
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: timezone });
    return timezone;
  } catch {
    return HOME_TIMEZONE;
  }
}

const TIMEZONE = resolveTimezone(publicEnv.NEXT_PUBLIC_WEATHER_TIMEZONE);

function formatTime(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

function formatOffset(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    timeZoneName: "shortOffset",
  }).formatToParts(new Date());
  const name = parts.find((part) => part.type === "timeZoneName")?.value ?? "UTC";
  return name.replace("GMT", "UTC");
}

interface Weather {
  temperature: number;
  emoji: string;
  condition: string;
}

const clockListeners = new Set<() => void>();
let clockTime = "";
let clockOffset = "";
let clockTimer: ReturnType<typeof setInterval> | null = null;

function emitClock() {
  clockTime = formatTime();
  clockOffset = formatOffset();
  for (const listener of clockListeners) {
    listener();
  }
}

function subscribeClock(onStoreChange: () => void) {
  clockListeners.add(onStoreChange);
  if (clockTimer === null) {
    emitClock();
    clockTimer = setInterval(emitClock, 1000);
  }
  return () => {
    clockListeners.delete(onStoreChange);
    if (clockListeners.size === 0 && clockTimer !== null) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}

export function WeatherTime() {
  const time = useSyncExternalStore(
    subscribeClock,
    () => clockTime,
    () => null,
  );
  const offset = useSyncExternalStore(
    subscribeClock,
    () => clockOffset,
    () => "",
  );
  const [weather, setWeather] = useState<Weather | null>(null);
  const openWeather = useDockOpener("weather");

  useEffect(() => {
    const fetchCurrent = async () => {
      try {
        const response = await fetch("/api/weather");
        if (response.ok) {
          const data = await response.json();
          if (typeof data?.emoji === "string") {
            setWeather({
              temperature: data.temperature,
              emoji: data.emoji,
              condition: data.condition ?? "",
            });
          }
        }
      } catch (error) {
        console.error("Failed to fetch weather:", error);
      }
    };

    fetchCurrent();
  }, []);

  if (!time) {
    return null;
  }

  return (
    <Box
      css={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 2,
        minHeight: "5",
        opacity: 80,
        fontFamily: "mono",
        fontSize: "xs",
      }}
    >
      <Box as="span" css={{ opacity: 90, letterSpacing: "0.12em" }}>
        {time}
      </Box>
      <Box as="span" css={{ opacity: 50 }}>
        {offset}
      </Box>
      {weather && (
        <Box
          as={openWeather ? "button" : "span"}
          type={openWeather ? "button" : undefined}
          title={openWeather ? "Open the weather" : undefined}
          onClick={openWeather}
          css={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            padding: "0",
            color: "inherit",
            fontFamily: "mono",
            fontSize: "xs",
            bg: "transparent",
            border: "none",
            cursor: openWeather ? "pointer" : undefined,
          }}
        >
          <Box as="span" aria-hidden="true">
            {weather.emoji}
          </Box>
          {weather.condition && (
            <Box as="span" css={{ opacity: 70 }}>
              {weather.condition}
            </Box>
          )}
          <Box as="span" css={{ opacity: 50 }}>
            ·
          </Box>
          <Box as="span" css={{ opacity: 70 }}>
            {Math.round(weather.temperature)}°
          </Box>
        </Box>
      )}
    </Box>
  );
}
