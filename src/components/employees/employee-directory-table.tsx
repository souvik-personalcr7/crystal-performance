"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, FilePlus2, Search, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { formatReviewMonth, getScoreTone } from "@/lib/utils";
import type { EmployeeWithStatus } from "@/types";

export function EmployeeDirectoryTable({
  employees,
  departments,
  currentMonth,
  title = "Employee Directory",
  description = "Search employees, monitor monthly review completion, and launch performance evaluations.",
}: {
  employees: EmployeeWithStatus[];
  departments: string[];
  currentMonth: string;
  title?: string;
  description?: string;
}) {
  const [search, setSearch] = React.useState("");
  const [department, setDepartment] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | "completed" | "pending"
  >("all");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesSearch =
        !q ||
        emp.full_name.toLowerCase().includes(q) ||
        emp.employee_code.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q);
      const matchesDept =
        department === "all" || emp.department === department;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "completed" && emp.current_month_reviewed) ||
        (statusFilter === "pending" && !emp.current_month_reviewed);
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, department, statusFilter]);

  const monthLabel = formatReviewMonth(currentMonth, "MMM yyyy");

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Showing {filtered.length} of {employees.length} employees
          </span>
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or ID (e.g. EMP001)"
              className="pl-9"
              aria-label="Search employees by name or employee ID"
            />
          </div>

          <Select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="all">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </Select>

          <Select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "completed" | "pending")
            }
            aria-label="Filter by review status"
          >
            <option value="all">All Statuses ({monthLabel})</option>
            <option value="completed">Completed ({monthLabel})</option>
            <option value="pending">Pending ({monthLabel})</option>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No matching employees found"
            description={
              employees.length === 0
                ? "No employee records are loaded yet. Run seed.sql in Supabase to populate 20 sample employees."
                : "Try adjusting your search query, department, or review status filter."
            }
            action={
              search || department !== "all" || statusFilter !== "all" ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setDepartment("all");
                    setStatusFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto -mx-5 sm:-mx-6">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 sm:pl-6 pr-3">Employee Name</th>
                  <th className="py-3 px-3">Employee ID</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3">Designation</th>
                  <th className="py-3 px-3">Latest Avg Score</th>
                  <th className="py-3 px-3">Review Status</th>
                  <th className="py-3 pl-3 pr-5 sm:pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((emp) => {
                  const latestScore = emp.latest_review?.average_score;
                  const tone =
                    typeof latestScore === "number"
                      ? getScoreTone(latestScore)
                      : null;

                  return (
                    <tr
                      key={emp.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 pl-5 sm:pl-6 pr-3 font-medium text-slate-900">
                        <Link
                          href={`/manager/employees/${emp.id}`}
                          className="hover:text-indigo-600 transition-colors"
                        >
                          {emp.full_name}
                        </Link>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-slate-600">
                        {emp.employee_code}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 text-xs">
                        {emp.email}
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        {emp.department}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 text-xs">
                        {emp.designation}
                      </td>
                      <td className="py-3.5 px-3">
                        {typeof latestScore === "number" && tone ? (
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone.badgeClass}`}
                          >
                            {latestScore.toFixed(2)} / 5
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No reviews
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        {emp.current_month_reviewed ? (
                          <Badge variant="success">Completed</Badge>
                        ) : (
                          <Badge variant="warning">Pending</Badge>
                        )}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 sm:pr-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/manager/employees/${emp.id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <Link
                            href={`/manager/reviews/new?employeeId=${emp.id}`}
                            className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                          >
                            <FilePlus2 className="h-3.5 w-3.5" />
                            Review
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
