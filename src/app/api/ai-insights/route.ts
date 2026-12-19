import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import {
  GeminiConfigurationError,
  generatePerformanceInsights,
} from "@/lib/ai/gemini";
import { aiInsightsRequestSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "manager") {
      return NextResponse.json(
        { error: "Forbidden: Only managers can generate AI insights." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = aiInsightsRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Invalid review inputs for AI insight generation.",
        },
        { status: 400 }
      );
    }

    const insights = await generatePerformanceInsights(parsed.data);
    return NextResponse.json({ insights });
  } catch (err) {
    if (err instanceof GeminiConfigurationError) {
      return NextResponse.json(
        {
          error:
            "Gemini API key is not configured. You can still submit this review without AI insights.",
        },
        { status: 503 }
      );
    }

    console.error("Gemini AI insights error:", err);
    return NextResponse.json(
      {
        error:
          "AI insights are temporarily unavailable. You can retry or submit the review without AI insights.",
      },
      { status: 502 }
    );
  }
}
