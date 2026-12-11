import type { WeatherKind } from "@httpjpg/ui";

import { fetchWithTimeout, readJson } from "./http";

interface WeatherFetchResult {
  ok: true;
  temperature: number;
  code: number;
  emoji: string;
  condition: string;
  isDay: boolean;
}

export type WeatherResult = WeatherFetchResult | { ok: false; status: number; message: string };

export interface WeatherForecastDay {
  date: string;
  kind: WeatherKind;
  high: number;
  low: number;
}

interface WeatherForecastFetchResult {
  ok: true;
  temperature: number;
  kind: WeatherKind;
  condition: string;
  isDay: boolean;
  high?: number;
  low?: number;
  days: WeatherForecastDay[];
}

export type WeatherForecastResult =
  | WeatherForecastFetchResult
  | { ok: false; status: number; message: string };

interface OpenMeteoResponse {
  current?: { temperature_2m?: unknown; weather_code?: unknown; is_day?: unknown };
  daily?: unknown;
}

export const FORECAST_DAYS = 6;

export function weatherEmoji(code: number, isDay = true): string {
  if (code === 0) {
    return isDay ? "☀️" : "🌙";
  }
  if (code === 1) {
    return isDay ? "⛅" : "🌙";
  }
  if (code === 2) {
    return isDay ? "⛅" : "☁️";
  }
  if (code === 3) {
    return "☁️";
  }
  if (code === 45 || code === 48) {
    return "🌫️";
  }
  if (code >= 51 && code <= 57) {
    return isDay ? "🌦️" : "🌧️";
  }
  if (code >= 61 && code <= 67) {
    return "🌧️";
  }
  if (code >= 71 && code <= 77) {
    return "🌨️";
  }
  if (code >= 80 && code <= 82) {
    return "🌧️";
  }
  if (code === 85 || code === 86) {
    return "🌨️";
  }
  if (code >= 95) {
    return "⛈️";
  }
  return "🌡️";
}

export function weatherCondition(code: number): string {
  if (code === 0) {
    return "clear";
  }
  if (code === 1) {
    return "mainly clear";
  }
  if (code === 2) {
    return "partly cloudy";
  }
  if (code === 3) {
    return "overcast";
  }
  if (code === 45 || code === 48) {
    return "fog";
  }
  if (code >= 51 && code <= 57) {
    return "drizzle";
  }
  if (code >= 61 && code <= 67) {
    return "rain";
  }
  if (code >= 71 && code <= 77) {
    return "snow";
  }
  if (code >= 80 && code <= 82) {
    return "rain showers";
  }
  if (code === 85 || code === 86) {
    return "snow showers";
  }
  if (code >= 95) {
    return "thunderstorm";
  }
  return "unknown";
}

export function weatherKind(code: number): WeatherKind {
  if (code === 0) {
    return "clear";
  }
  if (code === 1 || code === 2) {
    return "partly";
  }
  if (code === 45 || code === 48) {
    return "fog";
  }
  if (code >= 51 && code <= 57) {
    return "drizzle";
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return "rain";
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return "snow";
  }
  if (code >= 95) {
    return "storm";
  }
  return "cloudy";
}

export async function fetchWeather(latitude: number, longitude: number): Promise<WeatherResult> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,is_day`;

  const result = await fetchWithTimeout(url, { label: "Weather" });
  if (!result.ok) {
    return result;
  }

  const body = await readJson<OpenMeteoResponse | null>(result.response, "weather");
  if (!body.ok) {
    return body;
  }
  const data = body.data;
  const code = Number(data?.current?.weather_code);
  const temperature = Number(data?.current?.temperature_2m);
  if (Number.isNaN(code) || Number.isNaN(temperature)) {
    return { ok: false, status: 502, message: "Malformed weather response." };
  }

  // Open-Meteo sends `is_day` as 1 or 0; a missing field counts as day, so a partial payload shows no moon.
  const isDay = Number(data?.current?.is_day) !== 0;

  return {
    ok: true,
    temperature,
    code,
    emoji: weatherEmoji(code, isDay),
    condition: weatherCondition(code),
    isDay,
  };
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number,
): Promise<WeatherForecastResult> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=${FORECAST_DAYS + 1}`;

  const result = await fetchWithTimeout(url, { label: "Weather" });
  if (!result.ok) {
    return result;
  }

  const body = await readJson<OpenMeteoResponse | null>(result.response, "weather");
  if (!body.ok) {
    return body;
  }
  const data = body.data;
  const code = Number(data?.current?.weather_code);
  const temperature = Number(data?.current?.temperature_2m);
  if (Number.isNaN(code) || Number.isNaN(temperature)) {
    return { ok: false, status: 502, message: "Malformed weather response." };
  }

  const [today, ...days] = forecastDays(data?.daily);

  return {
    ok: true,
    temperature,
    kind: weatherKind(code),
    condition: weatherCondition(code),
    isDay: Number(data?.current?.is_day) !== 0,
    high: today?.high,
    low: today?.low,
    days: days.filter((day) => day !== null).slice(0, FORECAST_DAYS),
  };
}

function forecastDays(daily: unknown): (WeatherForecastDay | null)[] {
  const table = (daily ?? {}) as Record<string, unknown>;
  const dates = Array.isArray(table.time) ? table.time : [];
  const column = (name: string): unknown[] => (Array.isArray(table[name]) ? table[name] : []);
  const codes = column("weather_code");
  const highs = column("temperature_2m_max");
  const lows = column("temperature_2m_min");

  return dates.map((date, index) => {
    const code = codes[index];
    const high = highs[index];
    const low = lows[index];
    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !isFiniteNumber(code) ||
      !isFiniteNumber(high) ||
      !isFiniteNumber(low)
    ) {
      return null;
    }
    return { date, kind: weatherKind(code), high, low };
  });
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}
