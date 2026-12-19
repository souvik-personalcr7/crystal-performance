import "server-only";
import { GoogleGenAI, Type } from "@google/genai";
import {
  aiInsightsResponseSchema,
  type AIInsightsRequestInput,
} from "@/lib/validations/schemas";
import { formatReviewMonth, RATING_LABELS } from "@/lib/utils";
import type { AIInsights } from "@/types";

export class GeminiConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiConfigurationError";
  }
}

export async function generatePerformanceInsights(
  input: AIInsightsRequestInput
): Promise<AIInsights> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes("your-gemini-api-key")) {
    throw new GeminiConfigurationError(
      "GEMINI_API_KEY is not configured on the server."
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const monthLabel = formatReviewMonth(input.review_month, "MMMM yyyy");
  const average = (
    (input.output_quality + input.attendance + input.teamwork) /
    3
  ).toFixed(2);

  const systemInstruction = [
    "You are an HR Performance Assistant for Crystal Group.",
    "Your task is to synthesize a structured, constructive, professional monthly performance insight strictly from the provided scores and manager feedback.",
    "STRICT RULES:",
    "1. Use ONLY the supplied scores, review month, employee name, and manager feedback.",
    "2. Do NOT invent achievements, projects, metrics, or facts not supported by the input.",
    "3. Do NOT generate harsh, speculative, or unsupported employee judgments.",
    "4. Keep all recommendations actionable, specific, and professional.",
    "5. Return valid JSON matching the exact schema.",
  ].join("\n");

  const prompt = [
    `Employee Name: ${input.employee_name}`,
    `Review Month: ${monthLabel}`,
    `Output Quality Score: ${input.output_quality}/5 (${RATING_LABELS[input.output_quality]})`,
    `Attendance Score: ${input.attendance}/5 (${RATING_LABELS[input.attendance]})`,
    `Teamwork Score: ${input.teamwork}/5 (${RATING_LABELS[input.teamwork]})`,
    `Calculated Average Score: ${average}/5.00`,
    `Manager Feedback: "${input.manager_comment}"`,
    "",
    "Generate:",
    "- summary: 1-2 concise sentences summarizing overall performance based strictly on the scores and feedback.",
    "- strengths: 1 to 4 concise bullet points reflecting strong dimensions or positive points in the feedback.",
    "- improvements: 1 to 3 concise bullet points reflecting lower scores or areas flagged in the feedback (or maintenance focus if all scores are 5).",
    "- recommendations: 2 to 4 constructive, actionable next steps aligned strictly with the feedback and scores.",
  ].join("\n");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description: "Concise 1-2 sentence performance summary.",
          },
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Key observed strengths based strictly on input.",
          },
          improvements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Areas for improvement grounded in scores/feedback.",
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Constructive actionable recommendations.",
          },
        },
        required: ["summary", "strengths", "improvements", "recommendations"],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Gemini returned malformed JSON output.");
  }

  const validated = aiInsightsResponseSchema.safeParse(parsed);
  if (!validated.success) {
    throw new Error("AI response failed structured output validation.");
  }

  return validated.data;
}
