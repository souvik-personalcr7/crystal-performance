import "server-only";
import { requireEmployee, requireManager } from "@/lib/auth/session";
import {
  createServerSupabaseClient,
  formatSafeDatabaseError,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import {
  formatReviewMonth,
  getCurrentMonthKey,
} from "@/lib/utils";
import type {
  Employee,
  EmployeeWithStatus,
  MonthlyTeamTrendPoint,
  Review,
  ReviewWithEmployee,
} from "@/types";

export interface ManagerDashboardData {
  configured: boolean;
  error?: string;
  currentMonth: string;
  stats: {
    totalEmployees: number;
    reviewsCompletedThisMonth: number;
    pendingReviews: number;
    averageTeamPerformance: number;
  };
  employees: EmployeeWithStatus[];
  monthlyTrends: MonthlyTeamTrendPoint[];
  recentReviews: ReviewWithEmployee[];
  departments: string[];
}

export interface EmployeeDashboardData {
  configured: boolean;
  error?: string;
  employee: Employee | null;
  reviews: Review[];
  stats: {
    totalReviews: number;
    latestScore: number | null;
    previousScore: number | null;
    trendDelta: number | null;
  };
}

function normalizeReview(row: Record<string, unknown>): Review {
  return {
    id: String(row.id),
    employee_id: String(row.employee_id),
    review_month: String(row.review_month),
    output_quality: Number(row.output_quality),
    attendance: Number(row.attendance),
    teamwork: Number(row.teamwork),
    average_score: Number(row.average_score),
    manager_comment: String(row.manager_comment),
    ai_summary: row.ai_summary ? String(row.ai_summary) : null,
    ai_strengths: Array.isArray(row.ai_strengths)
      ? row.ai_strengths.map(String)
      : null,
    ai_improvements: Array.isArray(row.ai_improvements)
      ? row.ai_improvements.map(String)
      : null,
    ai_recommendations: Array.isArray(row.ai_recommendations)
      ? row.ai_recommendations.map(String)
      : null,
    created_at: String(row.created_at),
  };
}

export async function getManagerDashboardData(): Promise<ManagerDashboardData> {
  await requireManager();
  const currentMonth = getCurrentMonthKey();

  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error:
        "Supabase server environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.",
      currentMonth,
      stats: {
        totalEmployees: 0,
        reviewsCompletedThisMonth: 0,
        pendingReviews: 0,
        averageTeamPerformance: 0,
      },
      employees: [],
      monthlyTrends: [],
      recentReviews: [],
      departments: [],
    };
  }

  try {
    const supabase = createServerSupabaseClient();
    const [{ data: employeesRaw, error: empErr }, { data: reviewsRaw, error: revErr }] =
      await Promise.all([
        supabase
          .from("employees")
          .select("*")
          .order("employee_code", { ascending: true }),
        supabase
          .from("reviews")
          .select("*")
          .order("review_month", { ascending: false })
          .order("created_at", { ascending: false }),
      ]);

    if (empErr) throw new Error(formatSafeDatabaseError(empErr));
    if (revErr) throw new Error(formatSafeDatabaseError(revErr));

    const employees = (employeesRaw ?? []) as Employee[];
    const reviews = ((reviewsRaw ?? []) as Record<string, unknown>[]).map(
      normalizeReview
    );

    const employeeMap = new Map<string, Employee>();
    employees.forEach((emp) => employeeMap.set(emp.id, emp));

    const reviewsByEmployee = new Map<string, Review[]>();
    for (const r of reviews) {
      const list = reviewsByEmployee.get(r.employee_id) ?? [];
      list.push(r);
      reviewsByEmployee.set(r.employee_id, list);
    }

    const employeesWithStatus: EmployeeWithStatus[] = employees.map((emp) => {
      const empReviews = reviewsByEmployee.get(emp.id) ?? [];
      const latest_review = empReviews[0] ?? null;
      const current_month_reviewed = empReviews.some(
        (r) => r.review_month === currentMonth
      );
      return {
        ...emp,
        latest_review,
        current_month_reviewed,
        total_reviews: empReviews.length,
      };
    });

    const reviewsCompletedThisMonth = employeesWithStatus.filter(
      (e) => e.current_month_reviewed
    ).length;
    const totalEmployees = employees.length;
    const pendingReviews = Math.max(
      0,
      totalEmployees - reviewsCompletedThisMonth
    );

    const latestScores = employeesWithStatus
      .map((e) => e.latest_review?.average_score)
      .filter((s): s is number => typeof s === "number");

    const averageTeamPerformance =
      latestScores.length > 0
        ? Number(
            (
              latestScores.reduce((acc, s) => acc + s, 0) / latestScores.length
            ).toFixed(2)
          )
        : 0;

    const monthBuckets = new Map<
      string,
      {
        avgSum: number;
        outSum: number;
        attSum: number;
        teamSum: number;
        count: number;
      }
    >();

    for (const r of reviews) {
      const bucket = monthBuckets.get(r.review_month) ?? {
        avgSum: 0,
        outSum: 0,
        attSum: 0,
        teamSum: 0,
        count: 0,
      };
      bucket.avgSum += r.average_score;
      bucket.outSum += r.output_quality;
      bucket.attSum += r.attendance;
      bucket.teamSum += r.teamwork;
      bucket.count += 1;
      monthBuckets.set(r.review_month, bucket);
    }

    const monthlyTrends: MonthlyTeamTrendPoint[] = Array.from(
      monthBuckets.entries()
    )
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, b]) => ({
        month,
        label: formatReviewMonth(month, "MMM yyyy"),
        averageScore: Number((b.avgSum / b.count).toFixed(2)),
        outputQuality: Number((b.outSum / b.count).toFixed(2)),
        attendance: Number((b.attSum / b.count).toFixed(2)),
        teamwork: Number((b.teamSum / b.count).toFixed(2)),
        reviewCount: b.count,
      }));

    const recentReviews: ReviewWithEmployee[] = reviews
      .map((r) => {
        const employee = employeeMap.get(r.employee_id);
        return employee ? { ...r, employee } : null;
      })
      .filter((x): x is ReviewWithEmployee => x !== null);

    const departments = Array.from(
      new Set(employees.map((e) => e.department).filter(Boolean))
    ).sort();

    return {
      configured: true,
      currentMonth,
      stats: {
        totalEmployees,
        reviewsCompletedThisMonth,
        pendingReviews,
        averageTeamPerformance,
      },
      employees: employeesWithStatus,
      monthlyTrends,
      recentReviews,
      departments,
    };
  } catch (err) {
    return {
      configured: true,
      error:
        err instanceof Error
          ? err.message
          : "Failed to load data from Supabase.",
      currentMonth,
      stats: {
        totalEmployees: 0,
        reviewsCompletedThisMonth: 0,
        pendingReviews: 0,
        averageTeamPerformance: 0,
      },
      employees: [],
      monthlyTrends: [],
      recentReviews: [],
      departments: [],
    };
  }
}

