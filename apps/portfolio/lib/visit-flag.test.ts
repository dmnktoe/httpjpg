import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, vi } from "vitest";

import { createVisitFlag, useVisitFlag } from "./visit-flag";

afterEach(() => {
  vi.restoreAllMocks();
  window.sessionStorage.clear();
});

describe("createVisitFlag", () => {
  it("keeps the flag in sessionStorage and tells subscribers", () => {
    const flag = createVisitFlag("test:stored");
    const listener = vi.fn();
    const unsubscribe = flag.subscribe(listener);

    expect(flag.read()).toBe(false);

    flag.write(true);
    expect(window.sessionStorage.getItem("test:stored")).toBe("1");
    expect(flag.read()).toBe(true);

    flag.write(false);
    expect(window.sessionStorage.getItem("test:stored")).toBeNull();
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    flag.write(true);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("starts from its default and remembers a choice against it", () => {
    const flag = createVisitFlag("test:default", true);

    expect(flag.read()).toBe(true);

    flag.write(false);
    expect(window.sessionStorage.getItem("test:default")).toBe("0");
    expect(flag.read()).toBe(false);

    flag.write(true);
    expect(window.sessionStorage.getItem("test:default")).toBeNull();
    expect(flag.read()).toBe(true);
  });

  it("falls back to memory where storage is refused", () => {
    const flag = createVisitFlag("test:refused");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });

    expect(flag.read()).toBe(false);
    flag.write(true);
    expect(flag.read()).toBe(true);
  });
});

describe("useVisitFlag", () => {
  it("follows the flag on the client", () => {
    const flag = createVisitFlag("test:hook");
    const { result } = renderHook(() => useVisitFlag(flag));

    expect(result.current).toBe(false);

    act(() => flag.write(true));
    expect(result.current).toBe(true);
  });

  it("reads every flag as its default on the server", () => {
    const flag = createVisitFlag("test:server");
    const docked = createVisitFlag("test:server-docked", true);
    flag.write(true);
    docked.write(false);

    function Probe() {
      return createElement(
        "span",
        null,
        `${useVisitFlag(flag) ? "set" : "unset"} ${useVisitFlag(docked) ? "docked" : "open"}`,
      );
    }

    expect(renderToString(createElement(Probe))).toContain("unset docked");
  });
});
