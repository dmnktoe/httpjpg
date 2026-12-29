# Coding Agent Guidelines

> Guide for AI coding agents in the httpjpg monorepo. Mirror existing conventions; don't invent new patterns without a strong reason.

Brutalist portfolio site: Storyblok CMS → Next.js 16 App Router → Panda CSS (zero-runtime) → pnpm + Turbo monorepo.

When generating or updating code: read neighboring files first, prefer the existing pattern over an inventive one, keep changes scoped.

## Stack

- **TypeScript** — strict mode, `interface` for object shapes, no `enum`
- **Node.js** ≥ 22.12 (pinned via `.nvmrc` to 26.15.1), ESM-only (`"type": "module"` in every workspace package except `@httpjpg/env`, whose `load-env.js` is CommonJS; the private root `package.json` does not declare it)
- **Next.js 16.5** App Router + **Cache Components** (`cacheComponents` + `partialPrefetching`) — Server Components by default, route handlers in `app/api/*`
- **React 19** — functional components only
- **Panda CSS** (zero-runtime) — `css({})` / `cx()` / token-aware patterns; tokens from `@httpjpg/tokens`
- **Storyblok** — Visual Editor live-bridge in dev, draft mode in production
- **Sentry** — via `@httpjpg/observability` for client / server / edge
- **Vitest** (jsdom by default; `// @vitest-environment node` for node) · **Playwright** for E2E (`apps/portfolio/tests/e2e`)
- **oxlint** + **oxfmt** — no ESLint, no Prettier
- **pnpm** workspaces with a catalog · **Turbo** for task orchestration
- **t3-oss/env-nextjs** + **Zod** in `@httpjpg/env`

## Monorepo

```
/
├── apps/
│   ├── portfolio/               # Next.js 16 site (the product)
│   │   ├── app/                 # Routes, layouts, route handlers
│   │   │   ├── (portfolio)/     # Public portfolio route group (catch-all, feed, cookie policy)
│   │   │   ├── api/             # discord, spotify, draft, revalidate, search, ask, feed, …
│   │   │   └── work/feed.xml/   # RSS feed
│   │   ├── components/
│   │   │   ├── feed/            # Web composer: sign-in, editor, stage, strip
│   │   │   ├── providers/       # Consent, Storyblok live, dock, tracked media
│   │   │   ├── ui/              # Layout shell (footer, theme sync, work-nav)
│   │   │   └── widgets/         # Ask, Discord, Cloudflare, PSN, now-playing, weather, vitals
│   │   ├── lib/
│   │   │   ├── feed/            # Feed auth, publish, panel, ticker; compose/ for the web composer
│   │   │   ├── queries/         # Storyblok fetchers (config, work, feed, widgets, search-index)
│   │   │   ├── search/          # Ranking, autocomplete, ask prompt + NDJSON reader
│   │   │   ├── integrations/    # Third-party adapters (discord/Lanyard, …)
│   │   │   ├── page-theme.ts · seo.ts · schema-org.tsx · storyblok.ts · …
│   │   ├── proxy.ts             # Edge: preview-token, CSP, x-pathname
│   │   └── instrumentation.ts   # Sentry boot
│   ├── storybook/               # @httpjpg/ui docs, published via Chromatic
│   └── studio/                  # Dev-only grid editor → Storyblok (port 3001)
├── packages/                    # See package table below
├── tsconfig/ · tools/ · turbo.json · pnpm-workspace.yaml
```

### Packages

| Package                       | Role                                                                                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `@httpjpg/portfolio`          | Deployed site: routes, widgets, queries, SEO, integrations                                                                          |
| `@httpjpg/storybook`          | Storybook host — not deployed                                                                                                       |
| `@httpjpg/studio`             | Dev grid editor; API routes 404 outside development                                                                                 |
| `@httpjpg/env`                | Env contract (`t3-oss` + zod); leaf — edge-safe loader                                                                              |
| `@httpjpg/tokens`             | Design tokens + `dist/tokens.css`; leaf                                                                                             |
| `@httpjpg/ui`                 | Panda component library (`styled-system/`, primitives, widgets). Tooltip positioning via `@floating-ui/react-dom` — don't hand-roll |
| `@httpjpg/storyblok-utils`    | Runtime types, `CMS_OPTIONS`, image presets, plain-text extraction, preview-token validation, `STORYBLOK_RELATIONS`                 |
| `@httpjpg/storyblok-api`      | Raw CDN client (`getStoryblokApi`) — no Next coupling                                                                               |
| `@httpjpg/storyblok-next`     | Cache Components layer: `readStory()` (`"use cache"`, draft bypass), `CMS_TAGS`, `CACHE_LIFE.cms`, `expireStory` / `expireConfig`   |
| `@httpjpg/storyblok-richtext` | Richtext → React via `@storyblok/react` + UI tag map                                                                                |
| `@httpjpg/storyblok-ui`       | `Sb*` blok components; re-exports utils types; `registerBloks` / `StoryblokBlock`                                                   |
| `@httpjpg/storyblok-sync`     | CLI: push schemas/datasources from `CMS_OPTIONS` + tokens — not imported at runtime                                                 |
| `@httpjpg/spotify`            | Spotify API + `useNowPlaying` + vibrant color extraction                                                                            |
| `@httpjpg/now-playing`        | Draggable widget UI (`@httpjpg/ui` peer for `Marquee`) — UI only                                                                    |
| `@httpjpg/analytics`          | Typed `track*` catalog → self-hosted Umami; load behind `ConsentGate` (analytics is opt-out)                                        |
| `@httpjpg/ai`                 | Groq chat client (`createGroqClient`, streaming, `GroqApiError`); prompts live in the app                                           |
| `@httpjpg/observability`      | Sentry init for client / server / edge                                                                                              |
| `@httpjpg/consent`            | Consent state machine + banner UI + `EXTERNAL_VENDORS`                                                                              |
| `@httpjpg/terminal`           | Shared terminal output style for the repo's dev CLIs                                                                                |
| `@httpjpg/credentials`        | Dev CLIs to mint/verify Spotify + PSN credentials (`pnpm creds:spotify` / `creds:psn`)                                              |

Storyblok layering:

```
storyblok-utils ← storyblok-api    storyblok-richtext ← storyblok-ui
       ↑               ↑                  ↑                 ↑
    tokens            env                ui           ui, consent, analytics, richtext, utils
                       ↑
              storyblok-next ← apps/portfolio
```

### Imports & dependency direction

- Only portfolio aliases `@/*` → `apps/portfolio/*`. Elsewhere import `@httpjpg/<name>`, never relative into another package.
- Leaves: `tokens`, `env` (no workspace deps).
- `ui` → `tokens` · `storyblok-richtext` → `ui` · `storyblok-utils` → `tokens` only · `storyblok-api` → `env` · `storyblok-next` → `storyblok-api` (Next apps only)
- `storyblok-ui` → `ui`, `consent`, `analytics`, `storyblok-richtext`, `storyblok-utils` (bloks may call `track*`; `ui` stays analytics-free)
- `consent` → `ui` · `analytics` / `observability` → `env` · `terminal` → `tokens` · CLIs (`credentials`, `storyblok-sync`) → `terminal`; `storyblok-sync` also reads `storyblok-utils` + `tokens`
- `now-playing` → `spotify`, `tokens` + peer `@httpjpg/ui` (`ui` must not import back)
- Apps may import anything

## TypeScript

- Strict (`tsconfig/base.json`). Prefer `// @ts-expect-error <reason>` over `@ts-ignore`.
- Object shapes → `interface`, not `type X = { … }` (repo convention).
- No `enum` — use `as const` maps / union literals.
- Export types next to implementations (`export { Foo, type FooProps }`). Avoid separate `*.types.ts` unless the surface is large.
- Avoid `any`; narrow `unknown` or use `StoryblokBlokData`.

```ts
const STATUS = { online: "online", idle: "idle", dnd: "dnd", offline: "offline" } as const;
type Status = (typeof STATUS)[keyof typeof STATUS];
```

## Functions & components

Migrate touched files toward these; no drive-by sweeps.

- Pure helpers → `function` keyword (not `const` arrows).
- Plain components → named `function`; `forwardRef` / `memo` → named `const` + `displayName`.
- Hooks → `function useFoo()`.
- No default exports except Next.js `app/**` entry files (`page` / `layout` / `loading` / `error` / `not-found` / `route`) and the Storybook config (`.storybook/main.ts` / `preview.tsx`).
- One exported component per file; file order: props interface → component → private subs → helpers → constants → types-only.

```ts
export function formatYear(date?: string): string | null {
  return date ? new Date(date).getFullYear().toString() : null;
}

export function WorkCardTitle({ title }: WorkCardTitleProps) {
  return <h3>{title}</h3>;
}

export const WorkCard = forwardRef<HTMLDivElement, WorkCardProps>(function WorkCard(props, ref) {
  /* … */
});
WorkCard.displayName = "WorkCard";
```

