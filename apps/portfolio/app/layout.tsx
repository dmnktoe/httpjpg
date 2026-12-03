import "@httpjpg/tokens/dist/tokens.css";
import "@httpjpg/ui/styles.css";
import "@/lib/storyblok";
import { env } from "@httpjpg/env";
import {
  ASCII_DIVIDER_WAVE,
  AsciiArt,
  Box,
  Footer,
  ImagePreview,
  FeedAuthorProvider,
  LazyMotionProvider,
  parseWorkAccent,
  Userbars,
  pageScaleCssVars,
  workAccentCssVars,
} from "@httpjpg/ui";
import type { Metadata } from "next";
import { draftMode, headers } from "next/headers";
import type { CSSProperties, PropsWithChildren } from "react";

import { ConsentGate } from "@/components/providers/consent-gate";
import { ConsentProvider } from "@/components/providers/consent-provider";
import { DockProvider } from "@/components/providers/dock-provider";
import { DockedPageActionsProvider } from "@/components/providers/docked-page-actions-provider";
import { StoryblokProvider } from "@/components/providers/storyblok-provider";
import { TrackedHeader } from "@/components/providers/tracked-header";
import {
  TrackedAudioPlayerProvider,
  TrackedLightboxProvider,
} from "@/components/providers/tracked-media-providers";
import { UmamiAnalytics } from "@/components/providers/umami-analytics";
import { ConsoleBanner } from "@/components/ui/console-banner";
import { CustomCursorWrapper } from "@/components/ui/custom-cursor-wrapper";
import { NostalgiaSlideshow } from "@/components/ui/nostalgia-slideshow";
import { ScrollToTop } from "@/components/ui/scroll-to-top";
import { ActivityMonitorWidget } from "@/components/widgets/activity-monitor-widget";
import { AskWidget } from "@/components/widgets/ask-widget";
import { BuddyListWidget } from "@/components/widgets/buddy-list-widget";
import { BuildBadge } from "@/components/widgets/build-badge";
import { CalendarWidget } from "@/components/widgets/calendar-widget";
import { CloudflareStatus } from "@/components/widgets/cloudflare-status";
import { DockPet } from "@/components/widgets/dock-pet";
import { FeedPanelWidget } from "@/components/widgets/feed-panel-widget";
import { FooterStatus } from "@/components/widgets/footer-status";
import { NowPlayingWidget } from "@/components/widgets/now-playing-widget";
import { PSNCard } from "@/components/widgets/psn-card";
import { RecordCrateWidget } from "@/components/widgets/record-crate-widget";
import { SchalkeMatchdayWidget } from "@/components/widgets/schalke-matchday-widget";
import { TerminalWidget } from "@/components/widgets/terminal-widget";
import { VideoStoreWidget } from "@/components/widgets/video-store-widget";
import { VisitorsCounter } from "@/components/widgets/visitors-counter";
import { WeatherDashboardWidget } from "@/components/widgets/weather-dashboard-widget";
import { WeatherTime } from "@/components/widgets/weather-time-widget";
import { WebVitalsBadge } from "@/components/widgets/web-vitals-badge";
import { calendarEntries } from "@/lib/calendar/entries";
import { toFeedPanelItems } from "@/lib/feed/panel";
import { isStoryblokEditor } from "@/lib/is-storyblok-editor";
import { htmlLangForPath } from "@/lib/locale";
import { getPageAccent, getPageLocale, getPageScale, getPageTheme } from "@/lib/page-theme";
import {
  getAuthor,
  getFooterConfig,
  getNavigation,
  getSeoDefaults,
  getSiteConfig,
  getSocialProfiles,
} from "@/lib/queries/config";
import { getFeedPage, getRecentPosts } from "@/lib/queries/feed";
import { getLastUpdated } from "@/lib/queries/last-updated";
import { getFeatureFlags, getInterfaceConfig, getWidgetConfig } from "@/lib/queries/widgets";
import { getRecentWork } from "@/lib/queries/work";
import { generateSiteGraph, JsonLd } from "@/lib/schema-org";
import { feedAlternates, titleTemplate } from "@/lib/seo";
import { toTerminalFs } from "@/lib/terminal/fs";

import "./globals.css";

function formatVersion(raw: string): string {
  if (/^v?\d+\.\d+\.\d+/.test(raw)) {
    return raw.startsWith("v") ? raw : `v${raw}`;
  }
  return `v${raw.slice(0, 7)}`;
}

