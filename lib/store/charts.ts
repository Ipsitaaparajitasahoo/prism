"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ChartConfig } from "@/lib/ai/schema";

export type ChartCard = {
  id: string;
  datasetSource: string;
  question: string;
  config: ChartConfig;
  createdAt: number;
  paletteOffset?: number;
};

export type GridLayoutItem = {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

type ChartsState = {
  charts: ChartCard[];
  layout: GridLayoutItem[];
  addChart: (card: Omit<ChartCard, "id" | "createdAt">) => string;
  updateChart: (id: string, patch: Partial<ChartCard>) => void;
  removeChart: (id: string) => void;
  duplicateChart: (id: string) => string | null;
  setLayout: (layout: GridLayoutItem[]) => void;
  reorderToFront: (id: string) => void;
  clear: () => void;
};

const DEFAULT_W = 6;
const DEFAULT_H = 8;
const COLS = 12;

function nextLayoutSlot(existing: GridLayoutItem[]): Pick<GridLayoutItem, "x" | "y"> {
  if (existing.length === 0) return { x: 0, y: 0 };
  let maxY = 0;
  for (const it of existing) {
    const bottom = it.y + it.h;
    if (bottom > maxY) maxY = bottom;
  }
  return { x: 0, y: maxY };
}

export const useChartsStore = create<ChartsState>()(
  persist(
    (set, get) => ({
      charts: [],
      layout: [],
      addChart: (card) => {
        const id = `chart_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        const full: ChartCard = { ...card, id, createdAt: Date.now() };
        const slot = nextLayoutSlot(get().layout);
        const layoutItem: GridLayoutItem = { i: id, x: slot.x, y: slot.y, w: DEFAULT_W, h: DEFAULT_H };
        set((s) => ({ charts: [...s.charts, full], layout: [...s.layout, layoutItem] }));
        return id;
      },
      updateChart: (id, patch) =>
        set((s) => ({
          charts: s.charts.map((c) => (c.id === id ? { ...c, ...patch, config: patch.config ? { ...c.config, ...patch.config } : c.config } : c)),
        })),
      removeChart: (id) =>
        set((s) => ({
          charts: s.charts.filter((c) => c.id !== id),
          layout: s.layout.filter((l) => l.i !== id),
        })),
      duplicateChart: (id) => {
        const existing = get().charts.find((c) => c.id === id);
        if (!existing) return null;
        const newId = `chart_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        const copy: ChartCard = {
          ...existing,
          id: newId,
          createdAt: Date.now(),
        };
        const slot = nextLayoutSlot(get().layout);
        set((s) => ({
          charts: [...s.charts, copy],
          layout: [...s.layout, { i: newId, x: slot.x, y: slot.y, w: DEFAULT_W, h: DEFAULT_H }],
        }));
        return newId;
      },
      setLayout: (layout) => set({ layout }),
      reorderToFront: (id) =>
        set((s) => {
          const chart = s.charts.find((c) => c.id === id);
          if (!chart) return {};
          return { charts: [chart, ...s.charts.filter((c) => c.id !== id)] };
        }),
      clear: () => set({ charts: [], layout: [] }),
    }),
    {
      name: "prism:charts",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ charts: s.charts, layout: s.layout }),
    },
  ),
);

export const GRID_CONSTANTS = { COLS, DEFAULT_W, DEFAULT_H };
