// @vitest-environment node
import { generatePostSchema, postDateIso, postHeadline } from "./schema";

describe("postDateIso", () => {
  it("reads Storyblok's UTC date with or without a time", () => {
    expect(postDateIso("2026-11-30 14:05")).toBe("2026-11-30T14:05:00.000Z");
    expect(postDateIso("2026-11-30")).toBe("2026-11-30T00:00:00.000Z");
  });

  it("gives nothing for a missing or broken date", () => {
    expect(postDateIso(undefined)).toBeUndefined();
    expect(postDateIso("soon")).toBeUndefined();
    expect(postDateIso("2026-13-45")).toBeUndefined();
  });
});

describe("postHeadline", () => {
  it("takes the caption's first line", () => {
    expect(postHeadline("\n  harbour dump  \nmore")).toBe("harbour dump");
    expect(postHeadline("   ")).toBeUndefined();
  });

  it("cuts a long line to the length search results show", () => {
    const headline = postHeadline("a".repeat(200));
    expect(Array.from(headline ?? "")).toHaveLength(110);
    expect(headline?.endsWith("…")).toBe(true);
  });
});

describe("generatePostSchema", () => {
  it("falls back to the publish date for a post without its own", () => {
    const schema = generatePostSchema({
      url: "https://httpjpg.test/feed/a",
      content: { _uid: "a", component: "post" },
      publishedAt: "2026-11-30T14:06:00.000Z",
    });

    expect(schema).toMatchObject({
      "@type": "SocialMediaPosting",
      "@id": "https://httpjpg.test/feed/a#post",
      datePublished: "2026-11-30T14:06:00.000Z",
    });
    expect(schema).not.toHaveProperty("headline");
    expect(schema).not.toHaveProperty("image");
  });

  it("keeps a brief post to its first picture", () => {
    const schema = generatePostSchema({
      url: "https://httpjpg.test/feed/a",
      content: {
        _uid: "a",
        component: "post",
        caption: "dump",
        images: [
          { _uid: "1", component: "post_image", image: { filename: "https://a.test/1.jpg" } },
          { _uid: "2", component: "post_image", image: { filename: "https://a.test/2.jpg" } },
        ],
      } as never,
      brief: true,
    });

    expect(schema).toMatchObject({ image: [{ contentUrl: "https://a.test/1.jpg" }] });
    expect(schema).not.toHaveProperty("text");
  });
});
