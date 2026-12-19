"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  AlertCircle,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations/schemas";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const DEMO_ACCOUNTS = [
  {
    label: "Demo Manager",
    badge: "Manager",
    email: "manager@crystal.com",
    password: "manager123",
  },
  {
    label: "Demo Employee 1",
    badge: "EMP001",
    email: "employee1@crystal.com",
    password: "employee123",
  },
  {
    label: "Demo Employee 2",
    badge: "EMP002",
    email: "employee2@crystal.com",
    password: "employee123",
  },
] as const;

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (!res.ok) {
        const message = data?.error || "Invalid credentials.";
        setServerError(message);
        toast.error(message);
        return;
      }

      toast.success(`Welcome back, ${data.user?.name ?? "User"}`);
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      const message = "Network error while signing in. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  }

  function fillDemoAccount(email: string, password: string) {
    setServerError(null);
    setValue("email", email, { shouldValidate: true });
    setValue("password", password, { shouldValidate: true });
  }

  return (
    <Card className="w-full max-w-md border-slate-200 shadow-sm">
      <CardContent className="p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              Crystal People – Lite
            </h1>
            <p className="text-xs text-slate-500">
              Crystal Group Employee Performance Platform
            </p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Sign in to your workspace
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your Crystal Group credentials or choose a demo account below.
          </p>
        </div>

        {serverError ? (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="name@crystal.com"
                className="pl-9"
                {...register("email")}
              />
            </div>
            {errors.email ? (
              <p className="text-xs text-rose-600">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter password"
                className="pl-9"
                {...register("password")}
              />
            </div>
            {errors.password ? (
              <p className="text-xs text-rose-600">{errors.password.message}</p>
            ) : null}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        {/* Demo Account Quick Fill */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="flex items-center gap-1.5 mb-3">
            <UserCheck className="h-4 w-4 text-indigo-600" />
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Quick Demo Credentials
            </p>
          </div>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemoAccount(acc.email, acc.password)}
                className="w-full flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors cursor-pointer"
              >
                <div>
                  <p className="font-medium text-slate-900">{acc.label}</p>
                  <p className="text-slate-500 font-mono text-[11px]">
                    {acc.email}
                  </p>
                </div>
                <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  {acc.badge}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-[11px] text-slate-500 border border-slate-200/70">
            <ShieldCheck className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            <p>
              Prototype notice: Demo credentials are validated server-side with
              an HTTP-only signed session cookie. Not suitable for production
              without Supabase Auth and RLS.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
