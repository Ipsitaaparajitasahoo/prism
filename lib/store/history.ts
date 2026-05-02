"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type HistoryItem = {
  question: string;
  datasetSource: string;
  at: number;
};

type HistoryState = {
  recent: HistoryItem[];
  add: (item: HistoryItem) => void;
  clear: () => void;
};

const MAX_RECENT = 12;

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      recent: [],
      add: (item) =>
        set((s) => {
          const filtered = s.recent.filter((r) => r.question !== item.question);
          return { recent: [item, ...filtered].slice(0, MAX_RECENT) };
        }),
      clear: () => set({ recent: [] }),
    }),
    { name: "prism:history", storage: createJSONStorage(() => localStorage) },
  ),
);
