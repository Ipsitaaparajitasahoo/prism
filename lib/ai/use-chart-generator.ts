"use client";

import * as React from "react";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { ChartConfigSchema, type ChartConfig } from "@/lib/ai/schema";
import type { ColumnMeta } from "@/lib/csv/types";

type DatasetPayload = {
  source: string;
  rowCount: number;
  columns: ColumnMeta[];
};

export type GeneratorState = {
  loading: boolean;
  partial: Partial<ChartConfig> | null;
  result: ChartConfig | null;
  error: string | null;
  mode: "mock" | "gemini" | null;
};

/**
 * Streams a ChartConfig from /api/generate-chart via the AI SDK useObject hook.
 * Tracks `x-prism-mode` from the response headers by intercepting fetch.
 */
export function useChartGenerator() {
  const [mode, setMode] = React.useState<"mock" | "gemini" | null>(null);
  const [result, setResult] = React.useState<ChartConfig | null>(null);

  const { object, submit, isLoading, stop, clear, error } = useObject({
    api: "/api/generate-chart",
    schema: ChartConfigSchema,
    fetch: async (url, init) => {
      const res = await fetch(url, init);
      const m = res.headers.get("x-prism-mode");
      if (m === "mock" || m === "gemini") setMode(m);
      return res;
    },
    onFinish: ({ object: final }) => {
      if (final) setResult(final);
    },
  });

  const generate = React.useCallback(
    (question: string, dataset: DatasetPayload) => {
      setResult(null);
      submit({ question, dataset });
    },
    [submit],
  );

  const cancel = React.useCallback(() => stop(), [stop]);

  const reset = React.useCallback(() => {
    clear();
    setResult(null);
    setMode(null);
  }, [clear]);

  return {
    loading: isLoading,
    partial: (object as Partial<ChartConfig> | undefined) ?? null,
    result,
    error: error ? error.message : null,
    mode,
    generate,
    cancel,
    reset,
  } satisfies GeneratorState & {
    generate: (q: string, d: DatasetPayload) => void;
    cancel: () => void;
    reset: () => void;
  };
}
