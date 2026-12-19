import "server-only";
import type { SessionUser } from "@/types";

interface DemoCredentialRecord {
  email: string;
  password: string;
  user: Omit<SessionUser, "exp">;
}

/**
 * PROTOTYPE ONLY: Hardcoded demo credentials for hiring assignment evaluation.
 * NOT suitable for production. Production deployments must migrate to Supabase Auth
 * with salted password hashing, MFA/SSO, and Row Level Security (RLS) policies.
 */
const DEMO_USERS: readonly DemoCredentialRecord[] = [
  {
    email: "manager@crystal.com",
    password: "manager123",
    user: {
      email: "manager@crystal.com",
      role: "manager",
      name: "Crystal HR Manager",
    },
  },
  {
    email: "employee1@crystal.com",
    password: "employee123",
    user: {
      email: "employee1@crystal.com",
      role: "employee",
      employeeCode: "EMP001",
      name: "Aarav Mehta",
    },
  },
  {
    email: "employee2@crystal.com",
    password: "employee123",
    user: {
      email: "employee2@crystal.com",
      role: "employee",
      employeeCode: "EMP002",
      name: "Elena Rostova",
    },
  },
];

export function authenticateDemoUser(
  email: string,
  password: string
): Omit<SessionUser, "exp"> | null {
  const normalizedEmail = email.trim().toLowerCase();
  const match = DEMO_USERS.find(
    (u) => u.email === normalizedEmail && u.password === password
  );
  return match ? match.user : null;
}
