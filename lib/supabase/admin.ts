import "server-only"

import { createClient as createSupabaseClient } from "@supabase/supabase-js"

/**
 * Service-role Supabase client.
 *
 * IMPORTANT: This bypasses Row Level Security. It must ONLY ever be imported
 * from server code (route handlers, server actions). The `server-only` import
 * above will throw at build time if this file is ever pulled into a client
 * bundle.
 *
 * Every function that uses this client is responsible for its own
 * authorization — verify the caller is an advisor before performing writes.
 */
export function createAdminClient() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase service-role configuration (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).",
    )
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
