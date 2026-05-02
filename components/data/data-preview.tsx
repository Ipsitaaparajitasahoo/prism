"use client";

import * as React from "react";
import { Hash, Calendar, Tag, Type } from "lucide-react";
import { useDatasetStore } from "@/lib/store/dataset";
import type { ColumnMeta, ColumnType } from "@/lib/csv/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PREVIEW_ROWS = 5;

const TYPE_META: Record<
  ColumnType,
  { label: string; icon: typeof Hash; tone: string }
> = {
  number: {
    label: "number",
    icon: Hash,
    tone: "bg-[color-mix(in_srgb,#3b82f6_15%,transparent)] text-[#3b82f6]",
  },
  date: {
    label: "date",
    icon: Calendar,
    tone: "bg-[color-mix(in_srgb,#10b981_15%,transparent)] text-[#10b981]",
  },
  categorical: {
    label: "category",
    icon: Tag,
    tone: "bg-[color-mix(in_srgb,#8b5cf6_15%,transparent)] text-[#8b5cf6]",
  },
  string: {
    label: "string",
    icon: Type,
    tone: "bg-muted text-muted-foreground",
  },
};

export function DataPreview() {
  const dataset = useDatasetStore((s) => s.dataset);
  const override = useDatasetStore((s) => s.overrideColumnType);

  if (!dataset) return null;

  const rows = dataset.rows.slice(0, PREVIEW_ROWS);

  return (
    <section
      aria-label="Data preview"
      className="border-border bg-surface overflow-hidden rounded-xl border"
    >
      <div className="border-border flex items-center justify-between border-b px-5 py-3">
        <div className="text-sm">
          <span className="text-foreground font-medium">{dataset.source}</span>
          <span className="text-muted-foreground ml-3 text-xs">
            {dataset.rows.length.toLocaleString()} rows ·{" "}
            {dataset.columns.length} columns
          </span>
        </div>
        <span className="text-muted-foreground text-xs">
          Parsed in {Math.round(dataset.parsedMs)}ms
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background/60 sticky top-0">
            <tr>
              {dataset.columns.map((col) => (
                <th
                  key={col.name}
                  className="border-border border-b px-4 py-2 text-left font-medium"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-foreground whitespace-nowrap">
                      {col.name}
                    </span>
                    <TypeBadge col={col} onChange={(t) => override(col.name, t)} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-border/60 border-b last:border-0">
                {dataset.columns.map((col) => (
                  <td
                    key={col.name}
                    className={cn(
                      "text-muted-foreground px-4 py-2 whitespace-nowrap",
                      col.type === "number" && "font-mono",
                    )}
                  >
                    {formatCell(row[col.name])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function formatCell(v: string | number | null): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "number") return v.toLocaleString();
  return v;
}

function TypeBadge({
  col,
  onChange,
}: {
  col: ColumnMeta;
  onChange: (t: ColumnType) => void;
}) {
  const meta = TYPE_META[col.type];
  const Icon = meta.icon;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            className={cn(
              "gap-1 rounded-full px-2 font-mono text-[10px] tracking-wide uppercase",
              meta.tone,
            )}
          />
        }
      >
        <Icon className="size-3" />
        {meta.label}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-32">
        {(Object.keys(TYPE_META) as ColumnType[]).map((t) => {
          const tMeta = TYPE_META[t];
          const TIcon = tMeta.icon;
          return (
            <DropdownMenuItem
              key={t}
              onClick={() => onChange(t)}
              className="gap-2 text-xs"
            >
              <TIcon className="size-3" />
              {tMeta.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
