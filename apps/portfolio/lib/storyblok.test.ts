const { registerBloks } = vi.hoisted(() => ({ registerBloks: vi.fn() }));

vi.mock("@httpjpg/storyblok-ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@httpjpg/storyblok-ui")>();
  return { ...actual, registerBloks };
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
});

describe("storyblok registry", () => {
  it("registers once per module instance", async () => {
    await import("./storyblok");
    await import("./storyblok");

    expect(registerBloks).toHaveBeenCalledOnce();
  });

  it("registers every blok component under its CMS name", async () => {
    await import("./storyblok");

    const { components } = registerBloks.mock.calls[0][0];
    expect(Object.keys(components)).toEqual(
      expect.arrayContaining([
        "accordion",
        "grid",
        "grid_item",
        "page",
        "richtext",
        "work",
        "work_card",
        "work_list",
      ]),
    );
    for (const component of Object.values(components)) {
      // Plain components are functions; memo/forwardRef wrappers are objects.
      expect(["function", "object"]).toContain(typeof component);
      expect(component).toBeTruthy();
    }
  });

  it("falls back to SbMissing only in development", async () => {
    const previous = process.env.NODE_ENV;
    const { SbMissing } = await import("@httpjpg/storyblok-ui");

    vi.stubEnv("NODE_ENV", "production");
    await import("./storyblok");
    expect(registerBloks.mock.calls[0][0].fallback).toBeUndefined();

    vi.resetModules();
    registerBloks.mockClear();

    vi.stubEnv("NODE_ENV", "development");
    await import("./storyblok");
    expect(registerBloks.mock.calls[0][0].fallback?.displayName).toBe(SbMissing.displayName);

    vi.stubEnv("NODE_ENV", previous ?? "test");
  });
});
