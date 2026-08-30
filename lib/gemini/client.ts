import { GoogleGenAI } from "@google/genai";

const DEFAULT_MODEL =
  process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add it to your .env.local file.",
    );
  }
  return apiKey;
}

/** Supports legacy Standard keys (AIza) and new Auth keys (AQ.) from AI Studio */
export function isValidGeminiApiKeyFormat(apiKey: string): boolean {
  return apiKey.startsWith("AIza") || apiKey.startsWith("AQ.");
}

export function getGeminiKeyStatus():
  | { ok: true }
  | { ok: false; reason: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY missing. Create one at https://aistudio.google.com/apikey and add it to .env.local",
    };
  }
  if (!isValidGeminiApiKeyFormat(apiKey)) {
    return {
      ok: false,
      reason:
        "GEMINI_API_KEY looks invalid. Use a key from Google AI Studio (starts with AIza or AQ.).",
    };
  }
  return { ok: true };
}

export function getGeminiClient() {
  const keyStatus = getGeminiKeyStatus();
  if (!keyStatus.ok) {
    throw new Error(keyStatus.reason);
  }
  return new GoogleGenAI({ apiKey: getApiKey() });
}

export function isGeminiConfigured(): boolean {
  return getGeminiKeyStatus().ok;
}

export async function fileToGenerativePart(
  buffer: Buffer,
  mimeType: string,
) {
  return {
    inlineData: {
      data: buffer.toString("base64"),
      mimeType,
    },
  };
}

export async function generateGeminiJson(options: {
  prompt: string;
  buffer?: Buffer;
  mimeType?: string;
  model?: string;
  timeoutMs?: number;
  label: string;
}): Promise<string> {
  const ai = getGeminiClient();
  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [{ text: options.prompt }];

  if (options.buffer && options.mimeType) {
    parts.push(await fileToGenerativePart(options.buffer, options.mimeType));
  }

  const response = await withTimeout(
    ai.models.generateContent({
      model: options.model ?? DEFAULT_MODEL,
      contents: [{ role: "user", parts }],
      config: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    }),
    options.timeoutMs ?? 120_000,
    options.label,
  );

  const text = response.text;
  if (!text) {
    throw new Error(`${options.label} returned an empty response.`);
  }
  return text;
}

export function parseJsonFromText<T>(text: string): T {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonText = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(jsonText) as T;
}

export async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  label: string,
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`${label} timed out after ${ms}ms`)),
      ms,
    );
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timeoutId!);
  }
}
