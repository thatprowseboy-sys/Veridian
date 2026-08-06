import { streamText } from "ai"
import { buildScanBrief, type ScanContext } from "@/lib/scan-context"
import { getAdvisorAction } from "@/lib/advisor-actions"

export const maxDuration = 30

const SYSTEM_PROMPT = `You are the Intelligence Workspace for Veridian Revenue Intelligence, an internal tool for the advisors who audit a client's digital presence.

Rules that never bend:
- Ground every claim in the scan brief you are given. Never invent a metric the scan does not contain.
- Money is CAD. Keep figures consistent with the brief.
- Plain, precise English. No dashboard jargon in client-facing output.
- Do not add preamble like "Sure, here is...". Return only the requested deliverable.`

type Body = {
  action?: string
  scan?: ScanContext
}

export async function POST(req: Request) {
  let body: Body
  try {
    body = (await req.json()) as Body
  } catch {
    return new Response("Invalid JSON body", { status: 400 })
  }

  const action = body.action ? getAdvisorAction(body.action) : undefined
  if (!action) {
    return new Response("Unknown or missing action", { status: 400 })
  }
  if (!body.scan) {
    return new Response("Missing scan context", { status: 400 })
  }

  const scanBrief = buildScanBrief(body.scan)

  const result = streamText({
    model: "openai/gpt-5-mini",
    system: SYSTEM_PROMPT,
    prompt: `${scanBrief}

---
TASK: ${action.label}

${action.instruction}`,
    onError: ({ error }) => {
      // Surfaces in server logs; the client sees a graceful message on stream failure.
      console.error("[v0] advisor-intelligence stream error:", error)
    },
  })

  return result.toTextStreamResponse()
}
