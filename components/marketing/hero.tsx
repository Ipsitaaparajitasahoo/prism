import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedDemo } from "@/components/marketing/animated-demo";
import { GITHUB_URL } from "@/lib/constants";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* gradient orbs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[-20%] left-[10%] size-[520px] rounded-full bg-[#8b5cf6]/25 blur-[140px]" />
        <div className="absolute top-[-10%] right-[5%] size-[460px] rounded-full bg-[#3b82f6]/20 blur-[140px]" />
        <div className="absolute bottom-[-30%] left-[40%] size-[520px] rounded-full bg-[#ec4899]/10 blur-[160px]" />
      </div>

      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center px-6 pt-20 pb-16 text-center md:pt-28">
        <span className="border-border bg-surface text-muted-foreground mb-7 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs">
          <Sparkles className="size-3" />
          Powered by Gemini 2.5 Flash
        </span>

        <h1 className="max-w-4xl text-5xl font-bold tracking-tight sm:text-6xl md:text-[64px] md:leading-[1.05]">
          Ask your data <span className="gradient-text">anything.</span>
        </h1>

        <p className="text-muted-foreground mt-6 max-w-xl text-base sm:text-lg">
          Upload a CSV. Ask in plain English. Get beautiful interactive charts
          in under 200 milliseconds.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button
            render={<Link href="/app" />}
            size="lg"
            className="gradient-accent gap-2 px-5 text-white shadow-[0_0_40px_rgb(139_92_246_/_0.35)]"
          >
            Try demo
            <ArrowRight className="size-4" />
          </Button>
          <Button
            render={
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
            size="lg"
            variant="outline"
          >
            View on GitHub
          </Button>
        </div>

        <div className="mt-16 w-full">
          <AnimatedDemo />
        </div>
      </div>
    </section>
  );
}
