"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Search, Share2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/layout/mobile-nav";
import { useUIStore } from "@/lib/store/ui";

const LABELS: Record<string, string> = {
  app: "Dashboard",
  upload: "Upload",
  query: "Query",
};

function breadcrumbFromPath(pathname: string): string {
  const last = pathname.split("/").filter(Boolean).pop() ?? "app";
  return LABELS[last] ?? last.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function Topbar({ breadcrumb }: { breadcrumb?: string }) {
  const pathname = usePathname();
  const setPaletteOpen = useUIStore((s) => s.setPaletteOpen);
  const label = breadcrumb ?? breadcrumbFromPath(pathname);

  return (
    <header className="border-border bg-background/80 sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b px-4 backdrop-blur-md md:px-6">
      <div className="flex items-center gap-2">
        <MobileNav />
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Prism</span>
          <span className="text-muted-foreground/50">/</span>
          <span className="text-foreground font-medium">{label}</span>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="text-muted-foreground hidden gap-2 md:inline-flex"
          aria-label="Open command palette"
          onClick={() => setPaletteOpen(true)}
        >
          <Search className="size-4" />
          <span>Search</span>
          <kbd className="bg-muted text-muted-foreground ml-4 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium">
            ⌘K
          </kbd>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open command palette"
          onClick={() => setPaletteOpen(true)}
          className="md:hidden"
        >
          <Search className="size-4" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Share dashboard">
          <Share2 className="size-4" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Your profile">
          <User className="size-4" />
        </Button>
      </div>
    </header>
  );
}
