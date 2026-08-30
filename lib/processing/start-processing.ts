import type { Assessment, ProcessingStage } from "@/lib/types/assessment";

interface ProcessEvent {
  stage: ProcessingStage;
  message: string;
  assessment?: Assessment;
  error?: string;
}

export async function startProcessing(
  questionPaper: File,
  answerSheet: File,
  onUpdate: (event: ProcessEvent) => void,
): Promise<Assessment | null> {
  const formData = new FormData();
  formData.append("questionPaper", questionPaper);
  formData.append("answerSheet", answerSheet);

  const response = await fetch("/api/process", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      text || `Server error (${response.status}). Check GEMINI_API_KEY in .env.local`,
    );
  }

  if (!response.body) {
    throw new Error("No response stream from server.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let assessment: Assessment | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";

    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith("data:")) continue;

      const payload = JSON.parse(line.slice(5).trim()) as ProcessEvent;
      onUpdate(payload);

      if (payload.stage === "completed" && payload.assessment) {
        assessment = payload.assessment;
      }

      if (payload.stage === "failed") {
        throw new Error(payload.error ?? payload.message);
      }
    }
  }

  return assessment;
}
