import Papa from "papaparse";
import { buildColumnMeta, coerceRows } from "./infer";
import type { ParsedDataset, Row } from "./types";

export type ParseInput = { source: string; text: string };

export function parseCSVText({ source, text }: ParseInput): ParsedDataset {
  const started =
    typeof performance !== "undefined" ? performance.now() : Date.now();

  const result = Papa.parse<Row>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
    transformHeader: (h) => h.trim(),
  });

  if (result.errors.length > 0 && result.data.length === 0) {
    throw new Error(result.errors[0]!.message);
  }

  const rows = result.data;
  const headers =
    result.meta.fields?.map((f) => f.trim()) ??
    (rows[0] ? Object.keys(rows[0]) : []);

  const columns = buildColumnMeta(rows, headers);
  const coerced = coerceRows(rows, columns);

  const parsedMs =
    (typeof performance !== "undefined" ? performance.now() : Date.now()) -
    started;

  return { source, rows: coerced, columns, parsedMs };
}
