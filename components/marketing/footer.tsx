import { Sparkles } from "lucide-react";
import { GitHubIcon } from "@/components/icons/github";
import { GITHUB_URL } from "@/lib/constants";

const stack = [
  "Next.js 16",
  "TypeScript",
  "Tailwind v4",
  "Shadcn/UI",
  "Framer Motion",
  "Recharts",
  "Gemini 2.5 Flash",
  "Vercel AI SDK",
];

export function Footer() {
  return (
    <footer className="border-border/60 border-t">
      <div className="mx-auto w-full max-w-[1280px] px-6 py-12">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <span className="gradient-accent grid size-7 place-items-center rounded-md text-white">
              <Sparkles className="size-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight">Prism</span>
            <span className="text-muted-foreground ml-3 text-xs">
              Ask your data anything.
            </span>
          </div>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm transition-colors"
          >
            <GitHubIcon className="size-4" />
            Source on GitHub
          </a>
        </div>

        <ul className="mt-8 flex flex-wrap gap-2">
          {stack.map((s) => (
            <li
              key={s}
              className="border-border bg-surface text-muted-foreground rounded-full border px-3 py-1 text-xs"
            >
              {s}
            </li>
          ))}
        </ul>

        <p className="text-muted-foreground mt-8 text-xs">
          © {new Date().getFullYear()} Prism. MIT licensed.
        </p>
      </div>
    </footer>
  );
}
