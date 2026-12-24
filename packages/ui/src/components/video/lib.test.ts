import { describe, expect, it } from "vitest";

import {
  getVimeoHash,
  getVimeoId,
  getYouTubeId,
  resolveAspectRatio,
  resolveMediaAspectRatio,
  toDimension,
} from "./lib";

describe("getYouTubeId", () => {
  it("extracts an id from a watch url", () => {
    expect(getYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("accepts a bare 11-character id", () => {
    expect(getYouTubeId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it.each([
    "https://youtu.be/dQw4w9WgXcQ?si=abc",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "https://www.youtube.com/v/dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/live/dQw4w9WgXcQ?feature=share",
    "https://m.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ&t=12s",
    "https://www.youtube.com/watch?list=PLabcdefghi&v=dQw4w9WgXcQ",
  ])("extracts the id from the share link %s", (url) => {
    expect(getYouTubeId(url)).toBe("dQw4w9WgXcQ");
  });

  it("hands back what it cannot read", () => {
    expect(getYouTubeId("https://example.com/clip")).toBe("https://example.com/clip");
  });
});

describe("getVimeoId", () => {
  it("extracts a numeric id from a vimeo url", () => {
    expect(getVimeoId("https://vimeo.com/123456789")).toBe("123456789");
  });

  it("accepts a bare numeric id", () => {
    expect(getVimeoId("987654321")).toBe("987654321");
  });

  it.each([
    "https://player.vimeo.com/video/123456789",
    "https://vimeo.com/channels/staffpicks/123456789",
    "https://vimeo.com/groups/motion/videos/123456789",
    "https://vimeo.com/showcase/55555/video/123456789",
    "https://vimeo.com/123456789/ab12cd34ef",
  ])("extracts the id from the share link %s", (url) => {
    expect(getVimeoId(url)).toBe("123456789");
  });
});

describe("getVimeoHash", () => {
  it("reads the key of an unlisted video from either form of its link", () => {
    expect(getVimeoHash("https://vimeo.com/123456789/ab12cd34ef?share=copy")).toBe("ab12cd34ef");
    expect(getVimeoHash("https://player.vimeo.com/video/123456789?h=ab12cd34ef")).toBe(
      "ab12cd34ef",
    );
  });

  it("finds none on a public video", () => {
    expect(getVimeoHash("https://vimeo.com/123456789")).toBeUndefined();
    expect(getVimeoHash("123456789")).toBeUndefined();
  });
});

describe("resolveAspectRatio", () => {
  it("returns undefined for empty and whitespace values", () => {
    expect(resolveAspectRatio()).toBeUndefined();
    expect(resolveAspectRatio("")).toBeUndefined();
    expect(resolveAspectRatio("   ")).toBeUndefined();
  });

  it("returns trimmed ratios", () => {
    expect(resolveAspectRatio("16/9")).toBe("16/9");
    expect(resolveAspectRatio(" 21/9 ")).toBe("21/9");
  });
});

describe("toDimension", () => {
  it("accepts positive numbers and numeric strings", () => {
    expect(toDimension(1920)).toBe(1920);
    expect(toDimension("200")).toBe(200);
  });

  it("rejects invalid values", () => {
    expect(toDimension(0)).toBeUndefined();
    expect(toDimension("")).toBeUndefined();
    expect(toDimension("abc")).toBeUndefined();
  });
});

describe("resolveMediaAspectRatio", () => {
  it("builds a ratio from asset dimensions", () => {
    expect(resolveMediaAspectRatio(1920, 200)).toBe("1920/200");
  });

  it("returns undefined when either dimension is missing", () => {
    expect(resolveMediaAspectRatio(1920)).toBeUndefined();
    expect(resolveMediaAspectRatio(undefined, 200)).toBeUndefined();
  });
});
