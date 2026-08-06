import "server-only"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import type { AuditReport, AuditReportInput, Profile, ProfileRole } from "@/lib/db-types"

/** The authenticated caller, resolved from the Supabase session cookie. */
export type SessionUser = {
  id: string
  email: string | null
  role: ProfileRole
}

const ADVISOR_ROLES: ProfileRole[] = ["advisor", "admin"]

/**
 * Resolve the current user and their role from the request session.
 * Returns null when there is no valid session.
 *
 * Uses the RLS-scoped server client and `getUser()` (which re-validates the
 * token with Supabase) rather than trusting a decoded cookie.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) return null

  // The user's own profile is always readable under RLS (profiles_select_own).
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, role")
    .eq("id", user.id)
    .single<Pick<Profile, "id" | "email" | "role">>()

  return {
    id: user.id,
    email: profile?.email ?? user.email ?? null,
    role: profile?.role ?? "client",
  }
}

export function isAdvisor(user: SessionUser | null): user is SessionUser {
  return !!user && ADVISOR_ROLES.includes(user.role)
}

/** Raised when a caller lacks permission for an operation. */
export class AuthorizationError extends Error {
  constructor(message = "Not authorized") {
    super(message)
    this.name = "AuthorizationError"
  }
}

/**
 * Reports the current client can see: their own published reports.
 * Relies on RLS (audit_reports_select_client_published) as the real guard —
 * the explicit filters are belt-and-suspenders for clarity.
 */
export async function getMyPublishedReports(): Promise<AuditReport[]> {
  const user = await getSessionUser()
  if (!user) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("audit_reports")
    .select("*")
    .eq("client_id", user.id)
    .eq("is_published", true)
    .order("created_at", { ascending: false })

  if (error) throw error
  return (data ?? []) as AuditReport[]
}

/**
 * Every report in the system. Advisor-only. Authorization is enforced here in
 * code (not just RLS) because this uses the service-role client.
 */
export async function listAllReports(): Promise<AuditReport[]> {
  const user = await getSessionUser()
  if (!isAdvisor(user)) throw new AuthorizationError()

  const admin = createAdminClient()
  const { data, error } = await admin
    .from("audit_reports")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) throw error
  return (data ?? []) as AuditReport[]
}

/** Create a new audit report. Advisor-only. */
export async function createReport(input: AuditReportInput): Promise<AuditReport> {
  const user = await getSessionUser()
  if (!isAdvisor(user)) throw new AuthorizationError()

  const admin = createAdminClient()
  const { data, error } = await admin
    .from("audit_reports")
    .insert(sanitizeReportInput(input))
    .select("*")
    .single()

  if (error) throw error
  return data as AuditReport
}

/** Update an existing audit report by id. Advisor-only. */
export async function updateReport(
  id: number,
  input: AuditReportInput,
): Promise<AuditReport> {
  const user = await getSessionUser()
  if (!isAdvisor(user)) throw new AuthorizationError()

  const admin = createAdminClient()
  const { data, error } = await admin
    .from("audit_reports")
    .update(sanitizeReportInput(input))
    .eq("id", id)
    .select("*")
    .single()

  if (error) throw error
  return data as AuditReport
}

/**
 * Whitelist and coerce incoming fields so a caller can never write columns
 * (like id/created_at) we don't intend to expose.
 */
function sanitizeReportInput(input: AuditReportInput): AuditReportInput {
  const clean: AuditReportInput = {}

  if ("client_id" in input) clean.client_id = input.client_id ?? null
  if ("total_leak" in input) clean.total_leak = toNumberOrNull(input.total_leak)
  if ("maps_leak" in input) clean.maps_leak = toNumberOrNull(input.maps_leak)
  if ("booking_leak" in input) clean.booking_leak = toNumberOrNull(input.booking_leak)
  if ("pixel_leak" in input) clean.pixel_leak = toNumberOrNull(input.pixel_leak)
  if ("plain_english_summary" in input) {
    clean.plain_english_summary =
      typeof input.plain_english_summary === "string"
        ? input.plain_english_summary
        : null
  }
  if ("is_published" in input) clean.is_published = Boolean(input.is_published)

  return clean
}

function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}
