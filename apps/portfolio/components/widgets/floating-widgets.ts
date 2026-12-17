"use client";

import { floatingOnly } from "@/lib/floating-only";
import { FLOATING_QUERY, NOW_PLAYING_QUERY } from "@/lib/floating-query";

export const LazyNostalgiaSlideshow = floatingOnly(
  FLOATING_QUERY,
  () => import("@/components/ui/nostalgia-slideshow").then((module) => module.NostalgiaSlideshow),
  "LazyNostalgiaSlideshow",
);

export const LazyNowPlayingWidget = floatingOnly(
  NOW_PLAYING_QUERY,
  () => import("./now-playing-widget").then((module) => module.NowPlayingWidget),
  "LazyNowPlayingWidget",
);

export const LazyPSNCard = floatingOnly(
  FLOATING_QUERY,
  () => import("./psn-card").then((module) => module.PSNCard),
  "LazyPSNCard",
);

export const LazyCalendarWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./calendar-widget").then((module) => module.CalendarWidget),
  "LazyCalendarWidget",
);

export const LazyBuddyListWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./buddy-list-widget").then((module) => module.BuddyListWidget),
  "LazyBuddyListWidget",
);

export const LazyRecordCrateWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./record-crate-widget").then((module) => module.RecordCrateWidget),
  "LazyRecordCrateWidget",
);

export const LazyJukeboxWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./jukebox-widget").then((module) => module.JukeboxWidget),
  "LazyJukeboxWidget",
);

export const LazyVideoStoreWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./video-store-widget").then((module) => module.VideoStoreWidget),
  "LazyVideoStoreWidget",
);

export const LazyWeatherDashboardWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./weather-dashboard-widget").then((module) => module.WeatherDashboardWidget),
  "LazyWeatherDashboardWidget",
);

export const LazyActivityMonitorWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./activity-monitor-widget").then((module) => module.ActivityMonitorWidget),
  "LazyActivityMonitorWidget",
);

export const LazyXClientWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./x-client-widget").then((module) => module.XClientWidget),
  "LazyXClientWidget",
);

export const LazyFeedPanelWidget = floatingOnly(
  FLOATING_QUERY,
  () => import("./feed-panel-widget").then((module) => module.FeedPanelWidget),
  "LazyFeedPanelWidget",
);
