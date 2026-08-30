"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowRight, Upload, X, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatFileSize, validateUploadFile } from "@/lib/validation/files";
import { getDocumentPageCount } from "@/lib/pdf/utils";
import type { UploadFileState } from "@/lib/types/assessment";

interface UploadCardProps {
  title: string;
  highlight: string;
  state: UploadFileState;
  onChange: (state: UploadFileState) => void;
  onUrlChange: (url: string | null) => void;
}

export function UploadCard({
  title,
  highlight,
  state,
  onChange,
  onUrlChange,
}: UploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(
    async (file: File) => {
      onChange({ file, status: "validating" });

      const error = validateUploadFile(file);
      if (error) {
        onChange({ file, status: "error", error });
        return;
      }

      try {
        const pageCount = await getDocumentPageCount(file);
        const url = URL.createObjectURL(file);
        onUrlChange(url);
        onChange({ file, status: "ready", pageCount });

        const { storeUploadFile, UPLOAD_KEYS } = await import(
          "@/lib/utils/file-store"
        );
        const storageKey =
          highlight === "Question Paper"
            ? UPLOAD_KEYS.questionPaper
            : UPLOAD_KEYS.answerSheet;
        await storeUploadFile(storageKey, file);
      } catch {
        onChange({
          file,
          status: "error",
          error: "Could not read file. Please try another format.",
        });
      }
    },
    [onChange, onUrlChange, highlight],
  );

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (file) void processFile(file);
    },
    [processFile],
  );

  const clearFile = () => {
    onChange({ file: null, status: "empty" });
    onUrlChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const hasFile = state.status === "ready" && state.file;

  return (
    <div
      className={cn(
        "relative flex min-h-[220px] flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white p-6 transition-colors",
        isDragging ? "border-coral bg-coral/5" : "border-border",
        state.status === "error" && "border-red-300 bg-red-50/50",
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {state.status === "validating" && (
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-coral" />
          <p className="text-sm">Validating file...</p>
        </div>
      )}

      {state.status === "error" && (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-sm font-medium text-red-600">{state.error}</p>
          <button
            onClick={() => inputRef.current?.click()}
            className="text-sm font-medium text-coral hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {(state.status === "empty" || state.status === "selected") && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center gap-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
            <Upload className="h-6 w-6 text-charcoal" />
          </div>
          <div className="text-center">
            <p className="text-base text-charcoal">
              {title}{" "}
              <span className="font-semibold text-coral">{highlight}</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Max 10MB</p>
          </div>
        </button>
      )}

      {hasFile && state.file && (
        <div className="w-full">
          <div className="relative rounded-xl border border-coral/30 bg-white p-4 shadow-sm">
            <button
              onClick={clearFile}
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-charcoal text-white shadow-md"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50">
                <FileText className="h-5 w-5 text-red-500" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-charcoal">
                  {state.file.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatFileSize(state.file.size)}
                  {state.pageCount
                    ? ` · ${state.pageCount} Page${state.pageCount > 1 ? "s" : ""}`
                    : ""}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TeacherIllustration() {
  return (
    <div className="relative mx-auto mb-10 flex h-36 w-36 items-center justify-center">
      <div className="absolute inset-0 animate-pulse rounded-full bg-coral/10" />
      <div className="absolute inset-3 rounded-full bg-coral/5" />
      <div className="absolute -left-6 top-6 text-coral/40">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="absolute -right-4 bottom-10 text-coral/30">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 via-rose-50 to-orange-100 shadow-inner">
        <svg viewBox="0 0 80 80" className="h-20 w-20" fill="none" aria-hidden>
          <circle cx="40" cy="26" r="11" fill="#FDBA74" />
          <path
            d="M18 64c3-16 14-22 22-22s19 6 22 22"
            fill="#FB923C"
          />
          <rect x="48" y="36" width="18" height="22" rx="2" fill="#E8573A" />
          <rect x="50" y="39" width="14" height="2" fill="white" opacity="0.7" />
          <rect x="50" y="43" width="11" height="2" fill="white" opacity="0.7" />
          <rect x="50" y="47" width="13" height="2" fill="white" opacity="0.7" />
        </svg>
      </div>
      <div className="absolute -left-1 top-2 h-2.5 w-2.5 rounded-full bg-coral/50" />
      <div className="absolute right-0 top-6 h-2 w-2 rounded-full bg-coral/40" />
      <div className="absolute bottom-4 -right-2 h-3 w-3 rounded-full bg-coral/35" />
    </div>
  );
}

function UploadStatusChip({
  label,
  ready,
}: {
  label: string;
  ready: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium",
        ready
          ? "bg-emerald-50 text-emerald-700"
          : "bg-muted text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "flex h-4 w-4 items-center justify-center rounded-full text-[10px]",
          ready ? "bg-emerald-500 text-white" : "border border-border bg-white",
        )}
      >
        {ready ? "✓" : ""}
      </span>
      {label}
      {ready ? " uploaded" : " pending"}
    </div>
  );
}

interface UploadScreenProps {
  questionPaper: UploadFileState;
  answerSheet: UploadFileState;
  onQuestionPaperChange: (state: UploadFileState) => void;
  onAnswerSheetChange: (state: UploadFileState) => void;
  onQuestionPaperUrl: (url: string | null) => void;
  onAnswerSheetUrl: (url: string | null) => void;
  onStartMapping: () => void;
}

export function UploadScreen({
  questionPaper,
  answerSheet,
  onQuestionPaperChange,
  onAnswerSheetChange,
  onQuestionPaperUrl,
  onAnswerSheetUrl,
  onStartMapping,
}: UploadScreenProps) {
  const canStart =
    questionPaper.status === "ready" && answerSheet.status === "ready";

  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm lg:p-12">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-charcoal lg:text-[28px]">
          Upload{" "}
          <span className="text-coral">Question Paper &amp; Answer Sheets</span>
        </h2>
        <p className="mt-2 text-sm text-muted-foreground lg:text-base">
          Upload both files to get started
        </p>

        <TeacherIllustration />

        <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
          <UploadCard
            title="Upload"
            highlight="Question Paper"
            state={questionPaper}
            onChange={onQuestionPaperChange}
            onUrlChange={onQuestionPaperUrl}
          />
          <UploadCard
            title="Upload"
            highlight="Answer Sheet"
            state={answerSheet}
            onChange={onAnswerSheetChange}
            onUrlChange={onAnswerSheetUrl}
          />
        </div>

        <div className="mx-auto mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row sm:justify-center">
          <UploadStatusChip
            label="Question Paper"
            ready={questionPaper.status === "ready"}
          />
          <UploadStatusChip
            label="Answer Sheet"
            ready={answerSheet.status === "ready"}
          />
        </div>

        <div className="mt-10 flex flex-col items-center gap-3">
          <button
            type="button"
            disabled={!canStart}
            onClick={onStartMapping}
            className={cn(
              "inline-flex h-12 items-center gap-2 rounded-full px-10 text-sm font-semibold transition-all",
              canStart
                ? "bg-charcoal text-white shadow-md hover:bg-charcoal/90 hover:shadow-lg"
                : "cursor-not-allowed bg-muted text-muted-foreground",
            )}
          >
            Start Mapping
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="max-w-md text-xs text-muted-foreground">
            Once both files are uploaded, you&apos;ll be able to map answers
            with questions
          </p>
        </div>
      </div>
    </div>
  );
}
