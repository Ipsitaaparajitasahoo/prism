"use client";

import * as React from "react";
import Link from "next/link";
import {
  Sparkles,
  LayoutDashboard,
  Upload,
  PanelLeftClose,
  PanelLeftOpen,
  History,
  Bookmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/theme-toggle";
import { useUIStore } from "@/lib/store/ui";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggle = useUIStore((s) => s.toggleSidebar);

  return (
    <aside
      aria-label="Primary navigation"
      data-collapsed={collapsed || undefined}
      className={cn(
        "bg-sidebar border-sidebar-border hidden shrink-0 flex-col border-r transition-[width] duration-200 ease-out md:flex",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <div
        className={cn(
          "flex items-center px-3 py-4",
          collapsed ? "justify-center" : "justify-between px-5",
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2"
          aria-label="Prism home"
        >
          <span className="gradient-accent grid size-7 place-items-center rounded-md text-white shadow-sm">
            <Sparkles className="size-4" />
          </span>
          {!collapsed && (
            <span className="text-base font-semibold tracking-tight">
              Prism
            </span>
          )}
        </Link>
        {!collapsed && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Collapse sidebar"
                  onClick={toggle}
                />
              }
            >
              <PanelLeftClose className="size-4" />
            </TooltipTrigger>
            <TooltipContent>Collapse (⌘B)</TooltipContent>
          </Tooltip>
        )}
      </div>

      <div className={cn("px-3", collapsed && "px-2")}>
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  render={<Link href="/app/query" />}
                  size="icon"
                  className="gradient-accent w-full text-white shadow-sm"
                  aria-label="New chart"
                />
              }
            >
              <Sparkles className="size-4" />
            </TooltipTrigger>
            <TooltipContent side="right">New chart</TooltipContent>
          </Tooltip>
        ) : (
          <Button
            render={<Link href="/app/query" />}
            className="gradient-accent w-full gap-2 text-white shadow-sm"
          >
            <Sparkles className="size-4" />
            New chart
          </Button>
        )}
      </div>

      <nav
        aria-label="App sections"
        className={cn(
          "flex flex-1 flex-col gap-6 overflow-y-auto py-4 text-sm",
          collapsed ? "px-2" : "px-3",
        )}
      >
        <SidebarLink
          href="/app"
          icon={LayoutDashboard}
          label="Dashboard"
          collapsed={collapsed}
        />
        <SidebarLink
          href="/app/upload"
          icon={Upload}
          label="Upload CSV"
          collapsed={collapsed}
        />

        {!collapsed && (
          <>
            <Section title="Recent" icon={History} />
            <p className="text-muted-foreground -mt-4 px-2 text-xs">
              Your recent queries will appear here.
            </p>
            <Section title="Saved" icon={Bookmark} />
            <p className="text-muted-foreground -mt-4 px-2 text-xs">
              Save a chart to pin it.
            </p>
          </>
        )}
      </nav>

      <div
        className={cn(
          "border-sidebar-border flex items-center gap-2 border-t py-3",
          collapsed ? "flex-col px-2" : "justify-between px-3",
        )}
      >
        {!collapsed && (
          <span className="text-muted-foreground px-2 text-xs">Prism v0.1</span>
        )}
        <ThemeToggle />
        {collapsed && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Expand sidebar"
                  onClick={toggle}
                />
              }
            >
              <PanelLeftOpen className="size-4" />
            </TooltipTrigger>
            <TooltipContent side="right">Expand (⌘B)</TooltipContent>
          </Tooltip>
        )}
      </div>
    </aside>
  );
}

function SidebarLink({
  href,
  icon: Icon,
  label,
  collapsed,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  collapsed: boolean;
}) {
  const content = (
    <Link
      href={href}
      className={cn(
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-muted-foreground flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
        collapsed && "justify-center",
      )}
    >
      <Icon className="size-4" />
      {!collapsed && <span>{label}</span>}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger render={content} />
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    );
  }
  return content;
}

function Section({
  title,
  icon: Icon,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="text-muted-foreground flex items-center gap-2 px-2 text-xs font-medium tracking-wide uppercase">
      <Icon className="size-3.5" />
      {title}
    </div>
  );
}
