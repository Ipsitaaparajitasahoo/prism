"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  Sparkles,
  Moon,
  Sun,
  FileBarChart,
  Clock,
  BarChart3,
  Trash2,
  Keyboard,
  Download,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useUIStore } from "@/lib/store/ui";
import { useHistoryStore } from "@/lib/store/history";
import { useChartsStore } from "@/lib/store/charts";
import { useDatasetStore } from "@/lib/store/dataset";
import { useKeyboardShortcut } from "@/lib/hooks/use-keyboard-shortcut";
import { exportElementsAsPdf } from "@/lib/export/dashboard-pdf";

export function CommandPalette() {
  const open = useUIStore((s) => s.paletteOpen);
  const setOpen = useUIStore((s) => s.setPaletteOpen);
  const togglePalette = useUIStore((s) => s.togglePalette);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const toggleHelp = useUIStore((s) => s.toggleHelp);

  const recent = useHistoryStore((s) => s.recent);
  const clearHistory = useHistoryStore((s) => s.clear);
  const charts = useChartsStore((s) => s.charts);
  const clearCharts = useChartsStore((s) => s.clear);
  const dataset = useDatasetStore((s) => s.dataset);

  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();

  useKeyboardShortcut("cmd+k", () => togglePalette());
  useKeyboardShortcut("cmd+b", () => toggleSidebar());
  useKeyboardShortcut("cmd+/", () => toggleHelp());
  useKeyboardShortcut("cmd+j", () => {
    setOpen(false);
    router.push("/app/query");
  });

  const run = (fn: () => void) => {
    setOpen(false);
    setTimeout(fn, 0);
  };

  const askQuestion = (q: string) => {
    router.push(`/app/query?q=${encodeURIComponent(q)}`);
  };

  const exportDashboardPdf = async () => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-chart-card-id]"));
    if (nodes.length === 0) {
      toast.error("No charts to export");
      return;
    }
    try {
      await exportElementsAsPdf(nodes, `${dataset?.source ?? "dashboard"}.pdf`);
      toast.success("PDF downloaded");
    } catch (err) {
      toast.error("Couldn't export PDF", { description: err instanceof Error ? err.message : "" });
    }
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Create">
          <CommandItem onSelect={() => run(() => router.push("/app/query"))}>
            <Sparkles />
            <span>New chart</span>
            <CommandShortcut>⌘J</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => router.push("/app/upload"))}>
            <Upload />
            <span>Upload CSV</span>
          </CommandItem>
        </CommandGroup>

        {recent.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Recent questions">
              {recent.slice(0, 6).map((item) => (
                <CommandItem
                  key={`${item.at}-${item.question}`}
                  onSelect={() => run(() => askQuestion(item.question))}
                >
                  <Clock />
                  <span className="truncate">{item.question}</span>
                </CommandItem>
              ))}
              <CommandItem
                onSelect={() =>
                  run(() => {
                    clearHistory();
                    toast.success("History cleared");
                  })
                }
              >
                <Trash2 />
                <span>Clear history</span>
              </CommandItem>
            </CommandGroup>
          </>
        )}

        {charts.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Saved charts">
              {charts.slice(0, 6).map((c) => (
                <CommandItem
                  key={c.id}
                  onSelect={() => run(() => router.push("/app"))}
                >
                  <BarChart3 />
                  <span className="truncate">{c.config.title}</span>
                </CommandItem>
              ))}
              <CommandItem onSelect={() => run(exportDashboardPdf)}>
                <Download />
                <span>Export dashboard as PDF</span>
              </CommandItem>
              <CommandItem
                onSelect={() =>
                  run(() => {
                    clearCharts();
                    toast.success("Dashboard cleared");
                  })
                }
              >
                <Trash2 />
                <span>Clear dashboard</span>
              </CommandItem>
            </CommandGroup>
          </>
        )}

        <CommandSeparator />

        <CommandGroup heading="Navigate">
          <CommandItem onSelect={() => run(() => router.push("/app"))}>
            <LayoutDashboard />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem onSelect={() => run(() => router.push("/"))}>
            <FileBarChart />
            <span>Landing page</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Preferences">
          <CommandItem
            onSelect={() =>
              run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))
            }
          >
            {resolvedTheme === "dark" ? <Sun /> : <Moon />}
            <span>
              Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
            </span>
          </CommandItem>
          <CommandItem onSelect={() => run(toggleSidebar)}>
            <LayoutDashboard />
            <span>Toggle sidebar</span>
            <CommandShortcut>⌘B</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(toggleHelp)}>
            <Keyboard />
            <span>Keyboard shortcuts</span>
            <CommandShortcut>⌘/</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
