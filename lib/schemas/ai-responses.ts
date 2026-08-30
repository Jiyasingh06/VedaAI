import { z } from "zod";

const boundingBoxSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().min(0).max(1),
  height: z.number().min(0).max(1),
});

export const aiQuestionSchema = z.object({
  id: z.string().optional(),
  number: z.string(),
  parentNumber: z.string().optional(),
  part: z.string().optional(),
  text: z.string(),
  order: z.number().int().positive(),
  maxMarks: z.number().optional(),
});

export const aiQuestionsResponseSchema = z.object({
  questions: z.array(aiQuestionSchema).min(1),
});

export const aiAnswerRegionSchema = z.object({
  id: z.string().optional(),
  page: z.number().int().positive(),
  text: z.string(),
  detectedQuestionRef: z.string().optional(),
  bbox: boundingBoxSchema,
  confidence: z.number().min(0).max(1),
  continuesFromPreviousPage: z.boolean().optional(),
  isAnswerContent: z.boolean().optional().default(true),
});

export const aiAnswersResponseSchema = z.object({
  answerRegions: z.array(aiAnswerRegionSchema),
});

export const aiMappingSchema = z.object({
  questionId: z.string(),
  answerIds: z.array(z.string()),
  status: z.enum(["matched", "unanswered", "unmatched_answer", "needs_review"]),
  confidence: z.number().min(0).max(1),
  reason: z.string(),
});

export const aiMappingsResponseSchema = z.object({
  mappings: z.array(aiMappingSchema),
});

export const aiGradingSchema = z.object({
  questionId: z.string(),
  maxMarks: z.number().optional(),
  marksAwarded: z.number().optional(),
  correctness: z.enum([
    "correct",
    "mostly_correct",
    "partially_correct",
    "incorrect",
    "cannot_evaluate",
  ]),
  feedback: z.string(),
  strengths: z.array(z.string()).default([]),
  improvements: z.array(z.string()).default([]),
});

export const aiGradingResponseSchema = z.object({
  grading: z.array(aiGradingSchema),
});

export type AIQuestion = z.infer<typeof aiQuestionSchema>;
export type AIAnswerRegion = z.infer<typeof aiAnswerRegionSchema>;
export type AIMapping = z.infer<typeof aiMappingSchema>;
export type AIGrading = z.infer<typeof aiGradingSchema>;
