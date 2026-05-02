"use client";

import { Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

export function InsightCallout({ insight, className }: { insight: string; className?: string }) {
  if (!insight) return null;
  return (
    <div
      className={cn(
        "border-border/60 bg-surface/60 text-foreground/90 flex items-start gap-2 rounded-lg border border-l-2 border-l-[var(--chart-1)] px-3 py-2 text-xs leading-relaxed",
        className,
      )}
    >
      <Lightbulb className="text-accent-foreground/80 mt-0.5 size-3.5 shrink-0" />
      <span>{insight}</span>
    </div>
  );
}
