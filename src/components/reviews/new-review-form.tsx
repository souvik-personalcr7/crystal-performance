"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import {
  calculateAverageScore,
  cn,
  formatReviewMonth,
  getScoreTone,
  RATING_LABELS,
} from "@/lib/utils";
import {
  createReviewSchema,
  type CreateReviewInput,
} from "@/lib/validations/schemas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { AIInsights, Employee } from "@/types";

interface ExistingReviewPair {
  employee_id: string;
  review_month: string;
}

function ScoreSelector({
  label,
  description,
  value,
  onChange,
  error,
}: {
  label: string;
  description: string;
  value: number;
  onChange: (val: number) => void;
  error?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-indigo-700">
            {value}/5
          </span>
          <Badge variant="secondary">{RATING_LABELS[value]}</Badge>
        </div>
      </div>

      <div
        className="grid grid-cols-5 gap-2"
        role="radiogroup"
        aria-label={label}
      >
        {[1, 2, 3, 4, 5].map((score) => {
          const selected = value === score;
          return (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(score)}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg border py-2.5 px-1 text-center transition-all cursor-pointer",
                selected
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
              )}
            >
              <span className="text-base font-semibold leading-none">
                {score}
              </span>
              <span
                className={cn(
                  "mt-1 text-[10px] leading-tight hidden sm:block",
                  selected ? "text-indigo-100" : "text-slate-500"
                )}
              >
                {RATING_LABELS[score]}
              </span>
            </button>
          );
        })}
      </div>
      {error ? <p className="mt-2 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}

export function NewReviewForm({
  employees,
  existingPairs,
  defaultEmployeeId,
  defaultMonth,
}: {
  employees: Employee[];
  existingPairs: ExistingReviewPair[];
  defaultEmployeeId?: string;
  defaultMonth: string; // YYYY-MM
}) {
  const router = useRouter();
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiError, setAiError] = React.useState<string | null>(null);
  const [insights, setInsights] = React.useState<AIInsights | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateReviewInput>({
    resolver: zodResolver(createReviewSchema) as never,
    defaultValues: {
      employee_id: defaultEmployeeId || "",
      review_month: defaultMonth,
      output_quality: 4,
      attendance: 4,
      teamwork: 4,
      manager_comment: "",
    },
  });

  const watched = useWatch({ control });
  const selectedEmployeeId = watched.employee_id ?? "";
  const selectedMonth = watched.review_month ?? defaultMonth;
  const outputQuality = Number(watched.output_quality ?? 4);
  const attendance = Number(watched.attendance ?? 4);
  const teamwork = Number(watched.teamwork ?? 4);
  const managerComment = watched.manager_comment ?? "";

  const averageScore = calculateAverageScore(
    outputQuality,
    attendance,
    teamwork
  );
  const scoreTone = getScoreTone(averageScore);

  const selectedEmployee = React.useMemo(
    () => employees.find((e) => e.id === selectedEmployeeId) ?? null,
    [employees, selectedEmployeeId]
  );

  const isDuplicateMonth = React.useMemo(() => {
    if (!selectedEmployeeId || !selectedMonth) return false;
    const normalized = `${selectedMonth.slice(0, 7)}-01`;
    return existingPairs.some(
      (p) =>
        p.employee_id === selectedEmployeeId && p.review_month === normalized
    );
  }, [existingPairs, selectedEmployeeId, selectedMonth]);

  async function handleGenerateAI() {
    if (!selectedEmployee) {
      toast.error("Please select an employee first.");
      return;
    }
    if (managerComment.trim().length < 5) {
      toast.error(
        "Please write at least brief manager feedback before generating AI insights."
      );
      return;
    }

    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_name: selectedEmployee.full_name,
          review_month: selectedMonth,
          output_quality: outputQuality,
          attendance,
          teamwork,
          manager_comment: managerComment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const message =
          data?.error || "Unable to generate AI insights right now.";
        setAiError(message);
        toast.error(message);
        return;
      }

      setInsights(data.insights);
      toast.success("AI performance insights generated. You can review or edit them below.");
    } catch {
      const message =
        "Network error contacting AI service. You can still submit the review without AI insights.";
      setAiError(message);
      toast.error(message);
    } finally {
      setAiLoading(false);
    }
  }

  async function onSubmit(values: CreateReviewInput) {
    setSubmitError(null);
    if (isDuplicateMonth) {
      const msg = `A review already exists for ${selectedEmployee?.full_name ?? "this employee"} in ${formatReviewMonth(values.review_month)}.`;
      setSubmitError(msg);
      toast.error(msg);
      return;
    }

    try {
      const payload: CreateReviewInput = {
        ...values,
        ai_summary: insights?.summary.trim() || null,
        ai_strengths: insights
          ? insights.strengths.map((s) => s.trim()).filter(Boolean)
          : null,
        ai_improvements: insights
          ? insights.improvements.map((s) => s.trim()).filter(Boolean)
          : null,
        ai_recommendations: insights
          ? insights.recommendations.map((s) => s.trim()).filter(Boolean)
          : null,
      };

      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = data?.error || "Failed to save performance review.";
        setSubmitError(msg);
        toast.error(msg);
        return;
      }

      toast.success("Performance review saved successfully.");
      router.push(`/manager/reviews/${data.review.id}`);
      router.refresh();
    } catch {
      const msg = "Network error while saving review. Please try again.";
      setSubmitError(msg);
      toast.error(msg);
    }
  }

  const updateListField = (
    field: "strengths" | "improvements" | "recommendations",
    raw: string
  ) => {
    if (!insights) return;
    const lines = raw.split("\n");
    setInsights({ ...insights, [field]: lines });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {submitError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left / Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Employee & Review Period</CardTitle>
              <CardDescription>
                Select the employee and month for this performance evaluation.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="employee_id">Employee</Label>
                <Select id="employee_id" {...register("employee_id")}>
                  <option value="">Select an employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.full_name} ({emp.employee_code} • {emp.department})
                    </option>
                  ))}
                </Select>
                {errors.employee_id ? (
                  <p className="text-xs text-rose-600">
                    {errors.employee_id.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="review_month">Review Month</Label>
                <Input
                  id="review_month"
                  type="month"
                  {...register("review_month")}
                />
                {errors.review_month ? (
                  <p className="text-xs text-rose-600">
                    {errors.review_month.message}
                  </p>
                ) : null}
              </div>

              {isDuplicateMonth ? (
                <div className="sm:col-span-2 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    A review already exists for{" "}
                    <strong>{selectedEmployee?.full_name}</strong> in{" "}
                    <strong>{formatReviewMonth(selectedMonth)}</strong>. Choose
                    a different month or employee to avoid duplicate records.
                  </span>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Performance Dimensions</CardTitle>
                  <CardDescription>
                    Rate each dimension on a 1 (Poor) to 5 (Excellent) scale.
                  </CardDescription>
                </div>
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${scoreTone.badgeClass}`}
                >
                  <span>Average: {averageScore.toFixed(2)} / 5.00</span>
                  <span>• {scoreTone.label}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Controller
                control={control}
                name="output_quality"
                render={({ field }) => (
                  <ScoreSelector
                    label="Output Quality"
                    description="Accuracy, thoroughness, and timeliness of delivered work."
                    value={Number(field.value)}
                    onChange={field.onChange}
                    error={errors.output_quality?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="attendance"
                render={({ field }) => (
                  <ScoreSelector
                    label="Attendance"
                    description="Punctuality, reliability, and availability during scheduled hours."
                    value={Number(field.value)}
                    onChange={field.onChange}
                    error={errors.attendance?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="teamwork"
                render={({ field }) => (
                  <ScoreSelector
                    label="Teamwork"
                    description="Collaboration, communication, and support across peers."
                    value={Number(field.value)}
                    onChange={field.onChange}
                    error={errors.teamwork?.message}
                  />
                )}
              />

              <div className="space-y-1.5 pt-2">
                <Label htmlFor="manager_comment">Manager Feedback</Label>
                <Textarea
                  id="manager_comment"
                  rows={4}
                  placeholder="Provide specific, constructive feedback about achievements, collaboration, and growth areas..."
                  {...register("manager_comment")}
                />
                {errors.manager_comment ? (
                  <p className="text-xs text-rose-600">
                    {errors.manager_comment.message}
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>

          {/* AI Insights Card */}
          <Card className="border-indigo-200/80">
            <CardHeader className="bg-indigo-50/40 border-b border-indigo-100 rounded-t-xl">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle>AI-Powered Performance Insights</CardTitle>
                    <CardDescription>
                      Synthesize structured summary, strengths, and
                      recommendations via Google Gemini. Review and edit before
                      submitting.
                    </CardDescription>
                  </div>
                </div>

                <Button
                  type="button"
                  variant={insights ? "outline" : "default"}
                  size="sm"
                  onClick={handleGenerateAI}
                  disabled={aiLoading}
                  className="shrink-0"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : insights ? (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Regenerate AI Insights
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate AI Insights
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="pt-5">
              {aiError ? (
                <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              ) : null}

              {aiLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-16 w-full" />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                  </div>
                </div>
              ) : insights ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="ai_summary">
                      Performance Summary (Editable)
                    </Label>
                    <Textarea
                      id="ai_summary"
                      rows={2}
                      value={insights.summary}
                      onChange={(e) =>
                        setInsights({ ...insights, summary: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="ai_strengths"
                        className="flex items-center gap-1.5 text-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Key Strengths (1 per line)
                      </Label>
                      <Textarea
                        id="ai_strengths"
                        rows={4}
                        value={insights.strengths.join("\n")}
                        onChange={(e) =>
                          updateListField("strengths", e.target.value)
                        }
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="ai_improvements"
                        className="flex items-center gap-1.5 text-amber-700"
                      >
                        <AlertCircle className="h-3.5 w-3.5" />
                        Areas for Improvement
                      </Label>
                      <Textarea
                        id="ai_improvements"
                        rows={4}
                        value={insights.improvements.join("\n")}
                        onChange={(e) =>
                          updateListField("improvements", e.target.value)
                        }
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="ai_recommendations"
                        className="flex items-center gap-1.5 text-indigo-700"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        Recommendations
                      </Label>
                      <Textarea
                        id="ai_recommendations"
                        rows={4}
                        value={insights.recommendations.join("\n")}
                        onChange={(e) =>
                          updateListField("recommendations", e.target.value)
                        }
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 py-2">
                  Fill in the employee scores and manager feedback above, then
                  click <strong>Generate AI Insights</strong> to draft a
                  structured summary, strengths, improvement areas, and
                  recommendations. Submitting without AI is also supported.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Summary Sidebar */}
        <div className="space-y-6">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Review Summary</CardTitle>
              <CardDescription>
                Live calculation before saving to Supabase
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Calculated Average
                </p>
                <p className="mt-1 text-3xl font-bold text-slate-900">
                  {averageScore.toFixed(2)}
                  <span className="text-base font-normal text-slate-400">
                    {" "}
                    / 5.00
                  </span>
                </p>
                <span
                  className={`mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${scoreTone.badgeClass}`}
                >
                  {scoreTone.label}
                </span>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Employee</span>
                  <span className="font-medium text-slate-900 text-right">
                    {selectedEmployee ? selectedEmployee.full_name : "Not selected"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Review Month</span>
                  <span className="font-medium text-slate-900">
                    {selectedMonth
                      ? formatReviewMonth(selectedMonth, "MMM yyyy")
                      : "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Output Quality</span>
                  <span className="font-medium text-slate-900">
                    {outputQuality} / 5
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Attendance</span>
                  <span className="font-medium text-slate-900">
                    {attendance} / 5
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Teamwork</span>
                  <span className="font-medium text-slate-900">
                    {teamwork} / 5
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">AI Insights</span>
                  <span className="font-medium text-slate-900">
                    {insights ? "Attached" : "Optional / Not attached"}
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || isDuplicateMonth}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Review...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Review
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => router.back()}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
