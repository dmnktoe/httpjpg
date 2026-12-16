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
  readStory: vi.fn(),
}));

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

import { getStoryblokApi } from "@httpjpg/storyblok-api";
import { readStory } from "@httpjpg/storyblok-next";
import { cacheLife } from "next/cache";

import { getAdjacentWork, readPageStory, getRecentWork } from "./work";

const mockGetStoryblokApi = vi.mocked(getStoryblokApi);
const mockReadStory = vi.mocked(readStory);

function workStory(overrides: Record<string, unknown> = {}) {
  return {
    uuid: "u",
    slug: "demo",
    full_slug: "work/demo",
    name: "Demo",
    content: { title: "Demo", date: "2026-01-01" },
    ...overrides,
  };
}

describe("readPageStory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates to readStory with the work-list relation", async () => {
    mockReadStory.mockResolvedValue({ uuid: "u" } as never);
    await readPageStory("work/demo", { draft: true });
    expect(mockReadStory).toHaveBeenCalledWith("work/demo", {
      draft: true,
      relations: ["work_list.work"],
    });
  });

  it("forwards the draft flag through to readStory", async () => {
    mockReadStory.mockResolvedValue({ uuid: "u" } as never);
    await readPageStory("home", { draft: false });
    expect(mockReadStory).toHaveBeenCalledWith("home", {
      draft: false,
      relations: ["work_list.work"],
    });
  });

  it("forwards a non-default language through to readStory", async () => {
    mockReadStory.mockResolvedValue({ uuid: "u" } as never);
    await readPageStory("cv", { draft: false, language: "de" });
    expect(mockReadStory).toHaveBeenCalledWith("cv", {
      draft: false,
      relations: ["work_list.work"],
      language: "de",
    });
  });
});

