import type { AnswerRegion } from "@/lib/types/assessment";
import {
  aiAnswersResponseSchema,
  type AIAnswerRegion,
} from "@/lib/schemas/ai-responses";
import { clampBbox } from "@/lib/pdf/utils";
import {
  generateGeminiJson,
  parseJsonFromText,
} from "./client";

const ANSWER_EXTRACTION_PROMPT = `You are an expert at reading handwritten student answer sheets.

Analyze every page of the handwritten answer sheet.

For each distinct answer region, extract:
- page: 1-based page number
- text: transcribed handwritten text (best effort, empty string if illegible)
- detectedQuestionRef: if the student wrote a question number/reference (e.g. "Q2", "11(b)", "5"), capture it normalized
- bbox: normalized bounding box relative to the FULL page (x, y, width, height) each between 0 and 1
- confidence: 0 to 1 transcription/detection confidence
- continuesFromPreviousPage: true if this region continues an answer from the previous page
- isAnswerContent: true if this is actual answer content (not blank margins or unrelated scribbles)

Rules:
- Bounding boxes MUST be normalized 0-1 relative to original page dimensions.
- Do NOT use pixel coordinates.
- Preserve document order via page number and vertical position.
- Students may answer out of order — do not reorder by question number.
- Include ALL readable answer regions even if question reference is unclear.
- Multiple regions on one page are allowed.
- Multi-page answers should have separate regions per page with continuesFromPreviousPage where applicable.
- Do not discard content that cannot be mapped.

Return JSON only:
{
  "answerRegions": [
    {
      "id": "answer-001",
      "page": 1,
      "text": "handwritten answer text",
      "detectedQuestionRef": "2",
      "bbox": { "x": 0.1, "y": 0.25, "width": 0.7, "height": 0.15 },
      "confidence": 0.92,
      "continuesFromPreviousPage": false,
      "isAnswerContent": true
    }
  ]
}`;

function normalizeAnswerRegions(raw: AIAnswerRegion[]): AnswerRegion[] {
  return raw
    .filter((r) => r.isAnswerContent !== false)
    .map((region, index) => ({
      id: region.id ?? `answer-${String(index + 1).padStart(3, "0")}`,
      page: region.page,
      text: region.text.trim(),
      detectedQuestionRef: region.detectedQuestionRef?.trim(),
      bbox: clampBbox(region.bbox),
      confidence: region.confidence,
      continuesFromPreviousPage: region.continuesFromPreviousPage ?? false,
      isAnswerContent: region.isAnswerContent ?? true,
    }))
    .sort((a, b) => {
      if (a.page !== b.page) return a.page - b.page;
      return a.bbox.y - b.bbox.y;
    });
}

function repairAnswersPayload(data: unknown): unknown {
  if (!data || typeof data !== "object") return data;
  const obj = data as Record<string, unknown>;

  if (Array.isArray(obj.answerRegions)) {
    obj.answerRegions = (obj.answerRegions as Record<string, unknown>[]).map(
      (r, i) => ({
        ...r,
        id: r.id ?? `answer-${String(i + 1).padStart(3, "0")}`,
        page: typeof r.page === "number" ? r.page : 1,
        confidence:
          typeof r.confidence === "number"
            ? Math.min(1, Math.max(0, r.confidence))
            : 0.5,
        bbox:
          r.bbox && typeof r.bbox === "object"
            ? r.bbox
            : { x: 0.05, y: 0.05, width: 0.9, height: 0.1 },
      }),
    );
  }

  return obj;
}

export async function extractAnswersFromSheet(
  buffer: Buffer,
  mimeType: string,
): Promise<AnswerRegion[]> {
  const text = await generateGeminiJson({
    prompt: ANSWER_EXTRACTION_PROMPT,
    buffer,
    mimeType,
    timeoutMs: 180_000,
    label: "Answer extraction",
  });
  let parsed: unknown;

  try {
    parsed = parseJsonFromText<unknown>(text);
  } catch {
    throw new Error("Failed to parse answer extraction response as JSON.");
  }

  let validated = aiAnswersResponseSchema.safeParse(parsed);
  if (!validated.success) {
    parsed = repairAnswersPayload(parsed);
    validated = aiAnswersResponseSchema.safeParse(parsed);
  }

  if (!validated.success) {
    throw new Error(
      `Invalid answer extraction format: ${validated.error.message}`,
    );
  }

  return normalizeAnswerRegions(validated.data.answerRegions);
}
