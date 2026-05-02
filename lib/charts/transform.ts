import type { ChartConfig } from "@/lib/ai/schema";
import type { Row } from "@/lib/csv/types";

export type ChartPoint = Record<string, string | number | null>;

export type ChartData = {
  points: ChartPoint[];
  /** Series keys that are plotted on the y axis (one per y column × groupBy value) */
  series: { key: string; label: string }[];
  xKey: string;
};

function coerceNumber(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function aggregate(values: number[], method: ChartConfig["aggregation"]): number {
  if (values.length === 0) return 0;
  switch (method) {
    case "sum":
      return values.reduce((a, b) => a + b, 0);
    case "avg":
      return values.reduce((a, b) => a + b, 0) / values.length;
    case "count":
      return values.length;
    case "min":
      return Math.min(...values);
    case "max":
      return Math.max(...values);
    case "none":
    default:
      return values[0] ?? 0;
  }
}

export function transformData(rows: Row[], config: ChartConfig): ChartData {
  const { x, y, groupBy, aggregation, type } = config;
  const xKey = x;

  if (type === "scatter") {
    const points: ChartPoint[] = rows
      .filter((r) => r[x] !== null && r[x] !== undefined)
      .map((r) => {
        const p: ChartPoint = { [x]: coerceNumber(r[x]) };
        for (const yCol of y) p[yCol] = coerceNumber(r[yCol]);
        if (groupBy) p[groupBy] = r[groupBy] as string | number | null;
        return p;
      });
    return {
      points,
      series: y.map((k) => ({ key: k, label: k })),
      xKey,
    };
  }

  const useGrouping = Boolean(groupBy) && (type === "stacked-bar" || type === "bar" || type === "line" || type === "area");

  if (useGrouping && groupBy) {
    const byX = new Map<string | number, Map<string | number, number[]>>();
    const groupValues = new Set<string | number>();

    for (const row of rows) {
      const xv = row[x] as string | number | null;
      const gv = row[groupBy] as string | number | null;
      if (xv === null || gv === null) continue;
      groupValues.add(gv);
      let inner = byX.get(xv);
      if (!inner) {
        inner = new Map();
        byX.set(xv, inner);
      }
      const arr = inner.get(gv) ?? [];
      arr.push(coerceNumber(row[y[0]]));
      inner.set(gv, arr);
    }

    const points: ChartPoint[] = Array.from(byX.entries()).map(([xv, inner]) => {
      const pt: ChartPoint = { [x]: xv };
      for (const gv of groupValues) {
        pt[String(gv)] = aggregate(inner.get(gv) ?? [], aggregation);
      }
      return pt;
    });

    const series = Array.from(groupValues).map((g) => ({ key: String(g), label: String(g) }));
    return applySortLimit({ points, series, xKey }, config);
  }

  const byX = new Map<string | number, Row[]>();
  for (const row of rows) {
    const xv = row[x] as string | number | null;
    if (xv === null || xv === undefined || xv === "") continue;
    const bucket = byX.get(xv) ?? [];
    bucket.push(row);
    byX.set(xv, bucket);
  }

  const points: ChartPoint[] = Array.from(byX.entries()).map(([xv, bucket]) => {
    const pt: ChartPoint = { [x]: xv };
    for (const yCol of y) {
      pt[yCol] = aggregate(bucket.map((r) => coerceNumber(r[yCol])), aggregation);
    }
    return pt;
  });

  const series = y.map((k) => ({ key: k, label: k }));
  return applySortLimit({ points, series, xKey }, config);
}

function applySortLimit(data: ChartData, config: ChartConfig): ChartData {
  const { sortBy, limit, y } = config;
  let points = [...data.points];

  if (sortBy === "x") {
    points.sort((a, b) => {
      const av = a[data.xKey];
      const bv = b[data.xKey];
      if (typeof av === "number" && typeof bv === "number") return av - bv;
      const as = String(av ?? "");
      const bs = String(bv ?? "");
      // date-looking strings sort naturally via lexicographic ISO order
      return as.localeCompare(bs);
    });
  } else if (sortBy === "y") {
    const k = y[0];
    points.sort((a, b) => coerceNumber(b[k]) - coerceNumber(a[k]));
  }

  if (limit > 0) points = points.slice(0, limit);
  return { ...data, points };
}
