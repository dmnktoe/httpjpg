import { SITE_COOKIES } from "@httpjpg/consent";
import { act, renderHook } from "@testing-library/react";

import {
  isUnread,
  markXRead,
  newestPostTime,
  readXReadMark,
  useXReadMark,
  X_READ_KEY,
} from "./x-read-mark";

describe("x read mark", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("counts every post as unread before the first visit", () => {
    expect(readXReadMark()).toBeNull();
    expect(isUnread("2026-08-08T10:33:10.000Z", null)).toBe(true);
    expect(isUnread(null, null)).toBe(false);
  });

  it("counts only posts newer than the mark", () => {
    const mark = "2026-07-19T19:34:09.000Z";
    expect(isUnread("2026-08-08T10:33:10.000Z", mark)).toBe(true);
    expect(isUnread(mark, mark)).toBe(false);
    expect(isUnread("2026-04-30T08:35:33.000Z", mark)).toBe(false);
    expect(isUnread("not a date", mark)).toBe(false);
  });

  it("finds the newest post whatever the order", () => {
    expect(
      newestPostTime([
        { createdAt: "2026-04-30T08:35:33.000Z" },
        { createdAt: null },
        { createdAt: "2026-08-08T10:33:10.000Z" },
        { createdAt: "2026-07-19T19:34:09.000Z" },
      ]),
    ).toBe("2026-08-08T10:33:10.000Z");
    expect(newestPostTime([])).toBeNull();
  });

  it("moves the mark forward only and tells its readers", () => {
    const { result } = renderHook(() => useXReadMark());
    expect(result.current).toBeNull();

    act(() => markXRead("2026-08-08T10:33:10.000Z"));
    expect(result.current).toBe("2026-08-08T10:33:10.000Z");
    expect(window.localStorage.getItem(X_READ_KEY)).toBe("2026-08-08T10:33:10.000Z");

    act(() => markXRead("2026-04-30T08:35:33.000Z"));
    expect(result.current).toBe("2026-08-08T10:33:10.000Z");
  });

  it("keeps the mark in memory when storage is refused", () => {
    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });

    markXRead("2030-01-01T00:00:00.000Z");
    expect(readXReadMark()).toBe("2030-01-01T00:00:00.000Z");

    getItem.mockRestore();
    setItem.mockRestore();
  });

  it("is declared on the cookie policy under the key it actually uses", () => {
    expect(SITE_COOKIES.map((cookie) => cookie.name)).toContain(X_READ_KEY);
  });
});
