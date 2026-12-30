import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"] as const;

const StudyPackSchema = z.object({
  summary: z.string(),
  detectedTopics: z.array(z.string()).default([]),
  flashcards: z.array(z.object({ front: z.string(), back: z.string(), tag: z.string().optional() })).default([]),
  quiz: z.array(z.object({
    id: z.union([z.string(), z.number()]).transform(String).optional(),
    question: z.string(),
    options: z.array(z.string()).min(2),
    answerIndex: z.coerce.number().int().min(0),
    explanation: z.string().optional(),
  })).default([]),
});

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes("503") || msg.includes("UNAVAILABLE") || msg.includes("429");
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: Array<string | { inlineData: { data: string; mimeType: string } }>
) {
  let lastError: unknown;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await ai.models.generateContent({
          model,
          contents,
          config: { responseMimeType: "application/json" },
        });
      } catch (err: unknown) {
        lastError = err;
        if (!isTransientError(err) || attempt === 2) break;
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });

    const formData = await req.formData();
    const file = formData.get("file");
    const notes = String(formData.get("notes") ?? "").trim();
    const focusTopic = String(formData.get("focusTopic") ?? "").trim();
    const difficulty = String(formData.get("difficulty") ?? "Medium").trim();

    if (!notes && !(file instanceof File)) {
      return NextResponse.json({ error: "Provide notes text or upload an image/PDF." }, { status: 400 });
    }

    const contents: Array<string | { inlineData: { data: string; mimeType: string } }> = [
      `Create a JSON study pack with keys: summary (string), detectedTopics (string[]), flashcards ({front, back, tag}[]), quiz ({id, question, options, answerIndex, explanation}[]). Difficulty: ${difficulty}.${focusTopic ? ` Focus topic: ${focusTopic}.` : ""}`,
    ];
    if (notes) contents.push(`Notes:\n${notes}`);
    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      contents.push({ inlineData: { data: buffer.toString("base64"), mimeType: file.type || "application/octet-stream" } });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await generateWithRetry(ai, contents);
    const cleaned = (response.text ?? "").replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/, "").trim();
    return NextResponse.json(StudyPackSchema.parse(JSON.parse(cleaned)));
  } catch (err: unknown) {
    if (isTransientError(err)) {
      return NextResponse.json({ error: "Quizzer Brain's model is busy right now—try again in a few seconds." }, { status: 503 });
    }
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to generate study pack." }, { status: 500 });
  }
}

