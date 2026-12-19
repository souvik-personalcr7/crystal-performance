"use client";

import * as React from "react";
import Link from "next/link";
import { ClipboardCheck, Eye, Search, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { formatDate, formatReviewMonth, getScoreTone } from "@/lib/utils";
import type { ReviewWithEmployee } from "@/types";

export function ReviewsListTable({
  reviews,
}: {
  reviews: ReviewWithEmployee[];
}) {
  const [search, setSearch] = React.useState("");
  const [monthFilter, setMonthFilter] = React.useState("all");

  const availableMonths = React.useMemo(
    () =>
      Array.from(new Set(reviews.map((r) => r.review_month))).sort((a, b) =>
        b.localeCompare(a)
      ),
    [reviews]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      const matchesSearch =
        !q ||
        r.employee.full_name.toLowerCase().includes(q) ||
        r.employee.employee_code.toLowerCase().includes(q) ||
        r.employee.department.toLowerCase().includes(q);
      const matchesMonth =
        monthFilter === "all" || r.review_month === monthFilter;
      return matchesSearch && matchesMonth;
    });
  }, [reviews, search, monthFilter]);

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle>Submitted Performance Reviews</CardTitle>
            <CardDescription>
              Browse historical monthly evaluations, scores, and AI insights.
            </CardDescription>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {filtered.length} review{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by employee name, ID, or department..."
              className="pl-9"
            />
          </div>
          <Select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter by review month"
          >
            <option value="all">All Review Months</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatReviewMonth(m)}
              </option>
            ))}
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No reviews found"
            description="No submitted reviews match your current filters."
          />
        ) : (
          <div className="overflow-x-auto -mx-5 sm:-mx-6">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 sm:pl-6 pr-3">Employee</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3">Review Month</th>
                  <th className="py-3 px-3">Dimensions (O / A / T)</th>
                  <th className="py-3 px-3">Average</th>
                  <th className="py-3 px-3">AI Insights</th>
                  <th className="py-3 px-3">Submitted</th>
                  <th className="py-3 pl-3 pr-5 sm:pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((rev) => {
                  const tone = getScoreTone(rev.average_score);
                  return (
                    <tr
                      key={rev.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 pl-5 sm:pl-6 pr-3">
                        <p className="font-medium text-slate-900">
                          {rev.employee.full_name}
                        </p>
                        <p className="text-xs font-mono text-slate-500">
                          {rev.employee.employee_code}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        {rev.employee.department}
                      </td>
                      <td className="py-3.5 px-3 font-medium text-slate-900">
                        {formatReviewMonth(rev.review_month, "MMM yyyy")}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-slate-600">
                        {rev.output_quality} / {rev.attendance} / {rev.teamwork}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone.badgeClass}`}
                        >
                          {rev.average_score.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        {rev.ai_summary ? (
                          <Badge className="gap-1">
                            <Sparkles className="h-3 w-3" />
                            Generated
                          </Badge>
                        ) : (
                          <Badge variant="secondary">None</Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-slate-500">
                        {formatDate(rev.created_at)}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 sm:pr-6 text-right">
                        <Link
                          href={`/manager/reviews/${rev.id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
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
