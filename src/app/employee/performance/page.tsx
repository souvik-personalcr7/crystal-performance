import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireEmployee } from "@/lib/auth/session";
import { getEmployeeDashboardData } from "@/lib/data/performance";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { ReviewTimeline } from "@/components/performance/review-timeline";

async function EmployeePerformanceHistoryContent() {
  const user = await requireEmployee();
  const data = await getEmployeeDashboardData(user.employeeCode!);

  return (
    <AppShell
      user={user}
      pageTitle="Performance History"
      pageSubtitle={
        data.employee
          ? `${data.employee.full_name} (${data.employee.employee_code}) • All monthly reviews`
          : "Monthly evaluation history"
      }
    >
      <div className="mb-5">
        <Link
          href="/employee/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Dashboard
        </Link>
      </div>

      {!data.configured || data.error ? (
        <SetupBanner
          message={
            data.error ?? "Configure Supabase credentials to load history."
          }
        />
      ) : null}

      <ReviewTimeline
        reviews={data.reviews}
        detailBaseHref="/employee/performance"
        emptyTitle="No completed performance reviews"
        emptyDescription="Your monthly reviews and AI recommendations will be listed here once submitted."
      />
    </AppShell>
  );
}

export default function EmployeePerformanceHistoryPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EmployeePerformanceHistoryContent />
    </Suspense>
  );
}
