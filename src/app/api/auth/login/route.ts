import { NextResponse } from "next/server";
import { authenticateDemoUser } from "@/lib/auth/demo-users";
import {
  createSessionCookie,
  getSessionCookieOptions,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid email or password format.",
        },
        { status: 400 }
      );
    }

    const user = authenticateDemoUser(
      parsed.data.email,
      parsed.data.password
    );

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password. Please check your demo credentials." },
        { status: 401 }
      );
    }

    const token = await createSessionCookie(user);
    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");
    const response = NextResponse.json({
      user,
      redirectTo:
        user.role === "manager" ? "/manager/dashboard" : "/employee/dashboard",
    });

    response.cookies.set({
      ...getSessionCookieOptions(isHttps),
      value: token,
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to complete login. Please try again." },
      { status: 500 }
    );
  }
}
