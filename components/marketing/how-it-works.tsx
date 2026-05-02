import { Upload, MessageSquare, LineChart } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: Upload,
    title: "Upload your CSV",
    body: "Drag and drop. Column types are inferred automatically — numbers, dates, categories.",
  },
  {
    num: "02",
    icon: MessageSquare,
    title: "Ask a question",
    body: "Type in plain English, or pick one of the auto-generated suggestion chips.",
  },
  {
    num: "03",
    icon: LineChart,
    title: "Get your chart",
    body: "Gemini streams a structured chart config. Prism renders, explains, and saves it to your dashboard.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-border/60 border-t bg-[color-mix(in_srgb,var(--surface)_60%,transparent)]"
    >
      <div className="mx-auto w-full max-w-[1280px] px-6 py-24">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Three steps. About thirty seconds.
          </h2>
          <p className="text-muted-foreground mt-4 text-base">
            From raw CSV to a shareable dashboard.
          </p>
        </div>

        <ol className="grid gap-6 md:grid-cols-3">
          {steps.map(({ num, icon: Icon, title, body }) => (
            <li
              key={num}
              className="border-border bg-background rounded-xl border p-6"
            >
              <div className="flex items-center justify-between">
                <span className="gradient-text font-mono text-2xl font-bold">
                  {num}
                </span>
                <Icon className="text-muted-foreground size-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">
                {title}
              </h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
