"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { AssessmentSummaryBar, QuestionList } from "@/components/review/question-list";
import {
  AnswerSheetViewer,
  buildHighlightsForQuestion,
  resolveHighlightStatus,
} from "@/components/review/answer-sheet-viewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Assessment } from "@/lib/types/assessment";

interface ReviewScreenProps {
  assessment: Assessment;
  answerSheetUrl: string | null;
}

export function ReviewScreen({ assessment, answerSheetUrl }: ReviewScreenProps) {
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    assessment.questions[0]?.id ?? null,
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const first = assessment.questions[0]?.id;
    return first ? new Set([first]) : new Set();
  });

  const selectedMapping = useMemo(
    () =>
      assessment.mappings.find((m) => m.questionId === selectedQuestionId),
    [assessment.mappings, selectedQuestionId],
  );

  const selectedQuestion = useMemo(
    () => assessment.questions.find((q) => q.id === selectedQuestionId),
    [assessment.questions, selectedQuestionId],
  );

  const selectedGrading = useMemo(
    () => assessment.grading.find((g) => g.questionId === selectedQuestionId),
    [assessment.grading, selectedQuestionId],
  );

  const isUnmatched = selectedMapping?.status === "unmatched_answer";

  const highlights = useMemo(() => {
    if (!selectedMapping || selectedMapping.answerIds.length === 0) return [];
    const status = resolveHighlightStatus(selectedMapping, selectedGrading);
    return buildHighlightsForQuestion(
      assessment.answerRegions,
      selectedMapping.answerIds,
      status,
    );
  }, [
    assessment.answerRegions,
    selectedMapping,
    selectedGrading,
  ]);

  const targetPage = highlights[0]?.page ?? 1;

  const activeQuestionLabel = useMemo(() => {
    if (isUnmatched) {
      const region = assessment.answerRegions.find(
        (r) => r.id === selectedMapping?.answerIds[0],
      );
      return region?.detectedQuestionRef
        ? `? ${region.detectedQuestionRef}`
        : "Unmatched";
    }
    return selectedQuestion?.number;
  }, [
    isUnmatched,
    selectedMapping,
    assessment.answerRegions,
    selectedQuestion,
  ]);

  const highlightPages = useMemo(
    () => [...new Set(highlights.map((h) => h.page))].sort((a, b) => a - b),
    [highlights],
  );

  const handleSelect = (id: string) => {
    setSelectedQuestionId(id);
    setExpandedIds((prev) => new Set(prev).add(id));
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(assessment.questions.map((q) => q.id)));
  };

  const questionsPanel = (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-white p-4 shadow-sm">
      <div className="mb-3">
        <AssessmentSummaryBar assessment={assessment} />
      </div>
      <QuestionList
        assessment={assessment}
        selectedQuestionId={selectedQuestionId}
        onSelect={handleSelect}
        expandedIds={expandedIds}
        onToggleExpand={toggleExpand}
        onExpandAll={expandAll}
      />
    </div>
  );

  const viewerPanel = (
    <AnswerSheetViewer
      key={selectedQuestionId ?? "none"}
      fileUrl={answerSheetUrl}
      mimeType={assessment.answerSheet.mimeType}
      pageCount={assessment.answerSheet.pageCount}
      highlights={highlights}
      activeQuestionLabel={activeQuestionLabel}
      targetPage={targetPage}
      highlightPages={highlightPages}
      className="h-full min-h-[520px] lg:min-h-[calc(100vh-140px)]"
    />
  );

  return (
    <AppShell headerTitle="Exams" backHref="/exams/upload">
      <div className="lg:hidden">
        <Tabs defaultValue="questions" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="questions" className="flex-1">
              Questions
            </TabsTrigger>
            <TabsTrigger value="answer-sheet" className="flex-1">
              Answer Sheet
            </TabsTrigger>
          </TabsList>
          <TabsContent value="questions">{questionsPanel}</TabsContent>
          <TabsContent value="answer-sheet">{viewerPanel}</TabsContent>
        </Tabs>
      </div>

      <div className="hidden lg:grid lg:h-[calc(100vh-140px)] lg:grid-cols-12 lg:gap-4">
        <div className="col-span-5 overflow-hidden">
          {questionsPanel}
        </div>
        <div className="col-span-7 overflow-hidden">{viewerPanel}</div>
      </div>
    </AppShell>
  );
}
