import type {
  GradingResult,
  Question,
  QuestionAnswerMapping,
  AnswerRegion,
} from "@/lib/types/assessment";
import { aiGradingResponseSchema } from "@/lib/schemas/ai-responses";
import {
  generateGeminiJson,
  parseJsonFromText,
} from "./client";

interface GradeInput {
  questions: Question[];
  answerRegions: AnswerRegion[];
  mappings: QuestionAnswerMapping[];
}

const GRADING_PROMPT = `You are an expert teacher grading student answers.

Given questions and mapped student answers, provide optional grading feedback.

Rules:
- Do NOT invent maximum marks. Only use maxMarks if explicitly provided on the question.
- For low-confidence mappings, use correctness "cannot_evaluate".
- Be fair and constructive in feedback.
- Label feedback as AI-generated assessment.
- If marks cannot be determined, omit marksAwarded.

Return JSON:
{
  "grading": [
    {
      "questionId": "q1",
      "maxMarks": 2,
      "marksAwarded": 2,
      "correctness": "correct",
      "feedback": "...",
      "strengths": ["..."],
      "improvements": ["..."]
    }
  ]
}`;

export async function gradeMappedAnswers(
  input: GradeInput,
): Promise<GradingResult[]> {
  const gradable = input.mappings.filter(
    (m) =>
      (m.status === "matched" || m.status === "needs_review") &&
      m.answerIds.length > 0 &&
      m.confidence >= 0.5 &&
      !m.questionId.startsWith("unmatched-"),
  );

  if (gradable.length === 0) return [];

  const payload = gradable.map((mapping) => {
    const question = input.questions.find((q) => q.id === mapping.questionId);
    const answers = mapping.answerIds
      .map((id) => input.answerRegions.find((r) => r.id === id))
      .filter(Boolean);

    return {
      questionId: mapping.questionId,
      questionNumber: question?.number,
      questionText: question?.text,
      maxMarks: question?.maxMarks,
      mappingConfidence: mapping.confidence,
      mappingStatus: mapping.status,
      studentAnswer: answers.map((a) => a!.text).join("\n"),
    };
  });

  try {
    const text = await generateGeminiJson({
      prompt: `${GRADING_PROMPT}\n\n${JSON.stringify({ items: payload }, null, 2)}`,
      timeoutMs: 120_000,
      label: "Grading",
    });
    const parsed = parseJsonFromText<unknown>(text);
    const validated = aiGradingResponseSchema.safeParse(parsed);

    if (!validated.success) {
      console.error("Grading validation failed:", validated.error.message);
      return [];
    }

    return validated.data.grading.map((g) => ({
      questionId: g.questionId,
      maxMarks: g.maxMarks,
      marksAwarded: g.marksAwarded,
      correctness: g.correctness,
      feedback: g.feedback,
      strengths: g.strengths ?? [],
      improvements: g.improvements ?? [],
    }));
  } catch (error) {
    console.error("Grading failed (non-fatal):", error);
    return [];
  }
}

export function computeGradingSummary(grading: GradingResult[]) {
  const withMarks = grading.filter(
    (g) =>
      typeof g.maxMarks === "number" &&
      g.maxMarks > 0 &&
      typeof g.marksAwarded === "number",
  );

  if (withMarks.length === 0) return {};

  const marksObtained = withMarks.reduce(
    (sum, g) => sum + (g.marksAwarded ?? 0),
    0,
  );
  const maxMarks = withMarks.reduce((sum, g) => sum + (g.maxMarks ?? 0), 0);

  return {
    marksObtained,
    maxMarks,
    percentage:
      maxMarks > 0 ? Math.round((marksObtained / maxMarks) * 100) : undefined,
  };
}
