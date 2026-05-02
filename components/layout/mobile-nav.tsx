"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, LayoutDashboard, Upload, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export function MobileNav() {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open navigation"
        className="md:hidden"
        onClick={() => setOpen(true)}
      >
        <Menu className="size-4" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <span className="gradient-accent grid size-7 place-items-center rounded-md text-white shadow-sm">
                <Sparkles className="size-4" />
              </span>
              Prism
            </SheetTitle>
            <SheetDescription>Navigate the app.</SheetDescription>
          </SheetHeader>
          <nav className="flex flex-col gap-1 px-2">
            <NavLink href="/app" icon={LayoutDashboard} onClose={close}>
              Dashboard
            </NavLink>
            <NavLink href="/app/upload" icon={Upload} onClose={close}>
              Upload CSV
            </NavLink>
            <NavLink href="/app/query" icon={Sparkles} onClose={close} primary>
              New chart
            </NavLink>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}

function NavLink({
  href,
  icon: Icon,
  children,
  onClose,
  primary,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  onClose: () => void;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      onClick={onClose}
      className={
        primary
          ? "gradient-accent flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-white"
          : "hover:bg-muted text-foreground flex items-center gap-2 rounded-md px-3 py-2.5 text-sm transition-colors"
      }
    >
      <Icon className="size-4" />
      {children}
    </Link>
  );
}
