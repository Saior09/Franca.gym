import { createClient } from "@supabase/supabase-js";

// Service-role client, server-only. Never import this from a Client Component.
// Single-user app: there's no anon-key client, all data access goes through
// server components / server actions / route handlers behind the session cookie.
export function supabaseServer() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Faltam SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY nas variáveis de ambiente."
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  });
}
