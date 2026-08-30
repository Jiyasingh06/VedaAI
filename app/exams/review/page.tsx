"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { ReviewScreen } from "@/components/review/review-screen";
import { Button } from "@/components/ui/button";
import { useAssessment } from "@/lib/context/assessment-context";
import { getSessionItem } from "@/lib/utils/session-storage";
import {
  createFilePreviewUrl,
  resolveAnswerSheetFile,
} from "@/lib/utils/restore-upload-files";
import type { Assessment } from "@/lib/types/assessment";

export default function ReviewPage() {
  const {
    assessment,
    setAssessment,
    answerSheet,
    answerSheetUrl,
    setAnswerSheetUrl,
    setAnswerSheet,
    setQuestionPaper,
    questionPaperUrl,
    setQuestionPaperUrl,
    questionPaper,
  } = useAssessment();

  const [sheetLoading, setSheetLoading] = useState(false);
  const [sheetLoadFailed, setSheetLoadFailed] = useState(false);

  useEffect(() => {
    if (assessment) return;
    const raw = getSessionItem("vedaai-assessment");
    if (raw) {
      try {
        setAssessment(JSON.parse(raw) as Assessment);
      } catch {
        /* ignore */
      }
    }
  }, [assessment, setAssessment]);

  useEffect(() => {
    if (answerSheetUrl) {
      setSheetLoading(false);
      setSheetLoadFailed(false);
      return;
    }

    let cancelled = false;
    setSheetLoading(true);
    setSheetLoadFailed(false);

    void (async () => {
      const file = await resolveAnswerSheetFile(answerSheet.file);
      if (cancelled) return;

      if (file) {
        setAnswerSheetUrl(createFilePreviewUrl(file));
        setAnswerSheet({ file, status: "ready" });
        setSheetLoading(false);
        return;
      }

      setSheetLoading(false);
      setSheetLoadFailed(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    answerSheet.file,
    answerSheetUrl,
    setAnswerSheet,
    setAnswerSheetUrl,
  ]);

  useEffect(() => {
    if (questionPaperUrl) return;

    void (async () => {
      const { resolveQuestionPaperFile } = await import(
        "@/lib/utils/restore-upload-files"
      );
      const file = await resolveQuestionPaperFile(questionPaper.file);
      if (!file) return;
      setQuestionPaperUrl(createFilePreviewUrl(file));
      setQuestionPaper({ file, status: "ready" });
    })();
  }, [
    questionPaper.file,
    questionPaperUrl,
    setQuestionPaper,
    setQuestionPaperUrl,
  ]);

  if (!assessment) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface p-6 text-center">
        <p className="text-lg font-semibold text-charcoal">
          No assessment data found
        </p>
        <p className="max-w-md text-sm text-muted-foreground">
          Upload a question paper and answer sheet to start mapping.
        </p>
        <Button asChild>
          <Link href="/exams/upload">Go to Upload</Link>
        </Button>
      </div>
    );
  }

  if (sheetLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface p-6">
        <Loader2 className="h-8 w-8 animate-spin text-coral" />
        <p className="text-sm text-muted-foreground">Loading answer sheet...</p>
      </div>
    );
  }

  if (sheetLoadFailed && !answerSheetUrl) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface p-6 text-center">
        <p className="text-lg font-semibold text-charcoal">
          Answer sheet file not found
        </p>
        <p className="max-w-md text-sm text-muted-foreground">
          Your assessment results are saved, but the answer sheet file is no
          longer available in this browser. Please upload the files again to
          view highlights on the answer sheet.
        </p>
        <Button asChild>
          <Link href="/exams/upload">Re-upload Files</Link>
        </Button>
      </div>
    );
  }

  return (
    <ReviewScreen assessment={assessment} answerSheetUrl={answerSheetUrl} />
  );
}