export async function getManagerEmployeeProfile(employeeId: string): Promise<{
  configured: boolean;
  error?: string;
  employee: Employee | null;
  reviews: Review[];
}> {
  await requireManager();

  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error: "Supabase is not configured.",
      employee: null,
      reviews: [],
    };
  }

  try {
    const supabase = createServerSupabaseClient();
    const [{ data: emp, error: empErr }, { data: revs, error: revErr }] =
      await Promise.all([
        supabase.from("employees").select("*").eq("id", employeeId).maybeSingle(),
        supabase
          .from("reviews")
          .select("*")
          .eq("employee_id", employeeId)
          .order("review_month", { ascending: false }),
      ]);

    if (empErr) throw new Error(formatSafeDatabaseError(empErr));
    if (revErr) throw new Error(formatSafeDatabaseError(revErr));

    return {
      configured: true,
      employee: (emp as Employee | null) ?? null,
      reviews: ((revs ?? []) as Record<string, unknown>[]).map(normalizeReview),
    };
  } catch (err) {
    return {
      configured: true,
      error:
        err instanceof Error ? err.message : "Failed to load employee profile.",
      employee: null,
      reviews: [],
    };
  }
}

export async function getReviewByIdForManager(reviewId: string): Promise<{
  configured: boolean;
  error?: string;
  review: ReviewWithEmployee | null;
}> {
  await requireManager();

  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error: "Supabase is not configured.",
      review: null,
    };
  }

  try {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*, employees(*)")
      .eq("id", reviewId)
      .maybeSingle();

    if (error) throw new Error(formatSafeDatabaseError(error));
    if (!data || !data.employees) {
      return { configured: true, review: null };
    }

    const row = data as Record<string, unknown>;
    const employee = row.employees as Employee;
    const review = normalizeReview(row);

    return {
      configured: true,
      review: { ...review, employee },
    };
  } catch (err) {
    return {
      configured: true,
      error: err instanceof Error ? err.message : "Failed to load review.",
      review: null,
    };
  }
}

