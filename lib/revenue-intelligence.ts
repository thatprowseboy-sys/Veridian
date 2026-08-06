/**
 * Sample intelligence figures for the marketing landing page. These are
 * representative demo values (not a live scan) used to communicate what the
 * platform measures. Kept in one place so the scan sequence, confidence gauge,
 * journey, and position score all tell a consistent story.
 */

export const SCAN_STEPS = [
  'Scanning Google Maps',
  'Checking competitors',
  'Analyzing reviews',
  'Measuring booking friction',
  'Calculating revenue leakage',
  'Estimating revenue recovery',
] as const

/** Headline leak the scan resolves to. */
export const ESTIMATED_MONTHLY_LEAK = 31400

export const SCAN_FOOTNOTES = [
  { label: '214 audits', note: 'benchmarked' },
  { label: '11 min', note: 'to first finding' },
  { label: '68%', note: 'hit by brand poaching' },
]

export const CONFIDENCE_SCORE = 96
export const CONFIDENCE_SOURCES = [
  'Google Maps',
  'Website analysis',
  'Competitor intelligence',
  'Reviews',
  'Booking funnel',
  'Industry benchmarks',
] as const

/**
 * The digital revenue journey. `leak` is a 0-1 intensity used to drive the
 * color ramp (muted -> full leak red) and the per-stage dollar figure.
 */
export const JOURNEY_STAGES = [
  { stage: 'Search', leak: 0.15, dollars: 2100 },
  { stage: 'Google Maps', leak: 0.82, dollars: 12400 },
  { stage: 'Website', leak: 0.44, dollars: 5200 },
  { stage: 'Booking', leak: 0.68, dollars: 8600 },
  { stage: 'Appointment', leak: 0.28, dollars: 2400 },
  { stage: 'Retention', leak: 0.12, dollars: 900 },
  { stage: 'Referral', leak: 0.35, dollars: 1800 },
] as const

export const POSITION = {
  you: 72,
  industryAverage: 61,
  topCompetitor: 89,
  comparedAgainst: 184,
}
export const POSITION_GAP = POSITION.topCompetitor - POSITION.you
