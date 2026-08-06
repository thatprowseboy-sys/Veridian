import { computeLeak, type AuditInputs } from '@/lib/leak-model'

export type ScanContext = {
  clientName: string
  revision: number
  publishedAt: string | null
  inputs: AuditInputs
  executiveSummary: string
}

const CAD = (value: number) => `$${Math.round(value).toLocaleString('en-CA')} CAD`

/**
 * Turns the current advisory draft into a dense, unambiguous brief the model can
 * reason over. Every figure is recomputed here from the same `computeLeak` model
 * the portal uses, so the assistant can never cite a number the client won't see.
 */
export function buildScanBrief(scan: ScanContext): string {
  const leak = computeLeak(scan.inputs)
  const { organicInterceptClicks, brandPoachingAlerts, bookingFrictionSteps, averageTreatmentValue } =
    scan.inputs

  const excessSteps = Math.max(0, bookingFrictionSteps - 3)
  const share = (part: number) =>
    leak.total > 0 ? `${Math.round((part / leak.total) * 100)}%` : '0%'

  return `SCAN RESULTS — ${scan.clientName} (revision ${scan.revision}${
    scan.publishedAt ? `, published ${new Date(scan.publishedAt).toISOString().slice(0, 10)}` : ', not yet published'
  })

TOTAL MEASURED MONTHLY LEAK: ${CAD(leak.total)}
Annualized: ${CAD(leak.total * 12)}

MEASURED INPUTS (from the intercept scan):
- Organic intercept clicks: ${organicInterceptClicks.toLocaleString('en-CA')} / month
  Clicks captured by a competitor in the Google Maps pack or organic results before the searcher ever reaches ${scan.clientName}.
- Brand poaching alerts: ${brandPoachingAlerts} / month
  Logged instances of a competitor running paid ads directly on searches for the client's own brand name.
- Booking friction steps: ${bookingFrictionSteps} (target is 3)
  Steps from first intent to a confirmed appointment. ${excessSteps} step(s) beyond target.
- Average treatment value: ${CAD(averageTreatmentValue)}
  The revenue of one converted patient. Scales every dollar figure below.

LEAK BREAKDOWN (how the total is built):
1. Maps rank gap — ${CAD(leak.mapsLeak)} (${share(leak.mapsLeak)} of total)
   Model: intercept clicks × 2.1% conversion × treatment value × 0.42 recoverable share.
   Plain terms: patients who searched for a clinic like this one but tapped a competitor sitting above the client in the Maps pack.
2. Brand poaching — ${CAD(leak.brandLeak)} (${share(leak.brandLeak)} of total)
   Model: brand alerts × 34% conversion × treatment value.
   Plain terms: these people already decided on the client by name; a competitor paid a few dollars to intercept that decision at the last second. Highest-intent, most winnable leak.
3. Booking friction — ${CAD(leak.bookingLeak)} (${share(leak.bookingLeak)} of total)
   Model: each step beyond 3 sheds ~19% of remaining intent (${excessSteps} excess step(s) here).
   Plain terms: patients who searched, clicked, read, and decided — then abandoned a booking flow that asked for too much.

RECOMMENDED PRIORITY ORDER: claim the Maps position, defend the brand name, then flatten the booking path. None of this requires a website rebuild.

EXECUTIVE BRIEF CURRENTLY DRAFTED FOR THE CLIENT:
"""
${scan.executiveSummary.trim()}
"""`
}
