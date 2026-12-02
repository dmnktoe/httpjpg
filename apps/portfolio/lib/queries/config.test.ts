import { beforeEach, vi } from "vitest";

vi.mock("@httpjpg/storyblok-api", () => ({
  getStoryblokApi: vi.fn(),
}));

vi.mock("@httpjpg/storyblok-next", () => ({
  CMS_TAGS: {
    story: (slug: string) => `cms:story:${slug}`,
    stories: "cms:stories",
    config: "cms:config",
  },
}));

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

vi.mock("next/server", () => ({ connection: vi.fn(async () => undefined) }));

vi.mock("next/headers", () => ({
  draftMode: vi.fn(),
}));

import { getStoryblokApi } from "@httpjpg/storyblok-api";
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";

import {
  getAuthor,
  getConfig,
  getFooterConfig,
  getNavigation,
  getSeoDefaults,
  getSiteConfig,
  getSocialProfiles,
} from "./config";

const mockGetStoryblokApi = vi.mocked(getStoryblokApi);
const mockDraftMode = vi.mocked(draftMode);

function setupGetStory(impl: (args: unknown) => unknown) {
  mockGetStoryblokApi.mockReturnValue({
    getStory: vi.fn(impl as never),
  } as never);
}

describe("getConfig", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mockDraftMode.mockResolvedValue({ isEnabled: false } as never);
  });

  it("returns the story content from Storyblok", async () => {
    const content = { seo_title: "Title" };
    setupGetStory(async () => ({ content }));
    await expect(getConfig()).resolves.toEqual(content);
  });

  it("requests the config slug with the menu_link.link relation", async () => {
    const getStory = vi.fn(async () => ({ content: {} }));
    mockGetStoryblokApi.mockReturnValue({ getStory } as never);
    await getConfig();
    expect(getStory).toHaveBeenCalledWith({
      slug: "config",
      resolve_relations: ["menu_link.link"],
    });
  });

  it("uses draft mode when enabled", async () => {
    mockDraftMode.mockResolvedValue({ isEnabled: true } as never);
    setupGetStory(async () => ({ content: { draft: true } }));
    await getConfig();
    expect(mockGetStoryblokApi).toHaveBeenCalledWith({ draftMode: true });
  });

  it("holds a missing published story for seconds, not the cms hour", async () => {
    setupGetStory(async () => null);
    await expect(getConfig()).resolves.toBeNull();
    expect(cacheLife).toHaveBeenCalledWith("seconds");
    expect(cacheLife).not.toHaveBeenCalledWith("cms");
  });

  it("caches a published story under the cms lifetime", async () => {
    setupGetStory(async () => ({ content: { seo_title: "Title" } }));
    await getConfig();
    expect(cacheLife).toHaveBeenCalledWith("cms");
    expect(cacheTag).toHaveBeenCalledWith("cms:config", "cms:story:config");
  });

  it("returns null for a missing draft story without reporting it", async () => {
    mockDraftMode.mockResolvedValue({ isEnabled: true } as never);
    setupGetStory(async () => null);
    await expect(getConfig()).resolves.toBeNull();
    expect(console.error).not.toHaveBeenCalled();
  });

  it("returns null and logs when Storyblok throws", async () => {
    setupGetStory(async () => {
      throw new Error("api down");
    });
    await expect(getConfig()).resolves.toBeNull();
    expect(console.error).toHaveBeenCalledWith("Error fetching config:", expect.any(Error));
  });
});

