import { parseISO, isValid } from "date-fns";
import type { ColumnMeta, ColumnType, Row } from "./types";

const DATE_HINTS = /^\d{4}[-/]\d{1,2}([-/]\d{1,2})?|^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/;
const NUMBER_RE = /^-?\d+(\.\d+)?$/;
const CATEGORICAL_MAX_RATIO = 0.2;
const CATEGORICAL_MAX_DISTINCT = 40;
const SAMPLE_SIZE = 6;

function isNumericValue(v: unknown): boolean {
  if (typeof v === "number") return !Number.isNaN(v);
  if (typeof v !== "string") return false;
  const trimmed = v.trim();
  if (trimmed === "") return false;
  return NUMBER_RE.test(trimmed);
}

function isDateValue(v: unknown): boolean {
  if (typeof v !== "string") return false;
  const trimmed = v.trim();
  if (trimmed === "") return false;
  if (!DATE_HINTS.test(trimmed)) return false;
  return isValid(parseISO(trimmed)) || isValid(new Date(trimmed));
}

export function inferColumnType(values: unknown[], rowCount: number): {
  type: ColumnType;
  distinctCount: number;
} {
  let numericHits = 0;
  let dateHits = 0;
  let nonEmpty = 0;
  const distinct = new Set<string>();

  for (const v of values) {
    if (v === null || v === undefined || v === "") continue;
    nonEmpty++;
    if (distinct.size < 500) distinct.add(String(v));
    if (isNumericValue(v)) numericHits++;
    else if (isDateValue(v)) dateHits++;
  }

  if (nonEmpty === 0) {
    return { type: "string", distinctCount: 0 };
  }

  const numericRatio = numericHits / nonEmpty;
  const dateRatio = dateHits / nonEmpty;

  let type: ColumnType;
  if (numericRatio >= 0.95) type = "number";
  else if (dateRatio >= 0.9) type = "date";
  else {
    const distinctRatio = distinct.size / rowCount;
    type =
      distinct.size <= CATEGORICAL_MAX_DISTINCT &&
      distinctRatio <= CATEGORICAL_MAX_RATIO
        ? "categorical"
        : "string";
  }

  return { type, distinctCount: distinct.size };
}

export function buildColumnMeta(rows: Row[], headers: string[]): ColumnMeta[] {
  const rowCount = rows.length;
  return headers.map<ColumnMeta>((name) => {
    const values: unknown[] = new Array(rowCount);
    let nullCount = 0;
    for (let i = 0; i < rowCount; i++) {
      const v = rows[i]![name];
      values[i] = v;
      if (v === null || v === undefined || v === "") nullCount++;
    }
    const { type, distinctCount } = inferColumnType(values, rowCount);
    const sample: (string | number)[] = [];
    for (const v of values) {
      if (v === null || v === undefined || v === "") continue;
      const coerced =
        type === "number" && typeof v === "string" ? Number(v) : v;
      sample.push(coerced as string | number);
      if (sample.length >= SAMPLE_SIZE) break;
    }
    return { name, type, sample, distinctCount, nullCount };
  });
}

export function coerceRows(rows: Row[], columns: ColumnMeta[]): Row[] {
  return rows.map((row) => {
    const out: Row = {};
    for (const col of columns) {
      const raw = row[col.name];
      if (raw === null || raw === undefined || raw === "") {
        out[col.name] = null;
        continue;
      }
      if (col.type === "number") {
        const n = typeof raw === "number" ? raw : Number(raw);
        out[col.name] = Number.isNaN(n) ? null : n;
      } else {
        out[col.name] = raw;
      }
    }
    return out;
  });
}
