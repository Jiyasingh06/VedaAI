"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

export function HelpDialog({ open, onClose }: HelpDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onEscape);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close help"
      />
      <div
        className={cn(
          "relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-white p-6 shadow-xl",
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="help-title" className="text-lg font-semibold text-charcoal">
              How VedaAI Exams works
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Quick guide for this assessment demo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <ol className="space-y-3 text-sm leading-relaxed text-charcoal">
          <li className="rounded-xl bg-muted/50 px-4 py-3">
            <span className="font-semibold text-coral">1.</span> Upload a
            question paper PDF and a handwritten answer sheet (PDF or image).
          </li>
          <li className="rounded-xl bg-muted/50 px-4 py-3">
            <span className="font-semibold text-coral">2.</span> Click{" "}
            <strong>Start Mapping</strong> — AI extracts questions, detects
            answers, and maps them together.
          </li>
          <li className="rounded-xl bg-muted/50 px-4 py-3">
            <span className="font-semibold text-coral">3.</span> Review results:
            expand questions for AI feedback and see highlighted regions on the
            answer sheet.
          </li>
        </ol>
        <p className="mt-4 text-xs text-muted-foreground">
          Requires <code className="rounded bg-muted px-1">GEMINI_API_KEY</code>{" "}
          in <code className="rounded bg-muted px-1">.env.local</code>.
        </p>
      </div>
    </div>
  );
}
