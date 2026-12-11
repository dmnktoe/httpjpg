// @vitest-environment node
vi.mock("@httpjpg/env", () => ({ env: { NEXT_PUBLIC_APP_URL: "https://httpjpg.test/" } }));

const { getSearchIndex, getSiteConfig, getSeoDefaults, getAuthor, captureServerException } =
  vi.hoisted(() => ({
    getSearchIndex: vi.fn(),
    getSiteConfig: vi.fn(),
    getSeoDefaults: vi.fn(),
    getAuthor: vi.fn(),
    captureServerException: vi.fn(),
  }));

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({ captureServerException }));
vi.mock("@/lib/queries/search-index", () => ({ getSearchIndex }));
vi.mock("next/navigation", () => ({ unstable_rethrow: vi.fn() }));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/queries/config", () => ({ getSiteConfig, getSeoDefaults, getAuthor }));

import { connection } from "next/server";

import { GET } from "./route";

beforeEach(() => {
  vi.clearAllMocks();
  getSiteConfig.mockResolvedValue({ name: "httpjpg" });
  getSeoDefaults.mockResolvedValue({ description: "Brutalist\nportfolio" });
  getAuthor.mockResolvedValue({ name: "Domenik", url: "https://httpjpg.test" });
});

describe("GET /llms.txt", () => {
  it("asks for the request before it reads the index", async () => {
    const order: string[] = [];
    vi.mocked(connection).mockImplementationOnce(async () => {
      order.push("connection");
    });
    getSearchIndex.mockImplementationOnce(async () => {
      order.push("index");
      return [];
    });

    await GET();

    expect(order).toEqual(["connection", "index"]);
  });

  it("renders an llmstxt.org index from the search corpus", async () => {
    getSearchIndex.mockResolvedValueOnce([
      { kind: "page", href: "/about", title: "About", tags: [], excerpt: "Hello there." },
      {
        kind: "work",
        href: "/work/old",
        title: "Old [draft]",
        tags: ["Design"],
        excerpt: "x".repeat(400),
        date: "2020-01-01",
      },
      { kind: "work", href: "/work/new", title: "New", tags: [], excerpt: "", date: "2024-01-01" },
    ]);

    const response = await GET();
    const body = await response.text();

    expect(response.headers.get("content-type")).toMatch(/text\/markdown/);
    expect(body.startsWith("# httpjpg\n\n> Brutalist portfolio\n")).toBe(true);
    expect(body).toContain("Portfolio of Domenik (https://httpjpg.test).");
    expect(body.indexOf("/work/new")).toBeLessThan(body.indexOf("/work/old"));
    expect(body).toContain("- [New](https://httpjpg.test/work/new)\n");
    expect(body).toContain("- [Old draft](https://httpjpg.test/work/old): Design — ");
    expect(body).toContain("…");
    expect(body).toContain("## Pages\n\n- [About](https://httpjpg.test/about): Hello there.");
    expect(body).toContain("- [Sitemap](https://httpjpg.test/sitemap.xml)");
  });

  it("falls back through seo title and base url and skips empty sections", async () => {
    getSiteConfig.mockResolvedValueOnce({ name: "" });
    getSeoDefaults.mockResolvedValueOnce({ title: "SEO Title" });
    getAuthor.mockResolvedValueOnce({ name: "Domenik" });
    getSearchIndex.mockResolvedValueOnce([
      { kind: "work", href: "https://elsewhere.test/x", title: "Ext", tags: [], excerpt: "" },
      { kind: "work", href: "/work/undated", title: "Undated", tags: [], excerpt: "" },
    ]);

    const body = await (await GET()).text();

    expect(body.startsWith("# SEO Title\n\nPortfolio of Domenik.\n")).toBe(true);
    expect(body).toContain("- [Ext](https://elsewhere.test/x)\n");
    expect(body).not.toContain("## Pages");

    getSiteConfig.mockResolvedValueOnce({ name: "" });
    getSeoDefaults.mockResolvedValueOnce({});
    getAuthor.mockResolvedValueOnce(null);
    getSearchIndex.mockResolvedValueOnce([]);

    const bare = await (await GET()).text();

    expect(bare.startsWith("# https://httpjpg.test\n\n## Optional")).toBe(true);
  });

  it("503s and reports when the index is unavailable", async () => {
    getSearchIndex.mockRejectedValueOnce(new Error("down"));

    const response = await GET();

    expect(response.status).toBe(503);
    expect(captureServerException).toHaveBeenCalled();
  });
});
