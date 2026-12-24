import {
  assetAspectRatio,
  assetDimensions,
  firstImage,
  firstImageFilename,
  isVideoAsset,
  toDimension,
  toSlideshowImage,
  toSlideshowImages,
} from "./media-utils";

describe("isVideoAsset", () => {
  it("detects videos by content type", () => {
    expect(isVideoAsset({ content_type: "video/mp4" })).toBe(true);
  });

  it("detects videos by file extension", () => {
    expect(isVideoAsset({ filename: "https://a.storyblok.com/f/1/clip.webm" })).toBe(true);
    expect(isVideoAsset({ filename: "https://a.storyblok.com/f/1/clip.mp4?cache=1" })).toBe(true);
  });

  it("treats images as non-video", () => {
    expect(isVideoAsset({ filename: "https://a.storyblok.com/f/1/photo.jpg" })).toBe(false);
    expect(isVideoAsset({})).toBe(false);
  });
});

describe("toSlideshowImage", () => {
  it("maps a video asset with an empty url and a videoUrl", () => {
    const result = toSlideshowImage(
      { filename: "https://a.storyblok.com/f/1/clip.mp4", title: "Clip" },
      "fallback",
    );
    expect(result.url).toBe("");
    expect(result.videoUrl).toBe("https://a.storyblok.com/f/1/clip.mp4");
    expect(result.alt).toBe("Clip");
  });

  it("maps an image asset to a responsive url and srcSet", () => {
    const result = toSlideshowImage(
      { filename: "https://a.storyblok.com/f/1/photo.jpg", alt: "Photo" },
      "fallback",
    );
    expect(result.url).toContain("/m/");
    expect(result.srcSet).toBeTruthy();
    expect(result.alt).toBe("Photo");
  });

  it("falls back to the provided alt when the asset has none", () => {
    const result = toSlideshowImage(
      { filename: "https://a.storyblok.com/f/1/photo.jpg" },
      "default alt",
    );
    expect(result.alt).toBe("default alt");
  });
});

describe("toSlideshowImages", () => {
  const video = (name: string) => ({ filename: `https://a.storyblok.com/f/1/${name}.mp4` });
  const picture = (name: string) => ({ filename: `https://a.storyblok.com/f/1/${name}.jpg` });

  it("gives each video the poster of its place among the videos", () => {
    const slides = toSlideshowImages(
      [video("first"), picture("between"), video("second")],
      "fallback",
      [picture("poster-1"), picture("poster-2")],
    );

    expect(slides[0].videoPoster).toContain("/poster-1.jpg/m/1280x0");
    expect(slides[1].videoPoster).toBeUndefined();
    expect(slides[2].videoPoster).toContain("/poster-2.jpg/m/1280x0");
  });

  it("leaves a video without a poster when there are fewer posters than videos", () => {
    const slides = toSlideshowImages([video("first"), video("second")], "fallback", [
      picture("poster-1"),
    ]);

    expect(slides[1].videoPoster).toBeUndefined();
  });
});

describe("firstImage", () => {
  it("returns undefined for an empty or missing list", () => {
    expect(firstImage(undefined)).toBeUndefined();
    expect(firstImage([])).toBeUndefined();
  });

  it("returns the first non-video asset, including its focal point", () => {
    expect(
      firstImage([
        { filename: "https://a.storyblok.com/f/1/clip.mp4" },
        { filename: "https://a.storyblok.com/f/1/photo.jpg", focus: "10x10:11x11" },
      ]),
    ).toEqual({ filename: "https://a.storyblok.com/f/1/photo.jpg", focus: "10x10:11x11" });
  });

  it("returns undefined when every asset is a video", () => {
    expect(firstImage([{ filename: "https://a.storyblok.com/f/1/clip.mov" }])).toBeUndefined();
  });
});

describe("firstImageFilename", () => {
  it("returns undefined for an empty or missing list", () => {
    expect(firstImageFilename(undefined)).toBeUndefined();
    expect(firstImageFilename([])).toBeUndefined();
  });

  it("returns the first non-video filename", () => {
    expect(
      firstImageFilename([
        { filename: "https://a.storyblok.com/f/1/clip.mp4" },
        { filename: "https://a.storyblok.com/f/1/photo.jpg" },
      ]),
    ).toBe("https://a.storyblok.com/f/1/photo.jpg");
  });

  it("returns undefined when every asset is a video", () => {
    expect(
      firstImageFilename([{ filename: "https://a.storyblok.com/f/1/clip.mov" }]),
    ).toBeUndefined();
  });
});

describe("assetAspectRatio", () => {
  it("reads the dimensions Storyblok writes into the asset URL", () => {
    expect(
      assetAspectRatio({ filename: "https://a.storyblok.com/f/123/2592x1944/abc123/dsc0001.jpg" }),
    ).toBe("2592/1944");
  });

  it("returns undefined without dimensions", () => {
    expect(
      assetAspectRatio({ filename: "https://a.storyblok.com/f/123/abc123/track.mp3" }),
    ).toBeUndefined();
    expect(
      assetAspectRatio({ filename: "https://a.storyblok.com/f/123/0x0/abc/vector.svg" }),
    ).toBeUndefined();
    expect(assetAspectRatio({})).toBeUndefined();
    expect(assetAspectRatio(undefined)).toBeUndefined();
  });
});

describe("assetDimensions", () => {
  it("reads the natural size from the CDN path", () => {
    expect(
      assetDimensions({ filename: "https://a.storyblok.com/f/1/800x600/abc/still.jpg" }),
    ).toEqual({ width: 800, height: 600 });
    expect(assetDimensions({ filename: "//a.storyblok.com/f/42/1080x1920/h/tall.png" })).toEqual({
      width: 1080,
      height: 1920,
    });
  });

  it("answers nothing for videos, zero sizes and foreign URLs", () => {
    expect(
      assetDimensions({ filename: "https://a.storyblok.com/f/1/x/abc/clip.mp4" }),
    ).toBeUndefined();
    expect(
      assetDimensions({ filename: "https://a.storyblok.com/f/1/0x0/abc/zero.svg" }),
    ).toBeUndefined();
    expect(assetDimensions({ filename: "https://cdn.example/640x480/poster.png" })).toBeUndefined();
    expect(assetDimensions({ filename: "" })).toBeUndefined();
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
