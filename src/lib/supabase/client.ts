import { createClient } from "@supabase/supabase-js";

/**
 * Browser-side Supabase client (anon key only).
 * In this prototype, privileged database reads/writes execute on the server
 * via Server Components and Route Handlers after verifying the HTTP-only session cookie.
 */
export function createBrowserSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  return createClient(supabaseUrl, anonKey);
}
