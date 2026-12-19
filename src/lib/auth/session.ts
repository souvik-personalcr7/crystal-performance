import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { SessionUser } from "@/types";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
} from "./token";

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireManager(): Promise<SessionUser> {
  const session = await requireSession();
  if (session.role !== "manager") {
    redirect("/employee/dashboard");
  }
  return session;
}

export async function requireEmployee(): Promise<SessionUser> {
  const session = await requireSession();
  if (session.role !== "employee" || !session.employeeCode) {
    redirect("/manager/dashboard");
  }
  return session;
}

export async function createSessionCookie(
  user: Omit<SessionUser, "exp">
): Promise<string> {
  return signSessionToken(user);
}

export function getSessionCookieOptions(isHttps = false) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}
