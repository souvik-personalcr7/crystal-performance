import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, FilePlus2, Sparkles } from "lucide-react";
import { requireManager } from "@/lib/auth/session";
import { getManagerDashboardData } from "@/lib/data/performance";
import { formatReviewMonth } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { Card, CardContent } from "@/components/ui/card";
import { ReviewsListTable } from "@/components/reviews/reviews-list-table";

async function ManagerReviewsContent() {
  const user = await requireManager();
  const data = await getManagerDashboardData();
  const monthLabel = formatReviewMonth(data.currentMonth, "MMM yyyy");
  const aiCount = data.recentReviews.filter((r) => Boolean(r.ai_summary)).length;

  return (
    <AppShell
      user={user}
      pageTitle="Performance Reviews"
      pageSubtitle="All submitted monthly evaluations and completion status"
      headerAction={
        <Link
          href="/manager/reviews/new"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-medium text-white shadow-xs hover:bg-indigo-700 transition-colors"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>New Review</span>
        </Link>
      }
    >
      {!data.configured || data.error ? (
        <SetupBanner
          message={
            data.error ?? "Configure Supabase credentials to view reviews."
          }
        />
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Completed ({monthLabel})
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {data.stats.reviewsCompletedThisMonth} /{" "}
                {data.stats.totalEmployees}
              </p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Pending ({monthLabel})
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {data.stats.pendingReviews}
              </p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                AI Insights Attached
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {aiCount} / {data.recentReviews.length}
              </p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sparkles className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      <ReviewsListTable reviews={data.recentReviews} />
    </AppShell>
  );
}

export default function ManagerReviewsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManagerReviewsContent />
    </Suspense>
  );
}
