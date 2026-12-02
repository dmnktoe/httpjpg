import {
  extractStoryMetadata,
  feedAlternates,
  storyOgImage,
  titleTemplate,
  toNextMetadata,
} from "./seo";

describe("extractStoryMetadata", () => {
  it("prefers content.title over the story name", () => {
    const meta = extractStoryMetadata({
      name: "fallback-name",
      content: { title: "Pretty Title" },
    });
    expect(meta.title).toBe("Pretty Title");
  });

  it("falls back to the story name when content.title is missing", () => {
    const meta = extractStoryMetadata({ name: "fallback-name" });
    expect(meta.title).toBe("fallback-name");
  });

  it("uses a string description verbatim", () => {
    const meta = extractStoryMetadata({
      name: "n",
      content: { description: "Hello world" },
    });
    expect(meta.description).toBe("Hello world");
  });

  it("extracts plain text from a richtext description", () => {
    const meta = extractStoryMetadata({
      name: "n",
      content: {
        description: {
          content: [
            {
              type: "paragraph",
              content: [
                { type: "text", text: "Rich" },
                { type: "text", text: "text" },
              ],
            },
          ],
        },
      },
    });
    expect(meta.description).toBe("Rich text");
  });

  it("truncates richtext descriptions to 160 characters", () => {
    const long = "a".repeat(500);
    const meta = extractStoryMetadata({
      name: "n",
      content: {
        description: { content: [{ type: "text", text: long }] },
      },
    });
    expect(meta.description).toHaveLength(160);
  });

  it("leaves the description out when none is provided", () => {
    const meta = extractStoryMetadata({ name: "n", content: { component: "page" } });
    expect(meta).not.toHaveProperty("description");
    expect(meta).not.toHaveProperty("fullDescription");
  });

  it("cuts a long description at a word and keeps the whole text for structured data", () => {
    const text = `${"booking platform ".repeat(12)}in one typescript monorepo, with an api`;
    const meta = extractStoryMetadata({
      name: "n",
      content: { component: "work", description: { content: [{ type: "text", text }] } },
    });

    expect(Array.from(meta.description ?? "").length).toBeLessThanOrEqual(160);
    expect(meta.description).toMatch(/[a-z]…$/);
    expect(text.startsWith((meta.description ?? "").slice(0, -1))).toBe(true);
    expect(meta.fullDescription).toBe(text);
  });

  it("strips markdown emphasis and math letters from titles", () => {
    const meta = extractStoryMetadata({
      name: "n",
      content: { title: "Marketing Website *Dücker* — R𝒶dio" },
    });
    expect(meta.title).toBe("Marketing Website Dücker — Radio");
    expect(meta.name).toBe("Marketing Website Dücker — Radio");
  });

  it("prefers the SEO title and description the editor set", () => {
    const meta = extractStoryMetadata({
      name: "n",
      content: {
        component: "work",
        title: "Healform®",
        seo_title: "Healform® booking platform",
        seo_description: " Cryo bookings in Kassel. ",
        description: { content: [{ type: "text", text: "The long story." }] },
      },
    });

    expect(meta.title).toBe("Healform® booking platform");
    expect(meta.name).toBe("Healform®");
    expect(meta.description).toBe("Cryo bookings in Kassel.");
    expect(meta.fullDescription).toBe("The long story.");
  });

  it("falls back to the SEO description for structured data without a body text", () => {
    const meta = extractStoryMetadata({
      name: "n",
      content: { component: "page", seo_description: "Imprint and contact." },
    });
    expect(meta.fullDescription).toBe("Imprint and contact.");
  });

  it("describes a post by the first sentence of its caption", () => {
    const meta = extractStoryMetadata({
      name: "GElsen_w33kender",
      full_slug: "feed/a",
      content: {
        component: "post",
        caption: "GElsen_w33kender. #schalke #s04\nsecond line",
        images: [{ alt: "", image: { alt: "Stadium" } }],
      },
    });

    expect(meta.description).toBe("GElsen_w33kender.");
    expect(meta.title).toBe("GElsen_w33kender");
    expect(meta.ogImage).toEqual({ url: "/api/og/feed/a", alt: "Stadium" });
  });

  it("describes a music-only post by its track", () => {
    const meta = extractStoryMetadata({
      name: "idc w b4u",
      content: {
        component: "post",
        music: [
          {
            _uid: "m",
            component: "music_player",
            src: "x.wav",
            title: "idc w b4u",
            artist: "te3shay",
          },
        ],
      },
    });
    expect(meta.description).toBe("idc w b4u — te3shay");
  });

  it("uses the chosen share image instead of the generated card", () => {
    const meta = extractStoryMetadata({
      name: "Project",
      full_slug: "work/project",
      content: {
        component: "work",
        og_image: { filename: "https://a.storyblok.com/f/1/share.jpg", alt: "Share", focus: "" },
      },
    });
    expect(meta.ogImage).toEqual({
      url: "https://a.storyblok.com/f/1/share.jpg/m/1200x630/smart/filters:quality(75)",
      alt: "Share",
    });
  });

  it("marks a story the editor hid from search engines", () => {
    expect(extractStoryMetadata({ name: "n", content: { noindex: true } }).noindex).toBe(true);
    expect(extractStoryMetadata({ name: "n", content: { noindex: false } })).not.toHaveProperty(
      "noindex",
    );
  });

  it("dates work and posts as articles, with the work's tags", () => {
    const work = extractStoryMetadata({
      name: "n",
      first_published_at: "2027-01-01T00:00:00.000Z",
      published_at: "2026-11-26T23:38:28.195Z",
      content: { component: "work", tags: ["development", "not-a-tag"] },
    });
    expect(work.article).toEqual({
      publishedTime: "2027-01-01T00:00:00.000Z",
      modifiedTime: "2026-11-26T23:38:28.195Z",
      tags: ["Development"],
    });

    const post = extractStoryMetadata({
      name: "n",
      first_published_at: "2026-11-27T09:57:00.000Z",
      content: { component: "post", date: "2026-02-28 09:51" },
    });
    expect(post.article).toEqual({ publishedTime: "2026-02-28T09:51:00.000Z" });

    expect(extractStoryMetadata({ name: "n", content: { component: "page" } })).not.toHaveProperty(
      "article",
    );
  });

  it("routes the OG image through the dynamic handler using the full slug", () => {
    const meta = extractStoryMetadata({
      name: "Project",
      slug: "my-project",
      full_slug: "work/my-project",
      content: {
        component: "work",
        title: "Project Title",
        images: [{ filename: "https://a.storyblok.com/f/1/cover.jpg", alt: "Cover" }],
      },
    });
    expect(meta.ogImage?.url).toBe("/api/og/work/my-project");
    expect(meta.ogImage?.alt).toBe("Cover");
  });

  it("routes non-work pages through the dynamic handler too", () => {
    const meta = extractStoryMetadata({
      name: "CV",
      slug: "cv",
      full_slug: "cv",
      content: {
        component: "page",
        images: [{ filename: "https://a.storyblok.com/f/1/cv.jpg" }],
      },
    });
    expect(meta.ogImage?.url).toBe("/api/og/cv");
  });

  it("renders a dynamic OG even when the page has no image", () => {
    const meta = extractStoryMetadata({
      name: "About",
      slug: "about",
      full_slug: "about",
      content: { component: "page" },
    });
    expect(meta.ogImage?.url).toBe("/api/og/about");
  });

  it("uses the resolved title as og image alt when the image alt is missing", () => {
    const meta = extractStoryMetadata({
      name: "Story",
      slug: "story",
      full_slug: "story",
      content: {
        images: [{ filename: "https://a.storyblok.com/f/1/cover.jpg" }],
      },
    });
    expect(meta.ogImage?.alt).toBe("Story");
  });

  it("keeps the work/ prefix when falling back to slug for work stories", () => {
    const meta = extractStoryMetadata({
      name: "Project",
      slug: "my-project",
      content: { component: "work" },
    });
    expect(meta.ogImage?.url).toBe("/api/og/work/my-project");
  });

  it("falls back to slug when full_slug is missing", () => {
    const meta = extractStoryMetadata({
      name: "X",
      slug: "x",
      content: {},
    });
    expect(meta.ogImage?.url).toBe("/api/og/x");
  });

  it("omits the og image when neither slug nor full_slug is available", () => {
    const meta = extractStoryMetadata({ name: "n", content: {} });
    expect(meta.ogImage).toBeUndefined();
  });
});

