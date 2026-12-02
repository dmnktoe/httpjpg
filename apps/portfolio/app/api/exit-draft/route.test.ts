// @vitest-environment node
vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { disable } = vi.hoisted(() => ({ disable: vi.fn() }));

vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ disable })),
}));

import { NextRequest } from "next/server";

import { GET } from "./route";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/exit-draft", () => {
  it("disables draft mode and redirects to the cleaned redirect param", async () => {
    const request = new NextRequest("http://localhost/api/exit-draft?redirect=/about%3F_draft%3D1");

    const response = await GET(request);

    expect(disable).toHaveBeenCalledOnce();
    expect(response.status).toBe(307);
    const location = response.headers.get("location") || "";
    expect(location).not.toContain("_draft");
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });

  it("falls back to the referer header when no redirect param is set", async () => {
    const request = new NextRequest("http://localhost/api/exit-draft", {
      headers: { referer: "http://localhost/work" },
    });

    const response = await GET(request);

    expect(response.headers.get("location")).toContain("/work");
  });

  it("falls back to / when there is no redirect or referer", async () => {
    const response = await GET(new NextRequest("http://localhost/api/exit-draft"));
    expect(response.headers.get("location")).toBe("http://localhost/");
  });

  it.each([
    ["an absolute URL", "https://evil.example/phish"],
    ["a protocol-relative URL", "//evil.example/phish"],
    ["a backslash path", "/\\evil.example/phish"],
    ["a script URL", "javascript:alert(1)"],
  ])("redirects home instead of to %s", async (_, target) => {
    const request = new NextRequest(
      `http://localhost/api/exit-draft?redirect=${encodeURIComponent(target)}`,
    );

    const response = await GET(request);

    expect(response.headers.get("location")).toBe("http://localhost/");
  });

  it("redirects home instead of to another site's referer", async () => {
    const request = new NextRequest("http://localhost/api/exit-draft", {
      headers: { referer: "https://evil.example/work" },
    });

    const response = await GET(request);

    expect(response.headers.get("location")).toBe("http://localhost/");
  });

  it("redirects home when the referer does not parse", async () => {
    const request = new NextRequest("http://localhost/api/exit-draft", {
      headers: { referer: "http://[not-a-host" },
    });

    const response = await GET(request);

    expect(response.headers.get("location")).toBe("http://localhost/");
  });

  it("redirects home when draftMode throws", async () => {
    const { draftMode } = await import("next/headers");
    vi.mocked(draftMode).mockRejectedValueOnce(new Error("boom"));
    const { captureServerException } = await import("@httpjpg/observability/sentry/server.ts");
    const response = await GET(new NextRequest("http://localhost/api/exit-draft"));
    expect(response.headers.get("location")).toBe("http://localhost/");
    expect(captureServerException).toHaveBeenCalled();
  });
});
