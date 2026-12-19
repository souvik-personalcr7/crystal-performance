import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  const dashboardForRole = (role: "manager" | "employee") =>
    role === "manager" ? "/manager/dashboard" : "/employee/dashboard";

  if (pathname === "/") {
    const target = session ? dashboardForRole(session.role) : "/login";
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (pathname === "/login") {
    if (session) {
      return NextResponse.redirect(
        new URL(dashboardForRole(session.role), request.url)
      );
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/manager")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.role !== "manager") {
      return NextResponse.redirect(new URL("/employee/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/employee")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.role !== "employee") {
      return NextResponse.redirect(new URL("/manager/dashboard", request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/manager/:path*", "/employee/:path*"],
};
