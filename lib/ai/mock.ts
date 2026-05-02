import type { ColumnMeta } from "@/lib/csv/types";
import type { ChartConfig, Suggestions } from "./schema";

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

function pickByType(columns: ColumnMeta[]) {
  return {
    date: columns.find((c) => c.type === "date"),
    number: columns.filter((c) => c.type === "number"),
    categorical: columns.filter((c) => c.type === "categorical"),
  };
}

export function mockChartConfig(
  columns: ColumnMeta[],
  question: string,
): ChartConfig {
  const q = question.toLowerCase();
  const { date, number, categorical } = pickByType(columns);
  const y = number[0]?.name ?? columns[0]?.name ?? "value";
  const primaryCat = categorical[0]?.name;

  if (date && (q.includes("trend") || q.includes("over time") || q.includes("month") || q.includes("week"))) {
    return {
      type: "line",
      title: `${y} over time`,
      x: date.name,
      y: [y],
      groupBy: null,
      aggregation: "sum",
      sortBy: "x",
      limit: 0,
      insight: `Mock insight: ${y} trends over ${date.name}.`,
    };
  }

  if ((q.includes("top") || q.includes("best")) && primaryCat) {
    return {
      type: "bar",
      title: `Top ${primaryCat} by ${y}`,
      x: primaryCat,
      y: [y],
      groupBy: null,
      aggregation: "sum",
      sortBy: "y",
      limit: 7,
      insight: `Mock insight: the top few ${primaryCat}s dominate total ${y}.`,
    };
  }

  if ((q.includes("share") || q.includes("breakdown") || q.includes("split")) && primaryCat) {
    return {
      type: "donut",
      title: `${y} by ${primaryCat}`,
      x: primaryCat,
      y: [y],
      groupBy: null,
      aggregation: "sum",
      sortBy: "y",
      limit: 6,
      insight: `Mock insight: ${y} is concentrated in a few ${primaryCat}s.`,
    };
  }

  if (number.length >= 2 && (q.includes("correlat") || q.includes("vs") || q.includes("relationship"))) {
    return {
      type: "scatter",
      title: `${number[0].name} vs ${number[1].name}`,
      x: number[0].name,
      y: [number[1].name],
      groupBy: primaryCat ?? null,
      aggregation: "none",
      sortBy: "none",
      limit: 0,
      insight: `Mock insight: relationship between ${number[0].name} and ${number[1].name}.`,
    };
  }

  return {
    type: "bar",
    title: `${y}${primaryCat ? ` by ${primaryCat}` : ""}`,
    x: primaryCat ?? date?.name ?? columns[0].name,
    y: [y],
    groupBy: null,
    aggregation: "sum",
    sortBy: "y",
    limit: 10,
    insight: `Mock insight: default aggregation of ${y}.`,
  };
}

export function mockSuggestions(columns: ColumnMeta[]): Suggestions {
  const { date, number, categorical } = pickByType(columns);
  const y = number[0]?.name ?? "value";
  const cat = categorical[0]?.name;
  const out: string[] = [];
  if (date) out.push(`How does ${y} trend over time?`);
  if (cat) out.push(`Which ${cat} has the highest ${y}?`);
  if (cat) out.push(`What's the share of ${y} by ${cat}?`);
  if (number.length >= 2) out.push(`Is ${number[0].name} correlated with ${number[1].name}?`);
  while (out.length < 3) out.push(`Summarize ${y}`);
  return { suggestions: out.slice(0, 4) };
}
