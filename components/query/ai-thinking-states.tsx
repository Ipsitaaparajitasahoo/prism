"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, Sparkles } from "lucide-react";

const STAGES = [
  { key: "understand", label: "Understanding your question" },
  { key: "analyze", label: "Inspecting columns" },
  { key: "generate", label: "Generating chart spec" },
] as const;

type Stage = (typeof STAGES)[number]["key"];

type Props = {
  active: boolean;
  stage?: Stage | "done" | null;
};

/**
 * Renders a 3-step thinking indicator while the model streams.
 * Drives purely from `stage` when given; otherwise auto-advances every 500ms.
 */
export function AIThinkingStates({ active, stage }: Props) {
  const [autoStage, setAutoStage] = React.useState<Stage>("understand");

  React.useEffect(() => {
    if (!active || stage) return;
    const t1 = setTimeout(() => setAutoStage("analyze"), 500);
    const t2 = setTimeout(() => setAutoStage("generate"), 1100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      setAutoStage("understand");
    };
  }, [active, stage]);

  if (!active) return null;
  const effective = stage ?? autoStage;

  return (
    <AnimatePresence>
      <motion.div
        key="thinking"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="space-y-1.5 py-2 text-sm"
        aria-live="polite"
      >
        {STAGES.map(({ key, label }) => {
          const idx = STAGES.findIndex((s) => s.key === key);
          const activeIdx = effective === "done" ? STAGES.length : STAGES.findIndex((s) => s.key === effective);
          const state = idx < activeIdx ? "done" : idx === activeIdx ? "active" : "pending";
          return (
            <div
              key={key}
              className={
                state === "pending"
                  ? "text-muted-foreground/50 flex items-center gap-2"
                  : "text-foreground flex items-center gap-2"
              }
            >
              {state === "done" ? (
                <Check className="text-success size-3.5" />
              ) : state === "active" ? (
                <Loader2 className="text-accent-foreground size-3.5 animate-spin" />
              ) : (
                <Sparkles className="text-muted-foreground/40 size-3.5" />
              )}
              <span>{label}</span>
            </div>
          );
        })}
      </motion.div>
    </AnimatePresence>
  );
}
