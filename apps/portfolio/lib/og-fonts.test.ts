// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { loadFonts } from "./og-fonts";

const CSS = "src: url(https://fonts.gstatic.com/s/font/v1/font.ttf) format('truetype')";

function hangUntilAborted(_url: string, init?: RequestInit): Promise<Response> {
  return new Promise((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("loadFonts", () => {
  it("gives up on a font host that hangs and asks again for the next card", async () => {
    const timeout = new AbortController();
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(timeout.signal);
    vi.stubGlobal("fetch", vi.fn(hangUntilAborted));

    const hung = loadFonts();
    timeout.abort(new Error("timed out"));
    await expect(hung).rejects.toThrow("timed out");

    vi.spyOn(AbortSignal, "timeout").mockReturnValue(new AbortController().signal);
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.endsWith(".ttf") ? new Response(new ArrayBuffer(8)) : new Response(CSS),
      ),
    );
    const fonts = await loadFonts();

    expect(fonts.length).toBeGreaterThan(0);
    expect(fonts[0]?.data.byteLength).toBe(8);
  });
});
