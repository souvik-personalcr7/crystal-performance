import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6">
      <LoginForm />
      <p className="mt-6 text-xs text-slate-400">
        Crystal Group • Internal Performance Management Prototype
      </p>
    </div>
  );
}
