import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import type { ColumnMeta } from "@/lib/csv/types";
import { SuggestionsSchema } from "@/lib/ai/schema";
import {
  SUGGESTIONS_SYSTEM_PROMPT,
  buildSuggestionsUserPrompt,
} from "@/lib/ai/prompt";
import { hasGeminiKey, mockSuggestions } from "@/lib/ai/mock";

export const runtime = "nodejs";

const RequestSchema = z.object({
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
  const { dataset } = parsed.data;

  if (!hasGeminiKey()) {
    return Response.json(mockSuggestions(dataset.columns as ColumnMeta[]), {
      headers: { "x-prism-mode": "mock" },
    });
  }

  try {
    const { output } = await generateText({
      model: google("gemini-2.5-flash"),
      system: SUGGESTIONS_SYSTEM_PROMPT,
      prompt: buildSuggestionsUserPrompt(dataset),
      output: Output.object({ schema: SuggestionsSchema }),
    });
    return Response.json(output, { headers: { "x-prism-mode": "gemini" } });
  } catch (err) {
    // Suggestions are non-blocking — fall back to deterministic chips so the UI
    // still shows something useful when Gemini is unavailable.
    return Response.json(mockSuggestions(dataset.columns as ColumnMeta[]), {
      headers: {
        "x-prism-mode": "gemini-error",
        "x-prism-fallback": "mock",
        "x-prism-error": err instanceof Error ? err.message.slice(0, 200) : "unknown",
      },
    });
  }
}
