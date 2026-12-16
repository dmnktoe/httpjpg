import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@httpjpg/env/public", () => ({
  publicEnv: { NEXT_PUBLIC_UMAMI_ID: "test-website-id" },
}));

import { setUmamiDisabled, trackUmamiEvent } from "./analytics";

describe("trackUmamiEvent", () => {
  let trackSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    trackSpy = vi.fn();
    vi.stubGlobal("window", { umami: { track: trackSpy } });
  });

  it("forwards the event name and data to umami.track", () => {
    trackUmamiEvent("now_playing_click", { widget: "spotify" });

    expect(trackSpy).toHaveBeenCalledWith("now_playing_click", { widget: "spotify" });
  });

  it("passes an empty object when no data is given", () => {
    trackUmamiEvent("now_playing_click");

    expect(trackSpy).toHaveBeenCalledWith("now_playing_click", {});
  });

  it("does not call umami when the tracker is unavailable", () => {
    vi.stubGlobal("window", {});

    trackUmamiEvent("now_playing_click");

    expect(trackSpy).not.toHaveBeenCalled();
  });

  it("warns instead of throwing when umami.track rejects the event", () => {
    trackSpy.mockImplementation(() => {
      throw new Error("umami down");
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    trackUmamiEvent("now_playing_click");

    expect(warn).toHaveBeenCalledWith("Failed to track Umami event", expect.any(Error));
    warn.mockRestore();
  });
});

describe("setUmamiDisabled", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("sets the flag Umami's tracker reads before every send, and takes it back", () => {
    setUmamiDisabled(true);
    expect(window.localStorage.getItem("umami.disabled")).toBe("consent");

    setUmamiDisabled(false);
    expect(window.localStorage.getItem("umami.disabled")).toBeNull();
  });

  it("never removes a flag set by hand to exclude a device", () => {
    window.localStorage.setItem("umami.disabled", "1");

    setUmamiDisabled(true);
    setUmamiDisabled(false);

    expect(window.localStorage.getItem("umami.disabled")).toBe("1");
  });

  it("does nothing where storage is refused", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });

    expect(() => setUmamiDisabled(true)).not.toThrow();
    vi.mocked(Storage.prototype.getItem).mockRestore();
  });
});
