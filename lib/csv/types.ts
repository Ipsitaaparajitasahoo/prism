export type ColumnType = "number" | "date" | "categorical" | "string";

export type ColumnMeta = {
  name: string;
  type: ColumnType;
  /** First few non-empty values for Gemini prompt + UX preview */
  sample: (string | number)[];
  /** Count of distinct values seen (capped for perf) */
  distinctCount: number;
  /** Count of null/empty cells */
  nullCount: number;
};

export type Row = Record<string, string | number | null>;

export type ParsedDataset = {
  source: string;
  rows: Row[];
  columns: ColumnMeta[];
  parsedMs: number;
};
