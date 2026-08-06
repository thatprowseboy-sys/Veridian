import { NextResponse } from "next/server"
import {
  AuthorizationError,
  createReport,
  getMyPublishedReports,
  getSessionUser,
  isAdvisor,
  listAllReports,
} from "@/lib/reports"
import type { AuditReportInput } from "@/lib/db-types"

/**
 * GET /api/reports
 * - Advisors: every report in the system.
 * - Clients: their own published reports.
 * - Unauthenticated: 401.
 */
export async function GET() {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    if (isAdvisor(user)) {
      const reports = await listAllReports()
      return NextResponse.json({ reports })
    }

    // Client scope is enforced by RLS inside getMyPublishedReports.
    const reports = await getMyPublishedReports()
    return NextResponse.json({ reports })
  } catch (error) {
    return handleError(error)
  }
}

/**
 * POST /api/reports  — create a report. Advisor-only.
 */
export async function POST(request: Request) {
  try {
    let body: AuditReportInput
    try {
      body = (await request.json()) as AuditReportInput
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
    }

    const report = await createReport(body)
    return NextResponse.json({ report }, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}

function handleError(error: unknown) {
  if (error instanceof AuthorizationError) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 })
  }
  console.log("[v0] /api/reports error:", error instanceof Error ? error.message : error)
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
}