describe("toNextMetadata", () => {
  it("returns the raw title for the page and a suffixed title in OG/Twitter", () => {
    const md = toNextMetadata(
      { title: "About", description: "All about me" },
      { path: "/about", siteName: "httpjpg" },
    );
    expect(md.title).toBe("About");
    expect(md.openGraph?.title).toBe("About httpjpg");
    expect(md.twitter?.title).toBe("About httpjpg");
  });

  it("does not repeat the site name when the page is called the same", () => {
    const md = toNextMetadata(
      { title: "httpjpg.com", description: "D" },
      { path: "/home", siteName: "㋡httpjpg.com" },
    );

    expect(md.title).toEqual({ absolute: "httpjpg.com" });
    expect(md.openGraph?.title).toBe("httpjpg.com");
    expect(md.twitter?.title).toBe("httpjpg.com");
  });

  it("keeps the site name beside a title that only contains it", () => {
    const md = toNextMetadata(
      { title: "httpjpg.com feed", description: "D" },
      { path: "/x", siteName: "httpjpg.com" },
    );

    expect(md.title).toBe("httpjpg.com feed");
    expect(
      toNextMetadata({ title: "", description: "D" }, { path: "/x", siteName: "" }).title,
    ).toBe("");
    expect(
      toNextMetadata(
        { title: undefined as unknown as string, description: "D" },
        { path: "/x", siteName: "a" },
      ).title,
    ).toBeUndefined();
  });

  it("populates the OG url from the passed path", () => {
    const md = toNextMetadata(
      { title: "T", description: "D" },
      { path: "/some/path", siteName: "httpjpg" },
    );
    expect(md.openGraph?.url).toBe("/some/path");
  });

  it("emits a 1200x630 OG image entry when an og image is provided", () => {
    const md = toNextMetadata(
      {
        title: "T",
        description: "D",
        ogImage: { url: "https://cdn/og.jpg", alt: "OG alt" },
      },
      { path: "/", siteName: "httpjpg" },
    );
    const images = md.openGraph?.images as Array<{
      url: string;
      width: number;
      height: number;
      alt: string;
    }>;
    expect(images).toEqual([
      { url: "https://cdn/og.jpg", width: 1200, height: 630, alt: "OG alt" },
    ]);
    expect(md.twitter?.images).toEqual(["https://cdn/og.jpg"]);
  });

  it("leaves images undefined when no og image is provided", () => {
    const md = toNextMetadata({ title: "T", description: "D" }, { path: "/", siteName: "httpjpg" });
    expect(md.openGraph?.images).toBeUndefined();
    expect(md.twitter?.images).toBeUndefined();
  });

  it("uses summary_large_image as the twitter card type", () => {
    const md = toNextMetadata({ title: "T", description: "D" }, { path: "/", siteName: "httpjpg" });
    const twitter = md.twitter as { card?: string } | undefined;
    expect(twitter?.card).toBe("summary_large_image");
  });

  it("names the site in Open Graph from the passed site name", () => {
    const md = toNextMetadata(
      { title: "T", description: "D" },
      { path: "/", siteName: "㋡httpjpg.com" },
    );
    const openGraph = md.openGraph as { siteName?: string; title?: string } | undefined;
    expect(openGraph?.siteName).toBe("㋡httpjpg.com");
    expect(openGraph?.title).toBe("T ㋡httpjpg.com");
  });

  it("drops the suffix when no site name is configured", () => {
    const md = toNextMetadata({ title: "About", description: "D" }, { path: "/about" });
    expect(md.openGraph?.title).toBe("About");
    expect(md.twitter?.title).toBe("About");
  });

  it("declares the open graph type as website", () => {
    const md = toNextMetadata({ title: "T", description: "D" }, { path: "/", siteName: "httpjpg" });
    const openGraph = md.openGraph as { type?: string } | undefined;
    expect(openGraph?.type).toBe("website");
  });

  it("sets the canonical to the passed path", () => {
    const md = toNextMetadata({ title: "T", description: "D" }, { path: "/about" });
    expect(md.alternates).toEqual({ canonical: "/about" });
  });

  it("merges extra alternates next to the canonical", () => {
    const md = toNextMetadata(
      { title: "T", description: "D" },
      { path: "/cv", alternates: { languages: { de: "/de/cv" }, ...feedAlternates(true) } },
    );
    expect(md.alternates).toEqual({
      canonical: "/cv",
      languages: { de: "/de/cv" },
      types: { "application/rss+xml": "/work/feed.xml" },
    });
  });
});

