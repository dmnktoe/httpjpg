import { beforeEach, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: vi.fn(),
  draftMode: vi.fn(),
}));

vi.mock("./queries/work", () => ({
  readPageStory: vi.fn(),
}));

import { draftMode, headers } from "next/headers";

import {
  getPageAccent,
  getPageLocale,
  getPageScale,
  getPageTheme,
  isInternalSlug,
  workPageScale,
} from "./page-theme";
import { readPageStory } from "./queries/work";

const mockHeaders = vi.mocked(headers);
const mockDraftMode = vi.mocked(draftMode);
const mockReadPageStory = vi.mocked(readPageStory);

function headerMap(entries: Record<string, string>): Headers {
  return new Headers(entries);
}

describe("isInternalSlug", () => {
  it.each([
    ["__nextjs_original-stack-frame", true],
    ["_next/static/foo", true],
    [".well-known/security.txt", true],
    ["work/something/.well-known/", true],
    ["api/og/work/foo", true],
    ["api/og/feed-xml_html", true],
    ["api/discord", true],
    ["work/about", false],
    ["apiary", false],
    ["", false],
    ["home", false],
  ])("classifies %s correctly", (slug, expected) => {
    expect(isInternalSlug(slug)).toBe(expected);
  });
});

describe("getPageTheme", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
    mockDraftMode.mockResolvedValue({ isEnabled: false } as Awaited<ReturnType<typeof draftMode>>);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("forces light theme when the request comes from the Storyblok editor", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-storyblok-editor": "1" }) as never);
    await expect(getPageTheme()).resolves.toBe("light");
    expect(mockReadPageStory).not.toHaveBeenCalled();
  });

  it("forces light theme for internal slugs without fetching", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/_next/static/foo" }) as never);
    await expect(getPageTheme()).resolves.toBe("light");
    expect(mockReadPageStory).not.toHaveBeenCalled();
  });

  it("returns dark when the resolved story has content.isDark", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/work/something" }) as never);
    mockReadPageStory.mockResolvedValue({ content: { isDark: true } } as never);
    await expect(getPageTheme()).resolves.toBe("dark");
    expect(mockReadPageStory).toHaveBeenCalledWith("work/something", { draft: false });
  });

  it("returns light when the story has no isDark flag", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/about" }) as never);
    mockReadPageStory.mockResolvedValue({ content: {} } as never);
    await expect(getPageTheme()).resolves.toBe("light");
  });

  it("falls back to the home slug when the pathname is empty", async () => {
    mockHeaders.mockResolvedValue(headerMap({}) as never);
    mockReadPageStory.mockResolvedValue({ content: { isDark: false } } as never);
    await getPageTheme();
    expect(mockReadPageStory).toHaveBeenCalledWith("home", { draft: false });
  });

  it("strips leading and trailing slashes when deriving the slug", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "//work/foo//" }) as never);
    mockReadPageStory.mockResolvedValue({ content: {} } as never);
    await getPageTheme();
    expect(mockReadPageStory).toHaveBeenCalledWith("work/foo", { draft: false });
  });

  it("strips the public locale prefix before fetching the story", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/de/cv" }) as never);
    mockReadPageStory.mockResolvedValue({ content: {} } as never);
    await getPageTheme();
    expect(mockReadPageStory).toHaveBeenCalledWith("cv", { draft: false });
  });

  it("fetches the draft version when draft mode is enabled", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/home" }) as never);
    mockDraftMode.mockResolvedValue({ isEnabled: true } as never);
    mockReadPageStory.mockResolvedValue({ content: {} } as never);
    await getPageTheme();
    expect(mockReadPageStory).toHaveBeenCalledWith("home", { draft: true });
  });

  it("fetches the draft version in development even without draft mode", async () => {
    vi.stubEnv("NODE_ENV", "development");
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/home" }) as never);
    mockReadPageStory.mockResolvedValue({ content: {} } as never);
    await getPageTheme();
    expect(mockReadPageStory).toHaveBeenCalledWith("home", { draft: true });
  });

  it("returns light when the story lookup throws", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/work/foo" }) as never);
    mockReadPageStory.mockRejectedValue(new Error("boom"));
    await expect(getPageTheme()).resolves.toBe("light");
  });

  it("returns light when readPageStory resolves to null", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/work/foo" }) as never);
    mockReadPageStory.mockResolvedValue(null as never);
    await expect(getPageTheme()).resolves.toBe("light");
  });
});

