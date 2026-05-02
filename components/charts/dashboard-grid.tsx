"use client";

import * as React from "react";
import {
  ResponsiveGridLayout,
  useContainerWidth,
  type Layout,
  type LayoutItem,
} from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import { ChartCard } from "@/components/charts/chart-card";
import { ChartCustomizer } from "@/components/charts/chart-customizer";
import { useChartsStore, type ChartCard as ChartCardType } from "@/lib/store/charts";
import { useDatasetStore } from "@/lib/store/dataset";
import type { ChartConfig } from "@/lib/ai/schema";

const DRAG_HANDLE = "prism-drag-handle";

const BREAKPOINTS = { lg: 1200, md: 960, sm: 640, xs: 0 } as const;
const COLS = { lg: 12, md: 12, sm: 6, xs: 2 } as const;

export function DashboardGrid() {
  const charts = useChartsStore((s) => s.charts);
  const layout = useChartsStore((s) => s.layout);
  const setLayout = useChartsStore((s) => s.setLayout);
  const updateChart = useChartsStore((s) => s.updateChart);
  const duplicateChart = useChartsStore((s) => s.duplicateChart);
  const removeChart = useChartsStore((s) => s.removeChart);
  const dataset = useDatasetStore((s) => s.dataset);
  const { width, containerRef, mounted } = useContainerWidth({ measureBeforeMount: true });

  const [customizingId, setCustomizingId] = React.useState<string | null>(null);
  const customizing = charts.find((c) => c.id === customizingId) ?? null;

  const onCustomize = React.useCallback((id: string) => setCustomizingId(id), []);
  const onSave = (nextConfig: ChartConfig) => {
    if (!customizingId) return;
    updateChart(customizingId, { config: nextConfig });
  };

  if (!dataset || charts.length === 0) return null;

  const xsLayout: LayoutItem[] = layout.map((l) => ({ ...l, x: 0, w: COLS.xs }));
  const layouts = {
    lg: layout as Layout,
    md: layout as Layout,
    sm: layout as Layout,
    xs: xsLayout as Layout,
  };

  return (
    <>
      <div ref={containerRef}>
        {mounted && width > 0 && (
          <ResponsiveGridLayout
            width={width}
            layouts={layouts}
            breakpoints={BREAKPOINTS}
            cols={COLS}
            rowHeight={28}
            margin={[12, 12]}
            dragConfig={{ handle: `.${DRAG_HANDLE}` }}
            onLayoutChange={(next: Layout) => {
              setLayout(
                next.map((l) => ({ i: l.i, x: l.x, y: l.y, w: l.w, h: l.h })),
              );
            }}
          >
            {charts.map((c: ChartCardType) => (
              <div key={c.id}>
                <ChartCard
                  card={c}
                  rows={dataset.rows}
                  datasetSource={dataset.source}
                  onCustomize={onCustomize}
                  onDuplicate={duplicateChart}
                  onRemove={removeChart}
                  dragHandleClassName={DRAG_HANDLE}
                />
              </div>
            ))}
          </ResponsiveGridLayout>
        )}
      </div>

      <ChartCustomizer
        open={!!customizingId}
        onOpenChange={(o) => !o && setCustomizingId(null)}
        formKey={customizingId}
        config={customizing?.config ?? null}
        columns={dataset.columns}
        onSave={onSave}
      />
    </>
  );
}
