import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { GitHubIcon } from "@/components/icons/github";
import { GITHUB_URL } from "@/lib/constants";

export function Navbar() {
  return (
    <header className="border-border/60 bg-background/70 sticky top-0 z-40 w-full border-b backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2"
          aria-label="Prism home"
        >
          <span className="gradient-accent grid size-7 place-items-center rounded-md text-white shadow-sm">
            <Sparkles className="size-4" />
          </span>
          <span className="text-base font-semibold tracking-tight">Prism</span>
        </Link>

        <nav
          aria-label="Primary"
          className="text-muted-foreground hidden items-center gap-8 text-sm md:flex"
        >
          <a
            href="#features"
            className="hover:text-foreground transition-colors"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="hover:text-foreground transition-colors"
          >
            How it works
          </a>
          <a href="#faq" className="hover:text-foreground transition-colors">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            render={
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Star on GitHub"
              />
            }
            variant="outline"
            size="sm"
            className="hidden gap-1.5 md:inline-flex"
          >
            <GitHubIcon className="size-3.5" />
            Star
          </Button>
          <ThemeToggle />
          <Button
            render={<Link href="/app" />}
            size="sm"
            className="gradient-accent text-white"
          >
            Open app
          </Button>
        </div>
      </div>
    </header>
  );
}
