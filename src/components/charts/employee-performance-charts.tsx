"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LineChart as LineChartIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatReviewMonth } from "@/lib/utils";
import type { Review } from "@/types";

export function EmployeePerformanceCharts({
  reviews,
}: {
  reviews: Review[];
}) {
  const chartData = [...reviews]
    .sort((a, b) => a.review_month.localeCompare(b.review_month))
    .map((r) => ({
      month: formatReviewMonth(r.review_month, "MMM yyyy"),
      averageScore: Number(r.average_score),
      outputQuality: r.output_quality,
      attendance: r.attendance,
      teamwork: r.teamwork,
    }));

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Analytics</CardTitle>
          <CardDescription>
            Monthly score trends will appear once your first review is recorded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={LineChartIcon}
            title="No review metrics available"
            description="Your monthly average and dimension charts will automatically populate after your manager submits a review."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Average Score */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Monthly Average Score</CardTitle>
          <CardDescription>
            Overall composite score progression across review months
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[260px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="avgFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="averageScore"
                  name="Average Score"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fill="url(#avgFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Output Quality, Attendance, Teamwork History */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Dimension History</CardTitle>
          <CardDescription>
            Output Quality, Attendance, and Teamwork scores by month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[260px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Line
                  type="monotone"
                  dataKey="outputQuality"
                  name="Output Quality"
                  stroke="#0284c7"
                  strokeWidth={2.25}
                  dot={{ r: 3.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  name="Attendance"
                  stroke="#059669"
                  strokeWidth={2.25}
                  dot={{ r: 3.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="teamwork"
                  name="Teamwork"
                  stroke="#d97706"
                  strokeWidth={2.25}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Individual Bar Breakdowns for quick visual comparison */}
      <Card className="lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle>Monthly Score Comparison</CardTitle>
          <CardDescription>
            Side-by-side comparison of Output Quality, Attendance, and Teamwork
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[240px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Bar
                  dataKey="outputQuality"
                  name="Output Quality"
                  fill="#0284c7"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="attendance"
                  name="Attendance"
                  fill="#059669"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="teamwork"
                  name="Teamwork"
                  fill="#d97706"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
