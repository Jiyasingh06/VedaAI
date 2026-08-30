import type { BoundingBox } from "@/lib/types/assessment";

async function loadPdfJs() {
  if (typeof window === "undefined") {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = "";
    return pdfjs;
  }

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  return pdfjs;
}

export async function getPdfPageCount(buffer: ArrayBuffer): Promise<number> {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  return pdf.numPages;
}

export async function getDocumentPageCount(file: File): Promise<number> {
  const buffer = await file.arrayBuffer();

  if (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  ) {
    try {
      return await getPdfPageCount(buffer);
    } catch {
      // Page count is optional for upload UI — server resolves it during processing.
      return 1;
    }
  }

  return 1;
}

export function normalizedBboxToPixels(
  bbox: BoundingBox,
  pageWidth: number,
  pageHeight: number,
) {
  return {
    left: bbox.x * pageWidth,
    top: bbox.y * pageHeight,
    width: bbox.width * pageWidth,
    height: bbox.height * pageHeight,
  };
}

export function clampBbox(bbox: BoundingBox): BoundingBox {
  const x = Math.max(0, Math.min(1, bbox.x));
  const y = Math.max(0, Math.min(1, bbox.y));
  const width = Math.max(0, Math.min(1 - x, bbox.width));
  const height = Math.max(0, Math.min(1 - y, bbox.height));
  return { x, y, width, height };
}
