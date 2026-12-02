// @vitest-environment node
import type * as Observability from "@httpjpg/observability/sentry/server.ts";
import type * as StoryblokNext from "@httpjpg/storyblok-next";

vi.mock("@httpjpg/storyblok-next", () => ({ readStory: vi.fn() }));
vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));
vi.mock("@/lib/og-ascii", () => ({
  imageToAscii: vi.fn(async () => ({ text: "ascii", cols: 1, rows: 1 })),
}));

const { enforceRateLimit } = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
}));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
interface JsxNode {
  type?: unknown;
  props?: { children?: unknown };
}

function evaluateJsx(node: unknown): void {
  if (!node || typeof node !== "object") return;
  const n = node as JsxNode;
  if (typeof n.type === "function") {
    evaluateJsx((n.type as (p: unknown) => unknown)(n.props));
    return;
  }
  const children = n.props?.children;
  if (Array.isArray(children)) {
    children.forEach(evaluateJsx);
  } else if (children) {
    evaluateJsx(children);
  }
}

vi.mock("next/og", () => ({
  ImageResponse: vi.fn(function MockImageResponse(
    this: { ok: boolean; status: number },
    jsx: unknown,
  ) {
    evaluateJsx(jsx);
    this.ok = true;
    this.status = 200;
  }),
}));

const originalFetch = globalThis.fetch;
beforeAll(() => {
  globalThis.fetch = vi.fn(async () => {
    return {
      ok: true,
      status: 200,
      text: async () =>
        "@font-face { src: url(https://fonts.gstatic.com/s/x/v1/abc.ttf) format('truetype'); }",
      arrayBuffer: async () => new ArrayBuffer(8),
    } as Response;
  });
});
afterAll(() => {
  globalThis.fetch = originalFetch;
});

import type { NextRequest } from "next/server";

const { readStory } = (await import("@httpjpg/storyblok-next")) as typeof StoryblokNext;
const { captureServerException } =
  (await import("@httpjpg/observability/sentry/server.ts")) as typeof Observability;
const { GET } = await import("./route");

const mockedReadStory = vi.mocked(readStory);
const mockedCapture = vi.mocked(captureServerException);

function callGET(slug: string[]) {
  return GET(new Request("https://example.com/api/og/" + slug.join("/")) as NextRequest, {
    params: Promise.resolve({ slug }),
  });
}

function validWorkStory() {
  return {
    name: "P",
    content: {
      component: "work",
      title: "T",
      images: [{ filename: "//a.storyblok.com/f/1/cover.jpg" }],
    },
  } as never;
}

