import { describe, it, expect } from "vitest";
import { transformData } from "@/lib/charts/transform";
import type { ChartConfig } from "@/lib/ai/schema";
import type { Row } from "@/lib/csv/types";

const baseConfig = (overrides: Partial<ChartConfig> = {}): ChartConfig => ({
  type: "bar",
  title: "Test",
  x: "product",
  y: ["revenue"],
  groupBy: null,
  aggregation: "sum",
  sortBy: "none",
  limit: 0,
  insight: "",
  ...overrides,
});

const salesRows: Row[] = [
  { product: "A", region: "NA", revenue: 100, month: "2025-01" },
  { product: "A", region: "EU", revenue: 150, month: "2025-02" },
  { product: "B", region: "NA", revenue: 50, month: "2025-01" },
  { product: "B", region: "EU", revenue: 200, month: "2025-02" },
  { product: "C", region: "NA", revenue: 75, month: "2025-03" },
];

describe("transformData — aggregation", () => {
  it("sums numeric y values per x bucket", () => {
    const data = transformData(salesRows, baseConfig({ aggregation: "sum" }));
    const byProduct = Object.fromEntries(data.points.map((p) => [p.product, p.revenue]));
    expect(byProduct).toEqual({ A: 250, B: 250, C: 75 });
  });

  it("computes avg correctly", () => {
    const data = transformData(salesRows, baseConfig({ aggregation: "avg" }));
    const byProduct = Object.fromEntries(data.points.map((p) => [p.product, p.revenue]));
    expect(byProduct.A).toBeCloseTo(125);
    expect(byProduct.B).toBeCloseTo(125);
    expect(byProduct.C).toBeCloseTo(75);
  });

  it("counts rows when aggregation=count", () => {
    const data = transformData(salesRows, baseConfig({ aggregation: "count" }));
    const byProduct = Object.fromEntries(data.points.map((p) => [p.product, p.revenue]));
    expect(byProduct).toEqual({ A: 2, B: 2, C: 1 });
  });

  it("min/max aggregation", () => {
    const minData = transformData(salesRows, baseConfig({ aggregation: "min" }));
    expect(Object.fromEntries(minData.points.map((p) => [p.product, p.revenue]))).toEqual({
      A: 100,
      B: 50,
      C: 75,
    });
    const maxData = transformData(salesRows, baseConfig({ aggregation: "max" }));
    expect(Object.fromEntries(maxData.points.map((p) => [p.product, p.revenue]))).toEqual({
      A: 150,
      B: 200,
      C: 75,
    });
  });
});

describe("transformData — sort + limit", () => {
  it("sortBy=y puts biggest first, limit=2 trims", () => {
    const data = transformData(
      salesRows,
      baseConfig({ aggregation: "sum", sortBy: "y", limit: 2 }),
    );
    expect(data.points.map((p) => p.product)).toEqual(["A", "B"]);
  });

  it("limit=0 keeps everything", () => {
    const data = transformData(salesRows, baseConfig({ aggregation: "sum", limit: 0 }));
    expect(data.points).toHaveLength(3);
  });

  it("sortBy=x sorts lexicographically", () => {
    const data = transformData(
      salesRows,
      baseConfig({ x: "month", aggregation: "sum", sortBy: "x" }),
    );
    expect(data.points.map((p) => p.month)).toEqual(["2025-01", "2025-02", "2025-03"]);
  });
});

describe("transformData — grouping", () => {
  it("stacked-bar produces one series per groupBy value", () => {
    const data = transformData(
      salesRows,
      baseConfig({ type: "stacked-bar", groupBy: "region", aggregation: "sum" }),
    );
    expect(new Set(data.series.map((s) => s.key))).toEqual(new Set(["NA", "EU"]));
    const rowA = data.points.find((p) => p.product === "A")!;
    expect(rowA.NA).toBe(100);
    expect(rowA.EU).toBe(150);
  });

  it("missing group buckets in a row default to 0", () => {
    const data = transformData(
      salesRows,
      baseConfig({ type: "stacked-bar", groupBy: "region", aggregation: "sum" }),
    );
    const rowC = data.points.find((p) => p.product === "C")!;
    expect(rowC.NA).toBe(75);
    expect(rowC.EU).toBe(0);
  });
});

describe("transformData — edge cases", () => {
  it("returns no points for empty rows", () => {
    const data = transformData([], baseConfig());
    expect(data.points).toHaveLength(0);
    expect(data.series).toEqual([{ key: "revenue", label: "revenue" }]);
  });

  it("skips rows with null x", () => {
    const rowsWithNulls: Row[] = [
      { product: "A", revenue: 10 },
      { product: null, revenue: 99 },
      { product: "", revenue: 42 },
    ];
    const data = transformData(rowsWithNulls, baseConfig({ aggregation: "sum" }));
    expect(data.points).toHaveLength(1);
    expect(data.points[0]).toEqual({ product: "A", revenue: 10 });
  });

  it("coerces numeric strings to numbers for aggregation", () => {
    const rows: Row[] = [
      { product: "A", revenue: "10" as unknown as number },
      { product: "A", revenue: "20" as unknown as number },
    ];
    const data = transformData(rows, baseConfig({ aggregation: "sum" }));
    expect(data.points[0].revenue).toBe(30);
  });

  it("scatter preserves raw row values without aggregation", () => {
    const data = transformData(
      salesRows,
      baseConfig({ type: "scatter", x: "revenue", y: ["revenue"], aggregation: "none" }),
    );
    expect(data.points).toHaveLength(5);
  });
});
