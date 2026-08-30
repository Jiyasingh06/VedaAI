"use client";

import { useMemo } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type {
  Assessment,
  GradingResult,
  Question,
  QuestionAnswerMapping,
} from "@/lib/types/assessment";

function getMappingForQuestion(
  assessment: Assessment,
  questionId: string,
): QuestionAnswerMapping | undefined {
  return assessment.mappings.find((m) => m.questionId === questionId);
}

function getGradingForQuestion(
  assessment: Assessment,
  questionId: string,
): GradingResult | undefined {
  return assessment.grading.find((g) => g.questionId === questionId);
}

function marksBadge(
  grading: GradingResult | undefined,
  mapping: QuestionAnswerMapping | undefined,
  question?: Question,
) {
  if (grading?.maxMarks != null && typeof grading.marksAwarded === "number") {
    const ratio = grading.marksAwarded / grading.maxMarks;
    const tone =
      ratio >= 1
        ? "bg-emerald-100 text-emerald-700"
        : ratio >= 0.5
          ? "bg-amber-100 text-amber-800"
          : "bg-red-100 text-red-700";
    return (
      <span
        className={cn(
          "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
          tone,
        )}
      >
        {grading.marksAwarded}/{grading.maxMarks}
      </span>
    );
  }

  if (mapping?.status === "unanswered") {
    const max = grading?.maxMarks ?? question?.maxMarks;
    return (
      <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
        {max != null ? `0/${max}` : "—"}
      </span>
    );
  }

  if (mapping?.status === "needs_review") {
    return (
      <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
        Review
      </span>
    );
  }

  if (mapping?.status === "matched") {
    return (
      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
        ✓
      </span>
    );
  }

  return null;
}

interface QuestionListProps {
  assessment: Assessment;
  selectedQuestionId: string | null;
  onSelect: (questionId: string) => void;
  expandedIds: Set<string>;
  onToggleExpand: (questionId: string) => void;
  onExpandAll?: () => void;
}

export function QuestionList({
  assessment,
  selectedQuestionId,
  onSelect,
  expandedIds,
  onToggleExpand,
  onExpandAll,
}: QuestionListProps) {
  const questions = useMemo(
    () => [...assessment.questions].sort((a, b) => a.order - b.order),
    [assessment.questions],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-3 flex shrink-0 items-center justify-between px-0.5">
        <p className="text-sm font-medium">
          <span className="text-coral">Extracted Questions</span>{" "}
          <span className="text-muted-foreground">(from question paper)</span>
        </p>
        <button
          type="button"
          onClick={onExpandAll}
          className="text-xs font-medium text-charcoal hover:underline"
        >
          Expand All
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {questions.map((question) => (
          <QuestionCard
            key={question.id}
            question={question}
            assessment={assessment}
            selected={selectedQuestionId === question.id}
            expanded={expandedIds.has(question.id)}
            onSelect={() => onSelect(question.id)}
            onToggleExpand={() => onToggleExpand(question.id)}
          />
        ))}

        <UnmatchedAnswersSection
          assessment={assessment}
          selectedQuestionId={selectedQuestionId}
          onSelect={onSelect}
        />
      </div>
    </div>
  );
}

