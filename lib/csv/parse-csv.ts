"use client";

import { parseCSVText } from "./parse";
import type { ParsedDataset } from "./types";
import type { WorkerRequest, WorkerResponse } from "./worker";

const WORKER_THRESHOLD_BYTES = 5 * 1024 * 1024; // 5 MB

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<
  number,
  { resolve: (d: ParsedDataset) => void; reject: (e: Error) => void }
>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
  });
  worker.addEventListener("message", (e: MessageEvent<WorkerResponse>) => {
    const entry = pending.get(e.data.id);
    if (!entry) return;
    pending.delete(e.data.id);
    if (e.data.ok) entry.resolve(e.data.dataset);
    else entry.reject(new Error(e.data.error));
  });
  return worker;
}

function parseInWorker(input: { source: string; text: string }) {
  return new Promise<ParsedDataset>((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    const msg: WorkerRequest = { id, ...input };
    getWorker().postMessage(msg);
  });
}

export async function parseCSVFile(file: File): Promise<ParsedDataset> {
  const text = await file.text();
  if (file.size >= WORKER_THRESHOLD_BYTES && typeof Worker !== "undefined") {
    return parseInWorker({ source: file.name, text });
  }
  return parseCSVText({ source: file.name, text });
}

export async function parseCSVFromURL(
  url: string,
  source?: string,
): Promise<ParsedDataset> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
  const text = await res.text();
  const name = source ?? url.split("/").pop() ?? url;
  const size = text.length;
  if (size >= WORKER_THRESHOLD_BYTES && typeof Worker !== "undefined") {
    return parseInWorker({ source: name, text });
  }
  return parseCSVText({ source: name, text });
}
