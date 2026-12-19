import { Suspense } from "react";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { requireManager } from "@/lib/auth/session";
import { getManagerDashboardData } from "@/lib/data/performance";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { SetupBanner } from "@/components/layout/setup-banner";
import { EmployeeDirectoryTable } from "@/components/employees/employee-directory-table";

async function ManagerEmployeesContent() {
  const user = await requireManager();
  const data = await getManagerDashboardData();

  return (
    <AppShell
      user={user}
      pageTitle="Employee Management"
      pageSubtitle="View all Crystal Group employees, review status, and performance profiles"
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
            data.error ?? "Configure Supabase credentials to load employees."
          }
        />
      ) : null}

      <EmployeeDirectoryTable
        employees={data.employees}
        departments={data.departments}
        currentMonth={data.currentMonth}
        title="All Crystal Group Employees"
        description="Complete roster of active employees with current cycle completion status and latest scores."
      />
    </AppShell>
  );
}

export default function ManagerEmployeesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManagerEmployeesContent />
    </Suspense>
  );
}
