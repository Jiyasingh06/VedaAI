"use client";

import { Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ProcessingStage } from "@/lib/types/assessment";

const PIPELINE_STAGES: ProcessingStage[] = [
  "uploading_files",
  "reading_question_paper",
  "extracting_questions",
  "reading_answer_sheet",
  "detecting_answer_regions",
  "mapping_answers",
  "generating_grading_insights",
  "finalizing",
];

const STAGE_LABELS: Record<ProcessingStage, string> = {
  uploading_files: "Uploading files",
  reading_question_paper: "Reading question paper",
  extracting_questions: "Extracting questions",
  reading_answer_sheet: "Reading answer sheet",
  detecting_answer_regions: "Detecting answer regions",
  mapping_answers: "Mapping answers",
  generating_grading_insights: "Generating grading insights",
  finalizing: "Finalizing",
  completed: "Completed",
  failed: "Failed",
};

function stageIndex(stage: ProcessingStage): number {
  if (stage === "completed") return PIPELINE_STAGES.length;
  const idx = PIPELINE_STAGES.indexOf(stage);
  return idx === -1 ? 0 : idx;
}

interface ProcessingScreenProps {
  stage: ProcessingStage;
  message?: string;
  error?: string;
}

export function ProcessingScreen({
  stage,
  message,
  error,
}: ProcessingScreenProps) {
  const label = message || STAGE_LABELS[stage] || "Extracting...";
  const currentIdx = stageIndex(stage);
  const progressPercent = Math.round(
    (currentIdx / PIPELINE_STAGES.length) * 100,
  );

  return (
    <div className="flex min-h-[480px] flex-col items-center justify-center rounded-2xl border border-border bg-white p-10 shadow-sm">
      {error ? (
        <div className="max-w-md text-center">
          <p className="text-lg font-semibold text-red-600">
            Processing failed
          </p>
          <p className="mt-2 text-sm text-muted-foreground" suppressHydrationWarning>
            {error}
          </p>
        </div>
      ) : (
        <>
          <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
            <Sparkles className="absolute h-8 w-8 animate-pulse text-coral" />
            <Sparkles
              className="absolute -left-3 top-2 h-5 w-5 animate-pulse text-coral/70"
              style={{ animationDelay: "150ms" }}
            />
            <Sparkles
              className="absolute -right-2 bottom-1 h-6 w-6 animate-pulse text-coral/80"
              style={{ animationDelay: "300ms" }}
            />
          </div>
          <h2 className="text-xl font-semibold text-charcoal">
            {stage === "completed" ? "Done!" : "Processing..."}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {stage === "completed"
              ? "Redirecting to review"
              : "This may take a while"}
          </p>

          <div className="mt-6 w-full max-w-sm">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-charcoal">{label}</span>
              <span className="text-muted-foreground">{progressPercent}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-coral transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <ol className="mt-8 w-full max-w-sm space-y-2">
            {PIPELINE_STAGES.map((s, i) => {
              const done = i < currentIdx;
              const active = i === currentIdx && stage !== "completed";
              return (
                <li
                  key={s}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs transition-colors",
                    active && "bg-coral/10 font-medium text-coral",
                    done && "text-emerald-700",
                    !done && !active && "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                      done && "border-emerald-500 bg-emerald-500 text-white",
                      active && "border-coral bg-coral text-white",
                      !done && !active && "border-border bg-white",
                    )}
                  >
                    {done ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <span className="text-[10px] font-semibold">{i + 1}</span>
                    )}
                  </span>
                  {STAGE_LABELS[s]}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}