describe("toNextMetadata extras", () => {
  it("leaves the description out so the layout default applies", () => {
    const md = toNextMetadata({ title: "Legal Notice" }, { path: "/legal-notice", siteName: "s" });
    expect(md).not.toHaveProperty("description");
    expect(md.openGraph).not.toHaveProperty("description");
    expect(md.twitter).not.toHaveProperty("description");
  });

  it("restates the locale and names the creator", () => {
    const md = toNextMetadata(
      { title: "T" },
      { path: "/t", siteName: "s", locale: "en_US", creator: "@dmnktoe" },
    );
    expect(md.openGraph).toEqual(expect.objectContaining({ locale: "en_US" }));
    expect(md.twitter).toEqual(expect.objectContaining({ creator: "@dmnktoe" }));
  });

  it("leaves the creator out when no X account is set", () => {
    const md = toNextMetadata({ title: "T" }, { path: "/t" });
    expect(md.twitter).not.toHaveProperty("creator");
  });

  it("asks search engines not to index a hidden page", () => {
    expect(toNextMetadata({ title: "T", noindex: true }, { path: "/t" }).robots).toEqual({
      index: false,
      follow: true,
    });
    expect(toNextMetadata({ title: "T" }, { path: "/t" })).not.toHaveProperty("robots");
  });

  it("declares an article with its dates and tags", () => {
    const md = toNextMetadata(
      {
        title: "T",
        article: { publishedTime: "2027-01-01", modifiedTime: "2026-11-26", tags: ["Development"] },
      },
      { path: "/work/t" },
    );
    expect(md.openGraph).toEqual(
      expect.objectContaining({
        type: "article",
        publishedTime: "2027-01-01",
        modifiedTime: "2026-11-26",
        tags: ["Development"],
      }),
    );
  });

  it("keeps a dollar sign in the title out of the replacement pattern", () => {
    const md = toNextMetadata({ title: "$& costs" }, { path: "/t", siteName: "s" });
    expect(md.openGraph?.title).toBe("$& costs s");
  });
});

describe("titleTemplate", () => {
  it("suffixes the site name the way the layout does", () => {
    expect(titleTemplate("㋡httpjpg.com")).toBe("%s ㋡httpjpg.com");
    expect(titleTemplate(undefined)).toBe("%s");
  });
});

describe("storyOgImage", () => {
  it("crops the chosen share image to the card size", () => {
    expect(
      storyOgImage({
        og_image: { filename: "https://a.storyblok.com/f/1/a.jpg", focus: "10x20:11x21" },
      }),
    ).toBe(
      "https://a.storyblok.com/f/1/a.jpg/m/1200x630/smart/filters:quality(75):focal(10x20:1200x630)",
    );
  });

  it("gives nothing for an empty asset field", () => {
    expect(storyOgImage({ og_image: { filename: "" } })).toBeUndefined();
    expect(storyOgImage({ og_image: null })).toBeUndefined();
    expect(storyOgImage(undefined)).toBeUndefined();
  });
});

describe("feedAlternates", () => {
  it("links the work feed only when enabled", () => {
    expect(feedAlternates(true)).toEqual({ types: { "application/rss+xml": "/work/feed.xml" } });
    expect(feedAlternates(false)).toEqual({});
  });
});