function formatLastUpdated(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/** Blocking: `<html data-theme lang>` depends on the request path. */
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoDefaults();
  const site = await getSiteConfig();
  const flags = await getFeatureFlags();
  return {
    title: {
      absolute: seo.title || site.name || "",
      default: seo.title || site.name || "",
      template: titleTemplate(site.name),
    },
    description: seo.description,
    metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
    alternates: feedAlternates(flags.rssFeedEnabled),
    openGraph: {
      type: "website",
      locale: site.locale,
      siteName: site.name,
    },
    twitter: {
      card: "summary_large_image",
      ...(site.xHandle ? { creator: site.xHandle } : {}),
    },
  };
}

export default async function RootLayout({ children }: PropsWithChildren) {
  const [theme, pageAccent, pageScale, pageLocale, draft] = await Promise.all([
    getPageTheme(),
    getPageAccent(),
    getPageScale(),
    getPageLocale(),
    draftMode(),
  ]);
  const workAccent = parseWorkAccent(pageAccent);
  const workAccentStyle = workAccentCssVars(workAccent, theme === "dark") as
    | CSSProperties
    | undefined;
  const rootStyle = { ...workAccentStyle, ...pageScaleCssVars(pageScale) } as CSSProperties;
  const inStoryblokEditor = await isStoryblokEditor();
  const navigation = await getNavigation();
  const footerConfig = await getFooterConfig();
  const widgetConfig = await getWidgetConfig();
  const interfaceConfig = await getInterfaceConfig();
  const site = await getSiteConfig();
  const author = await getAuthor();
  const feedAuthor = author ? { name: author.name, avatarSrc: author.avatar } : null;
  const socialProfiles = await getSocialProfiles();
  const flags = await getFeatureFlags();
  const seo = await getSeoDefaults();
  const siteGraph = generateSiteGraph({
    baseUrl: env.NEXT_PUBLIC_APP_URL,
    name: site.name,
    description: seo.description,
    inLanguage: site.language,
    author: author
      ? { name: author.name, url: author.url, image: author.avatar, sameAs: socialProfiles }
      : null,
  });
  const { projectsWork, websitesWork } = await getRecentWork();
  const feedPanelItems = widgetConfig.feedPanelEnabled
    ? toFeedPanelItems((await getFeedPage(1)).posts)
    : [];
  const calendar = widgetConfig.calendarEnabled
    ? calendarEntries([...projectsWork, ...websitesWork], await getRecentPosts())
    : [];
  const lastUpdated = flags.lastUpdatedBadgeEnabled ? await getLastUpdated() : undefined;

  const rawVersion = env.NEXT_PUBLIC_APP_VERSION;
  const version = rawVersion ? formatVersion(rawVersion) : undefined;
  const pathname = (await headers()).get("x-pathname") ?? "/";
  const htmlLang = htmlLangForPath(pathname, pageLocale?.split("_")[0] ?? site.htmlLang);

  return (
    <html
      lang={htmlLang}
      data-theme={theme}
      data-work-accent={workAccent?.hex}
      data-page-scale={pageScale ? "" : undefined}
      style={rootStyle}
    >
      <body style={{ margin: 0, padding: 0 }}>
        {siteGraph && <JsonLd data={siteGraph} />}
        <ConsoleBanner repositoryUrl={site.repositoryUrl} />
        {!inStoryblokEditor && <ConsentProvider />}
        <ScrollToTop />
        <TrackedAudioPlayerProvider>
          <LazyMotionProvider>
            <DockProvider>
              <StoryblokProvider>
                <CustomCursorWrapper
                  cursorEnabled={interfaceConfig.customCursorEnabled}
                  trailEnabled={interfaceConfig.mouseTrailEnabled}
                />
                <ImagePreview />
                {widgetConfig.nostalgiaSlideshowEnabled && <NostalgiaSlideshow />}
                {widgetConfig.spotifyEnabled && <NowPlayingWidget />}
                {widgetConfig.psnEnabled && <PSNCard username={widgetConfig.psnUsername} />}
                {widgetConfig.calendarEnabled && <CalendarWidget entries={calendar} />}
                {widgetConfig.buddyListEnabled && <BuddyListWidget />}
                {widgetConfig.schalkeMatchdayEnabled && <SchalkeMatchdayWidget />}
                {widgetConfig.recordCrateEnabled && <RecordCrateWidget />}
                {widgetConfig.videoStoreEnabled && <VideoStoreWidget />}
                {widgetConfig.weatherDashboardEnabled && <WeatherDashboardWidget />}
                {widgetConfig.terminalEnabled && (
                  <TerminalWidget
                    fs={toTerminalFs(projectsWork, websitesWork, navigation)}
                    version={version}
                    askEnabled={widgetConfig.askEnabled && Boolean(env.GROQ_API_KEY)}
                  />
                )}
                {widgetConfig.dockPetEnabled && <DockPet />}
                {widgetConfig.activityMonitorEnabled && <ActivityMonitorWidget />}
                {widgetConfig.askEnabled && <AskWidget askEnabled={Boolean(env.GROQ_API_KEY)} />}
                <TrackedHeader
                  nav={navigation}
                  projectsWork={projectsWork}
                  websitesWork={websitesWork}
                  showSearch={widgetConfig.askEnabled}
                  showScrollVeil={interfaceConfig.headerScrollVeilEnabled}
                />
                <DockedPageActionsProvider draft={draft.isEnabled} inEditor={inStoryblokEditor}>
                  <TrackedLightboxProvider>
                    <Box
                      as="main"
                      css={{ w: "full", minH: "100dvh", color: "pageFg", bg: "pageBg" }}
                    >
                      <FeedAuthorProvider author={feedAuthor}>{children}</FeedAuthorProvider>
                    </Box>
                  </TrackedLightboxProvider>
                </DockedPageActionsProvider>
                {feedPanelItems.length > 0 && <FeedPanelWidget items={feedPanelItems} />}
                <Footer
                  backgroundImage={footerConfig.backgroundImage}
                  footerLinks={footerConfig.footerLinks}
                  copyrightText={footerConfig.copyrightText}
                  showCookieSettings
                  cookiePolicyHref="/cookie-policy"
                  showVersion={Boolean(lastUpdated || version)}
                  version={version}
                  versionHref={
                    version && site.repositoryUrl
                      ? `${site.repositoryUrl}/releases/tag/${version}`
                      : undefined
                  }
                  lastUpdated={
                    lastUpdated ? `last updated ${formatLastUpdated(lastUpdated)}` : undefined
                  }
                  widgets={
                    <Box
                      css={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "0",
                        w: "full",
                      }}
                    >
                      <FooterStatus
                        discordEnabled={widgetConfig.discordEnabled}
                        letterboxdEnabled={widgetConfig.letterboxdEnabled}
                        discogsEnabled={widgetConfig.discogsEnabled}
                        listenbrainzEnabled={widgetConfig.listenbrainzEnabled}
                        steamEnabled={widgetConfig.steamEnabled}
                        youtubeEnabled={widgetConfig.youtubeEnabled}
                        githubEnabled={widgetConfig.githubEnabled}
                        redditEnabled={widgetConfig.redditEnabled}
                        xEnabled={widgetConfig.xEnabled}
                        schalkeEnabled={widgetConfig.schalkeEnabled}
                        wakatimeEnabled={widgetConfig.wakatimeEnabled}
                        trophiesEnabled={widgetConfig.psnTrophyEnabled}
                      />
                      <WeatherTime />
                      {flags.webVitalsBadgeEnabled && <WebVitalsBadge />}
                      {flags.buildBadgeEnabled && (
                        <BuildBadge
                          repositoryUrl={site.repositoryUrl}
                          version={version}
                          buildTime={env.NEXT_PUBLIC_BUILD_TIME}
                          commitSha={env.NEXT_PUBLIC_COMMIT_SHA}
                        />
                      )}
                      {flags.visitorsCounterEnabled && <VisitorsCounter />}
                      <CloudflareStatus />
                      <AsciiArt
                        label="signoff"
                        css={{ my: "5", opacity: 0.3, fontSize: "xs", letterSpacing: "0.2em" }}
                      >
                        {ASCII_DIVIDER_WAVE}
                      </AsciiArt>
                    </Box>
                  }
                  userbars={
                    footerConfig.userbars.length > 0 ? (
                      <Userbars items={footerConfig.userbars} />
                    ) : undefined
                  }
                />
              </StoryblokProvider>
            </DockProvider>
          </LazyMotionProvider>
        </TrackedAudioPlayerProvider>

        {env.NEXT_PUBLIC_UMAMI_ID && (
          <ConsentGate category="analytics">
            <UmamiAnalytics websiteId={env.NEXT_PUBLIC_UMAMI_ID} src={env.NEXT_PUBLIC_UMAMI_SRC} />
          </ConsentGate>
        )}
      </body>
    </html>
  );
}
