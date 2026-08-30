"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { ProcessingScreen } from "@/components/processing/processing-screen";
import { Button } from "@/components/ui/button";
import { useAssessment } from "@/lib/context/assessment-context";
import { startProcessing } from "@/lib/processing/start-processing";
import { setSessionItem } from "@/lib/utils/session-storage";
import {
  createFilePreviewUrl,
  persistUploadFiles,
} from "@/lib/utils/restore-upload-files";
import type { ProcessingStage } from "@/lib/types/assessment";

const DEFAULT_FAILED_MESSAGE = "Processing failed. Please try again.";

function getErrorFromSearchParams(
  searchParams: URLSearchParams,
  failed: boolean,
): string | undefined {
  if (!failed) return undefined;
  const raw = searchParams.get("error");
  if (!raw) return DEFAULT_FAILED_MESSAGE;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export default function ProcessingPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const failed = searchParams.get("failed") === "1";
  const failedError = getErrorFromSearchParams(searchParams, failed);
  const {
    questionPaper,
    answerSheet,
    setAssessment,
    setAnswerSheetUrl,
    setQuestionPaperUrl,
  } = useAssessment();
  const startedRef = useRef(false);

  const [stage, setStage] = useState<ProcessingStage>("uploading_files");
  const [message, setMessage] = useState("Uploading files");

  useEffect(() => {
    if (failed || startedRef.current) return;

    if (!questionPaper.file || !answerSheet.file) {
      router.replace("/exams/upload");
      return;
    }

    startedRef.current = true;

    void (async () => {
      try {
        await persistUploadFiles(questionPaper.file!, answerSheet.file!);

        const assessment = await startProcessing(
          questionPaper.file!,
          answerSheet.file!,
          (payload) => {
            setStage(payload.stage);
            setMessage(payload.message);
            setSessionItem(
              "vedaai-processing-stage",
              JSON.stringify({
                stage: payload.stage,
                message: payload.message,
                error: payload.error,
              }),
            );
          },
        );

        if (assessment) {
          setAssessment(assessment);
          setSessionItem("vedaai-assessment", JSON.stringify(assessment));

          // Always recreate preview URLs from the source files before review.
          setAnswerSheetUrl(createFilePreviewUrl(answerSheet.file!));
          setQuestionPaperUrl(createFilePreviewUrl(questionPaper.file!));

          router.push("/exams/review");
        }
      } catch (err) {
        const errMsg =
          err instanceof Error ? err.message : DEFAULT_FAILED_MESSAGE;
        router.replace(
          `/exams/processing?failed=1&error=${encodeURIComponent(errMsg)}`,
        );
      }
    })();
  }, [
    answerSheet.file,
    failed,
    questionPaper.file,
    router,
    setAssessment,
    setAnswerSheetUrl,
    setQuestionPaperUrl,
  ]);

  const displayStage: ProcessingStage = failed ? "failed" : stage;
  const displayMessage = failed ? failedError : message;
  const displayError = failed ? failedError : undefined;

  return (
    <AppShell headerTitle="Exams" backHref="/home">
      <ProcessingScreen
        stage={displayStage}
        message={displayMessage}
        error={displayError}
      />
      {displayError && (
        <div className="mt-4 flex justify-center">
          <Button asChild variant="outline">
            <Link href="/exams/upload">Back to Upload</Link>
          </Button>
        </div>
      )}
    </AppShell>
  );
}
