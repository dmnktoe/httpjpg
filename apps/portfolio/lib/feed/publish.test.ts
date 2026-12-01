// @vitest-environment node
import {
  buildEditedContent,
  buildPostContent,
  editAssetIds,
  editedPostName,
  externalUrls,
  isPostSlug,
  MAX_CAPTION_LENGTH,
  MAX_IMAGES,
  parseAssetRequest,
  parseEditRequest,
  parsePublishRequest,
  postAssets,
  postName,
  postSlug,
  publishAssetIds,
  type PublishRequest,
} from "./publish";

const DATE = new Date("2026-11-25T15:30:12.345Z");

function publish(body: unknown): PublishRequest {
  const parsed = parsePublishRequest(body);
  if (!parsed.ok) {
    throw new Error(parsed.message);
  }
  return parsed.value;
}

function rejection(body: unknown): string {
  const parsed = parsePublishRequest(body);
  return parsed.ok ? "" : parsed.message;
}

describe("parseAssetRequest", () => {
  it("accepts an image with its dimensions", () => {
    expect(parseAssetRequest({ filename: "DSC0001.JPG", width: 2592, height: 1944 })).toEqual({
      ok: true,
      value: { filename: "DSC0001.JPG", size: "2592x1944" },
    });
  });

  it("accepts audio without dimensions", () => {
    expect(parseAssetRequest({ filename: "mega mashup.mp3" })).toEqual({
      ok: true,
      value: { filename: "mega-mashup.mp3" },
    });
  });

  it("keeps the base name only and strips unsafe characters", () => {
    const parsed = parseAssetRequest({ filename: "../../etc/..hafen & fähre.png" });

    expect(parsed).toEqual({ ok: true, value: { filename: "hafen-fa-hre.png" } });
  });

  it.each([
    ["a non-object", "photo.jpg"],
    ["an array", ["photo.jpg"]],
    ["a missing filename", {}],
    ["an unsupported type", { filename: "notes.pdf" }],
    ["half a size", { filename: "a.jpg", width: 100 }],
    ["a fractional size", { filename: "a.jpg", width: 10.5, height: 10 }],
    ["an oversized image", { filename: "a.jpg", width: 20_001, height: 10 }],
  ])("rejects %s", (_label, body) => {
    expect(parseAssetRequest(body).ok).toBe(false);
  });
});

