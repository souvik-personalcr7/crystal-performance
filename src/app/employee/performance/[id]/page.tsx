import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireEmployee } from "@/lib/auth/session";
import { getReviewByIdForEmployee } from "@/lib/data/performance";
import { formatReviewMonth } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { ReviewTimeline } from "@/components/performance/review-timeline";

async function EmployeePerformanceDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireEmployee();
  const { id } = await params;
  const data = await getReviewByIdForEmployee(id, user.employeeCode!);

  if (!data.configured || data.error) {
    return (
      <AppShell user={user} pageTitle="Review Details">
        <SetupBanner message={data.error ?? "Unable to load review."} />
      </AppShell>
    );
  }

  if (!data.review || !data.employee) {
    notFound();
  }

  return (
    <AppShell
      user={user}
      pageTitle={`${formatReviewMonth(data.review.review_month)} Review`}
      pageSubtitle={`${data.employee.full_name} (${data.employee.employee_code}) • ${data.employee.department}`}
    >
      <div className="mb-5">
        <Link
          href="/employee/performance"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Performance History
        </Link>
      </div>

      <ReviewTimeline reviews={[data.review]} />
    </AppShell>
  );
}

export default function EmployeePerformanceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EmployeePerformanceDetailContent params={params} />
    </Suspense>
  );
}
