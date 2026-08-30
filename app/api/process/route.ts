import { NextRequest } from "next/server";
import { runAssessmentPipeline } from "@/lib/processing/pipeline";
import type { ProcessingStageUpdate } from "@/lib/types/assessment";

export const runtime = "nodejs";
export const maxDuration = 300;

function encodeSse(data: ProcessingStageUpdate | { assessment: unknown; stage: string; message: string } | { error: string; stage: string; message: string }) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const questionPaper = formData.get("questionPaper");
  const answerSheet = formData.get("answerSheet");

  if (!(questionPaper instanceof File) || !(answerSheet instanceof File)) {
    return new Response(
      JSON.stringify({ error: "Both question paper and answer sheet are required." }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      const send = (payload: Parameters<typeof encodeSse>[0]) => {
        controller.enqueue(encoder.encode(encodeSse(payload)));
      };

      try {
        const assessment = await runAssessmentPipeline(
          questionPaper,
          answerSheet,
          (update) => send(update),
        );

        send({
          stage: "completed",
          message: "Assessment ready",
          assessment,
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Processing failed";
        send({
          stage: "failed",
          message,
          error: message,
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
