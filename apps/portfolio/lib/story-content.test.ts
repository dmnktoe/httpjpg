// @vitest-environment node
import { captionText, isAsset, isBlok, text } from "./story-content";

describe("story content guards", () => {
  it("recognises a blok by its component name", () => {
    expect(isBlok({ component: "image" })).toBe(true);
    expect(isBlok({ component: 1 })).toBe(false);
    expect(isBlok(null)).toBe(false);
  });

  it("recognises an asset by its filename, an empty one included", () => {
    expect(isAsset({ filename: "" })).toBe(true);
    expect(isAsset({ id: 1 })).toBe(false);
    expect(isAsset("https://a.storyblok.com/f/1/a.jpg")).toBe(false);
  });

  it("reads trimmed text and nothing else", () => {
    expect(text("  hi ")).toBe("hi");
    expect(text(4)).toBe("");
  });

  it("reads a rich text caption as plain text", () => {
    const caption = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: " A still " }] }],
    };
    expect(captionText(caption)).toBe("A still");
    expect(captionText("A still")).toBe("");
  });
});
