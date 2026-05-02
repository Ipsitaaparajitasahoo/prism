import { DemoMock } from "@/components/marketing/demo-mock";

export function DemoPreview() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-6 py-24">
      <div className="relative">
        <DemoMock />
        <span className="border-border bg-surface absolute -top-4 left-4 rounded-full border px-3 py-1 text-xs font-medium shadow-sm sm:-top-5 sm:left-10">
          This is what you’ll build in your first 30 seconds
        </span>
      </div>
    </section>
  );
}
