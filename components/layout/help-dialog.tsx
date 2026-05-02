"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUIStore } from "@/lib/store/ui";

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["⌘", "K"], label: "Open command palette" },
  { keys: ["⌘", "J"], label: "New chart" },
  { keys: ["⌘", "B"], label: "Toggle sidebar" },
  { keys: ["⌘", "/"], label: "Show keyboard shortcuts" },
  { keys: ["↵"], label: "Submit question" },
  { keys: ["⇧", "↵"], label: "New line in question" },
  { keys: ["Esc"], label: "Close dialog / stop generating" },
];

export function HelpDialog() {
  const open = useUIStore((s) => s.helpOpen);
  const setOpen = useUIStore((s) => s.setHelpOpen);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            Get around Prism faster. Most shortcuts work anywhere in the app.
          </DialogDescription>
        </DialogHeader>
        <ul className="divide-border/60 divide-y">
          {SHORTCUTS.map((s) => (
            <li key={s.label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <span className="text-foreground">{s.label}</span>
              <span className="flex items-center gap-1">
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    className="border-border bg-muted text-muted-foreground rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
