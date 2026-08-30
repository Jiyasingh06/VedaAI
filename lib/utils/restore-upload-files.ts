import {
  getUploadFile,
  storeUploadFile,
  UPLOAD_KEYS,
} from "@/lib/utils/file-store";

export async function persistUploadFiles(
  questionPaper: File,
  answerSheet: File,
): Promise<void> {
  await Promise.all([
    storeUploadFile(UPLOAD_KEYS.questionPaper, questionPaper),
    storeUploadFile(UPLOAD_KEYS.answerSheet, answerSheet),
  ]);
}

export async function resolveAnswerSheetFile(
  contextFile: File | null,
): Promise<File | null> {
  if (contextFile) return contextFile;
  return getUploadFile(UPLOAD_KEYS.answerSheet);
}

export async function resolveQuestionPaperFile(
  contextFile: File | null,
): Promise<File | null> {
  if (contextFile) return contextFile;
  return getUploadFile(UPLOAD_KEYS.questionPaper);
}

export function createFilePreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}
