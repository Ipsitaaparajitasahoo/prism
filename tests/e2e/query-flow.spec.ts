import { test, expect } from "@playwright/test";

/**
 * Full flow: load a sample → ask a question → chart streams in → save to dashboard.
 * Runs against mock Gemini responses (no API key required).
 */
test.describe("Query → chart flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.clear();
      } catch {
        // ignore
      }
    });
  });

  test("sample → question → saved chart", async ({ page }) => {
    test.skip(test.info().project.name === "mobile", "mobile path covered separately");

    await page.goto("/app/upload");
    await page.getByRole("button", { name: /e-commerce sales/i }).click();
    await expect(page.getByText("order_date").first()).toBeVisible();

    const continueBtn = page.getByRole("button", { name: /continue to query/i });
    await expect(continueBtn).toBeVisible();
    await continueBtn.click();
    await expect(page).toHaveURL(/\/app\/query/);

    const input = page.getByPlaceholder(/ask a question/i);
    await input.fill("Show me top 5 products by revenue");
    await page.getByRole("button", { name: /submit question/i }).click();

    await expect(page.getByRole("button", { name: /save to dashboard/i })).toBeEnabled({ timeout: 10_000 });
    await page.getByRole("button", { name: /save to dashboard/i }).click();
  });

  test("suggestion chip prefills and submits", async ({ page }) => {
    test.skip(test.info().project.name === "mobile", "desktop flow");
    await page.goto("/app/upload");
    await page.getByRole("button", { name: /saas metrics/i }).click();
    await expect(page.getByText("mrr").first()).toBeVisible();

    const continueBtn = page.getByRole("button", { name: /continue to query/i });
    await expect(continueBtn).toBeVisible();
    await continueBtn.click();
    await expect(page).toHaveURL(/\/app\/query/);

    const chip = page.locator("button", { hasText: /how|which|what|trend|correlated/i }).first();
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(page.getByRole("button", { name: /save to dashboard/i })).toBeEnabled({ timeout: 10_000 });
  });
});
