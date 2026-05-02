import { Brain, BarChart3, Zap, Palette, Share2, Keyboard } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Natural language queries",
    body: "Ask in plain English. Gemini 2.5 Flash turns your question into a validated chart config with Zod-safe structured output.",
  },
  {
    icon: BarChart3,
    title: "8+ chart types",
    body: "Bar, line, area, pie, donut, scatter, stacked bar, horizontal bar. The model picks the right one for your question.",
  },
  {
    icon: Zap,
    title: "Sub-200ms rendering",
    body: "Dynamic imports, memoized cards, and a curated palette keep charts on screen before you can blink.",
  },
  {
    icon: Palette,
    title: "Fully customizable",
    body: "Edit the chart type, color scheme, title, and axes from a live side panel. No regenerate required.",
  },
  {
    icon: Share2,
    title: "Export and share",
    body: "One-click PNG for a single chart, a multi-page PDF for the whole dashboard, or a public share link.",
  },
  {
    icon: Keyboard,
    title: "Keyboard-first",
    body: "⌘K command palette, focus-ring designed, fully navigable without a mouse. WCAG 2.1 AA throughout.",
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="mx-auto w-full max-w-[1280px] px-6 py-24">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Built for the way analysts actually work
        </h2>
        <p className="text-muted-foreground mt-4 text-base">
          Every feature is designed to collapse the loop between question and
          insight.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, body }) => (
          <li
            key={title}
            className="border-border bg-surface hover:border-border-hover group rounded-xl border p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg"
          >
            <span className="border-border bg-background mb-4 inline-flex size-10 items-center justify-center rounded-lg border">
              <Icon className="size-5 text-[#8b5cf6] transition-colors group-hover:text-[#3b82f6]" />
            </span>
            <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              {body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
