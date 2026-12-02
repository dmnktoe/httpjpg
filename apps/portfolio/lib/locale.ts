import { STORYBLOK_SLUGS } from "./storyblok-slugs";

export const APP_LOCALES = ["en", "de"] as const;

export type AppLocale = (typeof APP_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";

const CMS_LOCALE = /^[a-z]{2}_[A-Z]{2}$/;

/** Stories that expose a public locale prefix (`/de/cv`) and the language picker. */
export const LOCALIZED_SLUGS = new Set<string>([STORYBLOK_SLUGS.CV]);

export function isAppLocale(value: string): value is AppLocale {
  return (APP_LOCALES as readonly string[]).includes(value);
}

/** CDN `language` param. Omit it for the space default so Storyblok does not 404. */
export function storyblokLanguageParam(locale: AppLocale): string | undefined {
  return locale === DEFAULT_LOCALE ? undefined : locale;
}

export function storyLocale(
  content: { language?: unknown } | null | undefined,
): string | undefined {
  const value = content?.language;
  return typeof value === "string" && CMS_LOCALE.test(value) ? value : undefined;
}

export function ogLocale(locale: AppLocale): string {
  return locale === "de" ? "de_DE" : "en_US";
}

/** schema.org `inLanguage` (BCP 47). English keeps the CMS site language. */
export function schemaLanguage(locale: AppLocale, fallback?: string): string {
  return locale === "de" ? "de-DE" : fallback || "en-US";
}

export function firstSearchParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

/** `_storyblok_lang` is `default` for the space's default language (English). */
export function localeFromStoryblokLang(raw: string | string[] | undefined): AppLocale {
  const value = firstSearchParam(raw);
  if (!value || value === "default") {
    return DEFAULT_LOCALE;
  }
  const normalized = value.toLowerCase().replace(/-/g, "_").split("_")[0] ?? value;
  return isAppLocale(normalized) ? normalized : DEFAULT_LOCALE;
}

export interface LocaleSlug {
  locale: AppLocale;
  slug: string;
}

/** `de/cv` → `{ de, cv }`. Only localized slugs get a prefix, so a `/de` story still resolves. */
export function splitLocaleSlug(segments: readonly string[] | undefined): LocaleSlug {
  const parts = segments?.filter(Boolean) ?? [];
  const prefix = parts[0];
  if (prefix && isAppLocale(prefix) && prefix !== DEFAULT_LOCALE && parts.length >= 2) {
    const slug = parts.slice(1).join("/");
    if (LOCALIZED_SLUGS.has(slug)) {
      return { locale: prefix, slug };
    }
  }
  return { locale: DEFAULT_LOCALE, slug: parts.join("/") };
}

export function localizedPath(locale: AppLocale, slug: string): string {
  const path = slug ? `/${slug}` : "/";
  if (locale === DEFAULT_LOCALE) {
    return path;
  }
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

export function localeAlternates(slug: string): Record<string, string> | undefined {
  if (!LOCALIZED_SLUGS.has(slug)) {
    return undefined;
  }
  const en = localizedPath("en", slug);
  const de = localizedPath("de", slug);
  return { en, de, "x-default": en };
}

/** Public pages: path prefix wins. Visual Editor: `_storyblok_lang` is the source of truth. */
export function resolvePageLocale(args: {
  segments?: readonly string[];
  storyblokLang?: string | string[];
  visualEditor?: boolean;
}): LocaleSlug {
  const split = splitLocaleSlug(args.segments);
  if (args.visualEditor && args.storyblokLang !== undefined) {
    return { locale: localeFromStoryblokLang(args.storyblokLang), slug: split.slug };
  }
  return split;
}

export function htmlLangForPath(pathname: string, fallback?: string): string {
  const trimmed = pathname.replace(/^\/+|\/+$/g, "");
  const { locale, slug } = splitLocaleSlug(trimmed ? trimmed.split("/") : []);
  if (LOCALIZED_SLUGS.has(slug)) {
    return locale;
  }
  return fallback || DEFAULT_LOCALE;
}
