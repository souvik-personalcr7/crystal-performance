import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getSupabaseServerKey(): string | undefined {
  return (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function isPublishableKey(key: string): boolean {
  const pubKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return (
    key.startsWith("sb_publishable_") ||
    (Boolean(pubKey) && key === pubKey)
  );
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = getSupabaseServerKey();
  return Boolean(
    url &&
      secretKey &&
      !url.includes("your-project-id") &&
      !secretKey.includes("your-supabase") &&
      !isPublishableKey(secretKey)
  );
}

export function createServerSupabaseClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = getSupabaseServerKey();

  if (!supabaseUrl || !secretKey) {
    throw new Error(
      "Missing server database configuration. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local."
    );
  }

  if (isPublishableKey(secretKey)) {
    throw new Error(
      "Invalid server database key: SUPABASE_SECRET_KEY must be a server secret key, not a publishable/anon key."
    );
  }

  return createClient(supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function formatSafeDatabaseError(error: {
  code?: string;
  message?: string;
}): string {
  if (error.code === "42501") {
    return "Database role lacks table privileges for service_role. Run the GRANT statements in supabase/schema.sql in your Supabase SQL Editor while keeping RLS enabled.";
  }
  if (error.code === "42P01") {
    return "Database tables were not found. Run supabase/schema.sql and supabase/seed.sql in your Supabase SQL Editor.";
  }
  if (error.code === "23505") {
    return "A monthly performance review already exists for this employee and review month.";
  }
  return "Unable to complete the database request. Please verify your Supabase configuration.";
}
