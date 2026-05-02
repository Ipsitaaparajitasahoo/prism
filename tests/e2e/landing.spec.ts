import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
  test("renders hero, features, and FAQ", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /ask your data anything/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /built for the way analysts/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /frequently asked questions/i })).toBeVisible();
  });

  test("theme toggle flips the root class", async ({ page }) => {
    await page.goto("/");
    const htmlClass = () => page.evaluate(() => document.documentElement.className);
    const before = await htmlClass();
    await page.getByRole("button", { name: /switch to (light|dark) mode/i }).first().click();
    await expect.poll(htmlClass).not.toBe(before);
  });

  test("FAQ accordion expands", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: /do i need an api key/i });
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});
