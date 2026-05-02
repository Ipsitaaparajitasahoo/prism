import { Sparkles } from "lucide-react";

export function DemoMock() {
  const bars = [42, 65, 28, 88, 56, 74, 38];
  return (
    <div className="border-border bg-surface mx-auto max-w-4xl overflow-hidden rounded-2xl border shadow-[0_20px_80px_rgb(0_0_0_/_0.35)]">
      <div className="border-border bg-background/60 flex items-center gap-2 border-b px-4 py-3">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="text-muted-foreground ml-3 font-mono text-xs">
          prism · ecommerce-sales.csv
        </div>
      </div>
      <div className="px-6 py-8 text-left">
        <div className="border-border bg-background flex items-center gap-3 rounded-xl border px-4 py-3 shadow-sm">
          <Sparkles className="size-4 text-[#8b5cf6]" />
          <span className="text-foreground text-sm">
            Show me top 7 products by revenue
          </span>
          <span className="bg-foreground ml-auto h-4 w-px animate-pulse" />
        </div>

        <div className="mt-6">
          <div className="text-muted-foreground mb-3 text-xs font-medium tracking-wide uppercase">
            Top products by revenue
          </div>
          <div className="flex h-48 items-end gap-3">
            {bars.map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="gradient-accent w-full rounded-md"
                  style={{ height: `${h}%` }}
                />
                <span className="text-muted-foreground font-mono text-[10px]">
                  P{i + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