describe("getPageAccent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
    mockDraftMode.mockResolvedValue({ isEnabled: false } as Awaited<ReturnType<typeof draftMode>>);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns null in the Storyblok editor without fetching", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-storyblok-editor": "1" }) as never);
    await expect(getPageAccent()).resolves.toBeNull();
    expect(mockReadPageStory).not.toHaveBeenCalled();
  });

  it("returns the work page hex and ignores other components", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/work/sentiment" }) as never);
    mockReadPageStory.mockResolvedValue({
      content: { component: "work", accentColor: "#ec6839" },
    } as never);
    await expect(getPageAccent()).resolves.toBe("#ec6839");
  });

  it("returns null on a regular page even if a leftover hex is present", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/about" }) as never);
    mockReadPageStory.mockResolvedValue({
      content: { component: "page", accentColor: "#ec6839" },
    } as never);
    await expect(getPageAccent()).resolves.toBeNull();
  });

  it("returns null when the work page has no accent", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/work/foo" }) as never);
    mockReadPageStory.mockResolvedValue({ content: { component: "work" } } as never);
    await expect(getPageAccent()).resolves.toBeNull();
  });
});

describe("getPageScale", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
    mockDraftMode.mockResolvedValue({ isEnabled: false } as Awaited<ReturnType<typeof draftMode>>);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the design widths of a work page that scales", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/work/shooting" }) as never);
    mockReadPageStory.mockResolvedValue({
      content: { component: "work", scaleWithViewport: true, designWidth: "1920" },
    } as never);

    await expect(getPageScale()).resolves.toEqual({ desktop: 1920, tablet: 834, mobile: 390 });
  });

  it("returns null for a work page that did not opt in", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/work/plain" }) as never);
    mockReadPageStory.mockResolvedValue({ content: { component: "work" } } as never);

    await expect(getPageScale()).resolves.toBeNull();
  });

  it("returns null in the Storyblok editor without fetching", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-storyblok-editor": "1" }) as never);

    await expect(getPageScale()).resolves.toBeNull();
    expect(mockReadPageStory).not.toHaveBeenCalled();
  });

  it("returns null when the story cannot be read", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/work/broken" }) as never);
    mockReadPageStory.mockRejectedValue(new Error("boom"));

    await expect(getPageScale()).resolves.toBeNull();
  });
});

describe("workPageScale", () => {
  it("ignores the fields on anything but a work page", () => {
    expect(workPageScale({ component: "page", scaleWithViewport: true })).toBeNull();
    expect(workPageScale(null)).toBeNull();
    expect(workPageScale({ component: "work", scaleWithViewport: true })).not.toBeNull();
  });
});

describe("getPageLocale", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
    mockDraftMode.mockResolvedValue({ isEnabled: false } as Awaited<ReturnType<typeof draftMode>>);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the language a page story names", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/legal-notice" }) as never);
    mockReadPageStory.mockResolvedValue({
      content: { component: "page", language: "de_DE" },
    } as never);

    await expect(getPageLocale()).resolves.toBe("de_DE");
  });

  it("returns null for an empty or unknown language", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/about" }) as never);
    mockReadPageStory.mockResolvedValueOnce({
      content: { component: "page", language: "" },
    } as never);
    await expect(getPageLocale()).resolves.toBeNull();

    mockReadPageStory.mockResolvedValueOnce({ content: { language: "german" } } as never);
    await expect(getPageLocale()).resolves.toBeNull();
  });

  it("returns null when the story cannot be read", async () => {
    mockHeaders.mockResolvedValue(headerMap({ "x-pathname": "/about" }) as never);
    mockReadPageStory.mockRejectedValue(new Error("boom"));

    await expect(getPageLocale()).resolves.toBeNull();
  });
});