describe("getNavigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDraftMode.mockResolvedValue({ isEnabled: false } as never);
  });

  it("returns an empty navigation when no header_menu is configured", async () => {
    setupGetStory(async () => ({ content: { header_menu: [] } }));
    await expect(getNavigation()).resolves.toEqual([]);
  });

  it("returns an empty navigation when the config story is null", async () => {
    setupGetStory(async () => null);
    await expect(getNavigation()).resolves.toEqual([]);
  });

  it("maps configured menu items into nav items", async () => {
    setupGetStory(async () => ({
      content: {
        header_menu: [
          {
            label: "Projects",
            link: { linktype: "story", cached_url: "work" },
            is_external: false,
          },
        ],
      },
    }));
    const nav = await getNavigation();
    expect(nav).toEqual([{ name: "Projects", href: "/work", isExternal: false }]);
  });

  it("drops menu items that have no name or no link", async () => {
    setupGetStory(async () => ({
      content: {
        header_menu: [
          { label: "Good", link: { linktype: "story", cached_url: "about" } },
          { link: { linktype: "story", cached_url: "no-name" } },
          { label: "No Link" },
        ],
      },
    }));
    const nav = await getNavigation();
    expect(nav.map((n) => n.name)).toEqual(["Good"]);
  });

  it("infers isExternal from the href when not explicitly set", async () => {
    setupGetStory(async () => ({
      content: {
        header_menu: [
          {
            label: "External",
            link: { linktype: "url", url: "https://example.com" },
          },
        ],
      },
    }));
    const nav = await getNavigation();
    expect(nav[0]?.isExternal).toBe(true);
  });
});

describe("getFooterConfig", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDraftMode.mockResolvedValue({ isEnabled: false } as never);
  });

  it("returns only the default background image when no footer_config exists", async () => {
    setupGetStory(async () => ({ content: {} }));
    await expect(getFooterConfig()).resolves.toEqual({
      backgroundImage: "https://www.httpjpg.com/images/footer_bg.png",
      userbars: [],
    });
  });

  it("maps configured footer fields", async () => {
    setupGetStory(async () => ({
      content: {
        footer_config: [
          {
            copyright_text: "© 2026",
            footer_links: [
              { label: "Imprint", link: { linktype: "story", cached_url: "imprint" } },
            ],
            background_image: { filename: "https://cdn/footer.png" },
            userbars: [
              {
                image: { filename: "https://cdn/wav.png", alt: "wav" },
                alt: ".WAV AUDIO FORMAT USER",
                link: { linktype: "url", url: "https://example.com/wav" },
              },
              {
                image: { filename: "https://cdn/mac.png", alt: "from asset" },
              },
              {
                alt: "missing image",
              },
            ],
          },
        ],
      },
    }));
    const footer = await getFooterConfig();
    expect(footer.copyrightText).toBe("© 2026");
    expect(footer.backgroundImage).toBe("https://cdn/footer.png");
    expect(footer.footerLinks).toEqual([{ name: "Imprint", href: "/imprint", isExternal: false }]);
    expect(footer.userbars).toEqual([
      {
        src: "https://cdn/wav.png",
        alt: ".WAV AUDIO FORMAT USER",
        href: "https://example.com/wav",
      },
      { src: "https://cdn/mac.png", alt: "from asset" },
    ]);
  });

  it("does not link a userbar to / when the multilink has no destination", async () => {
    setupGetStory(async () => ({
      content: {
        footer_config: [
          {
            userbars: [
              {
                image: { filename: "https://cdn/empty-object.png" },
                link: {},
              },
              {
                image: { filename: "https://cdn/empty-story.png" },
                link: { linktype: "story" },
              },
              {
                image: { filename: "https://cdn/home.png" },
                link: { linktype: "story", cached_url: "/" },
              },
            ],
          },
        ],
      },
    }));

    const footer = await getFooterConfig();

    expect(footer.userbars).toEqual([
      { src: "https://cdn/empty-object.png", alt: "userbar" },
      { src: "https://cdn/empty-story.png", alt: "userbar" },
      { src: "https://cdn/home.png", alt: "userbar", href: "/" },
    ]);
  });
});

describe("getSeoDefaults", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDraftMode.mockResolvedValue({ isEnabled: false } as never);
  });

  it("forwards SEO title and description from the config story", async () => {
    setupGetStory(async () => ({
      content: { seo_title: "httpjpg", seo_description: "Brutalist portfolio" },
    }));
    await expect(getSeoDefaults()).resolves.toEqual({
      title: "httpjpg",
      description: "Brutalist portfolio",
    });
  });

  it("returns undefined for missing SEO fields", async () => {
    setupGetStory(async () => ({ content: {} }));
    await expect(getSeoDefaults()).resolves.toEqual({
      title: undefined,
      description: undefined,
    });
  });

  it("returns undefined SEO fields when the config is null", async () => {
    setupGetStory(async () => null);
    await expect(getSeoDefaults()).resolves.toEqual({
      title: undefined,
      description: undefined,
    });
  });
});

