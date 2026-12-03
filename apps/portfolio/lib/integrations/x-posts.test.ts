// @vitest-environment node
import { beforeEach, type MockedFunction, vi } from "vitest";

import { pixelateImage } from "./pixelate";
import {
  cleanPostText,
  fetchXTimeline,
  isXUsername,
  largeAvatar,
  toPost,
  toProfile,
} from "./x-posts";

vi.mock("./pixelate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./pixelate")>()),
  pixelateImage: vi.fn(async (source: string | null | undefined) => source ?? null),
  pixelateEach: vi.fn(async (items: unknown[]) => items),
}));

global.fetch = vi.fn() as MockedFunction<typeof fetch>;
const mockFetch = global.fetch as MockedFunction<typeof fetch>;

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return { ok, status, json: async () => body } as Response;
}

const REQUEST = {
  apiUrl: "https://www.xfluxapi.com/api/v1",
  apiKey: "xflux_secret",
  username: "dmnktoe",
};

const USER = {
  id: "10017528",
  username: "dmnktoe",
  name: "Sample User 96991",
  profile_image_url: "https://pbs.twimg.com/profile_images/1/sample_normal.jpg",
  followers_count: 2,
};

const TWEET = {
  id: "5001591756625130239",
  text: "Sample post text 83969 for documentation.",
  author_id: "10017528",
  created_at: "2025-10-02T05:47:48.000Z",
  public_metrics: { retweet_count: 0, reply_count: 0, like_count: 0, quote_count: 0 },
  author: USER,
};

describe("isXUsername", () => {
  it("accepts the characters X allows", () => {
    expect(isXUsername("dmnktoe")).toBe(true);
    expect(isXUsername("a_b_1")).toBe(true);
    expect(isXUsername("a".repeat(15))).toBe(true);
  });

  it("rejects values that could reshape the request", () => {
    expect(isXUsername("a".repeat(16))).toBe(false);
    expect(isXUsername("../admin")).toBe(false);
    expect(isXUsername("user name")).toBe(false);
    expect(isXUsername("@dmnktoe")).toBe(false);
    expect(isXUsername("")).toBe(false);
    expect(isXUsername(undefined)).toBe(false);
    expect(isXUsername(42)).toBe(false);
  });
});

describe("cleanPostText", () => {
  it("decodes the entities X escapes", () => {
    expect(cleanPostText("Tom &amp; Jerry")).toBe("Tom & Jerry");
    expect(cleanPostText("&lt;tag&gt;")).toBe("<tag>");
  });

  it("drops the trailing t.co link X appends to media posts", () => {
    expect(cleanPostText("look at this https://t.co/abc123")).toBe("look at this");
  });

  it("keeps a t.co link that is not trailing", () => {
    expect(cleanPostText("see https://t.co/abc123 for more")).toBe(
      "see https://t.co/abc123 for more",
    );
  });

  it("collapses whitespace and trims", () => {
    expect(cleanPostText("  spread   out \n line ")).toBe("spread out line");
  });
});

describe("largeAvatar", () => {
  it("asks X for the 400 px picture instead of a thumbnail", () => {
    expect(largeAvatar("https://pbs.twimg.com/profile_images/1/a_normal.jpg")).toBe(
      "https://pbs.twimg.com/profile_images/1/a_400x400.jpg",
    );
    expect(largeAvatar("https://pbs.twimg.com/profile_images/1/a_bigger.PNG")).toBe(
      "https://pbs.twimg.com/profile_images/1/a_400x400.PNG",
    );
    expect(largeAvatar("https://pbs.twimg.com/profile_images/1/a.jpg")).toBe(
      "https://pbs.twimg.com/profile_images/1/a.jpg",
    );
  });
});

