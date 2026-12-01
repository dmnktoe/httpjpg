vi.mock("@httpjpg/env", () => ({ env: { NEXT_PUBLIC_APP_URL: "https://httpjpg.test/" } }));

const {
  draftMode,
  notFound,
  readPageStory,
  getAdjacentWork,
  getAuthor,
  getSiteConfig,
  getSocialProfiles,
  getFeatureFlags,
  isVisualEditorRequest,
  preload,
} = vi.hoisted(() => ({
  draftMode: vi.fn(),
  isVisualEditorRequest: vi.fn(async (search: Record<string, unknown>) =>
    Boolean(search._storyblok || search._draft),
  ),
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  readPageStory: vi.fn(),
  getAdjacentWork: vi.fn(),
  getAuthor: vi.fn(),
  getSiteConfig: vi.fn(),
  getSocialProfiles: vi.fn(),
  getFeatureFlags: vi.fn(),
  preload: vi.fn(),
}));

vi.mock("next/headers", () => ({ draftMode }));
vi.mock("@/lib/storyblok-preview", () => ({ isVisualEditorRequest }));
vi.mock("next/navigation", () => ({ notFound, unstable_rethrow: vi.fn() }));
vi.mock("react-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-dom")>();
  return { ...actual, default: { ...actual, preload }, preload };
});
vi.mock("@storyblok/react/rsc", () => ({
  StoryblokServerComponent: ({ blok }: { blok: { component?: string } }) => (
    <div data-testid="blok">{blok?.component}</div>
  ),
}));

vi.mock("@/components/providers/storyblok-live", () => ({
  StoryblokLive: () => <div data-testid="live" />,
}));

vi.mock("@/lib/queries/config", () => ({ getAuthor, getSiteConfig, getSocialProfiles }));
vi.mock("@/lib/queries/widgets", () => ({ getFeatureFlags }));
vi.mock("@/lib/queries/work", () => ({ getAdjacentWork, readPageStory }));

import { render, screen } from "@testing-library/react";

import DynamicPage, { generateMetadata } from "./page";

function params(slug?: string[]) {
  return Promise.resolve({ slug });
}

function search(value: Record<string, string | string[] | undefined> = {}) {
  return Promise.resolve(value);
}

type SchemaNode = Record<string, unknown> & { "@type"?: string };

function schemaNodes(): SchemaNode[] {
  const jsonLd = document.querySelector('script[type="application/ld+json"]');
  return (JSON.parse(jsonLd?.textContent ?? "{}") as { "@graph"?: SchemaNode[] })["@graph"] ?? [];
}

function schemaNode(type: string): SchemaNode | undefined {
  return schemaNodes().find((node) => node["@type"] === type);
}

