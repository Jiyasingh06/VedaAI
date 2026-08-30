"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Assessment } from "@/lib/types/assessment";
import type { UploadFileState } from "@/lib/types/assessment";

interface AssessmentContextValue {
  questionPaper: UploadFileState;
  answerSheet: UploadFileState;
  setQuestionPaper: (state: UploadFileState) => void;
  setAnswerSheet: (state: UploadFileState) => void;
  assessment: Assessment | null;
  setAssessment: (assessment: Assessment | null) => void;
  questionPaperUrl: string | null;
  answerSheetUrl: string | null;
  setQuestionPaperUrl: (url: string | null) => void;
  setAnswerSheetUrl: (url: string | null) => void;
  reset: () => void;
}

const emptyUpload: UploadFileState = { file: null, status: "empty" };

const AssessmentContext = createContext<AssessmentContextValue | null>(null);

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [questionPaper, setQuestionPaper] = useState<UploadFileState>(emptyUpload);
  const [answerSheet, setAnswerSheet] = useState<UploadFileState>(emptyUpload);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [questionPaperUrl, setQuestionPaperUrl] = useState<string | null>(null);
  const [answerSheetUrl, setAnswerSheetUrl] = useState<string | null>(null);

  const reset = useCallback(() => {
    setQuestionPaper(emptyUpload);
    setAnswerSheet(emptyUpload);
    setAssessment(null);
    if (questionPaperUrl) URL.revokeObjectURL(questionPaperUrl);
    if (answerSheetUrl) URL.revokeObjectURL(answerSheetUrl);
    setQuestionPaperUrl(null);
    setAnswerSheetUrl(null);
  }, [questionPaperUrl, answerSheetUrl]);

  const value = useMemo(
    () => ({
      questionPaper,
      answerSheet,
      setQuestionPaper,
      setAnswerSheet,
      assessment,
      setAssessment,
      questionPaperUrl,
      answerSheetUrl,
      setQuestionPaperUrl,
      setAnswerSheetUrl,
      reset,
    }),
    [
      questionPaper,
      answerSheet,
      assessment,
      questionPaperUrl,
      answerSheetUrl,
      reset,
    ],
  );

  return (
    <AssessmentContext.Provider value={value}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const ctx = useContext(AssessmentContext);
  if (!ctx) {
    throw new Error("useAssessment must be used within AssessmentProvider");
  }
  return ctx;
}
