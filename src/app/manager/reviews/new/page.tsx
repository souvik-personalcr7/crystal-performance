import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireManager } from "@/lib/auth/session";
import { getManagerDashboardData } from "@/lib/data/performance";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { NewReviewForm } from "@/components/reviews/new-review-form";

async function NewReviewContent({
  searchParams,
}: {
  searchParams: Promise<{ employeeId?: string }>;
}) {
  const user = await requireManager();
  const { employeeId } = await searchParams;
  const data = await getManagerDashboardData();
  const defaultMonth = data.currentMonth.slice(0, 7);

  const existingPairs = data.recentReviews.map((r) => ({
    employee_id: r.employee_id,
    review_month: r.review_month,
  }));

  return (
    <AppShell
      user={user}
      pageTitle="New Monthly Performance Review"
      pageSubtitle="Score performance dimensions, write feedback, and generate AI insights"
    >
      <div className="mb-5">
        <Link
          href="/manager/reviews"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Reviews
        </Link>
      </div>

      {!data.configured || data.error ? (
        <SetupBanner
          message={
            data.error ?? "Configure Supabase before submitting reviews."
          }
        />
      ) : null}

      <NewReviewForm
        employees={data.employees}
        existingPairs={existingPairs}
        defaultEmployeeId={employeeId}
        defaultMonth={defaultMonth}
      />
    </AppShell>
  );
}

export default function NewReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ employeeId?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewReviewContent searchParams={searchParams} />
    </Suspense>
  );
}
