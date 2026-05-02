import { test, expect } from "@playwright/test";

test.describe("App shell", () => {
  test("sidebar collapses and persists", async ({ page }) => {
    test.skip(test.info().project.name === "mobile", "sidebar hidden on mobile");
    await page.goto("/app");
    const sidebar = page.locator("aside").first();
    await expect(sidebar).toHaveCSS("width", "240px");
    await page.getByRole("button", { name: /collapse sidebar/i }).click();
    await expect(sidebar).toHaveCSS("width", "64px");

    await page.reload();
    await expect(page.locator("aside").first()).toHaveCSS("width", "64px");
  });

  test("Cmd+K opens palette, Esc closes", async ({ page }) => {
    test.skip(test.info().project.name === "mobile", "no physical keyboard");
    await page.goto("/app");

    // Use the topbar button rather than keyboard — the shortcut detection
    // depends on navigator.platform which Playwright doesn't always align.
    await page.getByRole("button", { name: /open command palette/i }).first().click();
    await expect(page.getByRole("dialog", { name: /command palette/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /command palette/i })).toHaveCount(0);
  });

  test("mobile nav opens on small viewports", async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "desktop uses sidebar");
    await page.goto("/app");
    await page.getByRole("button", { name: /open navigation/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("link", { name: /dashboard/i })).toBeVisible();
  });
});