describe("toProfile", () => {
  it("maps the author XFlux sends with each post", () => {
    expect(toProfile(USER)).toEqual({
      id: "10017528",
      username: "dmnktoe",
      name: "Sample User 96991",
      avatar: "https://pbs.twimg.com/profile_images/1/sample_normal.jpg",
      photo: "https://pbs.twimg.com/profile_images/1/sample_400x400.jpg",
      followerCount: 2,
    });
  });

  it("falls back to the username when the display name is blank", () => {
    expect(toProfile({ ...USER, name: "   " })).toMatchObject({ name: "dmnktoe" });
    expect(toProfile({ ...USER, name: undefined })).toMatchObject({ name: "dmnktoe" });
  });

  it("nulls a missing avatar", () => {
    expect(toProfile({ ...USER, profile_image_url: "" })).toMatchObject({
      avatar: null,
      photo: null,
    });
  });

  it("nulls a follower count that is missing or nonsensical", () => {
    expect(toProfile({ ...USER, followers_count: undefined })).toMatchObject({
      followerCount: null,
    });
    expect(toProfile({ ...USER, followers_count: -1 })).toMatchObject({ followerCount: null });
    expect(toProfile({ ...USER, followers_count: Number.NaN })).toMatchObject({
      followerCount: null,
    });
  });

  it("keeps a zero follower count", () => {
    expect(toProfile({ ...USER, followers_count: 0 })).toMatchObject({ followerCount: 0 });
  });

  it("returns null without an id or username", () => {
    expect(toProfile({ ...USER, id: undefined })).toBeNull();
    expect(toProfile({ ...USER, username: undefined })).toBeNull();
    expect(toProfile(undefined)).toBeNull();
  });
});

describe("toPost", () => {
  it("builds the status url from the author and id", () => {
    expect(toPost(TWEET, "fallback")).toEqual({
      id: "5001591756625130239",
      text: "Sample post text 83969 for documentation.",
      url: "https://x.com/dmnktoe/status/5001591756625130239",
      createdAt: "2025-10-02T05:47:48.000Z",
      hasMedia: false,
      isSensitive: false,
      isQuote: false,
    });
  });

  it("uses the profile's username when the post carries no author", () => {
    expect(toPost({ ...TWEET, author: undefined }, "dmnktoe")).toMatchObject({
      url: "https://x.com/dmnktoe/status/5001591756625130239",
    });
  });

  it("skips retweets because they are not the author's words", () => {
    expect(toPost({ ...TWEET, referenced_tweets: [{ type: "retweeted" }] }, "dmnktoe")).toBeNull();
    expect(toPost({ ...TWEET, text: "RT @someone: hello" }, "dmnktoe")).toBeNull();
  });

  it("keeps quote posts and replies, and flags quotes", () => {
    expect(toPost({ ...TWEET, referenced_tweets: [{ type: "quoted" }] }, "dmnktoe")).toMatchObject({
      isQuote: true,
    });
    expect(
      toPost({ ...TWEET, referenced_tweets: [{ type: "replied_to" }] }, "dmnktoe"),
    ).toMatchObject({ isQuote: false });
  });

  it("flags media and sensitive posts", () => {
    expect(toPost({ ...TWEET, attachments: { media_keys: ["3_1"] } }, "dmnktoe")).toMatchObject({
      hasMedia: true,
    });
    expect(toPost({ ...TWEET, possibly_sensitive: true }, "dmnktoe")).toMatchObject({
      isSensitive: true,
    });
  });

  it("keeps a text-less post when it carries media", () => {
    const post = toPost(
      { ...TWEET, text: "https://t.co/abc123", attachments: { media_keys: ["3_1"] } },
      "dmnktoe",
    );
    expect(post).toMatchObject({ text: "", hasMedia: true });
  });

  it("skips a post with neither text nor media", () => {
    expect(toPost({ ...TWEET, text: "  " }, "dmnktoe")).toBeNull();
    expect(toPost({ ...TWEET, text: "https://t.co/abc123" }, "dmnktoe")).toBeNull();
    expect(toPost({ ...TWEET, id: undefined }, "dmnktoe")).toBeNull();
  });
});

