export function SocialProofStrip() {
  const logos = ["Next.js", "Vercel AI", "Gemini", "Shadcn/UI", "Recharts"];
  return (
    <section aria-label="Built with" className="border-border/60 border-y py-8">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-4 px-6">
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          Built with
        </p>
        <ul className="text-muted-foreground/70 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm font-medium">
          {logos.map((l) => (
            <li key={l} className="hover:text-foreground transition-colors">
              {l}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