describe("getRecentWork", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  function setupRecentWork(
    publishedStories: Array<ReturnType<typeof workStory> & { first_published_at?: string | null }>,
    draftStories: ReturnType<typeof workStory>[] = [],
  ) {
    const getStories = vi.fn(async (args: { version?: string }) => {
      if (args.version === "published") {
        return { stories: publishedStories };
      }
      return { stories: draftStories };
    });
    mockGetStoryblokApi.mockReturnValue({ getStories } as never);
    return getStories;
  }

  function published(overrides: Record<string, unknown> = {}) {
    return { ...workStory(overrides), first_published_at: "2026-01-01" };
  }

  it("partitions stories into projects vs websites by tag", async () => {
    setupRecentWork([
      published({
        uuid: "p1",
        slug: "projects-1",
        full_slug: "work/projects-1",
        tag_list: ["Projects"],
      }),
      published({
        uuid: "c1",
        slug: "websites-1",
        full_slug: "work/websites-1",
        tag_list: ["Websites"],
      }),
      published({ uuid: "u1", slug: "untagged", full_slug: "work/untagged", tag_list: [] }),
    ]);

    const result = await getRecentWork();
    const projectsIds = result.projectsWork.map((w) => w.id);
    const websitesIds = result.websitesWork.map((w) => w.id);
    expect(projectsIds).toEqual(expect.arrayContaining(["p1", "u1"]));
    expect(projectsIds).not.toContain("c1");
    expect(websitesIds).toEqual(["c1"]);
  });

  it("filters out stories nested deeper than work/<slug>", async () => {
    setupRecentWork([
      published({ uuid: "ok", slug: "direct", full_slug: "work/direct" }),
      published({ uuid: "nested", slug: "nested", full_slug: "work/nested/child" }),
    ]);
    const result = await getRecentWork();
    const ids = [...result.projectsWork, ...result.websitesWork].map((w) => w.id);
    expect(ids).toContain("ok");
    expect(ids).not.toContain("nested");
  });

  it("hides unpublished stories in production", async () => {
    setupRecentWork(
      [{ ...workStory({ uuid: "draft", slug: "draft-one" }), first_published_at: null }],
      [workStory({ uuid: "draft", slug: "draft-one", full_slug: "work/draft-one" })],
    );
    const result = await getRecentWork();
    expect(result.projectsWork).toEqual([]);
    expect(result.websitesWork).toEqual([]);
  });

  it("lists drafts, flagged as such, under pnpm dev", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.resetModules();
    try {
      const { getRecentWork: getDevRecentWork } = await import("./work");
      setupRecentWork(
        [published({ uuid: "live", slug: "live-one", full_slug: "work/live-one" })],
        [
          workStory({ uuid: "live", slug: "live-one", full_slug: "work/live-one" }),
          workStory({ uuid: "wip", slug: "wip", full_slug: "work/wip", name: "WIP", content: {} }),
        ],
      );
      const result = await getDevRecentWork();
      expect(result.projectsWork.map((w) => [w.id, w.isDraft])).toEqual([
        ["live", false],
        ["wip", true],
      ]);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it("lists the published version, not a draft edit, in production", async () => {
    const getStories = setupRecentWork(
      [published({ uuid: "live", slug: "live-one", full_slug: "work/live-one" })],
      [
        workStory({
          uuid: "live",
          slug: "live-one",
          full_slug: "work/live-one",
          content: { title: "Unreleased rename", images: [{ filename: "https://a.test/new.jpg" }] },
        }),
      ],
    );
    const result = await getRecentWork();
    expect(result.projectsWork[0]?.title).toBe("Demo");
    expect(result.projectsWork[0]?.imageUrl).toBeUndefined();
    expect(getStories).toHaveBeenCalledTimes(1);
    expect(getStories).toHaveBeenCalledWith(
      expect.objectContaining({ version: "published", sort_by: "content.date:desc" }),
    );
  });

  it("marks stories with first_published_at as not draft", async () => {
    setupRecentWork([published({ uuid: "live", slug: "live-one", full_slug: "work/live-one" })]);
    const result = await getRecentWork();
    expect(result.projectsWork[0]?.isDraft).toBe(false);
  });

  it("uses the external link as the slug when external_only is true", async () => {
    setupRecentWork([
      published({
        uuid: "ext",
        slug: "external-1",
        full_slug: "work/external-1",
        content: { title: "Ext", external_only: true, link: { url: "https://example.com/case" } },
      }),
    ]);
    const result = await getRecentWork();
    expect(result.projectsWork[0]?.slug).toBe("https://example.com/case");
    expect(result.projectsWork[0]?.isExternal).toBe(true);
    expect(result.projectsWork[0]?.externalUrl).toBe("https://example.com/case");
  });

  it("keeps an external_only work without a link on its own page", async () => {
    setupRecentWork([
      published({
        uuid: "nolink",
        slug: "external-2",
        full_slug: "work/external-2",
        content: { title: "No link", external_only: true },
      }),
    ]);
    const result = await getRecentWork();
    expect(result.projectsWork[0]?.slug).toBe("external-2");
    expect(result.projectsWork[0]?.isExternal).toBe(false);
  });

  it("exposes externalUrl when the story has a link but is not external_only", async () => {
    setupRecentWork([
      published({
        uuid: "prev",
        slug: "internal-1",
        full_slug: "work/internal-1",
        tag_list: ["Websites"],
        content: { title: "Website case", link: { url: "https://client.example/preview" } },
      }),
    ]);
    const result = await getRecentWork();
    expect(result.websitesWork[0]?.slug).toBe("internal-1");
    expect(result.websitesWork[0]?.isExternal).toBe(false);
    expect(result.websitesWork[0]?.externalUrl).toBe("https://client.example/preview");
  });

  it("falls back to story.name when content.title is missing", async () => {
    setupRecentWork([
      published({
        uuid: "fallback",
        slug: "fallback-slug",
        full_slug: "work/fallback-slug",
        name: "Fallback Name",
        content: {},
      }),
    ]);
    const result = await getRecentWork();
    expect(result.projectsWork[0]?.title).toBe("Fallback Name");
  });

  it("holds an empty list for seconds instead of the cms hour", async () => {
    setupRecentWork([], []);
    await expect(getRecentWork()).resolves.toEqual({ projectsWork: [], websitesWork: [] });
    expect(vi.mocked(cacheLife)).toHaveBeenLastCalledWith("seconds");
  });

  it("holds a list with work for the cms hour", async () => {
    const live = {
      ...workStory({ uuid: "live", slug: "live-one", full_slug: "work/live-one" }),
      first_published_at: "2026-01-01",
    };
    setupRecentWork([live], [live]);
    await getRecentWork();
    expect(vi.mocked(cacheLife)).toHaveBeenLastCalledWith("cms");
  });

  it("returns empty arrays and logs when the API throws", async () => {
    mockGetStoryblokApi.mockReturnValue({
      getStories: vi.fn(async () => {
        throw new Error("boom");
      }),
    } as never);
    await expect(getRecentWork()).resolves.toEqual({ projectsWork: [], websitesWork: [] });
    expect(console.error).toHaveBeenCalledWith("Error fetching work items:", expect.any(Error));
  });
});

describe("getAdjacentWork", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function setupAdjacent(stories: ReturnType<typeof workStory>[]) {
    mockGetStoryblokApi.mockReturnValue({
      getStories: vi.fn(async () => ({ stories })),
    } as never);
  }

  it("returns prev/next when the current slug is in the middle", async () => {
    setupAdjacent([
      workStory({ slug: "a", full_slug: "work/a", content: { title: "A" } }),
      workStory({ slug: "b", full_slug: "work/b", content: { title: "B" } }),
      workStory({ slug: "c", full_slug: "work/c", content: { title: "C" } }),
    ]);
    const result = await getAdjacentWork("b");
    expect(result.prev).toEqual({ slug: "a", title: "A" });
    expect(result.next).toEqual({ slug: "c", title: "C" });
  });

  it("returns no prev for the first story", async () => {
    setupAdjacent([
      workStory({ slug: "a", full_slug: "work/a", content: { title: "A" } }),
      workStory({ slug: "b", full_slug: "work/b", content: { title: "B" } }),
    ]);
    const result = await getAdjacentWork("a");
    expect(result.prev).toBeUndefined();
    expect(result.next).toEqual({ slug: "b", title: "B" });
  });

  it("returns no next for the last story", async () => {
    setupAdjacent([
      workStory({ slug: "a", full_slug: "work/a", content: { title: "A" } }),
      workStory({ slug: "b", full_slug: "work/b", content: { title: "B" } }),
    ]);
    const result = await getAdjacentWork("b");
    expect(result.next).toBeUndefined();
    expect(result.prev).toEqual({ slug: "a", title: "A" });
  });

  it("returns an empty object when the slug is not in the list", async () => {
    setupAdjacent([workStory({ slug: "a", full_slug: "work/a", content: { title: "A" } })]);
    await expect(getAdjacentWork("missing")).resolves.toEqual({});
  });

  it("skips nested work entries when computing adjacency", async () => {
    setupAdjacent([
      workStory({ slug: "a", full_slug: "work/a", content: { title: "A" } }),
      workStory({ slug: "nested", full_slug: "work/nested/child", content: { title: "Nested" } }),
      workStory({ slug: "b", full_slug: "work/b", content: { title: "B" } }),
    ]);
    const result = await getAdjacentWork("a");
    expect(result.next).toEqual({ slug: "b", title: "B" });
  });

  it("falls back to the story name when content.title is missing", async () => {
    setupAdjacent([
      workStory({ slug: "a", full_slug: "work/a", name: "A Name", content: {} }),
      workStory({ slug: "b", full_slug: "work/b", name: "B Name", content: {} }),
    ]);
    const result = await getAdjacentWork("a");
    expect(result.next).toEqual({ slug: "b", title: "B Name" });
  });

  it("holds a failed read for seconds and a list for the cms hour", async () => {
    mockGetStoryblokApi.mockReturnValue({
      getStories: vi.fn(async () => ({ stories: [] })),
    } as never);
    await expect(getAdjacentWork("any")).resolves.toEqual({});
    expect(vi.mocked(cacheLife)).toHaveBeenLastCalledWith("seconds");

    setupAdjacent([workStory({ uuid: "a", slug: "a", full_slug: "work/a" })]);
    await getAdjacentWork("a");
    expect(vi.mocked(cacheLife)).toHaveBeenLastCalledWith("cms");
  });

  it("returns an empty object when the API throws", async () => {
    mockGetStoryblokApi.mockReturnValue({
      getStories: vi.fn(async () => {
        throw new Error("offline");
      }),
    } as never);
    await expect(getAdjacentWork("a")).resolves.toEqual({});
  });
});
