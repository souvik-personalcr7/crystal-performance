import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  formatDate,
  formatReviewMonth,
  getScoreTone,
  RATING_LABELS,
} from "@/lib/utils";
import type { Review } from "@/types";

function ScorePill({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <div className="mt-1 flex items-baseline justify-between gap-2">
        <span className="text-lg font-semibold text-slate-900">
          {value}
          <span className="text-xs font-normal text-slate-400">/5</span>
        </span>
        <span className="text-[11px] font-medium text-slate-600">
          {RATING_LABELS[value] ?? ""}
        </span>
      </div>
    </div>
  );
}

export function ReviewTimeline({
  reviews,
  detailBaseHref,
  emptyTitle = "No performance reviews yet",
  emptyDescription = "Completed monthly evaluations will appear here in chronological order.",
}: {
  reviews: Review[];
  detailBaseHref?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="space-y-5">
      {reviews.map((review) => {
        const tone = getScoreTone(review.average_score);
        const hasAI = Boolean(
          review.ai_summary ||
            review.ai_strengths?.length ||
            review.ai_improvements?.length ||
            review.ai_recommendations?.length
        );

        return (
          <Card key={review.id} className="overflow-hidden">
            <CardHeader className="border-b border-slate-100 bg-slate-50/50 py-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-base">
                      {formatReviewMonth(review.review_month)}
                    </CardTitle>
                    <p className="text-xs text-slate-500">
                      Submitted {formatDate(review.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tone.badgeClass}`}
                  >
                    Avg: {review.average_score.toFixed(2)} / 5.00 ({tone.label})
                  </span>
                  {detailBaseHref ? (
                    <Link
                      href={`${detailBaseHref}/${review.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : null}
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-5 space-y-5">
              {/* Dimension Scores */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <ScorePill label="Output Quality" value={review.output_quality} />
                <ScorePill label="Attendance" value={review.attendance} />
                <ScorePill label="Teamwork" value={review.teamwork} />
              </div>

              {/* Manager Feedback */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Manager Feedback
                </h4>
                <p className="text-sm leading-relaxed text-slate-700 rounded-lg border border-slate-200/80 bg-slate-50/50 p-3.5">
                  {review.manager_comment}
                </p>
              </div>

              {/* AI Insights */}
              {hasAI ? (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-indigo-600" />
                      <h4 className="text-sm font-semibold text-indigo-950">
                        AI Performance Insights
                      </h4>
                    </div>
                    <Badge>Gemini Insights</Badge>
                  </div>

                  {review.ai_summary ? (
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {review.ai_summary}
                    </p>
                  ) : null}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {review.ai_strengths?.length ? (
                      <div className="rounded-lg bg-white border border-emerald-100 p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-2">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Key Strengths
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                          {review.ai_strengths.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {review.ai_improvements?.length ? (
                      <div className="rounded-lg bg-white border border-amber-100 p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-2">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Areas for Improvement
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                          {review.ai_improvements.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {review.ai_recommendations?.length ? (
                      <div className="rounded-lg bg-white border border-indigo-100 p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 mb-2">
                          <Lightbulb className="h-3.5 w-3.5" />
                          Recommendations
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                          {review.ai_recommendations.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
