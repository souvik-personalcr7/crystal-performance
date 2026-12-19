import { Suspense } from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  ClipboardCheck,
  History,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { requireEmployee } from "@/lib/auth/session";
import { getEmployeeDashboardData } from "@/lib/data/performance";
import { formatReviewMonth, getScoreTone } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmployeePerformanceCharts } from "@/components/charts/employee-performance-charts";
import { ReviewTimeline } from "@/components/performance/review-timeline";

async function EmployeeDashboardContent() {
  const user = await requireEmployee();
  const data = await getEmployeeDashboardData(user.employeeCode!);
  const emp = data.employee;

  const latestTone =
    data.stats.latestScore !== null
      ? getScoreTone(data.stats.latestScore)
      : null;

  const notifications = data.reviews.slice(0, 4).map((r) => ({
    id: r.id,
    title: `${formatReviewMonth(r.review_month)} review published`,
    detail: `Average score: ${r.average_score.toFixed(2)} / 5.00`,
    href: `/employee/performance/${r.id}`,
  }));

  return (
    <AppShell
      user={user}
      pageTitle="My Performance Dashboard"
      pageSubtitle="Personal monthly evaluations, scores, and AI growth insights"
      notifications={notifications}
      headerAction={
        <Link
          href="/employee/performance"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <History className="h-4 w-4" />
          <span className="hidden sm:inline">Full History</span>
        </Link>
      }
    >
      {!data.configured || data.error ? (
        <SetupBanner
          message={
            data.error ?? "Configure Supabase credentials to load your reviews."
          }
        />
      ) : null}

      {emp ? (
        <Card className="mb-6">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Welcome back
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                {emp.full_name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-sm text-slate-600">
                <Badge variant="secondary" className="font-mono">
                  {emp.employee_code}
                </Badge>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                  {emp.department}
                </span>
                <span className="text-slate-300">•</span>
                <span>{emp.designation}</span>
              </div>
            </div>
            <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2.5">
              Read-only personal performance record
            </div>
          </CardContent>
        </Card>
      ) : null}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Total Reviews
              </p>
              <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <ClipboardCheck className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.stats.totalReviews}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Monthly evaluations recorded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Latest Average Score
              </p>
              <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Award className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-2xl font-bold text-slate-900">
                {data.stats.latestScore !== null
                  ? data.stats.latestScore.toFixed(2)
                  : "—"}
              </p>
              <span className="text-xs text-slate-400">/ 5.00</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {latestTone ? latestTone.label : "No completed reviews"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Previous Review Score
              </p>
              <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                <History className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-2xl font-bold text-slate-900">
                {data.stats.previousScore !== null
                  ? data.stats.previousScore.toFixed(2)
                  : "—"}
              </p>
              <span className="text-xs text-slate-400">/ 5.00</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {data.reviews[1]
                ? formatReviewMonth(data.reviews[1].review_month, "MMM yyyy")
                : "Needs 2+ reviews"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Performance Trend
              </p>
              <div className="h-9 w-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                {data.stats.trendDelta === null ||
                data.stats.trendDelta === 0 ? (
                  <Minus className="h-4 w-4" />
                ) : data.stats.trendDelta > 0 ? (
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-amber-600" />
                )}
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.stats.trendDelta === null
                ? "—"
                : data.stats.trendDelta > 0
                  ? `+${data.stats.trendDelta.toFixed(2)}`
                  : data.stats.trendDelta.toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {data.stats.trendDelta === null
                ? "Insufficient history"
                : data.stats.trendDelta > 0
                  ? "Improving vs. previous month"
                  : data.stats.trendDelta < 0
                    ? "Slightly down vs. previous month"
                    : "Consistent with previous month"}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="mb-8">
        <EmployeePerformanceCharts reviews={data.reviews} />
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Monthly Performance Timeline
          </h3>
          <Link
            href="/employee/performance"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all ({data.reviews.length})
          </Link>
        </div>
        <ReviewTimeline
          reviews={data.reviews}
          detailBaseHref="/employee/performance"
          emptyTitle="No performance reviews yet"
          emptyDescription="Once your manager completes your monthly evaluation, your scores, feedback, and AI insights will appear here."
        />
      </section>
    </AppShell>
  );
}

export default function EmployeeDashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EmployeeDashboardContent />
    </Suspense>
  );
}
