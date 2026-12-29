// @vitest-environment node
import { filledFields, toNumber } from "./blok-fields";

describe("filledFields", () => {
  it("drops the empty strings Storyblok sends for unset fields", () => {
    const { variant = "primary" } = filledFields<{ variant?: string }>({ variant: "" });
    expect(variant).toBe("primary");
  });

  it("keeps every other value, false and 0 included", () => {
    const blok = { _uid: "1", show: false, count: 0, items: [], text: "hi" };
    expect(filledFields(blok)).toEqual(blok);
  });
});

describe("toNumber", () => {
  it("reads the strings Storyblok delivers", () => {
    expect(toNumber("1.1")).toBe(1.1);
    expect(toNumber("0")).toBe(0);
    expect(toNumber(7)).toBe(7);
  });

  it("leaves unset and unreadable values to the default", () => {
    expect(toNumber(undefined)).toBeUndefined();
    expect(toNumber("")).toBeUndefined();
    expect(toNumber("nope")).toBeUndefined();
  });
});
