"use client";

import * as React from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { DemoMock } from "@/components/marketing/demo-mock";

const QUERIES = [
  "Show me top 7 products by revenue",
  "Monthly sales trend for 2025",
  "Which region converts best?",
];

const BAR_PRESETS = [
  [42, 65, 28, 88, 56, 74, 38],
  [30, 45, 55, 62, 78, 70, 84],
  [88, 62, 54, 40, 32, 25, 18],
];

const LABELS = ["P1", "P2", "P3", "P4", "P5", "P6", "P7"];

type Phase = "typing" | "thinking" | "chart" | "pause";

const THINKING_STATES = ["Understanding", "Analyzing", "Generating"] as const;

export function AnimatedDemo() {
  const reduceMotion = useReducedMotion();
  const [cycle, setCycle] = React.useState(0);
  const [phase, setPhase] = React.useState<Phase>("typing");
  const [typed, setTyped] = React.useState("");
  const [thinkingIdx, setThinkingIdx] = React.useState(0);

  const query = QUERIES[cycle % QUERIES.length]!;
  const bars = BAR_PRESETS[cycle % BAR_PRESETS.length]!;

  React.useEffect(() => {
    if (reduceMotion) return;
    const timers: ReturnType<typeof setTimeout>[] = [];

    if (phase === "typing") {
      timers.push(setTimeout(() => setTyped(""), 0));
      for (let i = 1; i <= query.length; i++) {
        timers.push(
          setTimeout(() => setTyped(query.slice(0, i)), 55 * i),
        );
      }
      timers.push(
        setTimeout(() => setPhase("thinking"), 55 * query.length + 400),
      );
    } else if (phase === "thinking") {
      timers.push(setTimeout(() => setThinkingIdx(0), 0));
      timers.push(setTimeout(() => setThinkingIdx(1), 500));
      timers.push(setTimeout(() => setThinkingIdx(2), 1000));
      timers.push(setTimeout(() => setPhase("chart"), 1600));
    } else if (phase === "chart") {
      timers.push(setTimeout(() => setPhase("pause"), 2600));
    } else if (phase === "pause") {
      timers.push(
        setTimeout(() => {
          setCycle((c) => c + 1);
          setPhase("typing");
        }, 1400),
      );
    }

    return () => timers.forEach(clearTimeout);
  }, [phase, query, reduceMotion]);

  if (reduceMotion) {
    return <DemoMock />;
  }

  return (
    <div
      className="border-border bg-surface mx-auto max-w-4xl overflow-hidden rounded-2xl border shadow-[0_20px_80px_rgb(0_0_0_/_0.35)]"
      role="img"
      aria-label="Animated demo: Prism turning a question into a bar chart"
    >
      <div className="border-border bg-background/60 flex items-center gap-2 border-b px-4 py-3">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="text-muted-foreground ml-3 font-mono text-xs">
          prism · ecommerce-sales.csv
        </div>
      </div>

      <div className="px-6 py-8 text-left">
        <div className="border-border bg-background flex min-h-[56px] items-center gap-3 rounded-xl border px-4 py-3 shadow-sm">
          <Sparkles className="size-4 shrink-0 text-[#8b5cf6]" />
          <span className="text-foreground text-sm">
            {typed}
            {(phase === "typing" || phase === "thinking") && (
              <span className="bg-foreground ml-0.5 inline-block h-4 w-px animate-pulse align-middle" />
            )}
          </span>
        </div>

        <div className="relative mt-6 min-h-[232px]">
          <AnimatePresence mode="wait">
            {phase === "thinking" && (
              <motion.div
                key="thinking"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-2 py-2"
              >
                {THINKING_STATES.map((label, i) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 text-sm"
                    aria-hidden={i > thinkingIdx}
                  >
                    <span
                      className={`size-1.5 rounded-full transition-colors ${
                        i < thinkingIdx
                          ? "bg-[#10b981]"
                          : i === thinkingIdx
                            ? "bg-[#8b5cf6] animate-pulse"
                            : "bg-muted"
                      }`}
                    />
                    <span
                      className={
                        i <= thinkingIdx
                          ? "text-foreground"
                          : "text-muted-foreground/50"
                      }
                    >
                      {label}
                      {i === thinkingIdx ? "…" : ""}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}

            {(phase === "chart" || phase === "pause") && (
              <motion.div
                key={`chart-${cycle}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="text-muted-foreground mb-3 text-xs font-medium tracking-wide uppercase">
                  Result
                </div>
                <div className="flex h-48 items-end gap-3">
                  {bars.map((h, i) => (
                    <div
                      key={i}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <motion.div
                        className="gradient-accent w-full origin-bottom rounded-md"
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{
                          duration: 0.55,
                          delay: i * 0.06,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ height: `${h}%` }}
                      />
                      <span className="text-muted-foreground font-mono text-[10px]">
                        {LABELS[i]}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
