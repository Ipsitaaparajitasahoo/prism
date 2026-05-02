"use client";

import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

/**
 * Exports each given element as a page in a landscape A4 PDF.
 * Elements are captured as PNG at 2x pixel ratio and scaled to fit.
 */
export async function exportElementsAsPdf(
  elements: HTMLElement[],
  filename: string,
): Promise<void> {
  if (elements.length === 0) return;
  const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--background").trim() || "#09090b";

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const dataUrl = await toPng(el, { pixelRatio: 2, backgroundColor: bg, cacheBust: true });
    const { width, height } = await imageSize(dataUrl);

    const ratio = Math.min((pageW - 48) / width, (pageH - 48) / height);
    const drawW = width * ratio;
    const drawH = height * ratio;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    if (i > 0) pdf.addPage();
    pdf.addImage(dataUrl, "PNG", x, y, drawW, drawH);
  }

  pdf.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}

function imageSize(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = reject;
    img.src = dataUrl;
  });
}
