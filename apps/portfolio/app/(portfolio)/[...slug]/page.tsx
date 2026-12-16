import { env } from "@httpjpg/env";
import { StoryblokBlock } from "@httpjpg/storyblok-ui";
import {
  imagePreset,
  type SbPostData,
  type StoryblokLink,
  workTagLabels,
} from "@httpjpg/storyblok-utils";
import { Box } from "@httpjpg/ui";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound, unstable_rethrow } from "next/navigation";
import type { Thing } from "schema-dts";

import { StoryblokLive } from "@/components/providers/storyblok-live";
import { LanguagePicker } from "@/components/ui/language-picker";
import { LocaleSync } from "@/components/ui/locale-sync";
import { RelatedWork } from "@/components/ui/related-work";
import { ThemeSync } from "@/components/ui/theme-sync";
import { WorkNav } from "@/components/ui/work-nav";
import { generatePostSchema } from "@/lib/feed/schema";
import {
  type AppLocale,
  LOCALIZED_SLUGS,
  localeAlternates,
  localizedPath,
  ogLocale,
  pageHtmlLang,
  resolvePageLocale,
  schemaLanguage,
  storyblokLanguageParam,
  storyLocale,
} from "@/lib/locale";
import { isInternalSlug, workPageScale } from "@/lib/page-theme";
import { getAuthor, getSiteConfig, type SiteConfig } from "@/lib/queries/config";
import { getRelatedWork } from "@/lib/queries/related-work";
import { getFeatureFlags } from "@/lib/queries/widgets";
import { getAdjacentWork, PAGE_RELATIONS, readPageStory } from "@/lib/queries/work";
import { collectSchemaMedia } from "@/lib/schema-media";
import {
  generateBreadcrumbSchema,
  generateCreativeWorkSchema,
  generateProfilePageSchema,
  generateWebPageSchema,
  JsonLd,
  schemaIds,
  toGraph,
  workSchemaType,
} from "@/lib/schema-org";
import { extractStoryMetadata, feedAlternates, toNextMetadata } from "@/lib/seo";
import { isVisualEditorRequest } from "@/lib/storyblok-preview";
import { STORYBLOK_SLUGS } from "@/lib/storyblok-slugs";

interface PageProps {
  params: Promise<{
    slug?: string[];
  }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

const IS_DEV = process.env.NODE_ENV === "development";

function storyOpts(draft: boolean, locale: AppLocale) {
  const language = storyblokLanguageParam(locale);
  return language ? { draft, language } : { draft };
}

async function resolvePageRequest(
  params: PageProps["params"],
  searchParams: PageProps["searchParams"],
) {
  const { slug: segments } = await params;
  const search = searchParams ? await searchParams : {};
  const { isEnabled } = await draftMode();
  const isVisualEditor = await isVisualEditorRequest(search, isEnabled);
  const { locale, slug } = resolvePageLocale({
    segments,
    storyblokLang: search._storyblok_lang,
    visualEditor: isVisualEditor,
  });
  const fetchDraft = isEnabled || isVisualEditor || IS_DEV;
  return { locale, slug, search, fetchDraft, isVisualEditor, isEnabled };
}

// Draft reads have to wait for request time, so the page blocks like the root layout.
export const instant = false;

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale, slug, fetchDraft } = await resolvePageRequest(params, searchParams);

  if (isInternalSlug(slug)) {
    return { title: "Not Found" };
  }

  const story = await readPageStory(slug, storyOpts(fetchDraft, locale));
  if (!story) {
    return { title: "Not Found" };
  }

  const [site, flags] = await Promise.all([getSiteConfig(), getFeatureFlags()]);
  const languages = localeAlternates(slug);
  return toNextMetadata(extractStoryMetadata(story), {
    path: canonicalPath(locale, slug),
    siteName: site.name,
    locale: languages ? ogLocale(locale) : (storyLocale(story.content) ?? site.locale),
    creator: site.xHandle,
    alternates: {
      ...feedAlternates(flags.rssFeedEnabled),
      ...(languages ? { languages } : {}),
    },
  });
}

