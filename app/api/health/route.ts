import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const hasKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({
    ok: true,
    geminiKeyConfigured: hasKey,
  });
}
