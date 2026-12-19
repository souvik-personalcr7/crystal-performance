import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  ClipboardCheck,
  FilePlus2,
  Mail,
} from "lucide-react";
import { requireManager } from "@/lib/auth/session";
import { getManagerEmployeeProfile } from "@/lib/data/performance";
import { formatDate, getScoreTone } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmployeePerformanceCharts } from "@/components/charts/employee-performance-charts";
import { ReviewTimeline } from "@/components/performance/review-timeline";

async function ManagerEmployeeProfileContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireManager();
  const { id } = await params;
  const data = await getManagerEmployeeProfile(id);

  if (!data.configured || data.error) {
    return (
      <AppShell
        user={user}
        pageTitle="Employee Profile"
        pageSubtitle="Employee performance overview"
      >
        <SetupBanner message={data.error ?? "Unable to load employee profile."} />
      </AppShell>
    );
  }

  if (!data.employee) {
    notFound();
  }

  const emp = data.employee;
  const latest = data.reviews[0] ?? null;
  const latestTone = latest ? getScoreTone(latest.average_score) : null;

  return (
    <AppShell
      user={user}
      pageTitle={emp.full_name}
      pageSubtitle={`${emp.employee_code} • ${emp.designation}`}
      headerAction={
        <Link
          href={`/manager/reviews/new?employeeId=${emp.id}`}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-medium text-white shadow-xs hover:bg-indigo-700 transition-colors"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>New Review</span>
        </Link>
      }
    >
      <div className="mb-5">
        <Link
          href="/manager/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employees
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-indigo-600 text-white font-semibold text-lg flex items-center justify-center shrink-0">
                {emp.full_name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {emp.full_name}
                  </h2>
                  <Badge variant="secondary" className="font-mono">
                    {emp.employee_code}
                  </Badge>
                  <Badge>{emp.department}</Badge>
                </div>
                <p className="text-sm text-slate-600">{emp.designation}</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-100 text-sm">
              <div className="flex items-center gap-2.5 text-slate-600">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <span className="truncate">{emp.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Briefcase className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{emp.department}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-600">
                <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                <span>Joined {formatDate(emp.joining_date)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex flex-col justify-between h-full space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Latest Score
                </p>
                <p className="mt-1 text-3xl font-bold text-slate-900">
                  {latest ? latest.average_score.toFixed(2) : "—"}
                  <span className="text-sm font-normal text-slate-400">
                    {" "}
                    / 5.00
                  </span>
                </p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
            </div>

            {latestTone ? (
              <span
                className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${latestTone.badgeClass}`}
              >
                {latestTone.label}
              </span>
            ) : null}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-slate-500">
                <ClipboardCheck className="h-4 w-4 text-slate-400" />
                Completed Reviews
              </span>
              <span className="font-semibold text-slate-900">
                {data.reviews.length}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="mb-6">
        <EmployeePerformanceCharts reviews={data.reviews} />
      </section>

      <section>
        <h3 className="text-base font-semibold text-slate-900 mb-4">
          Performance Review History
        </h3>
        <ReviewTimeline
          reviews={data.reviews}
          detailBaseHref="/manager/reviews"
          emptyTitle="No reviews recorded for this employee"
          emptyDescription="Create the first monthly evaluation to start tracking their performance."
        />
      </section>
    </AppShell>
  );
}

export default function ManagerEmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManagerEmployeeProfileContent params={params} />
    </Suspense>
  );
}
