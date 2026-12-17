import { env } from "@httpjpg/env";
import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { readStory } from "@httpjpg/storyblok-next";
import { StoryblokBlock } from "@httpjpg/storyblok-ui";
import { imagePreset, STORYBLOK_RELATIONS } from "@httpjpg/storyblok-utils";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound, unstable_rethrow } from "next/navigation";

import { StoryblokLive } from "@/components/providers/storyblok-live";
import { LocaleSync } from "@/components/ui/locale-sync";
import { ThemeSync } from "@/components/ui/theme-sync";
import { DEFAULT_LOCALE, pageHtmlLang } from "@/lib/locale";
import { getSeoDefaults, getSiteConfig, type SiteConfig } from "@/lib/queries/config";
import { getSearchIndex } from "@/lib/queries/search-index";
import { getFeatureFlags } from "@/lib/queries/widgets";
import { generateCollectionPageSchema, JsonLd, schemaIds, toGraph } from "@/lib/schema-org";
import { feedAlternates } from "@/lib/seo";
import { plainTitle } from "@/lib/seo-text";
import { isVisualEditorRequest } from "@/lib/storyblok-preview";
import { STORYBLOK_SLUGS } from "@/lib/storyblok-slugs";

// Draft reads have to wait for request time, so the page blocks like the root layout.
export const instant = false;

const MAX_LISTED_WORK = 30;
const RELATIONS = [STORYBLOK_RELATIONS.WORK_LIST];

export async function generateMetadata(): Promise<Metadata> {
  const [flags, site, seo] = await Promise.all([
    getFeatureFlags(),
    getSiteConfig(),
    getSeoDefaults(),
  ]);
  const ogImage = `/api/og/${STORYBLOK_SLUGS.HOME}`;
  const alt = seo.title || site.name;
  return {
    alternates: { canonical: "/", ...feedAlternates(flags.rssFeedEnabled) },
    // Next replaces `openGraph` per segment, so the layout's fields are restated here.
    openGraph: {
      type: "website",
      locale: site.locale,
      siteName: site.name,
      url: "/",
      images: [{ url: ogImage, width: 1200, height: 630, ...(alt ? { alt } : {}) }],
    },
    twitter: {
      card: "summary_large_image",
      ...(site.xHandle ? { creator: site.xHandle } : {}),
      images: [ogImage],
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const search = await searchParams;
  const { isEnabled } = await draftMode();

  const isVisualEditor = await isVisualEditorRequest(search, isEnabled);
  const isDraft = isEnabled || isVisualEditor;

  const story = await readStory(STORYBLOK_SLUGS.HOME, { draft: isDraft, relations: RELATIONS });

  if (!story) {
    return notFound();
  }

  const site = await getSiteConfig();
  const htmlLang = pageHtmlLang(DEFAULT_LOCALE, STORYBLOK_SLUGS.HOME, story.content, site.htmlLang);

  if (isDraft) {
    return (
      <>
        <LocaleSync lang={htmlLang} />
        <StoryblokLive story={story} search={search} relations={RELATIONS} />
      </>
    );
  }

  const pageTheme = story.content?.isDark ? "dark" : "light";
  const schema = await buildHomeSchema(site);

  return (
    <>
      <ThemeSync theme={pageTheme} />
      <LocaleSync lang={htmlLang} />
      {schema && <JsonLd data={schema} />}
      <StoryblokBlock block={story.content} />
    </>
  );
}

async function buildHomeSchema(site: SiteConfig) {
  const seo = await getSeoDefaults();
  const base = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const name = seo.title || site.name;
  if (!name) {
    return null;
  }

  let documents: Awaited<ReturnType<typeof getSearchIndex>> = [];
  try {
    documents = await getSearchIndex();
  } catch (error) {
    unstable_rethrow(error);
    captureServerException(error, { tags: { route: "home", feature: "schema" } });
  }

  const items = documents
    .filter((doc) => doc.kind === "work" && doc.href.startsWith("/"))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, MAX_LISTED_WORK)
    .map((doc) => ({
      name: plainTitle(doc.title),
      url: `${base}${doc.href}`,
      ...(doc.featured ? { image: imagePreset.og(doc.featured.source, doc.featured.focus) } : {}),
    }));

  return toGraph([
    generateCollectionPageSchema({
      url: `${base}/`,
      name,
      description: seo.description,
      items,
      isPartOf: site.name ? { "@id": schemaIds(base).website } : undefined,
    }),
  ]);
}
