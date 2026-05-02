"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const items = [
  {
    q: "Do I need an API key to try it?",
    a: "No. The live demo uses a shared key-rate-limited Gemini endpoint. For self-hosting, set GOOGLE_GENERATIVE_AI_API_KEY in your environment.",
  },
  {
    q: "How big a CSV can I upload?",
    a: "Up to 50 MB in the browser. Files over 5 MB are parsed in a Web Worker so the UI stays responsive.",
  },
  {
    q: "Is my data sent to Google?",
    a: "Only the column names, types, and a few sample values are sent — never the full dataset. All aggregation happens in the browser.",
  },
  {
    q: "Which chart types does Prism support?",
    a: "Bar, line, area, pie, donut, scatter, stacked bar, and horizontal bar. Gemini picks the best one for the question; you can override it from the customizer panel.",
  },
  {
    q: "Can I export my dashboard?",
    a: "Yes — individual charts as PNG, or the whole dashboard as a multi-page PDF. A public share link is also generated for every dashboard.",
  },
  {
    q: "Is Prism open source?",
    a: "Yes, MIT-licensed. The source, roadmap, and issue tracker live on GitHub.",
  },
];

export function FAQAccordion() {
  return (
    <section id="faq" className="mx-auto w-full max-w-3xl px-6 py-24">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h2>
      </div>
      <Accordion multiple={false} className="border-border border-t">
        {items.map(({ q, a }) => (
          <AccordionItem key={q} value={q} className="border-border border-b">
            <AccordionTrigger className="py-5 text-left text-base font-medium">
              {q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground text-sm leading-relaxed">
              {a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
