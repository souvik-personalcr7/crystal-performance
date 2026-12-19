import { Suspense } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Clock,
  FilePlus2,
  Users,
} from "lucide-react";
import { requireManager } from "@/lib/auth/session";
import { getManagerDashboardData } from "@/lib/data/performance";
import { formatReviewMonth, getScoreTone } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { Card, CardContent } from "@/components/ui/card";
import { TeamPerformanceChart } from "@/components/charts/team-performance-chart";
import { EmployeeDirectoryTable } from "@/components/employees/employee-directory-table";

async function ManagerDashboardContent() {
  const user = await requireManager();
  const data = await getManagerDashboardData();
  const monthLabel = formatReviewMonth(data.currentMonth, "MMMM yyyy");
  const completionPct =
    data.stats.totalEmployees > 0
      ? Math.round(
          (data.stats.reviewsCompletedThisMonth / data.stats.totalEmployees) *
            100
        )
      : 0;
  const avgTone = getScoreTone(data.stats.averageTeamPerformance || 0);

  const notifications = data.employees
    .filter((e) => !e.current_month_reviewed)
    .slice(0, 6)
    .map((e) => ({
      id: e.id,
      title: `Pending ${monthLabel} review`,
      detail: `${e.full_name} (${e.employee_code} • ${e.department})`,
      href: `/manager/reviews/new?employeeId=${e.id}`,
    }));

  return (
    <AppShell
      user={user}
      pageTitle="Manager Dashboard"
      pageSubtitle={`Crystal Group • ${monthLabel} Performance Cycle`}
      notifications={notifications}
      headerAction={
        <Link
          href="/manager/reviews/new"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-medium text-white shadow-xs hover:bg-indigo-700 transition-colors"
        >
          <FilePlus2 className="h-4 w-4" />
          <span className="hidden sm:inline">New Review</span>
        </Link>
      }
    >
      {!data.configured || data.error ? (
        <SetupBanner
          message={
            data.error ?? "Configure Supabase credentials to load team data."
          }
        />
      ) : null}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Total Employees
              </p>
              <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.stats.totalEmployees}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Active across {data.departments.length || 0} departments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Reviews Completed
              </p>
              <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.stats.reviewsCompletedThisMonth}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <span className="text-xs font-medium text-emerald-700">
                {completionPct}%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Pending Reviews
              </p>
              <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.stats.pendingReviews}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Remaining for {monthLabel}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Avg Team Performance
              </p>
              <div className="h-9 w-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                <Award className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-2xl font-bold text-slate-900">
                {data.stats.averageTeamPerformance > 0
                  ? data.stats.averageTeamPerformance.toFixed(2)
                  : "—"}
              </p>
              <span className="text-xs text-slate-400">/ 5.00</span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {data.stats.averageTeamPerformance > 0
                ? `Status: ${avgTone.label}`
                : "No scored reviews yet"}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="mb-6">
        <TeamPerformanceChart data={data.monthlyTrends} />
      </section>

      <section>
        <EmployeeDirectoryTable
          employees={data.employees}
          departments={data.departments}
          currentMonth={data.currentMonth}
        />
      </section>
    </AppShell>
  );
}

export default function ManagerDashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManagerDashboardContent />
    </Suspense>
  );
}
