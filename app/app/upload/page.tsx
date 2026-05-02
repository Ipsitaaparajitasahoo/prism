"use client";

import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { CSVUploader } from "@/components/data/csv-uploader";
import { SamplePicker } from "@/components/data/sample-picker";
import { DataPreview } from "@/components/data/data-preview";
import { Button } from "@/components/ui/button";
import { useDatasetStore } from "@/lib/store/dataset";

export default function UploadPage() {
  const dataset = useDatasetStore((s) => s.dataset);
  const clear = useDatasetStore((s) => s.clear);

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Add a dataset</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Drop a CSV or pick a sample. Prism infers column types — click any
          type badge to override.
        </p>
      </header>

      <div className="flex flex-col gap-8">
        <CSVUploader />
        <SamplePicker />

        {dataset && (
          <div className="flex flex-col gap-4">
            <DataPreview />
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={clear}
                className="gap-2"
              >
                <RotateCcw className="size-4" />
                Clear
              </Button>
              <Button
                render={<Link href="/app/query" />}
                className="gradient-accent gap-2 text-white"
              >
                Continue to query
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
