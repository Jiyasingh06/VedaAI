"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { normalizedBboxToPixels } from "@/lib/pdf/utils";
import type {
  AnswerRegion,
  BoundingBox,
  GradingResult,
  QuestionAnswerMapping,
} from "@/lib/types/assessment";

interface HighlightRegion extends AnswerRegion {
  status:
    | "correct"
    | "partially_correct"
    | "incorrect"
    | "needs_review"
    | "unmatched_answer";
}

interface AnswerSheetViewerProps {
  fileUrl: string | null;
  mimeType: string;
  pageCount: number;
  highlights: HighlightRegion[];
  activeQuestionLabel?: string;
  targetPage?: number;
  highlightPages?: number[];
  className?: string;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.25;

export function AnswerSheetViewer({
  fileUrl,
  mimeType,
  pageCount,
  highlights,
  activeQuestionLabel,
  targetPage,
  highlightPages = [],
  className,
}: AnswerSheetViewerProps) {
  const [page, setPage] = useState(() => targetPage ?? 1);
  const [zoom, setZoom] = useState(1);
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const isPdf = mimeType === "application/pdf" || fileUrl?.endsWith(".pdf");

  useEffect(() => {
    if (targetPage != null) {
      setPage(targetPage);
    }
  }, [targetPage]);

  const effectivePage = page;

  const pageHighlights = useMemo(
    () => highlights.filter((h) => h.page === effectivePage),
    [highlights, effectivePage],
  );

  const onPageRender = useCallback((width: number, height: number) => {
    setPageSize({ width, height });
  }, []);

  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm",
        className,
      )}
    >
      <div className="flex items-center justify-between bg-charcoal px-4 py-3 text-white">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="shrink-0 text-sm font-semibold">Answer Sheet</h3>
          {highlightPages.length > 1 && (
            <div className="hidden items-center gap-1 sm:flex">
              <span className="text-[10px] text-white/60">Answer on:</span>
              {highlightPages.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
                    effectivePage === p
                      ? "bg-coral text-white"
                      : "bg-white/10 text-white/80 hover:bg-white/20",
                  )}
                >
                  p.{p}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            className="rounded-md p-1.5 hover:bg-white/10"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP))}
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[48px] text-center text-xs text-white/80">
            {Math.round(zoom * 100)}%
          </span>
          <button
            className="rounded-md p-1.5 hover:bg-white/10"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP))}
          >
            <Plus className="h-4 w-4" />
          </button>
          <div className="mx-2 h-4 w-px bg-white/20" />
          <button
            className="rounded-md p-1.5 hover:bg-white/10 disabled:opacity-40"
            disabled={effectivePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs text-white/80">
            Page {effectivePage} of {pageCount}
          </span>
          <button
            className="rounded-md p-1.5 hover:bg-white/10 disabled:opacity-40"
            disabled={effectivePage >= pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 overflow-auto bg-neutral-100 p-4"
      >
        {!fileUrl ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-coral" />
            <p>Loading answer sheet...</p>
          </div>
        ) : (
          <div className="relative mx-auto w-fit">
            {isPdf ? (
              <PdfPage
                fileUrl={fileUrl}
                page={effectivePage}
                zoom={zoom}
                onRender={onPageRender}
              />
            ) : (
              <ImagePage fileUrl={fileUrl} zoom={zoom} onRender={onPageRender} />
            )}

            {pageSize.width > 0 && (
              <HighlightOverlay
                highlights={pageHighlights}
                pageSize={pageSize}
                activeQuestionLabel={activeQuestionLabel}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PdfPage({
  fileUrl,
  page,
  zoom,
  onRender,
}: {
  fileUrl: string;
  page: number;
  zoom: number;
  onRender: (width: number, height: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

        const loadingTask = pdfjs.getDocument({ url: fileUrl });
        const pdf = await loadingTask.promise;
        const pdfPage = await pdf.getPage(page);
        const viewport = pdfPage.getViewport({ scale: zoom * 1.5 });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;

        await pdfPage.render({ canvasContext: context, viewport, canvas }).promise;

        if (!cancelled) {
          onRender(viewport.width, viewport.height);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to render PDF");
        }
      }
    }

    void render();
    return () => {
      cancelled = true;
    };
  }, [fileUrl, page, zoom, onRender]);

  if (error) {
    return (
      <div className="text-sm text-red-600">{error}</div>
    );
  }

  return <canvas ref={canvasRef} className="shadow-md" />;
}

function ImagePage({
  fileUrl,
  zoom,
  onRender,
}: {
  fileUrl: string;
  zoom: number;
  onRender: (width: number, height: number) => void;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={fileUrl}
      alt="Answer sheet"
      className="shadow-md"
      style={{
        width: `${100 * zoom}%`,
        maxWidth: "none",
      }}
      onLoad={(e) => {
        const img = e.currentTarget;
        onRender(img.clientWidth, img.clientHeight);
      }}
    />
  );
}

function HighlightOverlay({
  highlights,
  pageSize,
  activeQuestionLabel,
}: {
  highlights: HighlightRegion[];
  pageSize: { width: number; height: number };
  activeQuestionLabel?: string;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{ width: pageSize.width, height: pageSize.height }}
    >
      {highlights.map((region) => {
        const pixels = normalizedBboxToPixels(
          region.bbox,
          pageSize.width,
          pageSize.height,
        );

        const isIncorrect = region.status === "incorrect";
        const isPartial =
          region.status === "partially_correct" ||
          region.status === "needs_review" ||
          region.status === "unmatched_answer";

        const isContinuation = region.continuesFromPreviousPage;

        return (
          <div
            key={region.id}
            className={cn(
              "absolute rounded-md border-2",
              isIncorrect
                ? "border-red-500 bg-red-400/25"
                : isPartial
                  ? "border-amber-500 bg-amber-400/20"
                  : "border-green-500 bg-green-400/20",
            )}
            style={{
              left: pixels.left,
              top: pixels.top,
              width: pixels.width,
              height: pixels.height,
            }}
          >
            {isContinuation && (
              <span className="absolute -right-1 -top-6 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                continued
              </span>
            )}
            {activeQuestionLabel && (
              <span
                className={cn(
                  "absolute -left-1 -top-6 rounded px-1.5 py-0.5 text-[10px] font-bold text-white",
                  isIncorrect
                    ? "bg-red-600"
                    : isPartial
                      ? "bg-amber-600"
                      : "bg-green-600",
                )}
              >
                {activeQuestionLabel}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function resolveHighlightStatus(
  mapping: QuestionAnswerMapping,
  grading?: GradingResult,
): HighlightRegion["status"] {
  if (mapping.status === "unmatched_answer") return "unmatched_answer";
  if (mapping.status === "needs_review") return "needs_review";

  if (grading) {
    switch (grading.correctness) {
      case "correct":
      case "mostly_correct":
        return "correct";
      case "partially_correct":
        return "partially_correct";
      case "incorrect":
        return "incorrect";
      case "cannot_evaluate":
        return "needs_review";
    }

    if (grading.maxMarks != null && typeof grading.marksAwarded === "number") {
      if (grading.marksAwarded === 0) return "incorrect";
      if (grading.marksAwarded < grading.maxMarks) return "partially_correct";
      return "correct";
    }
  }

  return mapping.status === "matched" ? "correct" : "needs_review";
}

export function buildHighlightsForQuestion(
  answerRegions: AnswerRegion[],
  answerIds: string[],
  status: HighlightRegion["status"],
): HighlightRegion[] {
  return answerIds
    .map((id) => answerRegions.find((r) => r.id === id))
    .filter(Boolean)
    .map((r) => ({ ...r!, status }));
}

export type { BoundingBox, HighlightRegion };
