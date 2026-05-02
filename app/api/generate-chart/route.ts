import { google } from "@ai-sdk/google";
import { streamText, Output } from "ai";
import { z } from "zod";
import type { ColumnMeta } from "@/lib/csv/types";
import { ChartConfigSchema } from "@/lib/ai/schema";
import { CHART_SYSTEM_PROMPT, buildChartUserPrompt } from "@/lib/ai/prompt";
import { hasGeminiKey, mockChartConfig } from "@/lib/ai/mock";

export const runtime = "nodejs";

const RequestSchema = z.object({
  question: z.string().min(1).max(400),
  dataset: z.object({
    source: z.string(),
    rowCount: z.number().int().nonnegative(),
    columns: z.array(
      z.object({
        name: z.string(),
        type: z.enum(["number", "date", "categorical", "string"]),
        sample: z.array(z.union([z.string(), z.number()])),
        distinctCount: z.number(),
        nullCount: z.number(),
      }),
    ),
  }),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request", issues: parsed.error.issues }, { status: 400 });
  }
  const { question, dataset } = parsed.data;

  if (!hasGeminiKey()) {
    const mock = mockChartConfig(dataset.columns as ColumnMeta[], question);
    return new Response(JSON.stringify(mock), {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8", "x-prism-mode": "mock" },
    });
  }

  try {
    const result = streamText({
      model: google("gemini-2.5-flash"),
      system: CHART_SYSTEM_PROMPT,
      prompt: buildChartUserPrompt(dataset, question),
      output: Output.object({ schema: ChartConfigSchema }),
    });

    return result.toTextStreamResponse({
      headers: { "x-prism-mode": "gemini" },
    });
  } catch (err) {
    return geminiErrorResponse(err);
  }
}

function geminiErrorResponse(err: unknown): Response {
  const message = err instanceof Error ? err.message : "Unknown error";
  const retryable = /high demand|rate limit|quota|503|429|UNAVAILABLE/i.test(message);
  return Response.json(
    {
      error: retryable
        ? "Gemini is busy. Try again in a moment."
        : "Couldn't generate chart.",
      retryable,
    },
    {
      status: retryable ? 503 : 502,
      headers: { "x-prism-mode": "gemini-error" },
    },
  );
}
