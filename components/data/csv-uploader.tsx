"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { parseCSVFile } from "@/lib/csv/parse-csv";
import { useDatasetStore } from "@/lib/store/dataset";

const MAX_BYTES = 50 * 1024 * 1024;

export function CSVUploader() {
  const setDataset = useDatasetStore((s) => s.setDataset);
  const [loading, setLoading] = React.useState(false);
  const [fileName, setFileName] = React.useState<string | null>(null);

  const handleFile = React.useCallback(
    async (file: File) => {
      if (file.size > MAX_BYTES) {
        toast.error("File too large", {
          description: "Prism supports CSVs up to 50 MB.",
        });
        return;
      }
      setLoading(true);
      setFileName(file.name);
      try {
        const dataset = await parseCSVFile(file);
        setDataset(dataset);
        toast.success("CSV parsed", {
          description: `${dataset.rows.length.toLocaleString()} rows · ${dataset.columns.length} columns · ${Math.round(dataset.parsedMs)}ms`,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Parse failed";
        toast.error("Couldn't parse CSV", { description: message });
        setFileName(null);
      } finally {
        setLoading(false);
      }
    },
    [setDataset],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    accept: { "text/csv": [".csv"], "application/vnd.ms-excel": [".csv"] },
    onDrop: (files) => {
      if (files[0]) void handleFile(files[0]);
    },
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "group relative cursor-pointer rounded-2xl border border-dashed transition-all",
        isDragActive
          ? "border-[#8b5cf6] bg-[color-mix(in_srgb,#8b5cf6_8%,transparent)]"
          : "border-border hover:border-border-hover bg-surface",
      )}
      aria-label="Upload CSV file"
    >
      {/* animated gradient border on drag */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity",
          isDragActive && "opacity-100",
        )}
        style={{
          background:
            "conic-gradient(from 0deg, #8b5cf6, #3b82f6, #ec4899, #8b5cf6)",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          padding: 2,
        }}
      />

      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center gap-4 px-8 py-14 text-center">
        <span
          className={cn(
            "grid size-12 place-items-center rounded-xl border transition-colors",
            isDragActive
              ? "border-[#8b5cf6] bg-[color-mix(in_srgb,#8b5cf6_15%,transparent)] text-[#8b5cf6]"
              : "border-border bg-background text-muted-foreground group-hover:text-foreground",
          )}
        >
          {loading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : fileName ? (
            <FileText className="size-5" />
          ) : (
            <Upload className="size-5" />
          )}
        </span>
        <div>
          <p className="text-foreground text-base font-medium">
            {loading
              ? `Parsing ${fileName ?? "file"}…`
              : fileName
                ? fileName
                : isDragActive
                  ? "Drop to parse"
                  : "Drop a CSV or click to browse"}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Up to 50 MB · files over 5 MB parse in a Web Worker
          </p>
        </div>
      </div>
    </div>
  );
}
