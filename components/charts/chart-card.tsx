"use client";

import * as React from "react";
import {
  MoreHorizontal,
  Download,
  Copy,
  Trash2,
  Settings2,
  GripVertical,
  Link2,
} from "lucide-react";
import { toast } from "sonner";
import { ChartRenderer } from "@/components/charts/chart-renderer";
import { ChartErrorBoundary } from "@/components/charts/chart-error-boundary";
import { InsightCallout } from "@/components/charts/insight-callout";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { exportElementAsPng } from "@/lib/export/chart-png";
import { encodeSharePayload } from "@/lib/share/encode";
import type { ChartCard as ChartCardType } from "@/lib/store/charts";
import type { Row } from "@/lib/csv/types";

type Props = {
  card: ChartCardType;
  rows: Row[];
  onCustomize: (id: string) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  /** Let the grid add drag handles. If present, a grip is shown and the card sets this class. */
  dragHandleClassName?: string;
  className?: string;
  showInsight?: boolean;
  /** Source filename used in the share payload (for the viewer header). */
  datasetSource?: string;
};

const SHARE_SOFT_LIMIT = 8192;

export const ChartCard = React.forwardRef<HTMLDivElement, Props>(function ChartCard(
  {
    card,
    rows,
    onCustomize,
    onDuplicate,
    onRemove,
    dragHandleClassName,
    className,
    showInsight = true,
    datasetSource,
  },
  ref,
) {
  const bodyRef = React.useRef<HTMLDivElement>(null);

  const handlePng = async () => {
    if (!bodyRef.current) return;
    try {
      await exportElementAsPng(bodyRef.current, safeFilename(card.config.title));
      toast.success("PNG downloaded");
    } catch (err) {
      toast.error("Couldn't export PNG", {
        description: err instanceof Error ? err.message : "",
      });
    }
  };

  const handleShare = async () => {
    try {
      const encoded = await encodeSharePayload({
        title: card.config.title,
        question: card.question,
        config: card.config,
        rows,
        source: datasetSource ?? card.datasetSource,
      });
      const url = `${window.location.origin}/share/${encoded}`;
      await navigator.clipboard.writeText(url);
      if (url.length > SHARE_SOFT_LIMIT) {
        toast.warning("Share link copied, but it's long", {
          description: `${url.length.toLocaleString()} chars — some platforms truncate URLs. Consider filtering rows.`,
        });
      } else {
        toast.success("Share link copied", {
          description: "Anyone with the link can view this chart. Data lives in the URL only.",
        });
      }
    } catch (err) {
      toast.error("Couldn't copy share link", {
        description: err instanceof Error ? err.message : "",
      });
    }
  };

  return (
    <div
      ref={ref}
      className={cn(
        "border-border bg-surface flex h-full flex-col overflow-hidden rounded-xl border shadow-sm",
        className,
      )}
      data-chart-card-id={card.id}
    >
      <div className="border-border/60 flex items-center justify-between gap-2 border-b px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          {dragHandleClassName && (
            <span
              className={cn(
                dragHandleClassName,
                "text-muted-foreground/50 hover:text-muted-foreground cursor-grab active:cursor-grabbing",
              )}
              aria-label="Drag chart"
            >
              <GripVertical className="size-3.5" />
            </span>
          )}
          <div className="min-w-0">
            <h3 className="text-foreground truncate text-sm font-medium">
              {card.config.title}
            </h3>
            <p className="text-muted-foreground truncate text-[11px]">{card.question}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Customize chart"
            onClick={() => onCustomize(card.id)}
          >
            <Settings2 className="size-3.5" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Chart actions"
                />
              }
            >
              <MoreHorizontal className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handlePng} className="gap-2 text-xs">
                <Download className="size-3.5" />
                Download PNG
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleShare} className="gap-2 text-xs">
                <Link2 className="size-3.5" />
                Copy share link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(card.id)} className="gap-2 text-xs">
                <Copy className="size-3.5" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onRemove(card.id)}
                variant="destructive"
                className="gap-2 text-xs"
              >
                <Trash2 className="size-3.5" />
                Remove
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div ref={bodyRef} className="flex flex-1 flex-col gap-3 p-3">
        <div className="min-h-0 flex-1">
          <ChartErrorBoundary>
            <ChartRenderer config={card.config} rows={rows} height="100%" />
          </ChartErrorBoundary>
        </div>
        {showInsight && card.config.insight && <InsightCallout insight={card.config.insight} />}
      </div>
    </div>
  );
});

function safeFilename(title: string): string {
  return (title || "chart").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "chart";
}
