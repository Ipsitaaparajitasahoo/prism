import type { ColumnMeta } from "@/lib/csv/types";

export type DatasetContext = {
  source: string;
  rowCount: number;
  columns: ColumnMeta[];
};

export function formatColumns(columns: ColumnMeta[]): string {
  return columns
    .map((c) => {
      const samples = c.sample.slice(0, 4).map((v) => JSON.stringify(v)).join(", ");
      const distinct = c.type === "categorical" ? ` (${c.distinctCount} distinct)` : "";
      return `- ${c.name} · ${c.type}${distinct} — examples: [${samples}]`;
    })
    .join("\n");
}

export const CHART_SYSTEM_PROMPT = `You are Prism, an analyst that converts natural-language questions about a dataset into strictly structured chart specifications.

Rules:
- Only use column names that appear in the provided dataset.
- Pick the simplest chart that answers the question.
  - time series over dates → line or area
  - comparing categories → bar (vertical) or horizontal-bar when labels are long
  - share of a total (≤ 7 categories) → pie or donut
  - correlation between two numbers → scatter
  - cumulative / part-of-whole across time → stacked-bar or area
- Aggregation: use 'sum' for revenue / counts-like metrics, 'avg' for rates, 'count' when counting events, 'none' only if rows are unique.
- sortBy 'x' for time series or categorical order, 'y' to surface top/bottom items, 'none' rarely.
- limit: 0 by default. Use 5–10 for pie/donut and for "top N" questions.
- insight: one plain-English sentence that names the main finding ("North America leads with ~45% of revenue").
- Never invent columns. If the question cannot be answered, pick the best approximate chart and note the gap in the insight.`;

export function buildChartUserPrompt(dataset: DatasetContext, question: string): string {
  return [
    `Dataset: ${dataset.source}`,
    `Rows: ${dataset.rowCount}`,
    `Columns:`,
    formatColumns(dataset.columns),
    ``,
    `Question: ${question}`,
  ].join("\n");
}

export const SUGGESTIONS_SYSTEM_PROMPT = `You suggest short, natural-language questions a user could ask of their dataset.

Rules:
- Each suggestion is 4–9 words.
- Vary across chart types (trend, breakdown, top-N, correlation, distribution).
- Reference column names naturally, not verbatim ("Which channels convert best?" not "Top conversion by channel column").
- 3 suggestions minimum, 4 ideal, 5 max.
- No filler like "You could ask…", return just the questions.`;

export function buildSuggestionsUserPrompt(dataset: DatasetContext): string {
  return [
    `Dataset: ${dataset.source}`,
    `Columns:`,
    formatColumns(dataset.columns),
  ].join("\n");
}
