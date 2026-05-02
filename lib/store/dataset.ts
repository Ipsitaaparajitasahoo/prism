"use client";

import { create } from "zustand";
import { get as idbGet, set as idbSet, del as idbDel } from "idb-keyval";
import type { ColumnType, ParsedDataset } from "@/lib/csv/types";

const IDB_KEY = "prism:dataset:v1";

type DatasetState = {
  dataset: ParsedDataset | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setDataset: (dataset: ParsedDataset | null) => void;
  overrideColumnType: (name: string, type: ColumnType) => void;
  clear: () => void;
};

async function writeToIdb(dataset: ParsedDataset | null) {
  if (typeof window === "undefined") return;
  try {
    if (dataset === null) await idbDel(IDB_KEY);
    else await idbSet(IDB_KEY, dataset);
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Dataset IDB write failed:", err);
    }
  }
}

export const useDatasetStore = create<DatasetState>()((set, get) => ({
  dataset: null,
  hydrated: false,
  hydrate: async () => {
    if (typeof window === "undefined") return;
    if (get().hydrated) return;
    try {
      const stored = (await idbGet(IDB_KEY)) as ParsedDataset | undefined;
      set({ dataset: stored ?? null, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
  setDataset: (dataset) => {
    set({ dataset });
    void writeToIdb(dataset);
  },
  overrideColumnType: (name, type) => {
    set((state) => {
      if (!state.dataset) return {};
      const next = {
        ...state.dataset,
        columns: state.dataset.columns.map((c) =>
          c.name === name ? { ...c, type } : c,
        ),
      };
      void writeToIdb(next);
      return { dataset: next };
    });
  },
  clear: () => {
    set({ dataset: null });
    void writeToIdb(null);
  },
}));
