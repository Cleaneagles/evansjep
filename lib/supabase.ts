import { createClient } from "@supabase/supabase-js";
import { contactRateLimitConfigured } from "@/lib/contact-rate-limit";
import { contactWriterConfigured } from "@/lib/contact-writer";
import { contactProviderAccepted } from "@/lib/contact-release";

export function contactClient() {
  if (!contactProviderAccepted()) return null;
  if (process.env.CONTACT_ENABLED !== "true") return null;
  if (!contactRateLimitConfigured() || !contactWriterConfigured()) return null;

  const ref = process.env.CONTACT_WRITER_PROJECT_REF;
  const key = process.env.CONTACT_WRITER_PUBLISHABLE_KEY;
  if (!ref || !key) return null;

  // No legacy anonymous insert, arbitrary origin or service-role fallback.
  return createClient(`https://${ref}.supabase.co`, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) => fetch(input, {
        ...init,
        redirect: "error",
        cache: "no-store",
        signal: init?.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(4000)]) : AbortSignal.timeout(4000),
      }),
    },
  });
}