const workStory = {
  slug: "some-project",
  first_published_at: "2024-01-01",
  published_at: "2024-02-01",
  content: {
    component: "work",
    title: "Some Project",
    images: [{ filename: "https://a.storyblok.com/f/1/x.jpg", focus: "10x10" }],
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  draftMode.mockResolvedValue({ isEnabled: false });
  getFeatureFlags.mockResolvedValue({ prevNextWorkEnabled: false });
  getAuthor.mockResolvedValue(null);
  getSocialProfiles.mockResolvedValue([]);
  getSiteConfig.mockResolvedValue({
    name: "㋡httpjpg.com",
    locale: "de_DE",
    htmlLang: "de",
    language: "de-DE",
    repositoryUrl: "https://github.com/dmnktoe/httpjpg",
  });
  getAdjacentWork.mockResolvedValue({});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("generateMetadata", () => {
  it("returns a Not Found title for internal slugs", async () => {
    const metadata = await generateMetadata({ params: params(["api", "draft"]) });

    expect(metadata).toEqual({ title: "Not Found" });
    expect(readPageStory).not.toHaveBeenCalled();
  });

  it("returns a Not Found title when the story is missing", async () => {
    readPageStory.mockResolvedValueOnce(null);

    const metadata = await generateMetadata({ params: params(["missing"]) });

    expect(metadata).toEqual({ title: "Not Found" });
  });

  it("maps the story metadata for an existing page", async () => {
    readPageStory.mockResolvedValueOnce({
      slug: "about",
      content: { component: "page", title: "About" },
    });

    const metadata = await generateMetadata({ params: params(["about"]) });

    expect(metadata.title).toBe("About");
  });

  it("resolves the root slug when no segments are given", async () => {
    readPageStory.mockResolvedValueOnce({ slug: "home", content: { component: "page" } });

    await generateMetadata({ params: params(undefined) });

    expect(readPageStory).toHaveBeenCalledWith("", expect.anything());
  });

  it("fetches drafts when draft mode is enabled", async () => {
    draftMode.mockResolvedValue({ isEnabled: true });
    readPageStory.mockResolvedValueOnce({ slug: "about", content: { component: "page" } });

    await generateMetadata({ params: params(["about"]) });

    expect(readPageStory).toHaveBeenCalledWith("about", { draft: true });
  });

  it("fetches drafts when the visual editor query is present", async () => {
    readPageStory.mockResolvedValueOnce({ slug: "about", content: { component: "page" } });

    await generateMetadata({
      params: params(["about"]),
      searchParams: search({ _storyblok: "1" }),
    });

    expect(readPageStory).toHaveBeenCalledWith("about", { draft: true });
  });

  it("stamps a canonical on every page", async () => {
    readPageStory.mockResolvedValueOnce({ slug: "about", content: { component: "page" } });

    const metadata = await generateMetadata({ params: params(["about"]) });

    expect(metadata.alternates).toEqual({ canonical: "/about" });
  });

  it("points /home at the root canonical", async () => {
    readPageStory.mockResolvedValueOnce({ slug: "home", content: { component: "page" } });

    const metadata = await generateMetadata({ params: params(["home"]) });

    expect(metadata.alternates).toEqual({ canonical: "/" });
  });

  it("links the RSS feed when it is enabled", async () => {
    getFeatureFlags.mockResolvedValue({ rssFeedEnabled: true });
    readPageStory.mockResolvedValueOnce({ slug: "about", content: { component: "page" } });

    const metadata = await generateMetadata({ params: params(["about"]) });

    expect(metadata.alternates).toEqual({
      canonical: "/about",
      types: { "application/rss+xml": "/work/feed.xml" },
    });
  });

  it("requests the German CV and stamps hreflang alternates", async () => {
    readPageStory.mockResolvedValueOnce({
      slug: "cv",
      content: { component: "page", title: "Lebenslauf" },
    });

    const metadata = await generateMetadata({ params: params(["de", "cv"]) });

    expect(readPageStory).toHaveBeenCalledWith("cv", { draft: false, language: "de" });
    expect(metadata.title).toBe("Lebenslauf");
    expect(metadata.alternates).toEqual({
      canonical: "/de/cv",
      languages: { en: "/cv", de: "/de/cv", "x-default": "/cv" },
    });
    expect(metadata.openGraph).toEqual(expect.objectContaining({ locale: "de_DE", url: "/de/cv" }));
  });
});

describe("DynamicPage", () => {
  it("calls notFound for internal slugs", async () => {
    await expect(
      DynamicPage({ params: params(["api", "draft"]), searchParams: search() }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(notFound).toHaveBeenCalled();
    expect(readPageStory).not.toHaveBeenCalled();
  });

  it("calls notFound when the story does not exist", async () => {
    readPageStory.mockResolvedValueOnce(null);

    await expect(
      DynamicPage({ params: params(["missing"]), searchParams: search() }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(notFound).toHaveBeenCalled();
  });

  it("renders the live preview when draft mode is enabled", async () => {
    draftMode.mockResolvedValue({ isEnabled: true });
    readPageStory.mockResolvedValueOnce({ content: { component: "page" } });

    render(await DynamicPage({ params: params(["about"]), searchParams: search() }));

    expect(screen.getByTestId("live")).toBeInTheDocument();
  });

  it("renders the live preview when the visual editor query param is present", async () => {
    readPageStory.mockResolvedValueOnce({ content: { component: "page" } });

    render(
      await DynamicPage({
        params: params(["about"]),
        searchParams: search({ _storyblok: "1" }),
      }),
    );

    expect(screen.getByTestId("live")).toBeInTheDocument();
    expect(readPageStory).toHaveBeenCalledWith("about", { draft: true });
  });

  it("renders the live preview for the _draft query param", async () => {
    readPageStory.mockResolvedValueOnce({ content: { component: "page" } });

    render(await DynamicPage({ params: params(["about"]), searchParams: search({ _draft: "1" }) }));

    expect(screen.getByTestId("live")).toBeInTheDocument();
  });

  it("renders a plain page with breadcrumbs only", async () => {
    readPageStory.mockResolvedValueOnce({
      slug: "about",
      name: "About",
      content: { component: "page" },
    });

    render(await DynamicPage({ params: params(["about"]), searchParams: search() }));

    expect(screen.getByTestId("blok")).toHaveTextContent("page");
    expect(schemaNodes().map((node) => node["@type"])).toEqual(["BreadcrumbList"]);
    expect(schemaNode("BreadcrumbList")?.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "㋡httpjpg.com", item: "https://httpjpg.test/" },
      { "@type": "ListItem", position: 2, name: "About", item: "https://httpjpg.test/about" },
    ]);
  });

  it("marks the CV as a ProfilePage of the site author", async () => {
    getAuthor.mockResolvedValue({ name: "Domenik" });
    readPageStory.mockResolvedValueOnce({
      slug: "cv",
      content: { component: "page", title: "CV" },
    });

    render(await DynamicPage({ params: params(["cv"]), searchParams: search() }));

    expect(schemaNode("ProfilePage")).toMatchObject({
      url: "https://httpjpg.test/cv",
      mainEntity: { "@id": "https://httpjpg.test/#person" },
    });
  });

  it("marks a feed post as a social media posting under the feed", async () => {
    getAuthor.mockResolvedValue({ name: "Domenik", avatar: "https://a.test/me.jpg" });
    getSocialProfiles.mockResolvedValue(["https://github.com/dmnktoe"]);
    readPageStory.mockResolvedValueOnce({
      name: "harbour dump",
      slug: "20261130-a",
      first_published_at: "2026-11-30T14:06:00.000Z",
      published_at: "2026-12-01T09:00:00.000Z",
      content: {
        component: "post",
        caption: "harbour dump\nmore below",
        date: "2026-11-30 14:05",
        images: [
          {
            _uid: "i",
            component: "post_image",
            alt: "ferry",
            image: { filename: "https://a.storyblok.com/f/1/ferry.jpg" },
          },
        ],
        music: [
          {
            _uid: "m",
            component: "music_player",
            source: "mp3",
            src: "https://a.test/track.mp3",
            title: "Tide",
          },
        ],
      },
    });

    render(await DynamicPage({ params: params(["feed", "20261130-a"]), searchParams: search() }));

    expect(schemaNode("SocialMediaPosting")).toMatchObject({
      url: "https://httpjpg.test/feed/20261130-a",
      headline: "harbour dump",
      text: "harbour dump\nmore below",
      datePublished: "2026-11-30T14:05:00.000Z",
      dateModified: "2026-12-01T09:00:00.000Z",
      author: {
        "@id": "https://httpjpg.test/#person",
        name: "Domenik",
        image: "https://a.test/me.jpg",
        sameAs: ["https://github.com/dmnktoe"],
      },
      image: [{ contentUrl: "https://a.storyblok.com/f/1/ferry.jpg", caption: "ferry" }],
      audio: [{ "@type": "MusicRecording", name: "Tide" }],
    });
    expect(schemaNode("BreadcrumbList")?.itemListElement).toMatchObject([
      { position: 1 },
      { position: 2, name: "feed", item: "https://httpjpg.test/feed" },
      { position: 3, name: "harbour dump", item: "https://httpjpg.test/feed/20261130-a" },
    ]);
  });

  it("skips the ProfilePage when no author is configured", async () => {
    readPageStory.mockResolvedValueOnce({
      slug: "cv",
      content: { component: "page", title: "CV" },
    });

    render(await DynamicPage({ params: params(["cv"]), searchParams: search() }));

    expect(schemaNode("ProfilePage")).toBeUndefined();
  });

  it("emits schema markup for work pages", async () => {
    readPageStory.mockResolvedValueOnce(workStory);

    render(await DynamicPage({ params: params(["work", "some-project"]), searchParams: search() }));

    const schema = schemaNode("CreativeWork");
    expect(schema?.name).toBe("Some Project");
    expect(schema?.url).toBe("https://httpjpg.test/work/some-project");
    expect(schema?.image).toEqual(expect.stringContaining("/m/1200x630/smart"));
    expect(schema?.isPartOf).toEqual({ "@id": "https://httpjpg.test/#website" });
    expect(schemaNode("BreadcrumbList")).toBeDefined();
    expect(preload).not.toHaveBeenCalled();
  });

  it("describes the tags and media a work page renders", async () => {
    readPageStory.mockResolvedValueOnce({
      ...workStory,
      content: {
        ...workStory.content,
        tags: ["typescript", "not-a-tag"],
        body: [
          {
            component: "video",
            source: "native",
            video: { filename: "https://a.storyblok.com/f/1/clip.mp4" },
            poster: { filename: "https://a.storyblok.com/f/1/poster.jpg" },
          },
        ],
      },
    });

    render(await DynamicPage({ params: params(["work", "some-project"]), searchParams: search() }));

    const schema = schemaNode("CreativeWork");
    expect(schema?.keywords).toBe("TypeScript");
    expect(schema?.video).toEqual([
      expect.objectContaining({
        "@type": "VideoObject",
        contentUrl: "https://a.storyblok.com/f/1/clip.mp4",
        thumbnailUrl: "https://a.storyblok.com/f/1/poster.jpg",
        uploadDate: "2024-01-01",
      }),
    ]);
    expect(schema?.associatedMedia).toEqual([
      expect.objectContaining({ contentUrl: "https://a.storyblok.com/f/1/x.jpg" }),
    ]);
  });

  it("includes the configured author and their profiles in the schema markup", async () => {
    getAuthor.mockResolvedValueOnce({ name: "Domenik", url: "https://httpjpg.test/about" });
    getSocialProfiles.mockResolvedValueOnce(["https://github.com/dmnktoe"]);
    readPageStory.mockResolvedValueOnce(workStory);

    render(await DynamicPage({ params: params(["work", "some-project"]), searchParams: search() }));

    const jsonLd = document.querySelector('script[type="application/ld+json"]');
    expect(jsonLd?.textContent).toContain("Domenik");
    expect(jsonLd?.textContent).toContain("https://github.com/dmnktoe");
  });

  it("stamps the schema language from the configured locale", async () => {
    getSiteConfig.mockResolvedValueOnce({
      name: "example.com",
      locale: "en_US",
      htmlLang: "en",
      language: "en-US",
      repositoryUrl: "https://github.com/acme/site",
    });
    readPageStory.mockResolvedValueOnce(workStory);

    render(await DynamicPage({ params: params(["work", "some-project"]), searchParams: search() }));

    expect(schemaNode("CreativeWork")?.inLanguage).toBe("en-US");
  });

  it("renders the work navigation when the flag is enabled", async () => {
    getFeatureFlags.mockResolvedValue({ prevNextWorkEnabled: true });
    getAdjacentWork.mockResolvedValueOnce({
      prev: { slug: "older", title: "Older" },
      next: { slug: "newer", title: "Newer" },
    });
    readPageStory.mockResolvedValueOnce(workStory);

    render(await DynamicPage({ params: params(["work", "some-project"]), searchParams: search() }));

    expect(screen.getByRole("navigation", { name: "Work navigation" })).toBeInTheDocument();
    expect(getAdjacentWork).toHaveBeenCalledWith("some-project");
  });

  it("omits schema images when the work page has no images", async () => {
    readPageStory.mockResolvedValueOnce({
      ...workStory,
      content: { component: "work", title: "No Images" },
    });

    render(await DynamicPage({ params: params(["work", "no-images"]), searchParams: search() }));

    expect(schemaNode("CreativeWork")).toBeDefined();
    expect(schemaNode("CreativeWork")).not.toHaveProperty("image");
  });

  it("re-throws and logs errors raised while loading the story", async () => {
    readPageStory.mockRejectedValueOnce(new Error("storyblok down"));

    await expect(
      DynamicPage({ params: params(["about"]), searchParams: search() }),
    ).rejects.toThrow("storyblok down");
    expect(console.error).toHaveBeenCalled();
  });

  it("logs non-Error throws as strings", async () => {
    readPageStory.mockRejectedValueOnce("kaputt");

    await expect(DynamicPage({ params: params(["about"]), searchParams: search() })).rejects.toBe(
      "kaputt",
    );
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("about"),
      expect.objectContaining({ error: "kaputt" }),
    );
  });

  it("renders the language picker on the English CV", async () => {
    readPageStory.mockResolvedValueOnce({
      slug: "cv",
      content: { component: "page", title: "CV" },
    });

    render(await DynamicPage({ params: params(["cv"]), searchParams: search() }));

    expect(screen.getByRole("navigation", { name: "Language" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "DE" })).toHaveAttribute("href", "/de/cv");
    expect(readPageStory).toHaveBeenCalledWith("cv", { draft: false });
  });

  it("fetches the German story for /de/cv and points EN back at /cv", async () => {
    readPageStory.mockResolvedValueOnce({
      slug: "cv",
      content: { component: "page", title: "Lebenslauf" },
    });

    render(await DynamicPage({ params: params(["de", "cv"]), searchParams: search() }));

    expect(readPageStory).toHaveBeenCalledWith("cv", { draft: false, language: "de" });
    expect(screen.getByRole("link", { name: "EN" })).toHaveAttribute("href", "/cv");
    expect(screen.getByText("DE")).toHaveAttribute("aria-current", "page");
  });

  it("honors _storyblok_lang in the visual editor without rendering the picker", async () => {
    readPageStory.mockResolvedValueOnce({ content: { component: "page" } });

    render(
      await DynamicPage({
        params: params(["cv"]),
        searchParams: search({ _storyblok: "1", _storyblok_lang: "de" }),
      }),
    );

    expect(readPageStory).toHaveBeenCalledWith("cv", { draft: true, language: "de" });
    expect(screen.getByTestId("live")).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Language" })).not.toBeInTheDocument();
  });

  it("reads the published story when the editor markers are not trusted", async () => {
    isVisualEditorRequest.mockResolvedValueOnce(false);
    readPageStory.mockResolvedValueOnce({
      slug: "cv",
      content: { component: "page", title: "CV" },
    });

    render(
      await DynamicPage({
        params: params(["cv"]),
        searchParams: search({ _draft: "1", _storyblok: "1", _storyblok_lang: "de" }),
      }),
    );

    expect(readPageStory).toHaveBeenCalledWith("cv", { draft: false });
    expect(screen.queryByTestId("live")).not.toBeInTheDocument();
  });

  it("ignores a public _storyblok_lang query on /cv", async () => {
    readPageStory.mockResolvedValueOnce({
      slug: "cv",
      content: { component: "page", title: "CV" },
    });

    render(
      await DynamicPage({
        params: params(["cv"]),
        searchParams: search({ _storyblok_lang: "de" }),
      }),
    );

    expect(readPageStory).toHaveBeenCalledWith("cv", { draft: false });
    expect(screen.getByText("EN")).toHaveAttribute("aria-current", "page");
  });
});
