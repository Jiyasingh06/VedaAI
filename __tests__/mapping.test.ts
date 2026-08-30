import { describe, expect, it } from "vitest";
import {
  mapAnswersToQuestions,
  computeAssessmentSummary,
} from "@/lib/mapping/map-answers";
import type { AnswerRegion, Question } from "@/lib/types/assessment";

const questions: Question[] = [
  { id: "q1", number: "1", text: "What is photosynthesis?", order: 1, maxMarks: 2 },
  { id: "q2", number: "2", text: "Define transpiration.", order: 2, maxMarks: 2 },
  { id: "q11a", number: "11(a)", parentNumber: "11", part: "a", text: "Part a", order: 3 },
  { id: "q11b", number: "11(b)", parentNumber: "11", part: "b", text: "Part b", order: 4 },
];

describe("mapAnswersToQuestions", () => {
  it("maps explicit question references including out-of-order answers", () => {
    const regions: AnswerRegion[] = [
      {
        id: "a1",
        page: 1,
        text: "Chloroplast",
        detectedQuestionRef: "2",
        bbox: { x: 0.1, y: 0.2, width: 0.5, height: 0.1 },
        confidence: 0.9,
        isAnswerContent: true,
      },
      {
        id: "a2",
        page: 1,
        text: "Sunlight to glucose",
        detectedQuestionRef: "1",
        bbox: { x: 0.1, y: 0.4, width: 0.5, height: 0.1 },
        confidence: 0.88,
        isAnswerContent: true,
      },
    ];

    const mappings = mapAnswersToQuestions(questions, regions);
    const q1 = mappings.find((m) => m.questionId === "q1");
    const q2 = mappings.find((m) => m.questionId === "q2");

    expect(q1?.status).toBe("matched");
    expect(q1?.answerIds).toContain("a2");
    expect(q2?.status).toBe("matched");
    expect(q2?.answerIds).toContain("a1");
  });

  it("handles sub-questions 11(a) and 11(b) separately", () => {
    const regions: AnswerRegion[] = [
      {
        id: "a11a",
        page: 2,
        text: "Answer for a",
        detectedQuestionRef: "11(a)",
        bbox: { x: 0.1, y: 0.1, width: 0.4, height: 0.1 },
        confidence: 0.85,
        isAnswerContent: true,
      },
      {
        id: "a11b",
        page: 2,
        text: "Answer for b",
        detectedQuestionRef: "11b",
        bbox: { x: 0.1, y: 0.3, width: 0.4, height: 0.1 },
        confidence: 0.87,
        isAnswerContent: true,
      },
    ];

    const mappings = mapAnswersToQuestions(questions, regions);
    expect(mappings.find((m) => m.questionId === "q11a")?.answerIds).toEqual(["a11a"]);
    expect(mappings.find((m) => m.questionId === "q11b")?.answerIds).toEqual(["a11b"]);
  });

  it("marks unanswered questions and unmatched answers", () => {
    const regions: AnswerRegion[] = [
      {
        id: "orphan",
        page: 1,
        text: "Unknown content",
        bbox: { x: 0.1, y: 0.5, width: 0.4, height: 0.1 },
        confidence: 0.4,
        isAnswerContent: true,
      },
    ];

    const mappings = mapAnswersToQuestions(questions, regions);
    expect(mappings.filter((m) => m.status === "unanswered").length).toBeGreaterThan(0);
    expect(mappings.some((m) => m.status === "unmatched_answer")).toBe(true);
  });

  it("supports multiple regions for one question (multi-page)", () => {
    const regions: AnswerRegion[] = [
      {
        id: "p1",
        page: 1,
        text: "Part one",
        detectedQuestionRef: "1",
        bbox: { x: 0.1, y: 0.2, width: 0.5, height: 0.1 },
        confidence: 0.9,
        isAnswerContent: true,
      },
      {
        id: "p2",
        page: 2,
        text: "Part two continued",
        detectedQuestionRef: "1",
        bbox: { x: 0.1, y: 0.1, width: 0.5, height: 0.1 },
        confidence: 0.88,
        continuesFromPreviousPage: true,
        isAnswerContent: true,
      },
    ];

    const mappings = mapAnswersToQuestions(questions.slice(0, 1), regions);
    const q1 = mappings.find((m) => m.questionId === "q1");
    expect(q1?.answerIds).toEqual(expect.arrayContaining(["p1", "p2"]));
  });
});

describe("computeAssessmentSummary", () => {
  it("calculates summary counts", () => {
    const mappings = mapAnswersToQuestions(questions, [
      {
        id: "a1",
        page: 1,
        text: "ans",
        detectedQuestionRef: "1",
        bbox: { x: 0, y: 0, width: 0.1, height: 0.1 },
        confidence: 0.9,
        isAnswerContent: true,
      },
    ]);

    const summary = computeAssessmentSummary(questions, mappings);
    expect(summary.totalQuestions).toBe(4);
    expect(summary.answeredQuestions).toBeGreaterThanOrEqual(1);
  });
});
