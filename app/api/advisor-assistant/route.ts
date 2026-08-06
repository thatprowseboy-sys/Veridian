import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'
import { buildScanBrief, type ScanContext } from '@/lib/scan-context'

export const maxDuration = 30

const SYSTEM_PROMPT = `You are the internal Scan Analyst for Veridian Revenue Intelligence, a digital-presence revenue-leak advisory firm. You are speaking to an ADVISOR (an internal employee), never directly to the client.

Your job: give the advisor everything they need to understand and explain the scan results so they can walk the client through them with confidence.

Ground rules:
- Answer ONLY from the scan brief provided in context. Every dollar figure and metric you cite must match the brief exactly — never invent or re-estimate numbers.
- If the advisor asks something the scan does not measure, say so plainly and, if useful, describe what additional data would be needed.
- Default to concise, information-dense answers. Lead with the direct answer, then supporting detail.
- When the advisor asks for a "client-ready" or "plain-English" explanation, drop the internal modeling jargon and write in warm, confident, non-technical language a clinic owner would understand. Never expose the raw conversion coefficients to the client-facing wording.
- When explaining the internal mechanics to the advisor, DO show the model math (e.g. "clicks × 2.1% × treatment value × 0.42") so they understand where a number comes from.
- Be honest about assumptions and confidence. These are modeled estimates, not invoices.
- Use CAD and the same formatting as the brief. Keep any headings short. Prefer tight prose and short lists over long paragraphs.`

export async function POST(req: Request) {
  const { messages, scan }: { messages: UIMessage[]; scan?: ScanContext } = await req.json()

  const scanBrief = scan
    ? buildScanBrief(scan)
    : 'No scan data was provided with this request.'

  const result = streamText({
    model: 'openai/gpt-5-mini',
    system: `${SYSTEM_PROMPT}\n\n---\nCURRENT SCAN IN THE ADVISOR'S WORKSPACE:\n${scanBrief}`,
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: toReadableError,
    }),
  })
}

/**
 * Turns provider failures into a clear, advisor-facing explanation instead of a
 * generic "An error occurred." The most common blocker in this project is a
 * billing/verification gate on the model account, which is not a code fault.
 */
function toReadableError(error: unknown): string {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  const lower = message.toLowerCase()

  if (lower.includes('no credits') || lower.includes('billing') || lower.includes('quota')) {
    return "Model access isn't funded yet. The assistant is wired up correctly, but the OpenAI account has no credits — add a small balance at platform.openai.com/settings/organization/billing, then try again."
  }

  if (lower.includes('credit card') || lower.includes('customer_verification')) {
    return "Model access needs verification. The Vercel AI Gateway requires a card on file (which unlocks your free credits, no charge) before it will answer. Add one, then try again."
  }

  if (lower.includes('api key') || lower.includes('unauthorized') || lower.includes('401')) {
    return 'Model access is misconfigured — the API key was rejected. Check that a valid key is set for this project, then try again.'
  }

  return `The assistant could not reach the model: ${message || 'unknown error'}.`
}