function QuestionCard({
  question,
  assessment,
  selected,
  expanded,
  onSelect,
  onToggleExpand,
}: {
  question: Question;
  assessment: Assessment;
  selected: boolean;
  expanded: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
}) {
  const mapping = getMappingForQuestion(assessment, question.id);
  const grading = getGradingForQuestion(assessment, question.id);

  const displayNumber = question.number.includes("(")
    ? question.number.replace(/[()]/g, "").replace(/(\d+)([a-z])/i, "$1 $2")
    : question.number;

  return (
    <div
      className={cn(
        "rounded-xl border bg-white transition-all",
        selected
          ? "border-coral shadow-sm ring-1 ring-coral/30"
          : "border-border hover:border-border/80",
      )}
    >
      <div className="flex items-start gap-3 p-3.5">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-start gap-3 text-left"
          onClick={onSelect}
        >
          <span
            className={cn(
              "mt-0.5 flex h-7 min-w-[28px] shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
              selected ? "bg-coral" : "bg-charcoal",
            )}
          >
            {displayNumber.length > 3
              ? displayNumber.slice(0, 3)
              : displayNumber}
          </span>
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "text-sm leading-snug text-charcoal",
                !expanded && "line-clamp-2",
              )}
            >
              {question.text}
            </p>
          </div>
        </button>
        <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
          {marksBadge(grading, mapping, question)}
          <button
            type="button"
            onClick={onToggleExpand}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted"
            aria-label={expanded ? "Collapse question" : "Expand question"}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-3 px-3.5 pb-3.5 pt-0">
          {grading?.feedback ? (
            <div className="rounded-xl bg-[#FFF4EF] px-4 py-3">
              <p className="text-xs font-semibold text-coral">AI Feedback</p>
              <p className="mt-1.5 text-sm leading-relaxed text-charcoal">
                {grading.feedback}
              </p>
            </div>
          ) : mapping?.answerIds.length ? (
            <div className="rounded-xl bg-muted/50 px-4 py-3">
              <p className="text-xs font-medium text-muted-foreground">
                Mapped answer
                {mapping.answerIds.length > 1 && (
                  <span className="ml-1 text-amber-600">
                    · spans {mapping.answerIds.length} pages
                  </span>
                )}
              </p>
              <p className="mt-1 text-sm text-charcoal">
                {mapping.answerIds
                  .map((id) => {
                    const region = assessment.answerRegions.find(
                      (r) => r.id === id,
                    );
                    if (!region) return "";
                    const pageLabel = region.continuesFromPreviousPage
                      ? `(continued from p.${region.page - 1}) `
                      : `(p.${region.page}) `;
                    return pageLabel + region.text;
                  })
                  .filter(Boolean)
                  .join("\n") || "Answer detected on answer sheet"}
              </p>
            </div>
          ) : (
            <p className="px-1 text-sm text-muted-foreground">Not answered</p>
          )}
        </div>
      )}
    </div>
  );
}

export function AssessmentSummaryBar({ assessment }: { assessment: Assessment }) {
  const { summary } = assessment;
  return (
    <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-white p-2.5 text-xs">
      <Stat label="Total" value={summary.totalQuestions} />
      <Stat label="Answered" value={summary.answeredQuestions} />
      <Stat label="Unanswered" value={summary.unansweredQuestions} />
      {summary.unmatchedAnswers > 0 && (
        <Stat
          label="Unmatched"
          value={summary.unmatchedAnswers}
          tone="amber"
        />
      )}
      {summary.needsReview > 0 && (
        <Stat label="Needs Review" value={summary.needsReview} tone="amber" />
      )}
      {summary.marksObtained != null && summary.maxMarks != null && (
        <Stat
          label="Marks"
          value={`${summary.marksObtained}/${summary.maxMarks}`}
        />
      )}
    </div>
  );
}

function UnmatchedAnswersSection({
  assessment,
  selectedQuestionId,
  onSelect,
}: {
  assessment: Assessment;
  selectedQuestionId: string | null;
  onSelect: (questionId: string) => void;
}) {
  const unmatchedMappings = assessment.mappings.filter(
    (m) => m.status === "unmatched_answer",
  );

  if (unmatchedMappings.length === 0) return null;

  return (
    <div className="mt-4 border-t border-border pt-4">
      <p className="mb-2 px-0.5 text-sm font-medium">
        <span className="text-amber-600">Unmatched Answers</span>{" "}
        <span className="text-muted-foreground">
          (could not be linked to a question)
        </span>
      </p>
      <div className="space-y-2">
        {unmatchedMappings.map((mapping) => {
          const region = assessment.answerRegions.find(
            (r) => r.id === mapping.answerIds[0],
          );
          const selected = selectedQuestionId === mapping.questionId;

          return (
            <button
              key={mapping.questionId}
              type="button"
              onClick={() => onSelect(mapping.questionId)}
              className={cn(
                "w-full rounded-xl border bg-white p-3.5 text-left transition-all",
                selected
                  ? "border-amber-500 shadow-sm ring-1 ring-amber-500/30"
                  : "border-border hover:border-amber-300",
              )}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 min-w-[28px] shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-semibold text-white">
                  ?
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-amber-700">
                    {region?.detectedQuestionRef
                      ? `Ref: ${region.detectedQuestionRef}`
                      : "No question reference detected"}
                    {region ? ` · Page ${region.page}` : ""}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-charcoal">
                    {region?.text || "Unknown answer content"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {mapping.reason}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string | number;
  tone?: "amber";
}) {
  return (
    <div
      className={cn(
        "rounded-lg px-2.5 py-1",
        tone === "amber" ? "bg-amber-50" : "bg-muted",
      )}
    >
      <span className="text-muted-foreground">{label}: </span>
      <span
        className={cn(
          "font-semibold",
          tone === "amber" ? "text-amber-800" : "text-charcoal",
        )}
      >
        {value}
      </span>
    </div>
  );
}
