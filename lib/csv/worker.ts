/// <reference lib="webworker" />

import { parseCSVText, type ParseInput } from "./parse";

export type WorkerRequest = ParseInput & { id: number };
export type WorkerResponse =
  | { id: number; ok: true; dataset: ReturnType<typeof parseCSVText> }
  | { id: number; ok: false; error: string };

self.addEventListener("message", (e: MessageEvent<WorkerRequest>) => {
  const { id, source, text } = e.data;
  try {
    const dataset = parseCSVText({ source, text });
    const response: WorkerResponse = { id, ok: true, dataset };
    (self as unknown as Worker).postMessage(response);
  } catch (err) {
    const response: WorkerResponse = {
      id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
    (self as unknown as Worker).postMessage(response);
  }
});
