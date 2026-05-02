"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Upload, FileDown, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardGrid } from "@/components/charts/dashboard-grid";
import { QueryPanel } from "@/components/query/query-panel";
import { useDatasetStore } from "@/lib/store/dataset";
import { useChartsStore } from "@/lib/store/charts";
import { exportElementsAsPdf } from "@/lib/export/dashboard-pdf";
import { toast } from "sonner";

export default function DashboardPage() {
  const dataset = useDatasetStore((s) => s.dataset);
  const charts = useChartsStore((s) => s.charts);
  const [exporting, setExporting] = React.useState(false);

  const exportPdf = async () => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-chart-card-id]"));
    if (nodes.length === 0) {
      toast.error("No charts to export");
      return;
    }
    setExporting(true);
    try {
      await exportElementsAsPdf(nodes, `${dataset?.source ?? "dashboard"}.pdf`);
      toast.success("PDF downloaded");
    } catch (err) {
      toast.error("Couldn't export PDF", { description: err instanceof Error ? err.message : "" });
    } finally {
      setExporting(false);
    }
  };

  if (!dataset) {
    return <EmptyDatasetState />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">
            {dataset.source}
          </h1>
          <p className="text-muted-foreground text-xs">
            {dataset.rows.length.toLocaleString()} rows · {dataset.columns.length} columns · {charts.length}{" "}
            chart{charts.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={exportPdf}
            disabled={exporting || charts.length === 0}
          >
            <FileDown className="size-3.5" />
            Export PDF
          </Button>
          <Button size="sm" className="gap-2" render={<Link href="/app/query" />}>
            <Plus className="size-3.5" />
            New chart
          </Button>
        </div>
      </header>

      {charts.length === 0 ? (
        <NoChartsYet />
      ) : (
        <>
          <div className="mb-8">
            <QueryPanel navigateOnSave={false} />
          </div>
          <DashboardGrid />
        </>
      )}
    </div>
  );
}

function EmptyDatasetState() {
  return (
    <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <div className="bg-accent/10 text-accent-foreground mb-4 flex size-14 items-center justify-center rounded-2xl">
        <LayoutDashboard className="size-7" />
      </div>
      <h1 className="text-foreground text-2xl font-semibold tracking-tight">
        Load a dataset to get started
      </h1>
      <p className="text-muted-foreground mt-2 max-w-md text-sm">
        Drop a CSV or pick one of Prism&apos;s sample datasets. Column types are inferred automatically.
      </p>
      <Button className="mt-6 gap-2" render={<Link href="/app/upload" />}>
        <Upload className="size-4" />
        Upload CSV
      </Button>
    </div>
  );
}

function NoChartsYet() {
  return (
    <>
      <div className="mb-8">
        <QueryPanel />
      </div>
      <div className="border-border/60 text-muted-foreground flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center text-sm">
        <LayoutDashboard className="text-muted-foreground/50 mb-3 size-8" />
        <p className="text-foreground font-medium">Ask your first question above</p>
        <p className="mt-1 text-xs">Saved charts appear here — drag to rearrange, resize from the corner.</p>
      </div>
    </>
  );
}
