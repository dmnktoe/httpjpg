import { expect, test } from "@playwright/test";

const MOCK_ORIGIN = "http://127.0.0.1:4000";
const REVALIDATE_SECRET = process.env.STORYBLOK_REVALIDATE_SECRET;

test.describe("header work list expand toggle", () => {
  test("music link lives inside the header intro block", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const musicLink = page.locator("header").getByRole("link", { name: /music/i }).first();
    await expect(musicLink).toHaveAttribute("href", "/feed");
  });

  test("expanding a work column reveals extras without pushing main content down", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const moreToggle = page
      .locator("header")
      .getByRole("button", { name: /▾ more \(\d+\)/ })
      .first();

    if ((await moreToggle.count()) === 0) {
      test.skip(true, "no header column has more than 5 items in current Storyblok content");
      return;
    }

    const mainBefore = await page.locator("main").boundingBox();
    expect(mainBefore).not.toBeNull();

    await moreToggle.click();

    const lessToggle = page.locator("header").getByRole("button", { name: /▴ less/ });
    await expect(lessToggle).toBeVisible();

    const mainAfter = await page.locator("main").boundingBox();
    expect(mainAfter?.y).toBe(mainBefore?.y);

    await lessToggle.click();
    await expect(lessToggle).toHaveCount(0);

    const mainCollapsed = await page.locator("main").boundingBox();
    expect(mainCollapsed?.y).toBe(mainBefore?.y);
  });
});

test("the header follows a work renamed after the build", async ({ request }) => {
  test.skip(!REVALIDATE_SECRET, "needs STORYBLOK_REVALIDATE_SECRET to expire the cache");

  const title = `Renamed work ${Date.now()}`;
  await request.get(`${MOCK_ORIGIN}/__mock/header-work?title=${encodeURIComponent(title)}`);
  await request.post("/api/revalidate", {
    headers: { "webhook-secret": REVALIDATE_SECRET ?? "" },
    data: { action: "published", full_slug: "work/header-work" },
  });

  for (const path of ["/", "/work/example"]) {
    const res = await request.get(path);
    expect(await res.text()).toContain(title);
  }
});
