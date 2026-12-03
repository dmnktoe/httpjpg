import { expect, test } from "@playwright/test";

test.describe("storyblok rendering", () => {
  test("home page renders meaningful text content inside <main>", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.ok()).toBe(true);

    const main = page.locator("main");
    await expect(main).toBeVisible();
    // A cold cache streams `loading.tsx` into <main> first; wait for the story.
    await expect
      .poll(async () => ((await main.textContent())?.trim() ?? "").length)
      .toBeGreaterThan(20);
  });

  test("body resets default margin (brutalist shell ships with margin: 0)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("body")).toHaveCSS("margin", "0px");
  });
});
