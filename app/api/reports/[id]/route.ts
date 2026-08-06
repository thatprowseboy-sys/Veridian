import { NextResponse } from "next/server"
import { AuthorizationError, updateReport } from "@/lib/reports"
import type { AuditReportInput } from "@/lib/db-types"

/**
 * PATCH /api/reports/[id] — update a report (e.g. publish/unpublish,
 * edit summary or figures). Advisor-only.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const numericId = Number(id)
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Invalid report id" }, { status: 400 })
    }

    let body: AuditReportInput
    try {
      body = (await request.json()) as AuditReportInput
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
    }

    const report = await updateReport(numericId, body)
    return NextResponse.json({ report })
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 })
    }
    console.log(
      "[v0] /api/reports/[id] error:",
      error instanceof Error ? error.message : error,
    )
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
