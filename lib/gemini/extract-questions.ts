import type { Question } from "@/lib/types/assessment";
import {
  aiQuestionsResponseSchema,
  type AIQuestion,
} from "@/lib/schemas/ai-responses";
import {
  generateGeminiJson,
  parseJsonFromText,
} from "./client";

const QUESTION_EXTRACTION_PROMPT = `You are an expert at reading exam question papers.

Extract EVERY question from the provided question paper document.

Rules:
- Preserve original printed numbering exactly (e.g. "1", "2", "11(a)", "11(b)").
- Preserve printed order using the "order" field starting at 1.
- Preserve full question text. Do not summarize.
- Do NOT invent questions that are not in the document.
- Do NOT skip any question.
- Do NOT treat page numbers as questions.
- Do NOT treat marks notations like "(5)" or "[10 marks]" as question numbers.
- Do NOT merge separate questions into one.
- Detect labelled sub-parts: "11(a)" and "11(b)" MUST be two separate questions with parentNumber "11" and part "a" or "b".
- If max marks are explicitly printed for a question, include maxMarks as a number.
- Generate stable ids like "q1", "q11a", "q11b" based on question number.

Return JSON only in this shape:
{
  "questions": [
    {
      "id": "q1",
      "number": "1",
      "text": "full question text",
      "order": 1,
      "maxMarks": 2
    },
    {
      "id": "q11a",
      "number": "11(a)",
      "parentNumber": "11",
      "part": "a",
      "text": "sub-part text",
      "order": 12
    }
  ]
}`;

function slugifyQuestionNumber(number: string): string {
  return number
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/\s+/g, "")
    .replace(/\./g, "");
}

function normalizeQuestions(raw: AIQuestion[]): Question[] {
  const seen = new Set<string>();
  const normalized: Question[] = [];

  for (const q of raw) {
    const id = q.id ?? `q${slugifyQuestionNumber(q.number)}`;
    if (seen.has(id)) continue;
    seen.add(id);

    normalized.push({
      id,
      number: q.number.trim(),
      parentNumber: q.parentNumber?.trim(),
      part: q.part?.trim(),
      text: q.text.trim(),
      order: q.order,
      maxMarks: q.maxMarks,
    });
  }

  return normalized.sort((a, b) => a.order - b.order);
}

function repairQuestionsPayload(data: unknown): unknown {
  if (!data || typeof data !== "object") return data;
  const obj = data as Record<string, unknown>;

  if (Array.isArray(obj.questions)) {
    obj.questions = (obj.questions as Record<string, unknown>[]).map((q, i) => ({
      ...q,
      order: typeof q.order === "number" ? q.order : i + 1,
      text: typeof q.text === "string" ? q.text : String(q.text ?? ""),
      number: typeof q.number === "string" ? q.number : String(q.number ?? i + 1),
    }));
  }

  return obj;
}

export async function extractQuestionsFromPaper(
  buffer: Buffer,
  mimeType: string,
): Promise<Question[]> {
  const text = await generateGeminiJson({
    prompt: QUESTION_EXTRACTION_PROMPT,
    buffer,
    mimeType,
    timeoutMs: 120_000,
    label: "Question extraction",
  });
  let parsed: unknown;

  try {
    parsed = parseJsonFromText<unknown>(text);
  } catch {
    throw new Error("Failed to parse question extraction response as JSON.");
  }

  let validated = aiQuestionsResponseSchema.safeParse(parsed);
  if (!validated.success) {
    parsed = repairQuestionsPayload(parsed);
    validated = aiQuestionsResponseSchema.safeParse(parsed);
  }

  if (!validated.success) {
    throw new Error(
      `Invalid question extraction format: ${validated.error.message}`,
    );
  }

  const questions = normalizeQuestions(validated.data.questions);
  if (questions.length === 0) {
    throw new Error("No questions were detected in the question paper.");
  }

  return questions;
}
