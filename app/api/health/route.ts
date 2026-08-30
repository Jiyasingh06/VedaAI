import { NextResponse } from "next/server";
import { getGeminiKeyStatus } from "@/lib/gemini/client";

export async function GET() {
  const status = getGeminiKeyStatus();
  return NextResponse.json({
    ok: status.ok,
    geminiConfigured: status.ok,
    message: status.ok
      ? "API is ready"
      : status.reason,
  });
}
