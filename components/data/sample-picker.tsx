"use client";

import * as React from "react";
import { toast } from "sonner";
import { ShoppingCart, LineChart, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseCSVFromURL } from "@/lib/csv/parse-csv";
import { useDatasetStore } from "@/lib/store/dataset";

const SAMPLES = [
  {
    key: "ecommerce",
    icon: ShoppingCart,
    title: "E-commerce sales",
    description: "Orders, products, regions, revenue",
    path: "/data/ecommerce-sales.csv",
  },
  {
    key: "saas",
    icon: LineChart,
    title: "SaaS metrics",
    description: "MRR, churn, active users over time",
    path: "/data/saas-metrics.csv",
  },
  {
    key: "marketing",
    icon: Megaphone,
    title: "Marketing campaigns",
    description: "Spend, impressions, conversions by channel",
    path: "/data/marketing-campaigns.csv",
  },
] as const;

export function SamplePicker() {
  const setDataset = useDatasetStore((s) => s.setDataset);
  const [loadingKey, setLoadingKey] = React.useState<string | null>(null);

  const load = async (sample: (typeof SAMPLES)[number]) => {
    setLoadingKey(sample.key);
    try {
      const dataset = await parseCSVFromURL(sample.path, sample.title);
      setDataset(dataset);
      toast.success(`Loaded ${sample.title}`, {
        description: `${dataset.rows.length} rows · ${dataset.columns.length} columns`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Load failed";
      toast.error("Couldn't load sample", { description: message });
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <div>
      <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wide uppercase">
        Or start with a sample
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SAMPLES.map((s) => {
          const Icon = s.icon;
          const loading = loadingKey === s.key;
          return (
            <Button
              key={s.key}
              variant="outline"
              onClick={() => void load(s)}
              disabled={loadingKey !== null}
              className="h-auto flex-col items-start gap-2 p-4 text-left"
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                <Icon className="size-4 text-[#8b5cf6]" />
                {s.title}
              </span>
              <span className="text-muted-foreground text-xs font-normal whitespace-normal">
                {loading ? "Loading…" : s.description}
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
