import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import {
  createServerSupabaseClient,
  formatSafeDatabaseError,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { createReviewSchema } from "@/lib/validations/schemas";
import {
  calculateAverageScore,
  normalizeReviewMonth,
} from "@/lib/utils";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase database is not configured." },
        { status: 503 }
      );
    }

    const supabase = createServerSupabaseClient();
    const { searchParams } = new URL(request.url);
    const requestedEmployeeId = searchParams.get("employee_id");

    if (session.role === "employee") {
      if (!session.employeeCode) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const { data: employee, error: empErr } = await supabase
        .from("employees")
        .select("id")
        .eq("employee_code", session.employeeCode)
        .maybeSingle();

      if (empErr) {
        return NextResponse.json(
          { error: formatSafeDatabaseError(empErr) },
          { status: 500 }
        );
      }
      if (!employee) {
        return NextResponse.json(
          { error: "Employee record not found." },
          { status: 404 }
        );
      }

      if (requestedEmployeeId && requestedEmployeeId !== employee.id) {
        return NextResponse.json(
          { error: "Forbidden: You can only access your own reviews." },
          { status: 403 }
        );
      }

      const { data: reviews, error: revErr } = await supabase
        .from("reviews")
        .select("*")
        .eq("employee_id", employee.id)
        .order("review_month", { ascending: false });

      if (revErr) {
        return NextResponse.json(
          { error: formatSafeDatabaseError(revErr) },
          { status: 500 }
        );
      }

      return NextResponse.json({ reviews: reviews ?? [] });
    }

    // Manager role: return reviews (optionally filtered by employee_id)
    let query = supabase
      .from("reviews")
      .select("*, employees(*)")
      .order("review_month", { ascending: false })
      .order("created_at", { ascending: false });

    if (requestedEmployeeId) {
      query = query.eq("employee_id", requestedEmployeeId);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json(
        { error: formatSafeDatabaseError(error) },
        { status: 500 }
      );
    }

    return NextResponse.json({ reviews: data ?? [] });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return NextResponse.json(
      { error: "Failed to fetch reviews." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "manager") {
      return NextResponse.json(
        { error: "Forbidden: Only managers can create performance reviews." },
        { status: 403 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase database is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = createReviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid review submission data.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedMonth = normalizeReviewMonth(data.review_month);
    const averageScore = calculateAverageScore(
      data.output_quality,
      data.attendance,
      data.teamwork
    );

    const supabase = createServerSupabaseClient();

    // Ensure employee exists
    const { data: employee, error: empErr } = await supabase
      .from("employees")
      .select("id, full_name")
      .eq("id", data.employee_id)
      .maybeSingle();

    if (empErr) {
      return NextResponse.json(
        { error: formatSafeDatabaseError(empErr) },
        { status: 500 }
      );
    }
    if (!employee) {
      return NextResponse.json(
        { error: "Selected employee does not exist." },
        { status: 404 }
      );
    }

    // Friendly duplicate check before insert (unique DB constraint also enforces this)
    const { data: existing, error: dupErr } = await supabase
      .from("reviews")
      .select("id")
      .eq("employee_id", data.employee_id)
      .eq("review_month", normalizedMonth)
      .maybeSingle();

    if (dupErr) {
      return NextResponse.json(
        { error: formatSafeDatabaseError(dupErr) },
        { status: 500 }
      );
    }
    if (existing) {
      return NextResponse.json(
        {
          error: `A monthly review for ${employee.full_name} in ${normalizedMonth.slice(0, 7)} already exists.`,
        },
        { status: 409 }
      );
    }

    const { data: created, error: insertErr } = await supabase
      .from("reviews")
      .insert({
        employee_id: data.employee_id,
        review_month: normalizedMonth,
        output_quality: data.output_quality,
        attendance: data.attendance,
        teamwork: data.teamwork,
        average_score: averageScore,
        manager_comment: data.manager_comment,
        ai_summary: data.ai_summary || null,
        ai_strengths:
          data.ai_strengths && data.ai_strengths.length > 0
            ? data.ai_strengths
            : null,
        ai_improvements:
          data.ai_improvements && data.ai_improvements.length > 0
            ? data.ai_improvements
            : null,
        ai_recommendations:
          data.ai_recommendations && data.ai_recommendations.length > 0
            ? data.ai_recommendations
            : null,
      })
      .select("*")
      .single();

    if (insertErr) {
      if (insertErr.code === "23505") {
        return NextResponse.json(
          {
            error:
              "A monthly review already exists for this employee and review month.",
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: formatSafeDatabaseError(insertErr) },
        { status: 500 }
      );
    }

    revalidatePath("/manager/dashboard");
    revalidatePath("/manager/employees");
    revalidatePath(`/manager/employees/${data.employee_id}`);
    revalidatePath("/manager/reviews");
    revalidatePath("/employee/dashboard");
    revalidatePath("/employee/performance");

    return NextResponse.json({ review: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json(
      { error: "Failed to save performance review." },
      { status: 500 }
    );
  }
}
