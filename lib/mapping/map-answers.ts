import type {
  AnswerRegion,
  Question,
  QuestionAnswerMapping,
  MappingStatus,
} from "@/lib/types/assessment";

const REVIEW_CONFIDENCE_THRESHOLD = 0.65;
const MATCH_CONFIDENCE_THRESHOLD = 0.75;

function normalizeRef(ref: string): string {
  return ref
    .toLowerCase()
    .replace(/^q\.?\s*/i, "")
    .replace(/\s+/g, "")
    .replace(/[()]/g, "")
    .trim();
}

function questionNumberVariants(question: Question): string[] {
  const variants = new Set<string>();
  variants.add(normalizeRef(question.number));
  variants.add(normalizeRef(question.id.replace(/^q/, "")));

  if (question.parentNumber && question.part) {
    variants.add(normalizeRef(`${question.parentNumber}${question.part}`));
    variants.add(normalizeRef(`${question.parentNumber}(${question.part})`));
    variants.add(normalizeRef(`${question.parentNumber}.${question.part}`));
  }

  return [...variants];
}

function findQuestionByRef(
  ref: string | undefined,
  questions: Question[],
): Question | undefined {
  if (!ref) return undefined;
  const normalized = normalizeRef(ref);

  return questions.find((q) =>
    questionNumberVariants(q).some((v) => v === normalized),
  );
}

function tokenOverlap(a: string, b: string): number {
  const tokensA = new Set(
    a
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 3),
  );
  const tokensB = new Set(
    b
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 3),
  );

  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let overlap = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) overlap++;
  }

  return overlap / Math.max(tokensA.size, tokensB.size);
}

export function mapAnswersToQuestions(
  questions: Question[],
  answerRegions: AnswerRegion[],
): QuestionAnswerMapping[] {
  const sortedQuestions = [...questions].sort((a, b) => a.order - b.order);
  const assignedAnswers = new Set<string>();
  const mappings: QuestionAnswerMapping[] = [];

  for (const question of sortedQuestions) {
    const explicitMatches = answerRegions.filter((region) => {
      if (assignedAnswers.has(region.id)) return false;
      const matched = findQuestionByRef(region.detectedQuestionRef, [
        question,
      ]);
      return Boolean(matched);
    });

    if (explicitMatches.length > 0) {
      explicitMatches.forEach((r) => assignedAnswers.add(r.id));
      const avgConfidence =
        explicitMatches.reduce((sum, r) => sum + r.confidence, 0) /
        explicitMatches.length;

      const status: MappingStatus =
        avgConfidence >= MATCH_CONFIDENCE_THRESHOLD
          ? "matched"
          : "needs_review";

      mappings.push({
        questionId: question.id,
        answerIds: explicitMatches.map((r) => r.id),
        status,
        confidence: Math.min(0.98, avgConfidence + 0.1),
        reason: "Explicit question number detected in answer sheet",
      });
      continue;
    }

    mappings.push({
      questionId: question.id,
      answerIds: [],
      status: "unanswered",
      confidence: 1,
      reason: "No mapped answer region found",
    });
  }

  const unmatchedRegions = answerRegions.filter(
    (r) => !assignedAnswers.has(r.id),
  );

  for (const region of unmatchedRegions) {
    let bestQuestion: Question | undefined;
    let bestScore = 0;

    for (const question of sortedQuestions) {
      const semanticScore = tokenOverlap(region.text, question.text);
      if (semanticScore > bestScore) {
        bestScore = semanticScore;
        bestQuestion = question;
      }
    }

    if (bestQuestion && bestScore >= 0.25) {
      const existing = mappings.find((m) => m.questionId === bestQuestion!.id);
      if (existing && existing.status === "unanswered") {
        existing.answerIds = [region.id];
        existing.status =
          region.confidence >= REVIEW_CONFIDENCE_THRESHOLD
            ? "needs_review"
            : "needs_review";
        existing.confidence = Math.min(0.7, region.confidence * bestScore + 0.2);
        existing.reason =
          "Semantic similarity match — please verify mapping";
        assignedAnswers.add(region.id);
        continue;
      }
    }

    mappings.push({
      questionId: `unmatched-${region.id}`,
      answerIds: [region.id],
      status: "unmatched_answer",
      confidence: region.confidence,
      reason: region.detectedQuestionRef
        ? `Could not match reference "${region.detectedQuestionRef}" to any question`
        : "Answer region could not be mapped to a question",
    });
    assignedAnswers.add(region.id);
  }

  return mappings.filter(
    (m) =>
      sortedQuestions.some((q) => q.id === m.questionId) ||
      m.status === "unmatched_answer",
  );
}

export function computeAssessmentSummary(
  questions: Question[],
  mappings: QuestionAnswerMapping[],
) {
  const questionIds = new Set(questions.map((q) => q.id));
  const questionMappings = mappings.filter((m) =>
    questionIds.has(m.questionId),
  );

  const answeredQuestions = questionMappings.filter(
    (m) => m.status === "matched" || m.status === "needs_review",
  ).length;

  const unansweredQuestions = questionMappings.filter(
    (m) => m.status === "unanswered",
  ).length;

  const unmatchedAnswers = mappings.filter(
    (m) => m.status === "unmatched_answer",
  ).length;

  const needsReview = questionMappings.filter(
    (m) => m.status === "needs_review",
  ).length;

  return {
    totalQuestions: questions.length,
    answeredQuestions,
    unansweredQuestions,
    unmatchedAnswers,
    needsReview,
  };
}
