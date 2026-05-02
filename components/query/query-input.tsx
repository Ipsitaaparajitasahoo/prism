"use client";

import * as React from "react";
import { ArrowUp, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  loading?: boolean;
  placeholder?: string;
};

export function QueryInput({
  value,
  onChange,
  onSubmit,
  onCancel,
  loading,
  placeholder = "Ask a question about your data…",
}: Props) {
  const ref = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const submit = () => {
    if (loading) return;
    if (!value.trim()) return;
    onSubmit();
  };

  return (
    <div
      className={cn(
        "border-border bg-surface focus-within:border-border-hover focus-within:ring-ring/20 flex items-end gap-2 rounded-2xl border p-2 transition-shadow focus-within:ring-2",
      )}
    >
      <Sparkles className="text-accent-foreground/70 mt-2 ml-2 size-4 shrink-0" />
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
          if (e.key === "Escape" && loading && onCancel) {
            e.preventDefault();
            onCancel();
          }
        }}
        placeholder={placeholder}
        rows={1}
        className="text-foreground placeholder:text-muted-foreground/70 min-h-[24px] flex-1 resize-none bg-transparent py-2 pr-2 text-sm outline-none"
      />
      {loading && onCancel ? (
        <Button
          variant="ghost"
          size="icon"
          className="mb-0.5"
          onClick={onCancel}
          aria-label="Stop generating"
        >
          <X className="size-4" />
        </Button>
      ) : (
        <Button
          variant="default"
          size="icon"
          className="mb-0.5 rounded-xl"
          onClick={submit}
          disabled={!value.trim() || loading}
          aria-label="Submit question"
        >
          <ArrowUp className="size-4" />
        </Button>
      )}
    </div>
  );
}