describe("getSiteConfig", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDraftMode.mockResolvedValue({ isEnabled: false } as never);
  });

  it("derives the html lang and BCP 47 language from the configured locale", async () => {
    setupGetStory(async () => ({
      content: {
        site_name: "example.com",
        site_locale: "en_US",
        repository_url: "https://github.com/acme/site",
      },
    }));
    await expect(getSiteConfig()).resolves.toEqual({
      name: "example.com",
      locale: "en_US",
      htmlLang: "en",
      language: "en-US",
      repositoryUrl: "https://github.com/acme/site",
    });
  });

  it("names the X account as a twitter handle only when it is one", async () => {
    setupGetStory(async () => ({ content: { x_username: " @dmnktoe " } }));
    await expect(getSiteConfig()).resolves.toMatchObject({ xHandle: "@dmnktoe" });

    setupGetStory(async () => ({ content: { x_username: "not a handle" } }));
    await expect(getSiteConfig()).resolves.not.toHaveProperty("xHandle");
  });

  it("leaves every field undefined when the story has nothing set", async () => {
    setupGetStory(async () => ({ content: {} }));
    await expect(getSiteConfig()).resolves.toEqual({
      name: undefined,
      locale: undefined,
      htmlLang: undefined,
      language: undefined,
      repositoryUrl: undefined,
    });
  });

  it("leaves every field undefined when the config story is missing", async () => {
    setupGetStory(async () => null);
    await expect(getSiteConfig()).resolves.toEqual({
      name: undefined,
      locale: undefined,
      htmlLang: undefined,
      language: undefined,
      repositoryUrl: undefined,
    });
  });
});

describe("getAuthor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDraftMode.mockResolvedValue({ isEnabled: false } as never);
  });

  it("returns the author when a name is configured", async () => {
    setupGetStory(async () => ({
      content: { author_name: "Domenik", author_url: "https://httpjpg.com" },
    }));
    await expect(getAuthor()).resolves.toEqual({
      name: "Domenik",
      url: "https://httpjpg.com",
    });
  });

  it("adds a square rendition of the author's picture", async () => {
    setupGetStory(async () => ({
      content: {
        author_name: "Domenik",
        author_avatar: { filename: "https://a.storyblok.com/f/1/800x800/abc/me.jpg" },
      },
    }));

    expect((await getAuthor())?.avatar).toContain("/m/192x192/smart");
  });

  it("returns null without a name, since schema.org has nothing to attach to", async () => {
    setupGetStory(async () => ({ content: { author_url: "https://httpjpg.com" } }));
    await expect(getAuthor()).resolves.toBeNull();
  });
});

describe("getSocialProfiles", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDraftMode.mockResolvedValue({ isEnabled: false } as never);
  });

  it("returns the profile URLs in authored order", async () => {
    setupGetStory(async () => ({
      content: {
        social_profiles: [
          { platform: "GitHub", url: "https://github.com/dmnktoe" },
          { platform: "Instagram", url: "https://instagram.com/httpjpg" },
        ],
      },
    }));
    await expect(getSocialProfiles()).resolves.toEqual([
      "https://github.com/dmnktoe",
      "https://instagram.com/httpjpg",
    ]);
  });

  it("drops entries without a URL and trims the rest", async () => {
    setupGetStory(async () => ({
      content: {
        social_profiles: [
          { platform: "GitHub", url: "  https://github.com/dmnktoe  " },
          { platform: "Other" },
          { platform: "Other", url: "   " },
        ],
      },
    }));
    await expect(getSocialProfiles()).resolves.toEqual(["https://github.com/dmnktoe"]);
  });

  it("returns an empty list when the config story is missing", async () => {
    setupGetStory(async () => null);
    await expect(getSocialProfiles()).resolves.toEqual([]);
  });
});
