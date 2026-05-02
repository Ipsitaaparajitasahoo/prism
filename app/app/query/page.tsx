"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Upload } from "lucide-react";
import { QueryPanel } from "@/components/query/query-panel";
import { Button } from "@/components/ui/button";
import { useDatasetStore } from "@/lib/store/dataset";

export default function QueryPage() {
  return (
    <React.Suspense fallback={null}>
      <QueryPageInner />
    </React.Suspense>
  );
}

function QueryPageInner() {
  const dataset = useDatasetStore((s) => s.dataset);
  const searchParams = useSearchParams();
  const initialQuestion = searchParams.get("q") ?? "";

  if (!dataset) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        <h1 className="text-foreground text-2xl font-semibold tracking-tight">
          Upload a dataset first
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Prism needs a CSV before it can answer questions.
        </p>
        <Button className="mt-6 gap-2" render={<Link href="/app/upload" />}>
          <Upload className="size-4" />
          Go to upload
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-10">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-foreground truncate text-xl font-semibold tracking-tight">
            Ask about {dataset.source}
          </h1>
          <p className="text-muted-foreground text-xs">
            {dataset.rows.length.toLocaleString()} rows · {dataset.columns.length} columns
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          render={<Link href="/app/upload" />}
        >
          <ArrowLeft className="size-3.5" />
          Change dataset
        </Button>
      </header>
      <QueryPanel initialQuestion={initialQuestion} />
    </div>
  );
}
