"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { UploadScreen } from "@/components/upload/upload-screen";
import { useAssessment } from "@/lib/context/assessment-context";
import { removeSessionItem } from "@/lib/utils/session-storage";

export default function UploadPage() {
  const router = useRouter();
  const {
    questionPaper,
    answerSheet,
    setQuestionPaper,
    setAnswerSheet,
    setQuestionPaperUrl,
    setAnswerSheetUrl,
  } = useAssessment();

  const handleStartMapping = useCallback(() => {
    if (questionPaper.status !== "ready" || answerSheet.status !== "ready") {
      return;
    }
    if (!questionPaper.file || !answerSheet.file) {
      return;
    }

    removeSessionItem("vedaai-processing-error");
    removeSessionItem("vedaai-processing-stage");
    removeSessionItem("vedaai-assessment");
    router.push("/exams/processing");
  }, [answerSheet, questionPaper, router]);

  return (
    <AppShell headerTitle="Exams" backHref="/home">
      <UploadScreen
        questionPaper={questionPaper}
        answerSheet={answerSheet}
        onQuestionPaperChange={setQuestionPaper}
        onAnswerSheetChange={setAnswerSheet}
        onQuestionPaperUrl={setQuestionPaperUrl}
        onAnswerSheetUrl={setAnswerSheetUrl}
        onStartMapping={handleStartMapping}
      />
    </AppShell>
  );
}
