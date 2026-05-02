import { z } from "zod";

export const CHART_TYPES = [
  "bar",
  "line",
  "area",
  "pie",
  "donut",
  "scatter",
  "stacked-bar",
  "horizontal-bar",
] as const;

export const AGGREGATIONS = ["sum", "avg", "count", "min", "max", "none"] as const;

export const ChartConfigSchema = z.object({
  type: z.enum(CHART_TYPES).describe("The chart type that best answers the question"),
  title: z.string().describe("Short, descriptive title of the chart (max 60 chars)"),
  x: z.string().describe("Column name to use on the x axis (or categories for pie/donut)"),
  y: z
    .array(z.string())
    .min(1)
    .describe("Column names for the numeric measure(s); usually one, multiple for stacked"),
  groupBy: z
    .string()
    .nullable()
    .describe("Optional categorical column to split the series by; null if not grouped"),
  aggregation: z
    .enum(AGGREGATIONS)
    .describe("How to aggregate y values when x has duplicates. Use 'none' only when rows are already unique"),
  sortBy: z
    .enum(["x", "y", "none"])
    .describe("Sort the points by x (time/category order), y (magnitude), or 'none'"),
  limit: z
    .number()
    .int()
    .min(0)
    .describe("Keep only the top N rows after sorting; 0 = no limit. Use small N for pie/donut"),
  insight: z
    .string()
    .describe("One-sentence takeaway from the result, written plainly for a non-technical reader"),
});

export type ChartConfig = z.infer<typeof ChartConfigSchema>;

export const SuggestionsSchema = z.object({
  suggestions: z
    .array(z.string())
    .min(3)
    .max(5)
    .describe("Short, specific natural-language questions a user could ask of this dataset"),
});

export type Suggestions = z.infer<typeof SuggestionsSchema>;
