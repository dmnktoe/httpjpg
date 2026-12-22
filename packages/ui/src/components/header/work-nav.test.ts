import { workClickPayload, workHref } from "./work-nav";

const WORK = { id: "1", slug: "outlet", title: "Outlet" };
const EXTERNAL = { ...WORK, slug: "https://example.com", isExternal: true };

describe("workHref", () => {
  it("opens a work on its page and an external one where it lives", () => {
    expect(workHref(WORK)).toBe("/work/outlet");
    expect(workHref(EXTERNAL)).toBe("https://example.com");
  });
});

describe("workClickPayload", () => {
  it("names the work, its list and where it was clicked", () => {
    expect(workClickPayload(WORK, "projects", "mobile")).toEqual({
      label: "Outlet",
      href: "/work/outlet",
      source: "mobile",
      kind: "work",
      variant: "projects",
      slug: "outlet",
    });
  });

  it("marks an external work", () => {
    expect(workClickPayload(EXTERNAL, "websites", "desktop")).toMatchObject({
      href: "https://example.com",
      external: true,
    });
  });
});
