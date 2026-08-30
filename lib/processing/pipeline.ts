import type {
  Assessment,
  ProcessingStageUpdate,
} from "@/lib/types/assessment";
import { getDocumentPageCount } from "@/lib/pdf/utils";
import { validateUploadFile } from "@/lib/validation/files";
import { extractQuestionsFromPaper } from "@/lib/gemini/extract-questions";
import { extractAnswersFromSheet } from "@/lib/gemini/extract-answers";
import {
  mapAnswersToQuestions,
  computeAssessmentSummary,
} from "@/lib/mapping/map-answers";
import {
  gradeMappedAnswers,
  computeGradingSummary,
} from "@/lib/gemini/grade-answers";
import { getGeminiKeyStatus } from "@/lib/gemini/client";

export type StageCallback = (update: ProcessingStageUpdate) => void;

function emit(cb: StageCallback | undefined, stage: ProcessingStageUpdate) {
  cb?.(stage);
}

export async function runAssessmentPipeline(
  questionPaperFile: File,
  answerSheetFile: File,
  onStage?: StageCallback,
): Promise<Assessment> {
  const keyStatus = getGeminiKeyStatus();
  if (!keyStatus.ok) {
    throw new Error(keyStatus.reason);
  }

  const qpError = validateUploadFile(questionPaperFile);
  const asError = validateUploadFile(answerSheetFile);
  if (qpError) throw new Error(`Question paper: ${qpError}`);
  if (asError) throw new Error(`Answer sheet: ${asError}`);

  emit(onStage, {
    stage: "uploading_files",
    message: "Uploading files",
  });

  const [qpBuffer, asBuffer] = await Promise.all([
    Buffer.from(await questionPaperFile.arrayBuffer()),
    Buffer.from(await answerSheetFile.arrayBuffer()),
  ]);

  emit(onStage, {
    stage: "reading_question_paper",
    message: "Reading question paper",
  });

  const [qpPageCount, asPageCount] = await Promise.all([
    getDocumentPageCount(questionPaperFile),
    getDocumentPageCount(answerSheetFile),
  ]);

  emit(onStage, {
    stage: "extracting_questions",
    message: "Extracting questions",
  });

  const questions = await extractQuestionsFromPaper(
    qpBuffer,
    questionPaperFile.type || "application/pdf",
  );

  emit(onStage, {
    stage: "reading_answer_sheet",
    message: "Reading answer sheet",
  });

  emit(onStage, {
    stage: "detecting_answer_regions",
    message: "Detecting answer regions",
  });

  const answerRegions = await extractAnswersFromSheet(
    asBuffer,
    answerSheetFile.type || "application/pdf",
  );

  emit(onStage, {
    stage: "mapping_answers",
    message: "Mapping answers to questions",
  });

  const mappings = mapAnswersToQuestions(questions, answerRegions);
  const summaryBase = computeAssessmentSummary(questions, mappings);

  emit(onStage, {
    stage: "generating_grading_insights",
    message: "Generating grading insights",
  });

  const grading = await gradeMappedAnswers({
    questions,
    answerRegions,
    mappings,
  });

  const gradingSummary = computeGradingSummary(grading);

  emit(onStage, {
    stage: "finalizing",
    message: "Finalizing assessment",
  });

  const assessment: Assessment = {
    id: crypto.randomUUID(),
    questionPaper: {
      filename: questionPaperFile.name,
      mimeType: questionPaperFile.type || "application/pdf",
      size: questionPaperFile.size,
      pageCount: qpPageCount,
    },
    answerSheet: {
      filename: answerSheetFile.name,
      mimeType: answerSheetFile.type || "application/pdf",
      size: answerSheetFile.size,
      pageCount: asPageCount,
    },
    questions,
    answerRegions,
    mappings,
    grading,
    processingState: {
      stage: "completed",
      message: "Assessment ready",
    },
    summary: {
      ...summaryBase,
      ...gradingSummary,
    },
    createdAt: new Date().toISOString(),
  };

  emit(onStage, {
    stage: "completed",
    message: "Assessment ready",
  });

  return assessment;
}
