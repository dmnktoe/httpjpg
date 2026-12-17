import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LocaleSync } from "./locale-sync";

describe("LocaleSync", () => {
  afterEach(() => {
    cleanup();
    document.documentElement.lang = "";
  });

  it("renders nothing", () => {
    const { container } = render(<LocaleSync lang="de" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("syncs the lang onto the html element", () => {
    render(<LocaleSync lang="de" />);
    expect(document.documentElement.lang).toBe("de");
  });

  it("leaves the lang to the next page instead of restoring the first one", () => {
    document.documentElement.lang = "en";
    const first = render(<LocaleSync lang="de" />);
    expect(document.documentElement.lang).toBe("de");
    // A client navigation mounts the next page's sync before the old one is cleaned up.
    render(<LocaleSync lang="fr" />);
    first.unmount();
    expect(document.documentElement.lang).toBe("fr");
  });

  it("updates the attribute when the lang prop changes", () => {
    const { rerender } = render(<LocaleSync lang="en" />);
    expect(document.documentElement.lang).toBe("en");
    rerender(<LocaleSync lang="de" />);
    expect(document.documentElement.lang).toBe("de");
  });
});
