/**
 * Hand-written row types matching the `profiles` and `audit_reports` tables.
 * Kept in one place so the server data-access layer and any consumers stay
 * in sync with the database schema.
 */

export type ProfileRole = "client" | "advisor" | "admin"

export type Profile = {
  id: string
  updated_at: string
  email: string | null
  role: ProfileRole
}

export type AuditReport = {
  id: number
  client_id: string | null
  created_at: string
  total_leak: number | null
  maps_leak: number | null
  booking_leak: number | null
  pixel_leak: number | null
  plain_english_summary: string | null
  is_published: boolean
}

/** Shape accepted when an advisor creates or updates a report. */
export type AuditReportInput = {
  client_id?: string | null
  total_leak?: number | null
  maps_leak?: number | null
  booking_leak?: number | null
  pixel_leak?: number | null
  plain_english_summary?: string | null
  is_published?: boolean
}