export async function getEmployeeDashboardData(
  employeeCode: string
): Promise<EmployeeDashboardData> {
  const session = await requireEmployee();
  const effectiveCode = session.employeeCode!;
  if (employeeCode !== effectiveCode) {
    throw new Error("Forbidden: Cannot access another employee's data.");
  }

  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error:
        "Supabase server environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.",
      employee: null,
      reviews: [],
      stats: {
        totalReviews: 0,
        latestScore: null,
        previousScore: null,
        trendDelta: null,
      },
    };
  }

  try {
    const supabase = createServerSupabaseClient();
    const { data: employee, error: empErr } = await supabase
      .from("employees")
      .select("*")
      .eq("employee_code", effectiveCode)
      .maybeSingle();

    if (empErr) throw new Error(formatSafeDatabaseError(empErr));
    if (!employee) {
      return {
        configured: true,
        error: `No employee record found for code ${effectiveCode}. Ensure seed.sql has been executed.`,
        employee: null,
        reviews: [],
        stats: {
          totalReviews: 0,
          latestScore: null,
          previousScore: null,
          trendDelta: null,
        },
      };
    }

    const { data: reviewsRaw, error: revErr } = await supabase
      .from("reviews")
      .select("*")
      .eq("employee_id", employee.id)
      .order("review_month", { ascending: false });

    if (revErr) throw new Error(formatSafeDatabaseError(revErr));

    const reviews = ((reviewsRaw ?? []) as Record<string, unknown>[]).map(
      normalizeReview
    );
    const latestScore = reviews[0]?.average_score ?? null;
    const previousScore = reviews[1]?.average_score ?? null;
    const trendDelta =
      latestScore !== null && previousScore !== null
        ? Number((latestScore - previousScore).toFixed(2))
        : null;

    return {
      configured: true,
      employee: employee as Employee,
      reviews,
      stats: {
        totalReviews: reviews.length,
        latestScore,
        previousScore,
        trendDelta,
      },
    };
  } catch (err) {
    return {
      configured: true,
      error:
        err instanceof Error
          ? err.message
          : "Failed to load employee performance data.",
      employee: null,
      reviews: [],
      stats: {
        totalReviews: 0,
        latestScore: null,
        previousScore: null,
        trendDelta: null,
      },
    };
  }
}

export async function getReviewByIdForEmployee(
  reviewId: string,
  employeeCode: string
): Promise<{
  configured: boolean;
  error?: string;
  employee: Employee | null;
  review: Review | null;
}> {
  const session = await requireEmployee();
  const effectiveCode = session.employeeCode!;
  if (employeeCode !== effectiveCode) {
    throw new Error("Forbidden: Cannot access another employee's review.");
  }

  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error: "Supabase is not configured.",
      employee: null,
      review: null,
    };
  }

  try {
    const supabase = createServerSupabaseClient();
    const { data: employee, error: empErr } = await supabase
      .from("employees")
      .select("*")
      .eq("employee_code", effectiveCode)
      .maybeSingle();

    if (empErr) throw new Error(formatSafeDatabaseError(empErr));
    if (!employee) {
      return { configured: true, employee: null, review: null };
    }

    const { data: reviewRaw, error: revErr } = await supabase
      .from("reviews")
      .select("*")
      .eq("id", reviewId)
      .eq("employee_id", employee.id)
      .maybeSingle();

    if (revErr) throw new Error(formatSafeDatabaseError(revErr));

    return {
      configured: true,
      employee: employee as Employee,
      review: reviewRaw
        ? normalizeReview(reviewRaw as Record<string, unknown>)
        : null,
    };
  } catch (err) {
    return {
      configured: true,
      error: err instanceof Error ? err.message : "Failed to load review.",
      employee: null,
      review: null,
    };
  }
}
