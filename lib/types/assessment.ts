export type ProcessingStage =
  | "uploading_files"
  | "reading_question_paper"
  | "extracting_questions"
  | "reading_answer_sheet"
  | "detecting_answer_regions"
  | "mapping_answers"
  | "generating_grading_insights"
  | "finalizing"
  | "completed"
  | "failed";

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Question {
  id: string;
  number: string;
  parentNumber?: string;
  part?: string;
  text: string;
  order: number;
  maxMarks?: number;
}

export interface AnswerRegion {
  id: string;
  page: number;
  text: string;
  detectedQuestionRef?: string;
  bbox: BoundingBox;
  confidence: number;
  continuesFromPreviousPage?: boolean;
  isAnswerContent: boolean;
}

export type MappingStatus =
  | "matched"
  | "unanswered"
  | "unmatched_answer"
  | "needs_review";

export interface QuestionAnswerMapping {
  questionId: string;
  answerIds: string[];
  status: MappingStatus;
  confidence: number;
  reason: string;
}

export type Correctness =
  | "correct"
  | "mostly_correct"
  | "partially_correct"
  | "incorrect"
  | "cannot_evaluate";

export interface GradingResult {
  questionId: string;
  maxMarks?: number;
  marksAwarded?: number;
  correctness: Correctness;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface UploadedDocument {
  filename: string;
  mimeType: string;
  size: number;
  pageCount: number;
}

export interface ProcessingState {
  stage: ProcessingStage;
  message: string;
  error?: string;
}

export interface AssessmentSummary {
  totalQuestions: number;
  answeredQuestions: number;
  unansweredQuestions: number;
  unmatchedAnswers: number;
  needsReview: number;
  marksObtained?: number;
  maxMarks?: number;
  percentage?: number;
}

export interface Assessment {
  id: string;
  questionPaper: UploadedDocument;
  answerSheet: UploadedDocument;
  questions: Question[];
  answerRegions: AnswerRegion[];
  mappings: QuestionAnswerMapping[];
  grading: GradingResult[];
  processingState: ProcessingState;
  summary: AssessmentSummary;
  createdAt: string;
}

export interface ProcessingStageUpdate {
  stage: ProcessingStage;
  message: string;
}

export type UploadFileStatus =
  | "empty"
  | "selected"
  | "validating"
  | "ready"
  | "error";

export interface UploadFileState {
  file: File | null;
  status: UploadFileStatus;
  error?: string;
  pageCount?: number;
}
