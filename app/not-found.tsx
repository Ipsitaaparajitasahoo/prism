import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-screen flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[-20%] left-[10%] size-[420px] rounded-full bg-[#8b5cf6]/20 blur-[140px]" />
        <div className="absolute top-[10%] right-[5%] size-[360px] rounded-full bg-[#3b82f6]/15 blur-[140px]" />
      </div>

      <span className="border-border bg-surface text-muted-foreground mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs">
        <Sparkles className="size-3" />
        404 · Off the chart
      </span>

      <h1 className="max-w-2xl text-5xl font-bold tracking-tight sm:text-6xl">
        We couldn&apos;t <span className="gradient-text">find that page.</span>
      </h1>

      <p className="text-muted-foreground mt-5 max-w-md text-base">
        The link may be broken or the page may have moved. Head back to your
        dashboard or start a new chart.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          render={<Link href="/app" />}
          size="lg"
          className="gradient-accent gap-2 px-5 text-white shadow-[0_0_40px_rgb(139_92_246_/_0.35)]"
        >
          Go to dashboard
          <ArrowRight className="size-4" />
        </Button>
        <Button render={<Link href="/" />} size="lg" variant="outline">
          Back to landing
        </Button>
      </div>
    </main>
  );
}