### Naming

| Kind                 | Style                                                    | Example                     |
| -------------------- | -------------------------------------------------------- | --------------------------- |
| Components / types   | PascalCase                                               | `WorkCard`, `SbButtonProps` |
| Hooks                | `use*`                                                   | `useNowPlaying`             |
| Vars / fns           | camelCase                                                | `formatYear`                |
| Module const data    | SCREAMING_SNAKE                                          | `STORYBLOK_RELATIONS`       |
| Module const handles | camelCase                                                | `richTextComponents`        |
| Booleans             | `is*` / `has*` / `can*` locally; noun props (`disabled`) |                             |
| Handlers             | `handle*` local / `on*` prop                             |                             |

Dirs and most source files: kebab-case. Subcomponents: `<parent>-<child>.tsx`. Helpers: `lib.ts` (or scoped). Tests: `<source>.test.ts(x)`. Stories: `<Component>.stories.tsx`, in CSF 4 (`preview.meta()` / `meta.story()`, `preview` from `#.storybook/preview`).

Helpers > 20 LOC or shared → `lib.ts` beside them. Build-time helpers stay outside `src/` (e.g. `packages/ui/panda.helpers.ts`). One concern per helper file.

### `@httpjpg/ui` vs `@httpjpg/storyblok-ui`

**ui** — generic primitives, no CMS coupling:

```
packages/ui/src/components/work-card/
  work-card.tsx          # exports WorkCard
  work-card-date.tsx     # private sub
  work-card.test.tsx
```

Folder = kebab name; main file matches folder; sub-files use the parent prefix (`work-card-*`); re-export via `export * from "./work-card/work-card"`.

**storyblok-ui** — 1:1 CMS bloks. `Sb` prefix is mandatory: marks CMS, avoids colliding with UI primitives (`SbImage` wraps `Image`), mirrors registry keys (`{ work_card: SbWorkCard }`).

```
packages/storyblok-ui/src/components/work-card/SbWorkCard.tsx
```

- Props: `Sb<Pascal>Props` with `{ blok: BlokSpacing & { _uid: string; … } }`
- Explicit re-exports from `src/index.ts` (no wildcards)

New blok checklist:

1. Schema in `packages/storyblok-sync/scripts/blocks/<group>.ts`
2. `pnpm --filter @httpjpg/storyblok-sync sync:components` (+ `sync:datasources` if needed)
3. `packages/storyblok-ui/src/components/<kebab>/Sb<Pascal>.tsx`
4. Explicit export from `packages/storyblok-ui/src/index.ts`
5. Register in `apps/portfolio/lib/storyblok.ts`

## React & Next.js

- `"use client"` only for state / effects / browser APIs / refs / handlers; keep client boundaries small.
- Fetch Storyblok on the server (`readStory` cached, or `getStoryblokApi` inside your own `"use cache"` scope); never from the client.
- Per-request dedupe: `react.cache()` (e.g. `readPageStory` so `generateMetadata` + page + root layout share one roundtrip).
- Every server-side request to another host has a timeout: `fetchWithTimeout` (`lib/integrations/http.ts`) for the widget feeds, `AbortSignal.timeout()` elsewhere — a memoized promise of a hung request holds every later caller.
- Missing story → `notFound()`; throw from route handlers only for real 500s. Log user-facing Storyblok failures to Sentry.
- A real 404 is decided in `proxy.ts`, not in the page: the shell is streamed before `notFound()` runs, so the page alone answers 200 + `noindex`. The proxy asks `lib/story-index.ts` (published slugs from `cdn/links`, in memory) and rewrites an unknown slug to `/_not-found`. Unknown means fail open — an outage never turns a page into a 404, and a failed read is not retried for 30 seconds. A hard page route under `app/(portfolio)` has to be listed in `APP_PAGE_ROUTES` (nested ones by their path, like `feed/upload`), a rewrite source in `next.config.ts` in `REWRITTEN_ROUTES` (both in `lib/story-route.ts`; tests compare them with the folders and the config). Unknown `/api/*` paths answer JSON 404 through `app/api/[...path]`. `/home` is the home story's own slug: the proxy answers it with a 308 to `/` (not inside the Visual Editor, which opens the story there). A known story asked for in capitals (`/Work/Healform`) gets a 308 to its lower-case path (`lowerCasePath`); an unknown or unreadable index leaves the path alone. Either way the visitor sees one screen, the root `app/not-found.tsx`: the route segments have no `not-found.tsx` of their own, so a page's `notFound()` lands there too.

## Storyblok

