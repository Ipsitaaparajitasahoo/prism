"use client";

import * as React from "react";
import type { ColumnMeta } from "@/lib/csv/types";

type DatasetKey = { source: string; rowCount: number; columns: ColumnMeta[] } | null;

type State = {
  suggestions: string[];
  loading: boolean;
  error: string | null;
  mode: "mock" | "gemini" | null;
};

const INITIAL: State = { suggestions: [], loading: false, error: null, mode: null };

export function useSuggestions(dataset: DatasetKey) {
  const [state, setState] = React.useState<State>(INITIAL);

  React.useEffect(() => {
    if (!dataset) return;
    const ctrl = new AbortController();

    // Flip loading in a microtask so this isn't a synchronous setState during the effect.
    queueMicrotask(() => {
      if (!ctrl.signal.aborted) {
        setState((s) => ({ ...s, loading: true, error: null }));
      }
    });

    fetch("/api/analyze-data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataset }),
      signal: ctrl.signal,
    })
      .then(async (res) => {
        const mode = (res.headers.get("x-prism-mode") as "mock" | "gemini" | null) ?? null;
        if (!res.ok) throw new Error(`${res.status}`);
        const data = (await res.json()) as { suggestions: string[] };
        setState({ suggestions: data.suggestions ?? [], loading: false, error: null, mode });
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        setState({
          suggestions: [],
          loading: false,
          error: err instanceof Error ? err.message : "Failed to load suggestions",
          mode: null,
        });
      });

    return () => ctrl.abort();
  }, [dataset]);

  return state;
}
