import { describe, expect, it } from "vitest";

import { API_ERROR, isApiErrorCode, readApiError } from "./api-error-code";

describe("isApiErrorCode", () => {
  it("knows every code in the catalog and nothing else", () => {
    for (const code of Object.values(API_ERROR)) {
      expect(isApiErrorCode(code)).toBe(true);
    }
    expect(isApiErrorCode("teapot")).toBe(false);
    expect(isApiErrorCode(401)).toBe(false);
  });
});

describe("readApiError", () => {
  it("reads the code, message and reason of the site's own answer", () => {
    expect(
      readApiError({ error: "upstream_unauthorized", message: "replace the token", reason: "" }),
    ).toEqual({ error: "upstream_unauthorized", message: "replace the token" });
  });

  it("reads nothing from an answer that is not the site's", () => {
    expect(readApiError(null)).toBeNull();
    expect(readApiError("Bad Gateway")).toBeNull();
    expect(readApiError({ error: "something_new", message: "x" })).toBeNull();
    expect(readApiError({ message: "no code" })).toBeNull();
  });
});