- Registry in `apps/portfolio/lib/storyblok.ts` → `registerBloks()`, imported by the root layout and `lib/storyblok-live.tsx` only: in a client module it would ship every `Sb*` with every page. Dev fallback: `SbMissing`.
- Nested bloks render through `StoryblokBlock` (`block={child}`) from `@httpjpg/storyblok-ui`, which wraps `@storyblok/react` 8's `defineStoryblokBlocks` and hands each `Sb*` its blok as `blok`. Fetching stays with `@httpjpg/storyblok-api`, not the SDK.
- Every `Sb*` spreads `editableAttrs(blok)` on the root (the SDK's `editable` prop is dropped).
- Storyblok delivers number fields as strings and unset or cleared fields as `""`, which a destructuring default lets through. Read a blok with a default through `filledFields(blok)` and a number through `toNumber()` (`packages/storyblok-ui/src/lib/blok-fields.ts`).
- Live preview: draft and Visual Editor pages render `StoryblokLive` (`StoryblokPreview` from `@storyblok/react/rsc`), re-rendered on every edit by the `renderLiveStory` Server Action (`lib/storyblok-live.tsx`). A Server Action is a public endpoint, so it checks draft mode, `pnpm dev` or the Storyblok signature the page binds to it (`previewAccess`: only `_storyblok_tk[*]`). Pass `PAGE_RELATIONS` as `relations` so live updates stay resolved. Body limit `4mb` (`next.config.ts`): the home posts every resolved work.
- Spacing: `withSpacing()` (sync, 24-field matrix) ↔ `BlokSpacing` + `spacingStyle()` (runtime) — keep in lock-step.
- Negative margins are stored as `−4` (U+2212): Storyblok rejects datasource names and values starting with `-`, `=` or `@`. `spacingToken()` turns them back into Panda's `-4`.
- Draft: `getStoryblokApi({ draftMode: true })` uses preview token + `version: "draft"`; `proxy.ts` validates the preview-token hash.
- `?_storyblok` / `?_draft` are markers anyone can type, never permission. A page reads drafts for them only through `isVisualEditorRequest` (`lib/storyblok-preview.ts`): draft mode is on, Storyblok signed the request (`_storyblok_tk`), or it is `pnpm dev`.
- Revalidate webhook: `app/api/revalidate/route.ts` → `expireStory(slug)` / `expireConfig()` + paths. The Storyblok client itself caches nothing (`cache: { type: "none", cv: "manual" }`): pages and route handlers are bundled apart, so the webhook could only empty its own copy of a client memory, and the header kept an old work list until the next deploy.
- New CMS option: edit `storyblok-utils/src/cms-options.ts` → `sync:datasources` → rebuild `ui`.

## Panda CSS

- One-offs: `css({})` from `styled-system/css`. Composition: `<Box css={…}>`.
- Tokens over hex (`bg: "primary.500"`, `color: "pageFg"`). Hex only for genuinely off-palette decoration.
- Style maps with a type annotation (`Record<Tone, SystemStyleObject>`) need `css.raw({…})` around each entry: Panda does not follow a lookup in them, so the class lands in the markup without a rule. `packages/ui/src/lib/generated-css.test.tsx` renders the components that have one.
- Semantic `pageBg` / `pageFg` / `pageBorder` for themed surfaces.
- Dynamic inline styles: `token.var("colors.success.500")`.
- Everything Panda emits is namespaced `jpg` (`prefix` in `packages/ui/panda.config.ts`): classes `jpg-d_flex`, vars `--jpg-colors-black`, hashed in production. Assert classes with the prefix in tests; never hand-write `var(--jpg-*)` — use `{colors.*}` / `token.var()`.
- Build helpers (`hexToRgba`, `linearGradient`) live in `panda.helpers.ts` — never re-export from the runtime index.
- Runtime values (CMS fields, props) never reach `css()` as values — Panda can't see them. Finite enums (colours, type, alignment) are listed in `staticCss`. Open scales (spacing, widths, ratios, columns) use the variable bridge: a fixed literal class (`gap: "var(--grid-gap)"`, or `cond ? "var(--x)" : undefined`) plus the value inline (`style={{ "--grid-gap": spacingVar(gap) }}`). Bloks use `spacingStyle` / `widthStyle` → `{ css, style }`. Only add a class when its variable is set; always set a variable a nested copy could otherwise inherit.

## Caching

Cache Components: nothing is cached unless a `"use cache"` scope says so. Three pieces, all in `@httpjpg/storyblok-next`:

| Piece        | API                                                   | Rule                                                                             |
| ------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Lifetime** | `cacheLife("cms")` ← `CACHE_LIFE` in `next.config.ts` | Storyblok reads use `cms` (1 h ceiling, webhook expires sooner). No ad-hoc TTLs. |
| **Tags**     | `cacheTag(CMS_TAGS.story(slug) / .stories / .config)` | Never a bare tag string.                                                         |
| **Expiry**   | `expireStory(slug)` / `expireConfig()`                | Only the webhook calls them; they return the tags they expired.                  |

- Read a story with `readStory(slug, { draft, relations, language })`. Lists and indexes are app-side `read*` helpers with their own scope (`readRecentWork`, `getSearchIndex`, `readWorkStories`, …) — `"use cache"` + `cacheLife` + `cacheTag` at the top, nothing request-bound inside.
- Draft is never cached: branch on `draft` **outside** the scope and `await connection()` before the uncached read, so it waits for request time instead of being aborted in the prerender pass.
- Keep failures out of the `cms` hour. The Storyblok client answers null / empty instead of throwing, so check the result inside the scope:
  - Reads rendered by pages (`readStory`, config): on a miss call `cacheLife("seconds")` instead of `"cms"`. Never throw there — an error from a cache scope fails the page prerender.
  - Route handlers (sitemap, feed, `llms.txt`): throw inside the scope, catch outside, `unstable_rethrow(error)` first, then answer the fallback. They await `connection()` before anything else: a route that was prerendered cannot turn dynamic when its cache is expired later, so a fallback that only then asked for the request answered 500.
- Third-party widget feeds use inline lifetimes from `WIDGET_MAX_AGE` (`cacheLife({ revalidate: WIDGET_MAX_AGE.x })`); a failed read is held for `WIDGET_FAILURE_MAX_AGE` (a minute), so a fixed key or a late upstream shows up without waiting out the widget's age — except a 429, which waits out the widget's age like a success so a spent quota is not asked again every minute, and every X read (see Footer status widgets). `widgetRoute()` calls `connection()` so rate limiting and draft checks stay per request.
- Every widget route has one shape (`widgetRoute` in `lib/widget-route.ts`): its switch first (`getWidgetConfig()`, 501 through `widgetNotConfigured` while it is off — a route two places read, like `/api/discord` or `/api/x`, is off only when both are), then its server key (`widgetMissingEnv`), then its setting (`resolveWidgetSetting`), then the read, then `widgetPayload`. It reads its upstream through the same `"use cache"` reader as the footer envelope (`read*` in `lib/queries/widget-status.ts`), never through a bare `fetch*`: the edge `s-maxage` alone does not stop a client from spending a quota. A reader a route shares with the envelope is exported with the fetcher's whole result (`readSteamStatus`, `readDiscogsCollection`, …), so the route can pass the failure on; the envelope unwraps it in a private `read*` beside it. Exceptions on purpose: `/api/weather` has no switch (the clock line always shows it), `/api/cloudflare` and `/api/visitors` keep their one reader beside the route, and `/api/spotify/now-playing` is the dock widget's own 10-second poll outside `widgetRoute`.
- The root layout (and the page routes under it) export `instant = false`: `<html data-theme lang>` comes from the request path. Every read under it is cached, so the per-request render stays cheap.
- No `dynamic` / `revalidate` / `runtime` segment configs — Cache Components rejects them.
- Entries are in-memory and keyed by build: a deploy starts cold, and self-hosting keeps them across requests.

## Search & Ask

Command palette (`⌘K` / `Ctrl+K`) has search + ask sharing one corpus.

- **One index:** `getSearchIndex()` → `SearchDocument[]` under `CMS_TAGS.stories`. Don't add a second corpus.
- **Ranking is lexical and pure** (`rankDocuments`, `suggestCompletions`) — autocomplete is not an AI call. Query vocabulary (DE↔EN synonyms, plural stems, recency words) lives in `lib/search/terms.ts`; one typo is forgiven in title/tag words only. "latest" / "neueste" sorts by date.
- **`body` never leaves the server.** Documents carry the longer story text as `body` for ranking and ask passages; `/api/search` strips it, clients get `excerpt`.
- **Ask sees all the work.** `selectAskSources` = ranked matches (with `selectPassages`) + every other work as a one-line catalog, one numbering, same order as the `sources` event. The prompt carries today's date; a later date is "upcoming".
- **Answers are cleaned server-side** (`createAnswerCleaner`): gpt-oss `【n】` → `[n]`, `**` dropped, before streaming and `firstCitedSource`. Clients render plain text.
- **Retrieval regressions go in the eval cases of `prompt.test.ts`** (question → expected source) before weights or terms change.
- **`GET /api/search`** → `{ results, suggestions, terms }` (`terms` are the query words the palette highlights). **`POST /api/ask`** streams NDJSON (`sources` → `delta` → `action`|`error`). Both rate-limited; a 429 carries `Retry-After`.
- **A busy model gets one more try** when Groq refused before the answer began and asked for at most 8 s (`retry-after` → `GroqApiError.retryAfter`); otherwise the `error` event (`ai_busy`) carries `retryAfter`, and the clients say how long to wait.
- **`action` is derived**, not asked for: `firstCitedSource()` resolves the first `[n]` citation; `readAskStream` re-checks same-origin. External / uncited answers get no action.
- **AI is optional.** No `GROQ_API_KEY` → ask is 503 / hidden; search still works. Prompts in the app (`buildAskMessages`), never in `@httpjpg/ai`.
- **UI split:** presentational `CommandPalette` (`@httpjpg/ui`) vs stateful `AskWidget`. Open via keyboard or `SearchTrigger` → `OPEN_SEARCH_EVENT` (not keyboard-only — touch needs the trigger).
- Search/ask events go through `trackSearch*` / `trackAsk*` in `@httpjpg/analytics`.

## Analytics & consent

- `@httpjpg/analytics` is Umami-only (no GA). Typed `track*` helpers live here; prompts stay in the app.
- Analytics is **opt-out**: `OPT_OUT_CATEGORIES` in `@httpjpg/consent` keeps Umami on until the visitor rejects it. `ConsentGate` still wraps `UmamiAnalytics` (`data-do-not-track` + `data-performance`) and mounts nothing until hydrated: the server answers "no decision yet", which allows analytics, and `next/script` would load from its own effect before a stored rejection is read. A tracker that already loaded stays on `window`, so `UmamiOptOut` (root layout) sets Umami's own `umami.disabled` storage flag (`setUmamiDisabled`) the moment the visitor rejects analytics and takes it back once they allow it; it only removes a flag it set itself.
- Vendors and first-party cookies are listed on `/cookie-policy` (`EXTERNAL_VENDORS`, `SITE_COOKIES`, cookiedatabase.org).
- Portfolio wraps header / audio / lightbox as `TrackedHeader` / `TrackedAudioPlayerProvider` / `TrackedLightboxProvider` so `@httpjpg/ui` stays analytics-free.

## Work tags

Controlled vocabulary, not free text.

- Catalog: `WORK_TAGS` in `storyblok-utils` (`value` stable, `label` displayed, `group`) → `sync:datasources`. Editors pick from the datasource; never type.
- Kept small on purpose: 16 tags in three groups — discipline (what was done), platform (where it lives), kind (the context). Technologies and tools are not tags; search finds them in the story text. Add a tag only once several works share it, and merge into an existing value by relabelling it rather than adding a near-duplicate.
- `SearchDocument.tagValues` = canonical · `tags` = display labels. Search matches both. `resolveWorkTags()` drops unknown values.
- Readers still tolerate missing `tagValues` (the type stays optional; `"use cache"` entries no longer outlive a deploy).
- Related work: rarity-weighted shared tags (`relatedDocuments`). Untagged → no neighbours; padding with unrelated work would duplicate prev/next. Empty state shows a one-line diagnostic only in draft / `pnpm dev`.
- Separate axes: `tag_list` (Projects / Websites, Storyblok's own story tags; the header ignores them and lists all work newest first, only the native app's count widget still tells the two apart) vs `content.tags` (topic vocabulary). Don't mix.

## Locales

A few stories (currently CV) are bilingual. English stays at `/cv`; German is `/de/cv`. `LOCALIZED_SLUGS` in `lib/locale.ts` is the allowlist — don't prefix every route. Visual Editor uses `_storyblok_lang`; the public site uses the path prefix. `LanguagePicker` only renders on those slugs.

A `page` that is written in another language than the site names it in `language` (`de_DE` / `en_US` / `en_GB`, the config's `site_locale` options; empty is the site locale). `storyLocale()` reads it for that page's `<html lang>` (`getPageLocale()` in the root layout), `og:locale` and schema.org `inLanguage`. On a localized slug the path still wins. The root layout stays put on client navigations, so every page restates its lang as it does its theme: the catch-all and the home through `LocaleSync` with `pageHtmlLang()` (the same order), the routes without a story (feed, cookie policy, 404) through `SiteLocaleSync`. `LocaleSync` restores nothing on unmount.

## SEO

Metadata comes from one place: `extractStoryMetadata()` → `toNextMetadata()` in `lib/seo.ts`, used by the catch-all; the home and `/feed` restate their own.

- **Per-story fields.** `work` and `page` carry an SEO tab (`seo_title`, `seo_description`, `og_image`, `noindex`); `work` adds `schema_type`. Empty fields fall back to the story: title → `title`, description → the work's description or a post's caption (its first sentence, or "title — artist" of its track).
- **Plain text out.** Titles in metadata, JSON-LD, RSS and the home `ItemList` go through `plainTitle()` (`lib/seo-text.ts`): markdown emphasis dropped, mathematical letters (`𝒶`) to plain ones; the page itself keeps the styled title. Descriptions are cut at a word with `…` by `clipText()` (160 for metadata); JSON-LD keeps the whole text.
- **No description, no key.** A story without one leaves `description` out, so the layout's `seo_description` fills it and Next copies it into Open Graph and Twitter. Never set it to `""`.
- **Open Graph.** A page's `openGraph` replaces the layout's: restate `locale`. Work and posts are `article` (published / modified time, work tags); `og:title` uses the `<title>` template (`titleTemplate()`); `twitter:creator` is the config's `x_username`. `og_image` points straight at its 1200×630 rendition, otherwise `/api/og/<slug>` draws a card (a post's first picture, else its artwork). The route redirects to a chosen `og_image` and is cached for the `cms` hour (`s-maxage` + `stale-while-revalidate`).
- **One Person.** The root layout's graph holds the `Person` (`#person`, with avatar and profiles); work, posts and pages reference it by `@id`. Work adds `dateCreated` / `temporalCoverage` (`date` / `date_end`) and its `link` — the work's own `url` for `WebSite` / `SoftwareApplication`, `sameAs` otherwise. A plain page is a `WebPage`.
- **`noindex`** adds `robots: noindex, follow` and drops the story from the sitemap.

## Page-wide audio

Audio outlives client navigations (like the iOS app's `AudioPlayerModel`; native reader: `dmnktoe/httpjpg-ios`).

- One `AudioPlayerProvider` in root `app/layout.tsx`, wrapped as `TrackedAudioPlayerProvider` — never a second, never under a route segment.
- `useAudioPlayer()` → `null` outside the provider so Storybook/tests work without an engine.
- Bloks register tracks via `useAudioQueueEntry`; they don't own playback. With a provider, mp3 mode renders `AudioTrackRow`; without, falls back to `MP3Player`. Spotify / SoundCloud embeds stay out of the queue.
- `play()` snapshots the registry so next/prev survive unmount. Header: `MiniPlayerSlot` / controlled `MiniPlayer` (nothing until something is loaded).
- Record links home via client `Link` — a document reload would stop playback. `navigator.mediaSession` for lock-screen transport.

## Footer status widgets

Live footer lines (Discord, Discogs, ListenBrainz, Spotify, Letterboxd, Steam, YouTube, GitHub, Reddit, X, PSN, Schalke 04, WakaTime, Cloudflare) render through `FooterStatusLine` in `@httpjpg/ui`. Don't invent a second status row. The visitors counter (`visitors_counter_enabled`) sits with build and Cloudflare: Umami's all-time visitors as seven odometer digits, read through `/api/visitors` with an Umami API key (`UMAMI_API_KEY`, `umami_…`, sent as `Authorization: Bearer`; `x-umami-api-key` is Umami Cloud's header). The WakaTime line reads with your OAuth token from wakatime.com/oauth (`WAKATIME_API_KEY`, `waka_tok_…`, as a bearer): WakaTime's API keys can only write. The X line reads XFlux (`XFLUX_API_KEY`, `xflux_…`, as a bearer): one call to the handle's timeline brings the latest posts with their author. Its free plan has 1,000 calls a month, so `readX` holds every answer for `WIDGET_MAX_AGE.x`, a failure as well, and `/api/x` reads through it like the envelope does. The ListenBrainz line (`listenbrainz_enabled`, `listenbrainz_username`; it reads without a key, but with `API_USER_AGENT`, which ListenBrainz asks of every client, and with `LISTENBRAINZ_TOKEN` on every request once it is set) shows the latest listen, `×12` plays of it (from the daily all-time stats of the top 1000 recordings, held for an hour) and every listen so far. Its cover comes from ListenBrainz's own mapping, which a listen only has once it is stored. A listen without one — the track that is playing, above all — is looked up by name, as ListenBrainz's site does, when `LISTENBRAINZ_TOKEN` holds the user token that lookup asks for. ListenBrainz's gateway now and then answers with a browser check — an HTML page with a 200 — instead of JSON: `readListenbrainzJson` tells it by its content type and warns, and `readListenbrainzListens` then serves the last listens it read in the process (without what was playing), so the line does not vanish for it. Classic 350×19 userbars sit below the wave via `Userbars`, sourced from the config story — not a status line.

A source is switched on per place. Its switches sit together on the config story's Widgets tab, labelled `Source · Footer · …` and `Source · Dock · …`, with its username beside them. Read the label, not the field name: `<source>_enabled` is the footer line for most, but the floating card for PSN (`psn_trophy_enabled` is its line) and the widget for Spotify (`spotify_status_enabled` is its line). The Spotify line is its own, not a part of the ListenBrainz one: it reads what the account has on right now (`fetchSpotifyStatus`, held for `WIDGET_MAX_AGE.spotify`) through the status envelope, shows the track with `▶` or `paused`, and leaves when nothing is on. `/api/spotify` answers the same read as `{ track }` for the native app, 501 while the line is off; `/api/spotify/now-playing` stays the dock widget's own poll. ListenBrainz stays the record of what was heard. The clock line under the status lines (`WeatherTime`) shows the weather without a switch; `/api/weather` cuts it from the forecast the dashboard reads (`readWeatherForecast`), so both ask Open-Meteo once.

A source has a short view in the footer and may have a window in the dock, never a window alone. From the width its window docks, the line opens it: `useDockOpener(id)` (`dock-provider.tsx`) answers a function while that window sits in the dock, and the line hands it to `FooterStatusLine` as `onOpen` (with `openLabel` as its tooltip). The line keeps its link to the source's page: only its label (`discogs:`) becomes a button, and a click or Enter on it pours the window out and moves the focus into it. The label is plain text again while the window is open, switched off or too narrow to dock. A line without a link becomes a button as a whole (Discord). Pairs: Discord → `buddy-list`, Discogs → `record-crate`, ListenBrainz → `jukebox`, Spotify → `now-playing`, Letterboxd → `video-store`, GitHub and WakaTime → `activity-monitor`, X → `x-client`, PSN → `psn`; in the clock line the weather alone is the button for `weather`. Steam, YouTube, Reddit and Schalke have no window and only link out.

## Work accent

Work pages may set a Project Accent Color (`#RGB` / `#RRGGBB`). `parseWorkAccent` / `applyWorkAccent` in `@httpjpg/ui` write `--work-accent`, `--work-on-accent`, and `--work-accent-fill*` on `<html>` via `ThemeSync`. Cursor, trail, lightbox chrome, and work-card titles read those vars — don't invent a second palette.

## Viewport scaling

A work page can opt into Readymag-style scaling (`scaleWithViewport` plus three design widths on the `work` type): composed once per breakpoint band, the whole page — header, footer and floating widgets included — then scales with the viewport like an image instead of reflowing.

- It works through the root font size. `parsePageScale` / `pageScaleCssVars` / `applyPageScale` in `@httpjpg/ui` put `data-page-scale` and `--page-scale-*` on `<html>` — the root layout for the first paint, `ThemeSync` on client navigations — and `globals.css` maps one variable per band (base / `md` / `lg`): `1rem` is 16px exactly at the band's design width.
- So a size only scales if it is `rem` (the tokens are) or `%`. A `px` value stays put: convert the ones you find on a scaled page (`Container` caps in `rem` for this reason); hairline borders can stay `px`.
- Breakpoints are `px` media queries and do not move with the scale, so the bands stay where the CMS columns switch.
- Trade-off: browser zoom no longer enlarges the text of a scaled page. It is opt-in per work page — don't switch it on site-wide.

## Lightbox

Same presentational/stateful split as the command palette.

- Controlled `Lightbox` (`open` / `index` / `items` + `onClose` / `onIndexChange`) + `useLightbox()` for callers. Portfolio wraps the provider as `TrackedLightboxProvider`.
- Portal must restate theme via `usePageTheme()` — overlay renders into `document.body`, outside `[data-theme]`, so semantic tokens resolve correctly. Any future portalled overlay needs the same.
- Trigger is a sibling overlay (`cover` default / `corner` when the media has its own controls), not a wrapper (invalid markup otherwise).
- ASCII chrome (`[ 02 / 05 ]`, `[ ← ]` …); wrap + clamp index; preload neighbours; videos skip preload; credit always `CopyrightLabel` `below` variant.
- Pass `width` / `height` (and a small `placeholder` rendition) with an item where they are known: the frame is then its final size before the 2560px file arrives, instead of opening small and empty.
- Opt-in only on `image` / `video` bloks — not slideshow. Rendition: `imagePreset.full` (2560px, usually a cache hit).

## Page actions & draft tools

One glass pill row at the bottom. Same presentational/stateful split as the lightbox.

- Presentational `FloatingActionBar` (`actions` → link / toggle / `status` pills; no page or draft knowledge). Stateful `PageActionsProvider` in root `app/layout.tsx` builds its actions — never a second.
- Not a `Badge`: that name is the 88×31 image buttons (`Badge` / `Badges`).
- Pages publish `href` / `accentColor` / `editHref` / `image` via `PageActions` (`SbPage`, `SbPageWork`; a work hands on its first picture as a 200 px `thumb`). Only the live-URL pill is accented. From `lg` up the live URL lives in the dock instead: `DockedPageActionsProvider` (portfolio) passes `previewInDock` (the pill gets `hideFrom: "lg"`) and registers the URL with `useDockLink` as a `.webloc` document (`WeblocMiniature`: a sheet with a folded corner that shows the page as Quick Look would, a browser bar over the work's picture and lines of text, the pill's kaomoji on `--work-accent` where there is no picture, and a glossy link badge with the pill's arrow in its corner), so the pill and the dock never cover each other.
- Draft tools (status · edit · exit · grid, `G` toggles the 12-column overlay) show when `draftMode().isEnabled` or the page is draft content (`storyblokEditHref(_editable)`). Inside the Visual Editor (`isStoryblokEditor()`) edit + exit are dropped. Decide on the server — the bypass cookie is HttpOnly.

## Dock

One Snow Leopard dock at the bottom of the screen for minimized floating widgets. Same presentational/stateful split as the page actions.

- Presentational `Dock` (`@httpjpg/ui`): a glass shelf whose items grow with the pointer's distance (motion springs; keyboard focus magnifies too) and the shelf with them, the dark label above the hovered or focused item, a light under each, a bounce on click before `onOpen`; once the last item has left, the shelf sinks out of sight (`AnimatePresence`) instead of vanishing, and comes back up if a window joins meanwhile. Reduced motion: no magnification, no bounce, the shelf fades. Miniatures are drawn in a `2.5rem` square; those that are objects rather than a picture of their window (not the feed panel or now playing) are SVG in a 128-unit box, lit from above in the Lion manner and standing on their own soft shadow; an element marked `data-dock-target` is where a window lands. An item with an `href` is a link, not a window: it stands to the right of a dashed separator (like the stacks of the Snow Leopard dock), has no light, bounces and then opens in a new tab; a modified click stays the browser's. An item marked `action` stands there as well, a button without a light that bounces and then hands its id to `onOpen` (minimize all). At rest the dock stays within `3rem`, below the page actions.
- Stateful `DockProvider` in root `app/layout.tsx` — never a second. Widgets register with `useDockItem` (window, miniature, their own visit flag from `lib/visit-flag.ts`); it hides the window while docked or on its way. `useDockOpener(id)` lets something outside the dock open a docked window (the footer lines do); it answers nothing for a window that is open, on its way or not registered. `playGenie` (`@httpjpg/ui`) pours the window down a funnel into the slot and plays it backwards to restore (`bleed` carries a glow along); reduced motion fades. It cuts copies of the window into bands and maps each band onto its quad of the funnel with a `matrix3d` homography, so every row spans its whole width and the picture runs on from band to band without a step; seams sit on whole device pixels and each band reaches half a pixel under the next, which hides the seam on opaque windows without darkening a glow much. The funnel bends toward the side the slot lies on (`genieAxis`): down when the slot lies well below the window (the feed panel, the PSN card), otherwise sideways toward the slot's side (now playing next to the dock, or any window dragged down onto it) — then the bands are columns, and the same code runs in a rotated space. Frames are drawn per `requestAnimationFrame` from `genieFrame`, never interpolated between keyframes, which would pull the bands apart. A soft glow that reaches past the window is marked `data-genie-glow`: it pours as its own copy, unclipped by the bands, and its blur is applied after the warp, so it keeps its soft edge and shows no seams (now playing, with a `bleed` wide enough for its halo; the trail follows the window, not that margin). While it pours, the moving edges leave the cursor trail's sparkles (`✧` in `--work-accent`, faded in 800 ms) and a few burst from the slot where the window lands or leaves; they fade on their own after the genie is disposed, and reduced motion has none. Several windows can be on their way at once (`motions` is a list; a new motion waits until none runs).
- Minimize all: once two windows stand open, the dock offers a tile right of the separator (`MinimizeAllMiniature`, `minimize-all-model.ts`: three little windows pouring through one funnel onto a piece of dock glass, a yellow minimize button beside them). It sends every open window to the dock at once, without the genie: `playGenie` takes `fade` and plays the 200 ms fade reduced motion gets, the tiles fade in with their slots meanwhile, and they line up as the windows stood on the screen, left to right. The tile leaves with the last window; a visit where everything is open still gets the dock for it.
- Lazy on purpose: the dock and the genie (`dock-stage.tsx`) and the miniatures (`dock-tiles.ts`, through `lazy()`) load with the first minimize, or with a visit that starts minimized (every visit from `lg` up does) — not with the layout chunk. Don't import them statically anywhere else. `Dock` is imported from `@httpjpg/ui/dock`, not the barrel: the root layout imports the barrel on the server, so every `"use client"` module it re-exports ships with every page. The client components of the dock apps have subpaths of their own for the same reason (`@httpjpg/ui/buddy-list`, `/dvd-stack`, `/feed-panel`, `/record-crate`, `/tweet-timeline`); a new `"use client"` module that only a floating widget renders gets one too, with its alias in `vitest.config.ts` and the Storybook `main.ts`. The root layout mounts the floating widgets through `floatingOnly` (`lib/floating-only.tsx`, the set in `components/widgets/floating-widgets.ts`): a widget's code loads only once its query matches (`FLOATING_QUERY`, or `NOW_PLAYING_QUERY` for now playing), so a phone downloads none of it. Add a new one there, not as a static import in the layout.
- Every docking widget starts in the dock: its flag (`createVisitFlag(key, true)`: `httpjpg:feed-panel-minimized`, `httpjpg:now-playing-minimized`, `httpjpg:psn-card-minimized`, `httpjpg:nostalgia-minimized`, `httpjpg:calendar-minimized`, `httpjpg:buddy-list-minimized`, `httpjpg:activity-monitor-minimized`, `httpjpg:record-crate-minimized`, `httpjpg:video-store-minimized`, `httpjpg:jukebox-minimized`, `httpjpg:weather-minimized`, `httpjpg:x-client-minimized`) reads as minimized until the visitor opens the window, which is stored as `0` for the visit. The feed panel, the PSN card, the nostalgia slideshow and the dock apps render nothing below `lg` and register no dock slot there: `useMediaQuery(FLOATING_QUERY)` (`lib/floating-query.ts`, one constant for all of them) is false on the server and while hydrating, so each returns `null` until it knows it floats. Items join at the right in the order they were minimized (or registered, on a visit's first page); a slot that joins or leaves opens and closes its room (`AnimatePresence`, width and margins from 0) instead of resizing the shelf at once — the new slot's centre is already where it ends, so the genie's target holds.
- The feed panel docks from `lg` up (yellow light). The PSN card and the nostalgia slideshow dock from `lg` up through the round `MinimizeBadge` (`components/widgets`; it shows while its `[data-dock-window]` is hovered or focused, inside the corner or `outside` it) — no maximize. The PSN card's slot shows the latest trophy (`/api/psn-trophies`) as a cup in its grade's metal on a two-step lacquer plinth with a nameplate (`TrophyPodiumMiniature`, `trophy-podium-model.ts`), its icon an enamel medal wrapped onto the front of the bowl; platinum sparkles, and without a trophy the cup is silver and the medal empty; the nostalgia slideshow pours into the tube of a platinum CRT in three-quarter view, a floppy leaning against it (`NostalgiaMiniature`; `nostalgia-crt.ts` projects the case, its tapered back and the foot through `lib/dock-scene.ts`, which lights every face from the same sky, so only the faces turned toward the viewer are drawn, each with its own gradient) that switches through the same icons with a tube flash, scanlines and a breathing power light, still for reduced motion. Now playing docks from `md` up, where it floats, through its own minimize badge (`.no-drag`, the widget's colours, no traffic lights); its slot shows the artwork as a picture disc under a glass dome in a brushed aluminium ring (fine grooves, a spindle, the light's streaks standing still while the disc turns), with a glossy graphite equalizer badge while a track plays.
- Dock apps are windows that live in the dock rather than widgets that dock: each one is a `FloatingWidget` from `lg` up, behind its own config switch, in a `SystemWindow` (`@httpjpg/ui`: the Snow Leopard window; its `SystemWindowLights` are the feed panel's too). They start in the dock and open from their tile; red closes one into the dock at once, yellow pours it down with the genie. Not every dock app is a Mac app, and only those wear the window: the others are objects of their own, like the PSN card, and pour into the dock through the `MinimizeBadge`. `noDragSelector` on `FloatingWidget` keeps presses inside `[data-no-drag]` from dragging, so their text can be selected.
- Calendar (`calendar_enabled`): its tile, `CalendarMiniature`, is a tear-off desk calendar on an aluminium foot, wire-bound at the top: the month in a glossy red band, today's weekday and day under it, read on the visitor's clock and kept fresh by the minute. `CalendarWidget` opens the month on today in the presentational `CalendarMonth` (`@httpjpg/ui`: six weeks from Monday, today's number in red, the selection blue, a pink dot per post and a blue one per work) with the selected day's entries below; they open their post or work, and an empty day offers the latest one. `calendarEntries` (`lib/calendar/entries.ts`) dates the published work the layout already reads and the newest hundred posts from `getRecentPosts()` (`CMS_TAGS.stories`); `lib/calendar/month.ts` lays out the weeks.
- Buddy list (`buddy_list_enabled`, with `discord_user_id`): `BuddyListWidget` polls `/api/discord` (Lanyard, as the footer line does) and shows it in the presentational `BuddyList` (`@httpjpg/ui`), its own window rather than a `SystemWindow`: a lime jelly skin in the manner of the 2000s instant messengers, with round minimize and close buttons in the title bar. Inside, the visitor as `guest`, then one buddy — the config's author with the Discord avatar, a status bubble (Online · Away · Busy · Offline), the game with its pixelated icon and play time, or the custom status. Buzz shakes the window (still for reduced motion); nothing is sent. Its tile, `BuddyMiniature`, is a brushed-aluminium webcam whose lamp shows the status and pulses while the buddy is online.
- Activity monitor (`activity_monitor_enabled`): `/api/activity` counts the commits of the last 14 days from the public GitHub events (`commitDays`: a push counts its distinct commits, at least one) and reads the coding seconds of the last 7 from WakaTime's summaries (`fetchWakatimeDays`; a token without that scope just leaves the graph out); either half may be missing. `ActivityMonitorWidget` shows them in the presentational `ActivityMonitor` (`@httpjpg/ui`): a legend of totals beside black graphs, green commits and red coding hours, as Snow Leopard's CPU history. Its tile, `ActivityMiniature`, is an instrument dial in the Lion manner: a chrome bezel around dark green glass, the last 14 days of commits as glowing wedges around a machined hub, today's at twelve o'clock with a breathing glow (still for reduced motion).
- Record crate (`record_crate_enabled`): `RecordCrateWidget` reads the newest dozen Discogs additions from `/api/discogs/crate` (`readDiscogsCrate`: the large cover, cut to 192 px as WebP on the server, so visitors never ask Discogs) into the presentational `RecordCrate` (`@httpjpg/ui`), a wooden crate of two nailed slats that you look into (the back board and the side walls show above the front) with an index card in a brass holder that names the release: the current one stands in front, the next five lean behind it, each a little differently (`--lean`, `--nudge`), and darken with depth (`--depth`, `data-place`), a sleeve shows the ring its record has worn into it, a hovered sleeve tips forward and the front one, whose disc already peeks out, lets it slide out. A click on a sleeve behind flips to it, so do the wheel, the arrow keys and the arrows on the card; the front sleeve opens the release on Discogs. Its tile, `RecordCrateMiniature`, is the same crate in three-quarter view (`record-crate-model.ts`, through `lib/dock-scene.ts` as the CRT): planks with grain and nails, a brass card holder in front, a handle cut into the side, sleeves leaning back inside, the newest cover in front and a record pulled half out of the sleeve behind it.
- Video store (`video_store_enabled`): `VideoStoreWidget` reads the latest eight Letterboxd diary entries from `/api/letterboxd/shelf` (`readLetterboxdShelf`: the poster cut to 160×240 as WebP on the server, so visitors never ask Letterboxd) into the presentational `DvdStack` (`@httpjpg/ui`). It is no window but a wall shelf of its own, docked through the `MinimizeBadge` like the PSN card: the film in hand stands on it as a DVD case (black plastic, a ridged spine, a `DVD` band, the sleeve's sheen, a yellow sticker on the newest; hovered, its cover swings open over the disc in its tray) that opens its entry, every film lies beside it as a spine in a pile, newest on top, coloured by its own poster blurred (`--spine-art`), and a rental slip tucked under the plank names the film in mono: year, stars, ♥, ↻ and the day it was seen, over a barcode and "be kind · rewind". A click on a spine takes that film out, so do the wheel, the arrow keys and the slip's arrows. Its tile, `DvdMiniature`, is a thick DVD case of two shells with a seam, the newest poster in a framed clear sleeve that catches the light, a `NEW` sticker, and an iridescent disc standing behind it.
- Jukebox (`jukebox_enabled`, with `listenbrainz_username`): `JukeboxWidget` reads `/api/listenbrainz/charts` (`readListenbrainzCharts`: ListenBrainz's top eight artists, albums and tracks and the listening activity of `this_week`, `this_month` and `all_time`, each list held for `WIDGET_MAX_AGE.listenbrainzStats`; a range ListenBrainz has not computed yet is a 204 and reads as empty, a list that fails leaves the others standing, and the number one album's cover is cut to 128 px as WebP on the server) into the presentational `Jukebox` (`@httpjpg/ui`). It is no window but a jukebox of its own, docked through the `MinimizeBadge` like the PSN card: a walnut cabinet with colour tubes in a chrome arch (their hue wanders, still for reduced motion), behind the glass a record that turns with the number one album as its label, a tonearm and the selection code, under it a backlit marquee that names the number one. Two rows of ivory push keys pick the range (week · month · all time) and the chart (artists · albums · tracks) as `aria-pressed` buttons; a range without plays cannot be pressed, and the widget opens on the first one that has any. The top eight stand on title strips (rank, name, the artist or the plays on the red band, `×12`) that open their MusicBrainz page, the grille glows with the listens per day (`--level`), and a brass plate leads to the profile. It shows charts only — what is playing now stays with now playing and the footer line. Its tile, `JukeboxMiniature`, is the same jukebox small: walnut, a rainbow tube with bubbles in chrome rails that breathes, the record with the number one cover turning behind the glass, keys, strips and a glowing grille on a plinth.
- Weather (`weather_dashboard_enabled`): `WeatherDashboardWidget` reads `/api/weather/forecast` (`readWeatherForecast`: Open-Meteo's sky now and seven local days at `WEATHER_LATITUDE` / `WEATHER_LONGITUDE`, held for `WIDGET_MAX_AGE.weather`; `WEATHER_PLACE` names the spot) and asks again every 15 minutes. The presentational `WeatherDashboard` (`@httpjpg/ui`) is a Snow Leopard Dashboard widget: a glossy panel, blue by day and starry by night (`data-sky`, from Open-Meteo's `is_day`), with the temperature, the place and today's range, six days ahead in a dark strip that a click on the panel folds away, and an `i` that credits Open-Meteo. `WeatherGlyph` draws the eight skies (`weatherKind` sorts the WMO codes) as glossy SVG, with a moon at night. Its tile, `WeatherMiniature`, is a glass globe on a lacquered foot that holds the sky, the glyph and the temperature, starry at night.
- X client (`x_client_enabled`, with `x_username` and `XFLUX_API_KEY`): `XClientWidget` reads `/api/x` (the footer line's `readX` cache, so it costs XFlux nothing) every 15 minutes into the presentational `TweetTimeline` (`@httpjpg/ui`), its own window rather than a `SystemWindow`: an Aqua glass speech bubble (dark blue at the top, a bright caustic at the foot, a gloss band and a tail at the bottom left) with the bluebird perched on its rim, round gel buttons to close and minimize as in the buddy list, the profile with a white Follow capsule on the glass (its picture is `photo`, a sharp 96 px WebP the server cuts from X's 400 px picture; the footer line keeps the pixelated `avatar`), then the latest posts on white paper in alternating rows with a blue selection on hover, mentions, hashtags and links tinted (`tweetSegments`), relative times (`tweetTime`) and a status line. A post is unread until the window has been open for a moment: `lib/x-read-mark.ts` keeps the newest post seen in local storage (`httpjpg.x-read`, listed in `SITE_COOKIES`), unread rows carry Mail's blue dot, which fades once they are read. The bird is one drawing, `TweetBird` (`@httpjpg/ui`, an original bluebird: blue back, rust breast, dark beak, in the 128-unit box), shared by the window and its tile, `BirdMiniature`, where it sits on a smaller glass bubble with three pearls and a red dock badge that counts the unread posts. In both it chirps while there are any, still for reduced motion.

## Work downloads

Work pages scatter XP desktop icons via `DesktopDownloads` (`@httpjpg/ui`). CMS `download_item` bloks on `SbPageWork` feed the strip. Don't invent a second download path.

## Feed

Insta-style posts (photo dumps, music), published from the native app's composer (`dmnktoe/httpjpg-ios`). One feed — don't add a second.

- **Posts are stories.** Content type `post` in the `feed/` folder (`STORYBLOK_SLUGS.FEED_PREFIX`). `/feed` is a route (`app/(portfolio)/feed`), not a story; `/feed/<slug>` is the permalink, served by the catch-all (`post: SbPagePost`). `SbPagePost` is the one `Sb*` without `editableAttrs` on its root: the nested `SbPost` carries them, and a second copy would nest the editor outline.
- **Shape:** `images` (`post_image` bloks: asset + `fit`) and/or one `music_player` blok, plus `caption`, `date`, `format` (`1/1` · `4/5` · `original`). One format per post, so a carousel does not jump.
- **Fit, not crop coordinates.** `cover` fills the frame; `contain` shows the whole file with bars in `pageBg` — never baked into the image, and the lightbox shows it without them. Cropping happens on the device before upload: readers (web, iOS, tvOS, widgets) only ever honour `fit`.
- **UI split:** presentational `FeedAppBar` / `FeedPost` / `FeedGrid` / `FeedViewToggle` / `FeedProfile` (`@httpjpg/ui`) → `SbPost` (blok → props, lightbox entries) → stateful `FeedStream` (paging, view).
- **Two views, one DOM.** `FeedGrid` takes `view`: `list` is one column of whole posts in their own format, `grid` three columns of square tiles, `auto` (server and hydration) a list on a phone and a grid from `md` up. The grid is CSS only, through the `data-feed-*` hooks: it hides everything but the first slide, lays the caption over the tile on hover and shows the tile of a post without images (a track's artwork). A tile with music carries a small `♪` in its bottom-right corner, as the app's grid does. A track that shows a single slide is not dragged. `FeedStream` resolves `auto` with `useMediaQuery` after hydration; a choice lasts for the visit.
- **Look.** `/feed` heads itself like a 2010 iPhone app: `FeedAppBar` (status bar at 9:41, a glossy `primary` nav bar with a back button and the wordmark in the `accent` script), `FeedProfile` (the picture in a white photo frame, beside it the name, the line under it and glossy counters) and `FeedViewToggle` as a segmented control. Keep new chrome in that idiom, in `primary` / `neutral` tokens. Above it the site header turns slim on `/feed` and its posts from `lg` up (`TrackedHeader` passes `variant="slim"` from the path): one line of hello, home link and menu, starting at the full header's height but without the lists of recent work, so the posts start higher. Below `lg` it stays as it is.
- **Author.** Name and avatar come from the config story (`author_name`, `author_avatar`) through `getAuthor()`. The root layout hands them to `FeedAuthorProvider`; `SbPost` reads `useFeedAuthor()`, so the feed and a post's own page sign posts alike. No author, no profile and no author row.
- **Like and comment are decoration.** `FeedPostActions` keeps a like in component state and answers the comment button with a line that comments are off. Nothing is stored or sent — don't wire them to a backend without a decision.
- **One click target per place.** In the feed a post's images and its date open the post (`href` set); on the post's own page an image opens the lightbox and `[ ← feed ]` goes back. A carousel has dots, steps with its buttons and can be dragged with the mouse; touch swipes it natively. The date is relative for five days (`useClientNow`: 0 on the server and while hydrating, then the minute).
- **Reads:** `getFeedPage(page)` under `CMS_TAGS.stories`, sorted by `content.date`. An empty page is held for `seconds` (no posts yet, or a failed fetch). `GET /api/feed/posts?page=` serves "load more".
- **Publishing:** `POST /api/feed/assets` signs one Storyblok upload and the client posts the file to S3 itself (a file type the space's plan refuses — Storyblok's 429 `credit_card_required` — is a 422 with a message, not an outage). Videos go to Cloudflare R2 instead when `R2_*` is set (`lib/integrations/r2.ts`): Storyblok stores them only with a credit card on the space. The route answers a presigned `PUT` (`method`, `headers`, `url` under `feed/` of the bucket's public URL) and the post names the video by that `url` — an external asset (`id: null`, `is_external_url`); `foreignUrlMessage` refuses any URL that is not one of the bucket's uploads; `POST /api/feed/posts` finishes the uploads, then creates and publishes the story. A draft sends a `clientId` and its `date`: the two name the slug, so a retry whose first answer was lost gets the existing post back instead of a second one.
- **Editing and deleting:** `/api/feed/posts/[slug]` — `GET` returns the story as Storyblok holds it, `PATCH` rewrites it (images are named by the `uid` they have or the `assetId` of a new upload; `images`, `format` or `music` left out keep what the post has, `music: null` removes it; the slug never changes), `DELETE` removes it. Both drop the image and video files the post no longer shows — not the files of its music, and from the bucket only its own `feed/` uploads — and only those no other story mentions (`isAssetUsedElsewhere` searches story text; a search that does not even find the post proves nothing and keeps the file).
- **Auth:** every route needs `Authorization: Bearer $FEED_PUBLISH_TOKEN` (at least 32 characters; unset → 503) plus `STORYBLOK_MANAGEMENT_TOKEN` / `STORYBLOK_SPACE_ID` on the deployment. The management token never leaves the server; the clients only know these routes.
- **Refusals:** a failed Storyblok call answers by its kind through `feedUpstreamFailure` (`lib/feed/upstream.ts`): a refused management token (401 / 403) is `upstream_unauthorized`, Storyblok's rate limit `upstream_rate_limited`, a plan limit `upload_not_allowed`, anything else `upstream_unavailable`; each kind of refusal is one Sentry issue (fingerprint). Codes live in `lib/api-error-code.ts`, free of `next/server`: clients read them with `readApiError` (web) or `SiteErrorCode` (iOS) and branch on the code, never on the status or the message.
- **Web session:** `POST /api/feed/session` trades the token for two cookies: `httpjpg_feed_session` (HttpOnly, `SameSite=Strict`, its issue time and an HMAC keyed with the token, checked against `FEED_SESSION_MAX_AGE` on every request; rotating the token ends every session) and the readable marker `httpjpg_feed_editor`, which opens nothing and only lets `useFeedEditor()` show the composer links. A cookie authorizes a write only with an `Origin` of the site itself; `GET /api/feed/session` is the sign-in check for both clients, `DELETE` signs out.
- **Web composer (upload page):** `/feed/upload` (`?post=<slug>` edits), stateful `FeedComposer` → `ComposerEditor` in `components/feed`, logic in `lib/feed/compose` (`crop.ts` is the pure arithmetic, `media.ts` the file list, `upload.ts` the canvas and the upload). Its text fields are the repo's one `react-hook-form` + zod form. A new picture is drawn again on a canvas before it goes up — that strips camera and location data, and bakes the crop when a filled picture was moved or zoomed (a WebP or AVIF with clear pixels goes up as PNG, like a PNG; any other picture as JPEG); GIFs and videos go up as they are — only videos with an extension the upload route takes (`mp4`, `m4v`, `mov`, `webm`) join the strip — a browser cannot strip a video's metadata, so the hint says so; the iOS composer exports videos without it. Storyblok's storage answers the upload without CORS headers, so it is posted `no-cors` and unread; the site notices a failed one when it finishes the upload, and says so with `reason: "upload_unfinished"` (`UnfinishedUploadError`). The composer keeps what each file became, so a save sent again after a failure reuses its uploads instead of leaving orphan assets — except after that reason, when it uploads everything again. A video's `PUT` to R2 is read (the bucket's CORS policy allows the site's origin), so a refused one fails right away.
- **Video:** a `post_image` blok's asset may be a video (`isVideoAsset`). `FeedPostVideo` plays it in the frame on its own, muted and looping, without the browser's player (still for reduced motion until it is pressed). Where no link wraps it, a click pauses it (`[ ▶ ]` and the cursor say so), `[ ♪ off ]` turns the sound on and a hairline along the bottom shows how far it has played. It stays out of the lightbox and the panel.
- **Expiry stays with the webhook.** The publish route does not call `expireStory`; Storyblok's publish webhook does, and it already revalidates `/feed` as the parent path.
- **Panel:** presentational `FeedPanel` (`@httpjpg/ui`: a Mac OS X Snow Leopard window — glossy SVG traffic lights (their glyphs show on hover), the title and a Finder toolbar in `FeedPanelBar`, a square stage, the position and caption in the status bar, a soft drop shadow; it keeps its own light colours whatever the page theme, and fitted pictures get the window's white bars; the stage and status bar link to `/feed`, the bars hold buttons, so the window itself is no link) vs `FeedPanelWidget` (placement), mounted once in the root layout behind `feed_panel_enabled` on the config story. Only from `lg` up, like the other floating widgets (below that it is not rendered): fixed top-right and draggable, while the nostalgia slideshow sits bottom-left and the PSN card opens just above it. Hidden on `/feed*`. A post brings up to `FEED_PANEL_IMAGES` of its images, or a track's artwork; posts with neither are skipped.
- **Panel buttons:** red closes the window for the visit (`sessionStorage`, an in-memory flag where storage is refused) and leaves a `FeedPanelTab` in its place that opens it again; yellow minimizes it for the visit — from `lg` up into the dock (see Dock), where it also starts, and where `FeedPanelMiniature` keeps showing the picture in view, a stack of prints in its corner as the app's badge (without `onMinimize`, `FeedPanel` rolls up to its bars instead and stops the stepping); green asks the widget to enlarge it (`zoomed`: `56` → `96`). The toolbar's arrows step back and forward through the pictures, and once pressed the panel stops stepping on its own. `FeedPanel` draws a light as decoration when its handler is missing.
- **Panel motion:** every `interval` the stage slides left to the post's next image (dots mark the place); after the last one the next post comes up from below and the old one leaves at the top. The back arrow runs it the other way: the post before comes down from above, on its last picture without sliding through the others, and the old one leaves at the bottom. Only the post in view and the one leaving move (`animate()` from where they are, so a press mid-move turns them around) — the rest wait below, so the stack never rewinds.
- **Floating widgets:** `FloatingWidget` (`@httpjpg/ui`) is the one drag wrapper for the panel, the PSN card and the nostalgia slideshow: `css` says where it sits, `floatingQuery` from which width it can be dragged (in `rem`, like Panda's breakpoints). It captures the pointer only once a press has become a drag — a captured pointer's click lands on the capturing element, so a link inside would never open — and swallows the click that ends a drag, however late it arrives: the lock lasts until the next press, and a key press (`detail` 0) always goes through — the feed carousel does the same. While a pointer is captured the browser sends no mouse events, so `CustomCursor` and `MouseTrail` follow `pointermove`. Rotate a child, not the widget: the drag starts from the widget's own box. A minimized widget stays mounted (hidden, `inert`), so it comes back where it was dragged.
- Posts stay out of the search index (`getSearchIndex` drops `post`). The sitemap lists `/feed` once it has posts.
- **Structured data.** A post's page is a `SocialMediaPosting` (`generatePostSchema` in `lib/feed/schema.ts`): `datePublished` from the post's `date` (what search results show as "1 day ago"), the author by `@id` (the layout's `Person` carries avatar and profiles), its pictures and its track — a post with only a track takes its artwork as the picture and "title — artist" as headline; videos stay out, Google wants a thumbnail a post does not have. `/feed` is the author's `ProfilePage` with the post count and the first page of posts as its parts. The sitemap lists every post with its pictures.
- A new field on `post` / `post_image` also has to land in the iOS app — its `check:bloks` runs against these schemas.

## Env & observability

- Always `import { env } from "@httpjpg/env"` — never raw `process.env` outside the env package (except `NODE_ENV`).
- Client modules read `publicEnv` from `@httpjpg/env/public`: `NEXT_PUBLIC_*` without zod, which `env` would ship with every page. A public variable a client reads goes in both.
- New env: declare in `packages/env/src/env.mjs` + `runtimeEnv` + turbo `globalEnv` / task `env` if build-affecting.
- Sentry via `capture*Exception` from `@httpjpg/observability/sentry/{client,server,edge}` — not `@sentry/nextjs` directly.
- Site identity (name, locale, repo URL) lives on the Storyblok config story via `lib/queries/config.ts` — there is no `lib/config.ts`. Secrets and flags live in `@httpjpg/env`. Build knobs (version, CSP) live in `next.config.ts` / `proxy.ts`.

## Forms

One today: the feed composer's sign-in and post details (`components/feed`). For more: `react-hook-form` + zod with `zodResolver`, native inputs styled with `css()` — no form UI library. Read a field with `useWatch`, not `watch()` (the React Compiler lint rejects it).

## Testing

- **Unit:** Vitest, colocated `*.test.ts(x)`, globals on, `pnpm test` (root `vitest.config.ts`). Coverage via `pnpm test:coverage` (v8, 85% floor). The include set covers packages plus `apps/portfolio` and `apps/studio`.
- **Component:** `@testing-library/react` + `@testing-library/jest-dom/vitest`.
- **E2E:** Playwright in `apps/portfolio/tests/e2e` — `pnpm --filter @httpjpg/portfolio test:e2e`. It runs against the Storyblok mock, but CI builds against the real space and a build keeps what it read: `global-setup.ts` expires the config and story-list caches through the revalidate route before the first test, so lists and flags come from the mock. Only those tags are expired: a single story the build read (home) is still the real one.
- **Storybook:** published to Chromatic (snapshots off) — no visual regression testing.
- **CI:** lint → typecheck → test → build → e2e.

## Tooling

```bash
pnpm dev                 # all watchers
pnpm dev:portfolio       # portfolio + deps
pnpm dev:storybook
pnpm dev:studio          # grid editor on :3001
pnpm dev:https           # portfolio + Storybook over HTTPS
pnpm build               # PANDA_PRODUCTION=1 turbo run build
pnpm type-check · test · lint · lint:fix · format · format:check
pnpm test:coverage       # v8, 85% floor; include set is packages + portfolio + studio
```

- Lint/format clean before commit (Husky + lint-staged). Conventional Commits (commitlint).
- No `console.log` in shipped paths; `console.error` / `console.warn` OK alongside Sentry.

### Merging

Pull requests merge without asking (squash, title plus `(#n)`) once `All checks passed` is green on the head commit and nothing conflicts: features, fixes, the weekly cleanup and its fix PRs, Renovate's minor and patch updates. Whoever opened the PR merges it.

Not automatic: the `chore(release):` PR (a human curates it, see below), major updates, drafts, and a PR whose text asks for a decision.

### Releases

Automated by release-please. One repo version (root `package.json`); workspace packages stay `private` at `0.0.0`.

**Never hand-edit** the root version, `.release-please-manifest.json`, or the newest `CHANGELOG.md` section outside an open `chore(release):` PR.

Loop: conventional commit on `main` → release-please opens/updates one release PR → **human curates** the changelog (prose, not commit subjects) → merge tags `v*`, GitHub Release, Sentry release. Curate late — regen overwrites. `### Removed` is manual. Override with `Release-As: x.y.z` in a commit body.

| Type                             | Section      | Bump  |
| -------------------------------- | ------------ | ----- |
| `feat`                           | Added        | minor |
| `fix`                            | Fixed        | patch |
| `refactor` / `style` / `revert`  | Changed      | patch |
| `perf`                           | Performance  | patch |
| `build` / `ci` / `docs` / `test` | Tooling      | patch |
| `deps`                           | Dependencies | patch |
| `chore`                          | hidden       | patch |
| `BREAKING CHANGE:`               | BREAKING     | major |

Every conventional commit bumps at least patch (`hidden` only hides from the changelog). Renovate uses `deps:`.

Pitfalls:

- `ci.yml` `guard` skips jobs on `release-please--*` so required checks still report (don't use `[skip ci]` / `paths-ignore`).
- Root `"package-name": ""` in release-please config must stay empty or tagging breaks.
- Deploy version via `resolveAppVersion()` → tag (matches Sentry sourcemaps). Release PR via **httpjpg-bot** App token (not `GITHUB_TOKEN` alone — that won't start workflows).

### Adding dependencies

- `pnpm add` from the **package directory**, not the root.
- Catalog: `"dep": "catalog:"`. Workspace: `"@httpjpg/x": "workspace:*"`.
- Peer deps when the consumer must own a single copy (React, `@httpjpg/ui` as peer).

## When in doubt

1. Copy a neighboring file's shape.
2. Prefer fewer abstractions; three similar lines beat a half-baked helper.
3. One concern per PR — don't refactor and add features together.
4. Match convention over "better" pattern; note the better idea in the PR description.
5. Ask before guessing CMS fields, cache tags, or layout intent.
