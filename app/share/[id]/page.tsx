"use client";

import * as React from "react";
import { use } from "react";
import Link from "next/link";
import { Sparkles, AlertTriangle, ArrowUpRight } from "lucide-react";
import { ChartRenderer } from "@/components/charts/chart-renderer";
import { ChartErrorBoundary } from "@/components/charts/chart-error-boundary";
import { InsightCallout } from "@/components/charts/insight-callout";
import { decodeSharePayload, type SharePayload } from "@/lib/share/encode";

type State =
  | { status: "loading" }
  | { status: "ok"; payload: SharePayload }
  | { status: "error"; message: string };

export default function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [state, setState] = React.useState<State>({ status: "loading" });

  React.useEffect(() => {
    let cancelled = false;
    decodeSharePayload(id)
      .then((payload) => {
        if (!cancelled) setState({ status: "ok", payload });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            message: err instanceof Error ? err.message : "Invalid share link",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="min-h-screen">
      <header className="border-border/60 flex items-center justify-between gap-4 border-b px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label="Prism home">
          <span className="gradient-accent grid size-7 place-items-center rounded-md text-white shadow-sm">
            <Sparkles className="size-4" />
          </span>
          <span className="text-foreground text-base font-semibold tracking-tight">Prism</span>
        </Link>
        <Link
          href="/app"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
        >
          Open in Prism
          <ArrowUpRight className="size-3.5" />
        </Link>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 md:px-6 md:py-16">
        {state.status === "loading" && (
          <div className="border-border/60 bg-surface/40 h-80 animate-pulse rounded-xl border" />
        )}

        {state.status === "error" && (
          <div className="border-destructive/30 bg-destructive/5 text-destructive flex items-start gap-2 rounded-xl border p-4 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Couldn&apos;t load this chart</p>
              <p className="text-destructive/80 mt-0.5 text-xs">
                {state.message}. The link may be truncated or from an older version.
              </p>
            </div>
          </div>
        )}

        {state.status === "ok" && (
          <article className="border-border bg-surface overflow-hidden rounded-2xl border shadow-sm">
            <div className="border-border/60 border-b px-5 py-4">
              <h1 className="text-foreground text-lg font-semibold tracking-tight">
                {state.payload.config.title}
              </h1>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {state.payload.question} · from {state.payload.source}
              </p>
            </div>
            <div className="p-5">
              <ChartErrorBoundary>
                <ChartRenderer config={state.payload.config} rows={state.payload.rows} height={420} />
              </ChartErrorBoundary>
              {state.payload.config.insight && (
                <div className="mt-4">
                  <InsightCallout insight={state.payload.config.insight} />
                </div>
              )}
            </div>
          </article>
        )}

        <p className="text-muted-foreground mt-8 text-center text-xs">
          Rendered entirely in the browser from a compressed URL payload. No data is stored on the server.
        </p>
      </main>
    </div>
  );
}
