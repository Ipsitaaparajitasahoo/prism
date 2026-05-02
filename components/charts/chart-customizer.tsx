"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CHART_TYPES, AGGREGATIONS } from "@/lib/ai/schema";
import type { ChartConfig } from "@/lib/ai/schema";
import type { ColumnMeta } from "@/lib/csv/types";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Stable identity; when this changes, the form resets to the new config. */
  formKey?: string | null;
  config: ChartConfig | null;
  columns: ColumnMeta[];
  onSave: (next: ChartConfig) => void;
};

export function ChartCustomizer(props: Props) {
  return (
    <Sheet open={props.open} onOpenChange={props.onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-sm">
        {props.config && (
          <CustomizerForm key={props.formKey ?? props.config.title} {...props} config={props.config} />
        )}
      </SheetContent>
    </Sheet>
  );
}

function CustomizerForm({
  config,
  columns,
  onSave,
  onOpenChange,
}: Props & { config: ChartConfig }) {
  const [draft, setDraft] = React.useState<ChartConfig>(config);

  const numericCols = columns.filter((c) => c.type === "number").map((c) => c.name);
  const categoricalCols = columns
    .filter((c) => c.type === "categorical" || c.type === "string")
    .map((c) => c.name);
  const dateCols = columns.filter((c) => c.type === "date").map((c) => c.name);
  const xOptions = [...dateCols, ...categoricalCols, ...numericCols];

  const save = () => {
    onSave(draft);
    toast.success("Chart updated");
    onOpenChange(false);
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>Customize chart</SheetTitle>
        <SheetDescription>
          Change type, axes, aggregation, and limits. Updates the rendered chart in real time when you save.
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Chart type</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {CHART_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDraft({ ...draft, type: t })}
                  className={cn(
                    "border-border bg-surface hover:border-border-hover rounded-md border px-2 py-1.5 text-[10px] font-medium capitalize transition-colors",
                    draft.type === t && "border-accent bg-accent/10 text-foreground",
                  )}
                >
                  {t.replace("-", " ")}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="x">X axis</Label>
            <NativeSelect
              id="x"
              value={draft.x}
              onChange={(v) => setDraft({ ...draft, x: v })}
              options={xOptions}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="y">Y axis (measure)</Label>
            <NativeSelect
              id="y"
              value={draft.y[0]}
              onChange={(v) => setDraft({ ...draft, y: [v] })}
              options={numericCols.length > 0 ? numericCols : xOptions}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="group">Group by</Label>
            <NativeSelect
              id="group"
              value={draft.groupBy ?? ""}
              onChange={(v) => setDraft({ ...draft, groupBy: v === "" ? null : v })}
              options={["", ...categoricalCols]}
              optionLabel={(o) => (o === "" ? "— none —" : o)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="agg">Aggregation</Label>
            <NativeSelect
              id="agg"
              value={draft.aggregation}
              onChange={(v) => setDraft({ ...draft, aggregation: v as ChartConfig["aggregation"] })}
              options={AGGREGATIONS as unknown as string[]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sort">Sort by</Label>
              <NativeSelect
                id="sort"
                value={draft.sortBy}
                onChange={(v) => setDraft({ ...draft, sortBy: v as ChartConfig["sortBy"] })}
                options={["x", "y", "none"]}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="limit">Limit (0 = all)</Label>
              <Input
                id="limit"
                type="number"
                min={0}
                value={draft.limit}
                onChange={(e) => setDraft({ ...draft, limit: Math.max(0, Number(e.target.value) || 0) })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="insight">Insight</Label>
            <textarea
              id="insight"
              value={draft.insight}
              onChange={(e) => setDraft({ ...draft, insight: e.target.value })}
              rows={3}
              className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-2"
            />
          </div>
        </div>

      <SheetFooter className="flex-row gap-2 border-t">
        <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={save}>
          Save changes
        </Button>
      </SheetFooter>
    </>
  );
}

function NativeSelect({
  id,
  value,
  onChange,
  options,
  optionLabel,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  optionLabel?: (o: string) => string;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border-input bg-background text-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-2"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {optionLabel ? optionLabel(o) : o}
        </option>
      ))}
    </select>
  );
}
