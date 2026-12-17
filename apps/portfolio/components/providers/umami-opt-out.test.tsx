import { clearConsent, type ConsentState, setConsent } from "@httpjpg/consent";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { UmamiOptOut } from "./umami-opt-out";

const WITHOUT_ANALYTICS: ConsentState = {
  analytics: false,
  monitoring: true,
  preferences: true,
  media: false,
};

describe("UmamiOptOut", () => {
  beforeEach(() => {
    clearConsent();
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("stops a loaded tracker the moment analytics is rejected", () => {
    render(<UmamiOptOut />);
    expect(window.localStorage.getItem("umami.disabled")).toBeNull();

    act(() => setConsent(WITHOUT_ANALYTICS));

    expect(window.localStorage.getItem("umami.disabled")).toBe("consent");
  });

  it("lets it count again once analytics is allowed", () => {
    setConsent(WITHOUT_ANALYTICS);
    render(<UmamiOptOut />);
    expect(window.localStorage.getItem("umami.disabled")).toBe("consent");

    act(() => setConsent({ ...WITHOUT_ANALYTICS, analytics: true }));

    expect(window.localStorage.getItem("umami.disabled")).toBeNull();
  });
});
