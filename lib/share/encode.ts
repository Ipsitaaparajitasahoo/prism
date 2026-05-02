import type { ChartConfig } from "@/lib/ai/schema";
import type { Row } from "@/lib/csv/types";

export type SharePayload = {
  title: string;
  question: string;
  config: ChartConfig;
  rows: Row[];
  source: string;
};

/**
 * Encode a share payload to a URL-safe base64 string. Uses the native
 * CompressionStream API (gzip) when available so the URL stays reasonable
 * for datasets up to ~5k rows.
 */
export async function encodeSharePayload(payload: SharePayload): Promise<string> {
  const json = JSON.stringify(payload);
  if (typeof CompressionStream === "undefined") {
    return toBase64Url(new TextEncoder().encode(json));
  }
  const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"));
  const buf = await new Response(stream).arrayBuffer();
  return toBase64Url(new Uint8Array(buf));
}

export async function decodeSharePayload(encoded: string): Promise<SharePayload> {
  const bytes = fromBase64Url(encoded);
  if (typeof DecompressionStream === "undefined") {
    return JSON.parse(new TextDecoder().decode(bytes)) as SharePayload;
  }
  try {
    const stream = new Blob([new Uint8Array(bytes)])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"));
    const buf = await new Response(stream).arrayBuffer();
    return JSON.parse(new TextDecoder().decode(buf)) as SharePayload;
  } catch {
    // Possibly an uncompressed payload (older browser encode path).
    return JSON.parse(new TextDecoder().decode(bytes)) as SharePayload;
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = typeof btoa === "function" ? btoa(bin) : Buffer.from(bin, "binary").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): Uint8Array {
  const b64 = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - (encoded.length % 4)) % 4);
  const bin = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
