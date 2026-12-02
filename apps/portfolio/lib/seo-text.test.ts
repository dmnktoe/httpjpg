// @vitest-environment node
import { captionLead, clipText, plainTitle } from "./seo-text";

describe("plainTitle", () => {
  it.each([
    ["Marketing Website *Dücker Medizintechnik*", "Marketing Website Dücker Medizintechnik"],
    ["**bold** and ***both***", "bold and both"],
    ["_quiet_ __loud__", "quiet loud"],
    ["Outlet L𝒶bel # R𝒶dio Store CGI—te3s𝒽a𝓎 MIX", "Outlet Label # Radio Store CGI—te3shay MIX"],
    ["Four(4) 𝒴ears of 𝒯ransmission", "Four(4) Years of Transmission"],
    ["  spread \n out  ", "spread out"],
  ])("reads %s as %s", (raw, plain) => {
    expect(plainTitle(raw)).toBe(plain);
  });

  it.each([
    "GElsen_w33kender #schalke",
    "Healform®",
    "BLENCE NETWORK™ INCORPORATED",
    "㋡httpjpg.com",
    "평화적 파괴 Peaceful Destruction",
    "5 * 3 = 15",
    "snake_case_name",
  ])("keeps %s as it is", (title) => {
    expect(plainTitle(title)).toBe(title);
  });
});

describe("clipText", () => {
  it("keeps a text that fits", () => {
    expect(clipText("short and sweet", 160)).toBe("short and sweet");
  });

  it("cuts at the last whole word and marks the cut", () => {
    expect(clipText("aaa bbb ccc ddd", 9)).toBe("aaa bbb…");
    expect(clipText("aaa bbb ccc", 8)).toBe("aaa bbb…");
  });

  it("drops punctuation left before the cut", () => {
    expect(clipText("one, two, three, four", 15)).toBe("one, two…");
  });

  it("cuts a single long word where it has to", () => {
    const clipped = clipText("a".repeat(200), 110);
    expect(Array.from(clipped)).toHaveLength(110);
    expect(clipped.endsWith("…")).toBe(true);
  });

  it("defaults to the search result length", () => {
    expect(Array.from(clipText("word ".repeat(80))).length).toBeLessThanOrEqual(160);
  });
});

describe("captionLead", () => {
  it("takes the first sentence of the first line", () => {
    expect(captionLead("\n  Harbour at night. Ferries everywhere!\nmore")).toBe(
      "Harbour at night.",
    );
    expect(captionLead("no sentence here\nsecond")).toBe("no sentence here");
  });

  it("gives nothing for an empty caption", () => {
    expect(captionLead(undefined)).toBeUndefined();
    expect(captionLead(" \n ")).toBeUndefined();
  });
});
