import { describe, expect, it } from "vitest";
import {
  aiQuestionsResponseSchema,
  aiAnswersResponseSchema,
} from "@/lib/schemas/ai-responses";

describe("AI response schemas", () => {
  it("validates well-formed question extraction", () => {
    const result = aiQuestionsResponseSchema.safeParse({
      questions: [
        { number: "1", text: "Question one", order: 1 },
        {
          number: "11(a)",
          parentNumber: "11",
          part: "a",
          text: "Sub question",
          order: 2,
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects malformed question extraction", () => {
    const result = aiQuestionsResponseSchema.safeParse({
      questions: [{ text: "missing number and order" }],
    });
    expect(result.success).toBe(false);
  });

  it("validates answer regions with normalized bbox", () => {
    const result = aiAnswersResponseSchema.safeParse({
      answerRegions: [
        {
          page: 1,
          text: "handwritten",
          bbox: { x: 0.1, y: 0.2, width: 0.5, height: 0.1 },
          confidence: 0.9,
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects bbox outside 0-1 range", () => {
    const result = aiAnswersResponseSchema.safeParse({
      answerRegions: [
        {
          page: 1,
          text: "bad bbox",
          bbox: { x: 0, y: 0, width: 1.5, height: 0.1 },
          confidence: 0.5,
        },
      ],
    });
    expect(result.success).toBe(false);
  });
});
