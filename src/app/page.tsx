import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { PageSkeleton } from "@/components/layout/page-skeleton";

async function HomeRedirect(): Promise<React.ReactNode> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (session.role === "manager") {
    redirect("/manager/dashboard");
  }
  redirect("/employee/dashboard");
  return null;
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HomeRedirect />
    </Suspense>
  );
}