describe("GET /api/og/[...slug]", () => {
  beforeEach(() => {
    mockedReadStory.mockReset();
    mockedCapture.mockReset();
    enforceRateLimit.mockReset();
    enforceRateLimit.mockResolvedValue(null);
  });

  it("short-circuits when rate limited", async () => {
    enforceRateLimit.mockResolvedValueOnce(new Response(null, { status: 429 }) as never);

    const res = await callGET(["work", "my-project"]);

    expect(res.status).toBe(429);
    expect(mockedReadStory).not.toHaveBeenCalled();
  });

  it("reports a 500 when the Google Fonts CSS fetch fails", async () => {
    mockedReadStory.mockResolvedValueOnce(validWorkStory());
    const prev = globalThis.fetch;
    globalThis.fetch = vi.fn(async () => ({ ok: false, status: 503 }) as Response);
    const res = await callGET(["font-css-fail"]);
    globalThis.fetch = prev;
    expect(res.status).toBe(500);
    expect(mockedCapture).toHaveBeenCalledTimes(1);
  });

  it("reports a 500 when the CSS contains no TTF URL", async () => {
    mockedReadStory.mockResolvedValueOnce(validWorkStory());
    const prev = globalThis.fetch;
    globalThis.fetch = vi.fn(
      async () =>
        ({
          ok: true,
          status: 200,
          text: async () => "body { font-family: sans; }",
        }) as Response,
    );
    const res = await callGET(["font-no-ttf"]);
    globalThis.fetch = prev;
    expect(res.status).toBe(500);
  });

  it("reports a 500 when the font binary fetch fails", async () => {
    mockedReadStory.mockResolvedValueOnce(validWorkStory());
    const prev = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const href = String(input);
      if (href.includes("fonts.googleapis.com")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            "@font-face { src: url(https://fonts.gstatic.com/s/x/v1/abc.ttf) format('truetype'); }",
        } as Response;
      }
      return { ok: false, status: 500 } as Response;
    });
    const res = await callGET(["font-bin-fail"]);
    globalThis.fetch = prev;
    expect(res.status).toBe(500);
  });

  it("returns 404 when no story is found", async () => {
    mockedReadStory.mockResolvedValueOnce(null as never);
    const res = await callGET(["work", "missing"]);
    expect(res.status).toBe(404);
    expect(mockedReadStory).toHaveBeenCalledWith("work/missing");
  });

  it("refuses to fetch images hosted off the Storyblok CDN", async () => {
    mockedReadStory.mockResolvedValueOnce({
      content: {
        component: "work",
        images: [{ filename: "https://attacker.example/cover.jpg" }],
      },
    } as never);
    const res = await callGET(["work", "spoof"]);
    expect(res.status).toBe(422);
    expect(await res.text()).toBe("Image source not allowed");
  });

  it("forwards unexpected errors to Sentry and responds 500", async () => {
    mockedReadStory.mockRejectedValueOnce(new Error("boom"));
    const res = await callGET(["work", "broken"]);
    expect(res.status).toBe(500);
    expect(mockedCapture).toHaveBeenCalledTimes(1);
    const [error, ctx] = mockedCapture.mock.calls[0]!;
    expect((error as Error).message).toBe("boom");
    expect(ctx).toMatchObject({ tags: { route: "og" }, extra: { slug: "work/broken" } });
  });

  it("renders the work layout for a published work story", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "Project",
      content: {
        component: "work",
        title: "Project Title",
        date: "2024-06-01",
        isDark: true,
        images: [{ filename: "//a.storyblok.com/f/1/cover.jpg" }],
      },
    } as never);
    const res = await callGET(["work", "my-project"]);
    expect(res.status).toBe(200);
    const { ImageResponse } = await import("next/og");
    expect(ImageResponse).toHaveBeenCalledTimes(1);
    const [, opts] = vi.mocked(ImageResponse).mock.calls[0]!;
    expect(opts).toMatchObject({ width: 1200, height: 630 });
    expect(opts?.fonts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "Sans", weight: 400 }),
        expect.objectContaining({ name: "Headline", weight: 400 }),
      ]),
    );
  });

  it("renders the page layout for a non-work story with an image", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "CV",
      content: {
        component: "page",
        images: [{ filename: "//a.storyblok.com/f/1/cv.jpg" }],
      },
    } as never);
    const res = await callGET(["cv"]);
    expect(res.status).toBe(200);
  });

  it("renders the page layout without an image when none is set", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "About",
      content: { component: "page" },
    } as never);
    const res = await callGET(["about"]);
    expect(res.status).toBe(200);
  });

  it("falls back to the story name when title is missing", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "Fallback Name",
      content: {
        component: "work",
        images: [{ filename: "//a.storyblok.com/f/1/cover.jpg" }],
      },
    } as never);
    const res = await callGET(["work", "fallback"]);
    expect(res.status).toBe(200);
  });

  it("lets shared caches keep a card for the CMS hour", async () => {
    mockedReadStory.mockResolvedValueOnce(validWorkStory());
    await callGET(["work", "cached"]);
    const { ImageResponse } = await import("next/og");
    const [, opts] = vi.mocked(ImageResponse).mock.calls.at(-1)!;
    expect(opts?.headers).toEqual({
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    });
  });

  it("redirects to the share image an editor chose", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "P",
      content: {
        component: "work",
        og_image: { filename: "https://a.storyblok.com/f/1/share.jpg", focus: "" },
        images: [{ filename: "//a.storyblok.com/f/1/cover.jpg" }],
      },
    } as never);
    const { ImageResponse } = await import("next/og");
    vi.mocked(ImageResponse).mockClear();

    const res = await callGET(["work", "chosen"]);

    expect(res.status).toBe(307);
    expect(res.headers.get("Location")).toBe(
      "https://a.storyblok.com/f/1/share.jpg/m/1200x630/smart/filters:quality(75)",
    );
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=3600");
    expect(ImageResponse).not.toHaveBeenCalled();
  });

  it("ignores a share image that is not on the Storyblok CDN", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "P",
      content: { component: "page", og_image: { filename: "https://attacker.example/x.jpg" } },
    } as never);

    const res = await callGET(["about"]);

    expect(res.status).toBe(200);
  });

  it("puts a post's first picture on its card, skipping videos", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "*harbour* dump",
      content: {
        component: "post",
        date: "2026-11-30 14:05",
        images: [
          { component: "post_image", image: { filename: "https://a.storyblok.com/f/1/clip.mp4" } },
          { component: "post_image", image: { filename: "https://a.storyblok.com/f/1/ferry.jpg" } },
        ],
      },
    } as never);
    const { ImageResponse } = await import("next/og");
    vi.mocked(ImageResponse).mockClear();

    const res = await callGET(["feed", "20261130-a"]);

    expect(res.status).toBe(200);
    const [jsx] = vi.mocked(ImageResponse).mock.calls[0]!;
    expect((jsx as { props: Record<string, unknown> }).props).toMatchObject({
      variant: "page",
      title: "HARBOUR DUMP",
      year: "2026",
      imageUrl: "https://a.storyblok.com/f/1/ferry.jpg/m/280x210/smart",
    });
  });

  it("falls back to the track's artwork for a music-only post", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "idc w b4u",
      content: {
        component: "post",
        music: [{ artwork: "https://a.storyblok.com/f/1/art.jpeg" }],
      },
    } as never);
    const { ImageResponse } = await import("next/og");
    vi.mocked(ImageResponse).mockClear();

    await callGET(["feed", "music"]);

    const [jsx] = vi.mocked(ImageResponse).mock.calls[0]!;
    expect((jsx as { props: Record<string, unknown> }).props).toMatchObject({
      imageUrl: "https://a.storyblok.com/f/1/art.jpeg/m/280x210/smart",
    });
  });

  it("renders a text card for a post whose artwork lives elsewhere", async () => {
    mockedReadStory.mockResolvedValueOnce({
      name: "idc w b4u",
      content: { component: "post", music: [{ artwork: "https://i1.sndcdn.com/art.jpg" }] },
    } as never);
    const { ImageResponse } = await import("next/og");
    vi.mocked(ImageResponse).mockClear();

    const res = await callGET(["feed", "elsewhere"]);

    expect(res.status).toBe(200);
    const [jsx] = vi.mocked(ImageResponse).mock.calls[0]!;
    expect((jsx as { props: Record<string, unknown> }).props).toMatchObject({ imageUrl: null });
  });
});
