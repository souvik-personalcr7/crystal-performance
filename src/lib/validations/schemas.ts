import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const aiInsightsRequestSchema = z.object({
  employee_name: z.string().trim().min(1, "Employee name is required"),
  review_month: z.string().trim().min(1, "Review month is required"),
  output_quality: z.coerce.number().int().min(1).max(5),
  attendance: z.coerce.number().int().min(1).max(5),
  teamwork: z.coerce.number().int().min(1).max(5),
  manager_comment: z
    .string()
    .trim()
    .min(5, "Please enter at least 5 characters of manager feedback first")
    .max(2000),
});

export const aiInsightsResponseSchema = z.object({
  summary: z.string().trim().min(1),
  strengths: z.array(z.string().trim().min(1)).min(1).max(6),
  improvements: z.array(z.string().trim().min(1)).min(1).max(6),
  recommendations: z.array(z.string().trim().min(1)).min(1).max(6),
});

export const createReviewSchema = z.object({
  employee_id: z.string().uuid("Please select an employee"),
  review_month: z
    .string()
    .trim()
    .regex(
      /^\d{4}-(0[1-9]|1[0-2])(-\d{2})?$/,
      "Please select a valid review month (YYYY-MM)"
    ),
  output_quality: z.coerce
    .number()
    .int("Score must be a whole number")
    .min(1, "Minimum score is 1")
    .max(5, "Maximum score is 5"),
  attendance: z.coerce
    .number()
    .int("Score must be a whole number")
    .min(1, "Minimum score is 1")
    .max(5, "Maximum score is 5"),
  teamwork: z.coerce
    .number()
    .int("Score must be a whole number")
    .min(1, "Minimum score is 1")
    .max(5, "Maximum score is 5"),
  manager_comment: z
    .string()
    .trim()
    .min(5, "Manager feedback must be at least 5 characters")
    .max(2000, "Manager feedback cannot exceed 2000 characters"),
  ai_summary: z.string().trim().max(2000).nullable().optional(),
  ai_strengths: z.array(z.string().trim().min(1)).max(8).nullable().optional(),
  ai_improvements: z.array(z.string().trim().min(1)).max(8).nullable().optional(),
  ai_recommendations: z.array(z.string().trim().min(1)).max(8).nullable().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type AIInsightsRequestInput = z.infer<typeof aiInsightsRequestSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