export default async function DynamicPage({ params, searchParams }: PageProps) {
  const { locale, slug, search, fetchDraft, isVisualEditor, isEnabled } = await resolvePageRequest(
    params,
    searchParams,
  );

  if (isInternalSlug(slug)) {
    notFound();
  }

  const livePreview = isEnabled || isVisualEditor;

  let story;
  try {
    story = await readPageStory(slug, storyOpts(fetchDraft, locale));
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[DynamicPage] Error loading story "${slug}":`, {
      error: error instanceof Error ? error.message : String(error),
      slug,
      fetchDraft,
    });
    throw error;
  }

  if (!story) {
    return notFound();
  }

  const site = await getSiteConfig();
  const htmlLang = pageHtmlLang(locale, slug, story.content, site.htmlLang);

  if (livePreview) {
    return (
      <>
        <LocaleSync lang={htmlLang} />
        <StoryblokLive story={story} search={search} relations={PAGE_RELATIONS} />
      </>
    );
  }

  const isWorkPage = story.content?.component === "work";
  const flags = await getFeatureFlags();

  let adjacent: Awaited<ReturnType<typeof getAdjacentWork>> = {};
  let related: Awaited<ReturnType<typeof getRelatedWork>> = { tags: [], related: [] };

  const schemaMarkup = await buildPageSchema(story, locale, slug, isWorkPage, site);

  if (isWorkPage) {
    [adjacent, related] = await Promise.all([
      flags.prevNextWorkEnabled ? getAdjacentWork(story.slug) : Promise.resolve({}),
      flags.relatedWorkEnabled ? getRelatedWork(`/${slug}`) : Promise.resolve(related),
    ]);
  }

  const pageTheme = story.content?.isDark ? "dark" : "light";
  const pageAccent =
    isWorkPage && typeof story.content?.accentColor === "string" ? story.content.accentColor : null;
  const showLanguagePicker = LOCALIZED_SLUGS.has(slug);

  return (
    <>
      <ThemeSync theme={pageTheme} accent={pageAccent} scale={workPageScale(story.content)} />
      <LocaleSync lang={htmlLang} />
      <JsonLd data={schemaMarkup} />
      {showLanguagePicker && (
        <Box
          css={{
            display: "flex",
            justifyContent: "flex-end",
            w: "full",
            maxW: "768px",
            mx: "auto",
            px: { base: "4", md: "6", lg: "8" },
            pt: { base: "8", md: "10" },
          }}
        >
          <LanguagePicker locale={locale} slug={slug} />
        </Box>
      )}
      <StoryblokBlock block={story.content} />
      {isWorkPage && flags.relatedWorkEnabled && (
        <RelatedWork {...related} isPreview={fetchDraft} />
      )}
      {isWorkPage && flags.prevNextWorkEnabled && (
        <WorkNav prev={adjacent.prev} next={adjacent.next} accent={pageAccent} />
      )}
    </>
  );
}

function canonicalPath(locale: AppLocale, slug: string): string {
  return slug === STORYBLOK_SLUGS.HOME ? "/" : localizedPath(locale, slug);
}

interface SchemaStory {
  name: string;
  slug: string;
  first_published_at?: string | null;
  published_at?: string | null;
  content?: Record<string, unknown> & {
    component?: string;
    tags?: string[];
    images?: Array<{ filename: string; focus?: string }>;
    date?: string;
    date_end?: string;
    link?: StoryblokLink;
    language?: string;
    schema_type?: string;
  };
}

async function buildPageSchema(
  story: SchemaStory,
  locale: AppLocale,
  slug: string,
  isWorkPage: boolean,
  site: SiteConfig,
) {
  const siteAuthor = await getAuthor();
  const base = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const ids = schemaIds(base);
  const url = `${base}${canonicalPath(locale, slug)}`;
  const meta = extractStoryMetadata(story);
  const pageLocale = LOCALIZED_SLUGS.has(slug) ? undefined : storyLocale(story.content);
  const inLanguage = schemaLanguage(locale, pageLocale?.replace("_", "-") ?? site.language);
  const isPartOf = site.name ? { "@id": ids.website } : undefined;
  const datePublished = story.first_published_at || undefined;
  const dateModified = story.published_at || undefined;
  const author = siteAuthor ? { "@id": ids.person } : undefined;

  const isPost = story.content?.component === "post";
  const nodes: Thing[] = [
    generateBreadcrumbSchema([
      { name: site.name || "Home", url: `${base}/` },
      ...(isPost ? [{ name: STORYBLOK_SLUGS.FEED, url: `${base}/${STORYBLOK_SLUGS.FEED}` }] : []),
      ...(slug === STORYBLOK_SLUGS.HOME ? [] : [{ name: meta.name, url }]),
    ]),
  ];

  if (isWorkPage) {
    const images = story.content?.images?.map((img) => imagePreset.og(img.filename, img.focus));
    const media = collectSchemaMedia(story.content, {
      name: meta.name,
      description: meta.fullDescription,
      uploadDate: datePublished,
    });
    const dateCreated = workDate(story.content?.date);
    const dateEnded = workDate(story.content?.date_end);
    nodes.unshift(
      generateCreativeWorkSchema({
        type: workSchemaType(story.content?.schema_type),
        name: meta.name,
        description: meta.fullDescription,
        image: images?.[0] || images,
        url,
        link: externalLink(story.content?.link),
        datePublished,
        dateModified,
        dateCreated,
        temporalCoverage: dateCreated && dateEnded ? `${dateCreated}/${dateEnded}` : undefined,
        author,
        inLanguage,
        isPartOf,
        keywords: workTagLabels(story.content?.tags),
        video: media.videos,
        audio: media.recordings,
        associatedMedia: media.images,
      }),
    );
  } else if (isPost) {
    nodes.unshift(
      generatePostSchema({
        url,
        content: story.content as SbPostData,
        publishedAt: datePublished,
        modifiedAt: dateModified,
        author,
        inLanguage,
        isPartOf,
      }),
    );
  } else if (slug === STORYBLOK_SLUGS.CV && siteAuthor) {
    nodes.unshift(
      generateProfilePageSchema({
        url,
        name: meta.title,
        personId: ids.person,
        dateCreated: datePublished,
        dateModified,
        inLanguage,
        isPartOf,
      }),
    );
  } else if (slug !== STORYBLOK_SLUGS.HOME) {
    nodes.unshift(
      generateWebPageSchema({
        url,
        name: meta.name,
        description: meta.fullDescription,
        inLanguage,
        isPartOf,
      }),
    );
  }

  return toGraph(nodes);
}

function workDate(value: unknown): string | undefined {
  const day = typeof value === "string" ? value.match(/^\d{4}-\d{2}-\d{2}/)?.[0] : undefined;
  return day && !Number.isNaN(Date.parse(`${day}T00:00:00Z`)) ? day : undefined;
}

function externalLink(link: StoryblokLink | undefined): string | undefined {
  const href = link?.linktype === "url" ? link.url?.trim() : undefined;
  return href && /^https?:\/\//i.test(href) ? href : undefined;
}
