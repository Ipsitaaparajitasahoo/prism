import { test, expect } from "@playwright/test";

const sampleDataset = {
  source: "ecommerce.csv",
  rowCount: 60,
  columns: [
    { name: "order_date", type: "date" as const, sample: ["2025-10-01"], distinctCount: 25, nullCount: 0 },
    { name: "product", type: "categorical" as const, sample: ["Aurora"], distinctCount: 12, nullCount: 0 },
    { name: "revenue", type: "number" as const, sample: [249, 89], distinctCount: 40, nullCount: 0 },
    { name: "quantity", type: "number" as const, sample: [2, 3], distinctCount: 10, nullCount: 0 },
  ],
};

test.describe("API routes (mock mode)", () => {
  test("POST /api/generate-chart returns a valid ChartConfig", async ({ request }) => {
    const res = await request.post("/api/generate-chart", {
      data: { question: "Top 5 products by revenue", dataset: sampleDataset },
    });
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    expect(json).toMatchObject({
      type: expect.stringMatching(/bar|line|area|pie|donut|scatter|stacked-bar|horizontal-bar/),
      x: expect.any(String),
      y: expect.any(Array),
      aggregation: expect.any(String),
      sortBy: expect.any(String),
      limit: expect.any(Number),
      insight: expect.any(String),
    });
  });

  test("POST /api/analyze-data returns 3+ suggestions", async ({ request }) => {
    const res = await request.post("/api/analyze-data", {
      data: { dataset: sampleDataset },
    });
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    expect(Array.isArray(json.suggestions)).toBe(true);
    expect(json.suggestions.length).toBeGreaterThanOrEqual(3);
  });

  test("POST /api/generate-chart rejects invalid body with 400", async ({ request }) => {
    const res = await request.post("/api/generate-chart", { data: {} });
    expect(res.status()).toBe(400);
  });
});