describe("parsePublishRequest", () => {
  it("fills the defaults of a one-image post", () => {
    expect(publish({ images: [{ assetId: 7 }] })).toEqual({
      caption: "",
      format: "1/1",
      images: [{ assetId: 7, fit: "cover" }],
      date: undefined,
    });
  });

  it("reads a carousel with caption, format, fit, alt and date", () => {
    expect(
      publish({
        caption: "  harbour, last night  ",
        format: "4/5",
        images: [
          { assetId: 7, fit: "contain", alt: " Harbour " },
          { assetId: 8, alt: null },
        ],
        date: "2025-03-01T12:00:00Z",
      }),
    ).toEqual({
      caption: "harbour, last night",
      format: "4/5",
      images: [
        { assetId: 7, fit: "contain", alt: "Harbour" },
        { assetId: 8, fit: "cover" },
      ],
      date: new Date("2025-03-01T12:00:00Z"),
    });
  });

  it("reads a music post from a share link", () => {
    expect(
      publish({
        music: {
          source: "soundcloud",
          src: "https://soundcloud.com/te3shay/sets/star-heart-edits-pt1",
          title: "star heart edits",
          artist: "te3shay",
        },
      }).music,
    ).toEqual({
      source: "soundcloud",
      src: "https://soundcloud.com/te3shay/sets/star-heart-edits-pt1",
      title: "star heart edits",
      artist: "te3shay",
    });
  });

  it("reads an uploaded mp3 with artwork", () => {
    expect(
      publish({ music: { source: "mp3", assetId: 11, artworkAssetId: 12, title: " " } }).music,
    ).toEqual({ source: "mp3", assetId: 11, artworkAssetId: 12 });
  });

  it("treats a null music entry as none", () => {
    expect(publish({ images: [{ assetId: 7 }], music: null }).music).toBeUndefined();
  });

  it.each([
    ["a non-object", null, "Expected a JSON object"],
    ["an empty post", {}, "at least one image"],
    ["a non-string caption", { caption: 3, images: [{ assetId: 1 }] }, "caption"],
    [
      "a caption past the limit",
      { caption: "x".repeat(MAX_CAPTION_LENGTH + 1), images: [{ assetId: 1 }] },
      "caption",
    ],
    ["an unknown format", { format: "16/9", images: [{ assetId: 1 }] }, "format"],
    ["images that are not a list", { images: "7" }, "images"],
    [
      "too many images",
      { images: Array.from({ length: MAX_IMAGES + 1 }, (_, i) => ({ assetId: i + 1 })) },
      "images",
    ],
    ["an image without an asset", { images: [{ fit: "cover" }] }, "assetId"],
    ["a fractional asset id", { images: [{ assetId: 1.5 }] }, "assetId"],
    ["an unknown fit", { images: [{ assetId: 1, fit: "stretch" }] }, "fit"],
    ["an over-long alt", { images: [{ assetId: 1, alt: "x".repeat(201) }] }, "alt"],
    ["an unknown music source", { music: { source: "tidal", src: "https://t.test" } }, "source"],
    ["music without a source URL", { music: { source: "spotify" } }, "https"],
    ["a non-https music URL", { music: { source: "mp3", src: "http://x.test/a.mp3" } }, "https"],
    ["a malformed music URL", { music: { source: "mp3", src: "not a url" } }, "https"],
    ["an upload on a streaming source", { music: { source: "spotify", assetId: 3 } }, "mp3"],
    [
      "a bad artwork asset",
      { music: { source: "mp3", assetId: 3, artworkAssetId: "x" } },
      "artworkAssetId",
    ],
    ["a non-string title", { music: { source: "mp3", assetId: 3, title: 4 } }, "title"],
    ["a client id that is too short", { images: [{ assetId: 1 }], clientId: "abc" }, "clientId"],
    [
      "a client id with odd characters",
      { images: [{ assetId: 1 }], clientId: "../../etc/x" },
      "clientId",
    ],
    ["a non-string date", { images: [{ assetId: 1 }], date: 20260101 }, "date"],
    ["an unreadable date", { images: [{ assetId: 1 }], date: "yesterday" }, "date"],
  ])("rejects %s", (_label, body, reason) => {
    expect(rejection(body)).toContain(reason);
  });
});

describe("publishing a bucket video", () => {
  it("reads an image named by its url and builds an external asset for it", () => {
    const request = publish({
      images: [{ url: "https://cdn.test/feed/clip.mp4" }, { assetId: 3 }],
    });

    expect(request.images).toEqual([
      { url: "https://cdn.test/feed/clip.mp4", fit: "cover" },
      { assetId: 3, fit: "cover" },
    ]);
    expect(publishAssetIds(request)).toEqual([3]);
    expect(externalUrls(request.images)).toEqual(["https://cdn.test/feed/clip.mp4"]);
    const content = buildPostContent(request, new Map([[3, "https://a.test/3.jpg"]]), DATE);
    expect((content.images as Array<Record<string, unknown>>)[0]?.image).toEqual({
      id: null,
      filename: "https://cdn.test/feed/clip.mp4",
      fieldtype: "asset",
      is_external_url: true,
      alt: "",
    });
  });

  it("refuses an image with both an assetId and a url, or a url that is not https", () => {
    expect(rejection({ images: [{ assetId: 1, url: "https://x/a.mp4" }] })).toMatch(/assetId/);
    expect(rejection({ images: [{ url: "ftp://x/a.mp4" }] })).toMatch(/url of an uploaded video/);
  });
});

