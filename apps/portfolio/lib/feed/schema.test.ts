// @vitest-environment node
import { generatePostSchema, postDateIso, postHeadline, postTrackLabel } from "./schema";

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

  it("cuts at a word and reads the line as plain text", () => {
    const headline = postHeadline(`*harbour* 𝒹ump ${"word ".repeat(30)}`);
    expect(headline?.startsWith("harbour dump word")).toBe(true);
    expect(headline?.endsWith("word…")).toBe(true);
  });
});

describe("postTrackLabel", () => {
  it("names the track and its artist", () => {
    const music = (title?: string, artist?: string) =>
      [{ _uid: "m", component: "music_player", src: "a.mp3", title, artist }] as never;

    expect(postTrackLabel({ music: music("idc w b4u", "te3shay") })).toBe("idc w b4u — te3shay");
    expect(postTrackLabel({ music: music("idc w b4u") })).toBe("idc w b4u");
    expect(postTrackLabel({ music: music(" ") })).toBeUndefined();
    expect(postTrackLabel({})).toBeUndefined();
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

  it("references the author instead of repeating them", () => {
    const schema = generatePostSchema({
      url: "https://httpjpg.test/feed/a",
      content: { _uid: "a", component: "post", caption: "dump" },
      author: { "@id": "https://httpjpg.test/#person" },
    });

    expect(schema).toMatchObject({ author: { "@id": "https://httpjpg.test/#person" } });
  });

  it("describes a music-only post by its track and artwork", () => {
    const schema = generatePostSchema({
      url: "https://httpjpg.test/feed/b",
      content: {
        _uid: "b",
        component: "post",
        music: [
          {
            _uid: "m",
            component: "music_player",
            source: "mp3",
            src: "https://cdn.httpjpg.com/music/idc%20w%20b4u.wav",
            title: "idc w b4u",
            artist: "te3shay",
            artwork: "https://a.storyblok.com/f/1/art.jpeg",
          },
        ],
      } as never,
    });

    expect(schema).toMatchObject({
      headline: "idc w b4u — te3shay",
      text: "idc w b4u — te3shay",
      image: [
        {
          "@type": "ImageObject",
          contentUrl: "https://a.storyblok.com/f/1/art.jpeg",
          caption: "idc w b4u — te3shay",
        },
      ],
      audio: [{ audio: { encodingFormat: "audio/wav" } }],
    });
  });

  it("prefers the post's pictures over the track's artwork", () => {
    const schema = generatePostSchema({
      url: "https://httpjpg.test/feed/c",
      content: {
        _uid: "c",
        component: "post",
        images: [
          { _uid: "1", component: "post_image", image: { filename: "https://a.test/1.jpg" } },
        ],
        music: [
          {
            _uid: "m",
            component: "music_player",
            src: "x.mp3",
            title: "t",
            artwork: "https://a.test/art.jpg",
          },
        ],
      } as never,
    });

    expect(schema).toMatchObject({ image: [{ contentUrl: "https://a.test/1.jpg" }] });
  });
});
