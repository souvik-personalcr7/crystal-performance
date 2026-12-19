import { AlertTriangle } from "lucide-react";

export function SetupBanner({ message }: { message: string }) {
  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold">Database Setup Required</p>
          <p className="mt-1 text-amber-800">{message}</p>
          <p className="mt-2 text-xs text-amber-700">
            Configure <code className="font-mono">.env.local</code> with{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="font-mono">SUPABASE_SECRET_KEY</code>, then run{" "}
            <code className="font-mono">supabase/schema.sql</code> followed by{" "}
            <code className="font-mono">supabase/seed.sql</code> in the Supabase
            SQL Editor.
          </p>
        </div>
      </div>
    </div>
  );
}