describe("publishAssetIds", () => {
  it("lists every upload once", () => {
    const request = publish({
      images: [{ assetId: 7 }, { assetId: 8 }, { assetId: 7 }],
      music: { source: "mp3", assetId: 9, artworkAssetId: 8 },
    });

    expect(publishAssetIds(request)).toEqual([7, 8, 9]);
  });

  it("has nothing to finish for a link post", () => {
    expect(
      publishAssetIds(publish({ music: { source: "spotify", src: "https://s.test" } })),
    ).toEqual([]);
  });
});

describe("buildPostContent", () => {
  const assets = new Map([
    [7, "https://a.storyblok.com/f/1/2592x1944/abc/dsc0001.jpg"],
    [9, "https://a.storyblok.com/f/1/def/mix.mp3"],
    [10, "https://a.storyblok.com/f/1/600x600/ghi/cover.jpg"],
  ]);

  it("builds the post blok with its image bloks", () => {
    const content = buildPostContent(
      publish({
        caption: "harbour",
        format: "original",
        images: [{ assetId: 7, fit: "contain", alt: "Harbour" }],
      }),
      assets,
      DATE,
    );

    expect(content).toMatchObject({
      component: "post",
      caption: "harbour",
      date: "2026-11-25 15:30",
      format: "original",
      music: [],
      images: [
        {
          component: "post_image",
          fit: "contain",
          alt: "Harbour",
          image: {
            id: 7,
            filename: "https://a.storyblok.com/f/1/2592x1944/abc/dsc0001.jpg",
            fieldtype: "asset",
            alt: "Harbour",
          },
        },
      ],
    });
    expect((content.images as Array<{ _uid: string }>)[0]?._uid).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("points an uploaded track and its artwork at their assets", () => {
    const content = buildPostContent(
      publish({ music: { source: "mp3", assetId: 9, artworkAssetId: 10, title: "mega mashup" } }),
      assets,
      DATE,
    );

    expect(content.music).toEqual([
      expect.objectContaining({
        component: "music_player",
        source: "mp3",
        src: "https://a.storyblok.com/f/1/def/mix.mp3",
        title: "mega mashup",
        artist: "",
        artwork: "https://a.storyblok.com/f/1/600x600/ghi/cover.jpg",
      }),
    ]);
    expect(content.images).toEqual([]);
  });

  it("keeps a share link as the source", () => {
    const content = buildPostContent(
      publish({ music: { source: "spotify", src: "https://open.spotify.com/track/abc" } }),
      assets,
      DATE,
    );

    expect(content.music).toEqual([
      expect.objectContaining({
        source: "spotify",
        src: "https://open.spotify.com/track/abc",
        artwork: "",
      }),
    ]);
  });
});

describe("postSlug", () => {
  it("stamps the UTC second and adds a random suffix", () => {
    expect(postSlug(DATE)).toMatch(/^20261125-153012-[0-9a-f]{4}$/);
  });

  it("derives the suffix from the draft's client id", () => {
    expect(postSlug(DATE, "draft-0001")).toMatch(/^20261125-153012-[0-9a-f]{8}$/);
    expect(postSlug(DATE, "draft-0001")).toBe(postSlug(DATE, "draft-0001"));
    expect(postSlug(DATE, "draft-0002")).not.toBe(postSlug(DATE, "draft-0001"));
  });

  it("keeps the lower-cased client id of a draft", () => {
    expect(publish({ images: [{ assetId: 1 }], clientId: "ABCDEF-12" }).clientId).toBe("abcdef-12");
  });
});

describe("postName", () => {
  it("uses the caption's first line, shortened", () => {
    const request = publish({
      caption: `${"long ".repeat(20)}\nsecond line`,
      images: [{ assetId: 1 }],
    });

    expect(postName(request, DATE)).toBe("long ".repeat(20).trim().slice(0, 60));
  });

  it("never cuts an emoji in half", () => {
    const request = publish({ caption: `${"x".repeat(59)}📷 more`, images: [{ assetId: 1 }] });

    expect(postName(request, DATE)).toBe(`${"x".repeat(59)}📷`);
  });

  it("falls back to the date", () => {
    expect(postName(publish({ images: [{ assetId: 1 }] }), DATE)).toBe("Post 2026-11-25 15:30");
  });
});

describe("video uploads", () => {
  it.each(["clip.mp4", "clip.MOV", "clip.m4v", "clip.webm"])("signs %s", (filename) => {
    expect(parseAssetRequest({ filename }).ok).toBe(true);
  });
});

describe("isPostSlug", () => {
  it("takes the slugs the composer makes and nothing that leaves the folder", () => {
    expect(isPostSlug("20261125-153012-a3f9")).toBe(true);
    expect(isPostSlug("../config")).toBe(false);
    expect(isPostSlug("a/b")).toBe(false);
    expect(isPostSlug("")).toBe(false);
    expect(isPostSlug("-leading")).toBe(false);
  });
});

describe("parseEditRequest", () => {
  function edit(body: unknown) {
    const parsed = parseEditRequest(body);
    if (!parsed.ok) {
      throw new Error(parsed.message);
    }
    return parsed.value;
  }

  function refusal(body: unknown): string {
    const parsed = parseEditRequest(body);
    return parsed.ok ? "" : parsed.message;
  }

  it("keeps the post's images and format when the edit leaves them out", () => {
    expect(edit({ caption: "only the words" })).toEqual({ caption: "only the words" });
  });

  it("reads kept and new images, in order", () => {
    expect(
      edit({
        caption: " hi ",
        format: "4/5",
        images: [{ uid: "u1", fit: "contain", alt: " ferry " }, { assetId: 9 }],
      }),
    ).toEqual({
      caption: "hi",
      format: "4/5",
      images: [
        { uid: "u1", fit: "contain", alt: "ferry" },
        { assetId: 9, fit: "cover" },
      ],
    });
  });

  it("tells keeping the music from removing and replacing it", () => {
    expect(edit({ images: [] })).not.toHaveProperty("music");
    expect(edit({ images: [], music: null }).music).toBeNull();
    expect(
      edit({ images: [], music: { source: "soundcloud", src: "https://sc.test/x" } }).music,
    ).toEqual({ source: "soundcloud", src: "https://sc.test/x" });
  });

  it("reads a date", () => {
    expect(edit({ images: [], date: "2026-11-25T15:30:00Z" }).date?.toISOString()).toBe(
      "2026-11-25T15:30:00.000Z",
    );
  });

  it.each([
    ["no object", null, /JSON object/],
    ["a long caption", { images: [], caption: "x".repeat(MAX_CAPTION_LENGTH + 1) }, /caption/],
    ["an unknown format", { images: [], format: "16/9" }, /format/],
    ["a format that is not text", { format: 4 }, /format/],
    ["images that are no list", { images: "x" }, /images/],
    ["too many images", { images: Array(MAX_IMAGES + 1).fill({ uid: "u" }) }, /images/],
    ["an image that is no object", { images: ["x"] }, /object/],
    ["an image with neither id", { images: [{}] }, /uid it has, the assetId/],
    ["an image with both ids", { images: [{ uid: "u", assetId: 1 }] }, /uid it has, the assetId/],
    [
      "an image with an id and a url",
      { images: [{ assetId: 1, url: "https://x/a.mp4" }] },
      /uid it has/,
    ],
    ["an image whose url is not https", { images: [{ url: "http://x/a.mp4" }] }, /url must be/],
    ["a uid that is none", { images: [{ uid: "../x" }] }, /uid/],
    ["an asset id that is none", { images: [{ assetId: -1 }] }, /assetId/],
    ["an unknown fit", { images: [{ uid: "u", fit: "stretch" }] }, /fit/],
    ["a long alt", { images: [{ uid: "u", alt: "x".repeat(201) }] }, /alt/],
    ["broken music", { images: [], music: { source: "tape" } }, /music/],
    ["a broken date", { images: [], date: "soon" }, /date/],
    ["a date that is not text", { images: [], date: 5 }, /date/],
  ])("refuses %s", (_label, body, message) => {
    expect(refusal(body)).toMatch(message);
  });

  it("lists the uploads an edit brings", () => {
    expect(
      editAssetIds(
        edit({
          images: [{ uid: "u1" }, { assetId: 9 }, { assetId: 9 }],
          music: { source: "mp3", assetId: 4, artworkAssetId: 5 },
        }),
      ),
    ).toEqual([9, 4, 5]);
    expect(editAssetIds(edit({ images: [{ uid: "u1" }], music: null }))).toEqual([]);
  });
});

describe("buildEditedContent", () => {
  const A = "https://a.storyblok.com/f/42/1x1/aaaaaaaaaa/a.jpg";
  const B = "https://a.storyblok.com/f/42/1x1/bbbbbbbbbb/b.jpg";
  const existing = {
    _uid: "root",
    component: "post",
    caption: "old",
    date: "2026-11-25 15:30",
    format: "4/5",
    images: [
      { _uid: "u1", component: "post_image", fit: "cover", image: { id: 1, filename: A } },
      { _uid: "u2", component: "post_image", fit: "cover", image: { id: 2, filename: B } },
      "junk",
    ],
    music: [{ _uid: "m", component: "music_player", src: "https://x/a.mp3" }],
  };
  const assets = new Map([[9, "https://a.storyblok.com/f/42/1x1/cccccccccc/9.jpg"]]);

  function build(request: Record<string, unknown>, content: Record<string, unknown> = existing) {
    const parsed = parseEditRequest(request);
    if (!parsed.ok) {
      throw new Error(parsed.message);
    }
    return buildEditedContent(content, parsed.value, assets);
  }

  it("keeps what the edit names, adds what it brings and reports what it drops", () => {
    const edited = build({
      caption: "new",
      format: "1/1",
      images: [
        { assetId: 9, alt: "roof" },
        { uid: "u2", fit: "contain" },
      ],
    });

    expect(edited.ok).toBe(true);
    if (!edited.ok) {
      return;
    }
    expect(edited.value.content).toMatchObject({
      _uid: "root",
      component: "post",
      caption: "new",
      format: "1/1",
      date: "2026-11-25 15:30",
      music: existing.music,
    });
    const images = edited.value.content.images as Array<Record<string, unknown>>;
    expect(images).toHaveLength(2);
    expect(images[0]).toMatchObject({
      component: "post_image",
      alt: "roof",
      fit: "cover",
      image: { id: 9, filename: assets.get(9) },
    });
    expect(images[1]).toMatchObject({ _uid: "u2", fit: "contain", alt: "", image: { alt: "" } });
    expect(edited.value.removed).toEqual([{ id: 1, filename: A }]);
  });

  it("writes a kept image's alt text to its file too, so clearing it clears it", () => {
    const withAlt = {
      ...existing,
      images: [
        {
          _uid: "u1",
          component: "post_image",
          alt: "old",
          image: { id: 1, filename: A, alt: "old" },
        },
      ],
    };

    const cleared = build({ images: [{ uid: "u1" }] }, withAlt);
    const renamed = build({ images: [{ uid: "u1", alt: "new" }] }, withAlt);

    expect(cleared.ok && (cleared.value.content.images as unknown[])[0]).toMatchObject({
      alt: "",
      image: { id: 1, alt: "" },
    });
    expect(renamed.ok && (renamed.value.content.images as unknown[])[0]).toMatchObject({
      alt: "new",
      image: { id: 1, filename: A, alt: "new" },
    });
  });

  it("leaves the images alone when the edit does not name them", () => {
    const edited = build({ caption: "new words" });

    expect(edited.ok && edited.value.content).toMatchObject({
      caption: "new words",
      format: "4/5",
      images: [existing.images[0], existing.images[1]],
      music: existing.music,
    });
    expect(edited.ok && edited.value.removed).toEqual([]);
  });

  it("never reports a file the post still shows", () => {
    const twice = {
      ...existing,
      images: [
        { _uid: "u1", component: "post_image", image: { id: 1, filename: A } },
        { _uid: "u2", component: "post_image", image: { id: 1, filename: A } },
      ],
    };

    const edited = build({ images: [{ uid: "u2" }] }, twice);

    expect(edited.ok && edited.value.removed).toEqual([]);
  });

  it("changes the date and the music when asked", () => {
    const moved = build({
      images: [{ uid: "u1" }],
      date: "2026-01-02T03:04:00Z",
      music: null,
    });
    const replaced = build({
      images: [{ uid: "u1" }],
      music: { source: "spotify", src: "https://open.spotify.test/t", title: "t" },
    });

    expect(moved.ok && moved.value.content).toMatchObject({ date: "2026-01-02 03:04", music: [] });
    expect(replaced.ok && (replaced.value.content.music as unknown[])[0]).toMatchObject({
      component: "music_player",
      source: "spotify",
      src: "https://open.spotify.test/t",
      title: "t",
    });
  });

  it("refuses an image the post does not have, also when it is named twice", () => {
    expect(build({ images: [{ uid: "ghost" }] })).toMatchObject({ ok: false });
    expect(build({ images: [{ uid: "u1" }, { uid: "u1" }] })).toMatchObject({ ok: false });
  });

  it("refuses to leave the post empty", () => {
    expect(build({ images: [], music: null })).toMatchObject({ ok: false });
    expect(build({ images: [] }, { ...existing, music: undefined })).toMatchObject({ ok: false });
    expect(build({ images: [] })).toMatchObject({ ok: true });
  });

  it("lists the files of a post", () => {
    expect(postAssets(existing)).toEqual([
      { id: 1, filename: A },
      { id: 2, filename: B },
    ]);
    expect(postAssets({ images: [{ image: { id: "x" } }, { image: null }] })).toEqual([]);
    expect(postAssets({})).toEqual([]);
  });

  it("adds a bucket video by its URL and reports a dropped one without an id", () => {
    const withVideo = {
      ...existing,
      images: [
        ...existing.images,
        {
          _uid: "v1",
          component: "post_image",
          fit: "cover",
          image: { id: null, filename: "https://cdn.test/feed/old.mp4", is_external_url: true },
        },
      ],
    };

    const result = build(
      { images: [{ uid: "u1" }, { url: "https://cdn.test/feed/new.mp4", fit: "contain" }] },
      withVideo,
    );

    expect(result).toMatchObject({ ok: true });
    if (!result.ok) {
      return;
    }
    expect((result.value.content.images as Array<Record<string, unknown>>)[1]).toMatchObject({
      component: "post_image",
      fit: "contain",
      image: {
        id: null,
        filename: "https://cdn.test/feed/new.mp4",
        fieldtype: "asset",
        is_external_url: true,
      },
    });
    expect(result.value.removed).toEqual([
      { id: 2, filename: B },
      { id: null, filename: "https://cdn.test/feed/old.mp4" },
    ]);
  });
});

describe("editedPostName", () => {
  it("is the caption's first line, or what the story was called", () => {
    expect(editedPostName({ caption: " first \nsecond" }, "Post 1")).toBe("first");
    expect(editedPostName({ caption: "  " }, "Post 1")).toBe("Post 1");
    expect(editedPostName({ caption: "", date: "2026-11-25 10:00" }, "old first line")).toBe(
      "Post 2026-11-25 10:00",
    );
    expect(editedPostName({}, "Post 1")).toBe("Post 1");
    expect(editedPostName({ caption: "x".repeat(80) }, "Post 1")).toHaveLength(60);
  });
});
