"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Props = {
  suggestions: string[];
  loading?: boolean;
  onPick: (q: string) => void;
  className?: string;
};

export function SuggestionChips({ suggestions, loading, onPick, className }: Props) {
  if (loading) {
    return (
      <div className={cn("flex flex-wrap gap-2", className)}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-48 rounded-full" />
        ))}
      </div>
    );
  }
  if (suggestions.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {suggestions.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onPick(s)}
          className="group border-border bg-surface/80 hover:border-border-hover hover:bg-surface-hover text-foreground flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors"
        >
          <Sparkles className="text-accent-foreground/70 size-3" />
          <span>{s}</span>
        </button>
      ))}
    </div>
  );
}
