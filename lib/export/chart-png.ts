"use client";

import { toPng } from "html-to-image";

export async function exportElementAsPng(
  el: HTMLElement,
  filename: string,
): Promise<void> {
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--background").trim() || "#09090b";
  const dataUrl = await toPng(el, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: bg,
  });
  const link = document.createElement("a");
  link.download = filename.endsWith(".png") ? filename : `${filename}.png`;
  link.href = dataUrl;
  link.click();
}
