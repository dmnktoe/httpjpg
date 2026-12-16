import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSiteConfig } = vi.hoisted(() => ({ getSiteConfig: vi.fn() }));

vi.mock("@/lib/queries/config", () => ({ getSiteConfig }));

import { SiteLocaleSync } from "./site-locale-sync";

describe("SiteLocaleSync", () => {
  beforeEach(() => {
    document.documentElement.lang = "fr";
  });

  it("syncs the site locale onto the html element", async () => {
    getSiteConfig.mockResolvedValueOnce({ locale: "de_DE", htmlLang: "de" });
    render(await SiteLocaleSync());
    expect(document.documentElement.lang).toBe("de");
  });

  it("falls back to English without a site locale", async () => {
    getSiteConfig.mockResolvedValueOnce({});
    render(await SiteLocaleSync());
    expect(document.documentElement.lang).toBe("en");
  });
});
