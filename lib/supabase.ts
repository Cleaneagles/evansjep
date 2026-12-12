import { createClient } from "@supabase/supabase-js";

export function contactClient() {
  if (process.env.CONTACT_ENABLED !== "true") return null;
  if (process.env.VERCEL && process.env.VERCEL_ENV !== "production") return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !URL.canParse(url) || new URL(url).protocol !== "https:") return null;

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
