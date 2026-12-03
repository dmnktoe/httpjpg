import { formatFollowers, tweetSegments, tweetTime } from "./lib";

describe("tweetSegments", () => {
  it("picks out mentions, hashtags and links", () => {
    expect(
      tweetSegments("hi @storyblok, see #WM2026 at https://httpjpg.com/feed/marinade!"),
    ).toEqual([
      { kind: "text", value: "hi " },
      { kind: "mention", value: "@storyblok" },
      { kind: "text", value: ", see " },
      { kind: "hashtag", value: "#WM2026" },
      { kind: "text", value: " at " },
      { kind: "link", value: "httpjpg.com/feed/marinade!" },
    ]);
  });

  it("leaves an e-mail address and an entity alone", () => {
    expect(tweetSegments("mail me@example.com &#39;now")).toEqual([
      { kind: "text", value: "mail me@example.com &#39;now" },
    ]);
  });

  it("shortens a long link", () => {
    expect(tweetSegments("https://www.example.com/a/very/long/path/that/goes/on")).toEqual([
      { kind: "link", value: "example.com/a/very/long/p…" },
    ]);
  });

  it("returns plain text as one segment", () => {
    expect(tweetSegments("schwarz rot goldene marinade")).toEqual([
      { kind: "text", value: "schwarz rot goldene marinade" },
    ]);
  });
});

describe("tweetTime", () => {
  const now = Date.parse("2026-12-03T12:00:00.000Z");

  it("counts minutes, hours and days for the last week", () => {
    expect(tweetTime("2026-12-03T11:59:30.000Z", now)).toBe("now");
    expect(tweetTime("2026-12-03T11:15:00.000Z", now)).toBe("45m");
    expect(tweetTime("2026-12-03T02:00:00.000Z", now)).toBe("10h");
    expect(tweetTime("2026-11-28T12:00:00.000Z", now)).toBe("5d");
  });

  it("names the day after a week, with the year when it differs", () => {
    expect(tweetTime("2026-08-08T10:33:10.000Z", now)).toBe("Aug 8");
    expect(tweetTime("2025-04-30T08:35:33.000Z", now)).toBe("Apr 30, 2025");
  });

  it("has nothing to say before the clock is read or for a bad date", () => {
    expect(tweetTime("2026-08-08T10:33:10.000Z", 0)).toBeNull();
    expect(tweetTime(null, now)).toBeNull();
    expect(tweetTime("someday", now)).toBeNull();
  });
});

describe("formatFollowers", () => {
  it("compacts the count", () => {
    expect(formatFollowers(1)).toBe("1 follower");
    expect(formatFollowers(842)).toBe("842 followers");
    expect(formatFollowers(1284)).toBe("1.3K followers");
  });
});