describe("fetchXTimeline", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reads profile and posts from one timeline call", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ data: [TWEET], meta: { count: 1 } }));

    const result = await fetchXTimeline(REQUEST);

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      "https://www.xfluxapi.com/api/v1/users/dmnktoe/tweets?limit=10",
      expect.objectContaining({
        headers: { Authorization: "Bearer xflux_secret", Accept: "application/json" },
      }),
    );
    expect(result).toMatchObject({
      ok: true,
      timeline: {
        profile: { username: "dmnktoe", followerCount: 2 },
        posts: [{ id: TWEET.id }],
      },
    });
  });

  it("cuts the pixel avatar from the thumbnail and a sharp photo from the 400 px picture", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ data: [TWEET] }));

    await fetchXTimeline(REQUEST);

    expect(pixelateImage).toHaveBeenCalledWith(
      "https://pbs.twimg.com/profile_images/1/sample_normal.jpg",
      { width: 12, height: 12 },
    );
    expect(pixelateImage).toHaveBeenCalledWith(
      "https://pbs.twimg.com/profile_images/1/sample_400x400.jpg",
      { width: 96, height: 96, format: "webp" },
    );
  });

  it("strips a trailing slash from the api url", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ data: [TWEET] }));

    await fetchXTimeline({ ...REQUEST, apiUrl: "https://www.xfluxapi.com/api/v1/" });

    expect(mockFetch).toHaveBeenCalledWith(
      "https://www.xfluxapi.com/api/v1/users/dmnktoe/tweets?limit=10",
      expect.anything(),
    );
  });

  it("orders posts newest first and honours the limit", async () => {
    const older = { ...TWEET, id: "1", created_at: "2020-01-01T00:00:00.000Z" };
    mockFetch.mockResolvedValueOnce(jsonResponse({ data: [older, TWEET] }));

    const result = await fetchXTimeline({ ...REQUEST, limit: 1 });

    expect(result).toMatchObject({ ok: true });
    if (result.ok) {
      expect(result.timeline.posts.map((post) => post.id)).toEqual([TWEET.id]);
    }
  });

  it("drops retweets but keeps the profile they carry", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse({ data: [{ ...TWEET, referenced_tweets: [{ type: "retweeted" }] }] }),
    );

    const result = await fetchXTimeline(REQUEST);

    expect(result).toMatchObject({ ok: true, timeline: { profile: { username: "dmnktoe" } } });
    if (result.ok) {
      expect(result.timeline.posts).toEqual([]);
    }
  });

  it("fails without a post that names its author", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ data: [], meta: { count: 0 } }));

    const result = await fetchXTimeline(REQUEST);

    expect(result).toEqual({
      ok: false,
      status: 404,
      message: "XFlux has no public posts from @dmnktoe.",
    });
  });

  it("names XFlux's error code", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse({ error: "Monthly quota exceeded", code: "QUOTA_EXCEEDED" }, false, 429),
    );

    const result = await fetchXTimeline(REQUEST);

    expect(result).toMatchObject({ ok: false, status: 429 });
    if (!result.ok) {
      expect(result.message).toContain("QUOTA_EXCEEDED");
    }
  });

  it("falls back to the hint when the error has no code", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({}, false, 401));

    const result = await fetchXTimeline(REQUEST);

    expect(result).toMatchObject({ ok: false, status: 401 });
    if (!result.ok) {
      expect(result.message).toContain("XFLUX_API_KEY");
    }
  });

  it("fails when the timeline payload is not a list", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ data: { error: "nope" } }));

    const result = await fetchXTimeline(REQUEST);

    expect(result).toEqual({
      ok: false,
      status: 502,
      message: "Unexpected response from the XFlux timeline endpoint.",
    });
  });

  it("skips null entries instead of throwing", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ data: [null, TWEET, { id: "2", text: 42 }] }));

    const result = await fetchXTimeline(REQUEST);

    expect(result).toMatchObject({ ok: true });
    if (result.ok) {
      expect(result.timeline.posts.map((post) => post.id)).toEqual([TWEET.id]);
    }
  });

  it("reports a timeout as a 504", async () => {
    mockFetch.mockRejectedValueOnce(new DOMException("aborted", "AbortError"));

    const result = await fetchXTimeline(REQUEST);

    expect(result).toEqual({ ok: false, status: 504, message: "XFlux request timed out." });
  });
});
