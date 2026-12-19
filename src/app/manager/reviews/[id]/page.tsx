import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, User } from "lucide-react";
import { requireManager } from "@/lib/auth/session";
import { getReviewByIdForManager } from "@/lib/data/performance";
import { formatReviewMonth } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { ReviewTimeline } from "@/components/performance/review-timeline";

async function ManagerReviewDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireManager();
  const { id } = await params;
  const data = await getReviewByIdForManager(id);

  if (!data.configured || data.error) {
    return (
      <AppShell user={user} pageTitle="Review Details">
        <SetupBanner message={data.error ?? "Unable to load review."} />
      </AppShell>
    );
  }

  if (!data.review) {
    notFound();
  }

  const rev = data.review;

  return (
    <AppShell
      user={user}
      pageTitle={`${rev.employee.full_name} — ${formatReviewMonth(rev.review_month)}`}
      pageSubtitle={`${rev.employee.employee_code} • ${rev.employee.department} • ${rev.employee.designation}`}
      headerAction={
        <Link
          href={`/manager/employees/${rev.employee.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <User className="h-4 w-4" />
          <span>Employee Profile</span>
        </Link>
      }
    >
      <div className="mb-5">
        <Link
          href="/manager/reviews"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Reviews
        </Link>
      </div>

      <ReviewTimeline reviews={[rev]} />
    </AppShell>
  );
}

export default function ManagerReviewDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManagerReviewDetailContent params={params} />
    </Suspense>
  );
}
