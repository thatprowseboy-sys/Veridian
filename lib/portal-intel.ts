// Shared data for the AI Alert Center (P5), Recovery Roadmap (P6) and
// Before vs After dashboard (P7). Kept in one place so the revenue-impact
// figures reconcile across all three portal surfaces.

import type { LucideIcon } from 'lucide-react'
import {
  CalendarX2,
  Gauge,
  MapPin,
  Megaphone,
  Star,
  TrendingUp,
  Zap,
} from 'lucide-react'

export type AlertSeverity = 'critical' | 'warning' | 'positive'

export type RevenueAlert = {
  id: string
  icon: LucideIcon
  title: string
  detail: string
  /** Monthly revenue impact in CAD. Negative = new/at-risk leak, positive = gain. */
  impact: number
  severity: AlertSeverity
  when: string
}

export const REVENUE_ALERTS: RevenueAlert[] = [
  {
    id: 'reviews',
    icon: Star,
    title: 'Competitor gained 23 reviews',
    detail: 'Bright Smile Dental moved above you in the Maps pack this week.',
    impact: -1840,
    severity: 'critical',
    when: '2h ago',
  },
  {
    id: 'paid-ads',
    icon: Megaphone,
    title: 'Competitor launched paid advertising',
    detail: 'A new bidder is running ads on 4 of your branded search terms.',
    impact: -1420,
    severity: 'critical',
    when: '6h ago',
  },
  {
    id: 'booking',
    icon: CalendarX2,
    title: 'Booking conversion declined',
    detail: 'Completed bookings fell 8% after the latest form change.',
    impact: -960,
    severity: 'warning',
    when: 'Yesterday',
  },
  {
    id: 'ranking',
    icon: MapPin,
    title: 'Google ranking changed',
    detail: 'You dropped from position 3 to 5 for "implants near me".',
    impact: -1150,
    severity: 'warning',
    when: '2d ago',
  },
  {
    id: 'speed',
    icon: Zap,
    title: 'Website speed decreased',
    detail: 'Largest Contentful Paint rose to 4.1s on mobile.',
    impact: -540,
    severity: 'warning',
    when: '3d ago',
  },
  {
    id: 'rating',
    icon: Gauge,
    title: 'Review rating dropped',
    detail: 'Average rating slipped from 4.8 to 4.6 after two 3-star reviews.',
    impact: -720,
    severity: 'warning',
    when: '4d ago',
  },
  {
    id: 'organic',
    icon: TrendingUp,
    title: 'Organic traffic increased',
    detail: 'Non-branded organic sessions are up 14% since the content refresh.',
    impact: 1280,
    severity: 'positive',
    when: '5d ago',
  },
]

export type RoadmapTask = {
  id: string
  label: string
  detail: string
  /** Monthly revenue this task recovers when done, CAD. */
  recovers: number
  /** Whether it starts checked (already completed in the engagement). */
  doneByDefault: boolean
  /** Weeks of effort, used to estimate completion. */
  effortWeeks: number
}

export const ROADMAP_TASKS: RoadmapTask[] = [
  {
    id: 'claim-listing',
    label: 'Claim & optimize Google listing',
    detail: 'Verify the Business Profile, fix categories, add services and photos.',
    recovers: 4200,
    doneByDefault: true,
    effortWeeks: 2,
  },
  {
    id: 'online-booking',
    label: 'Enable online booking',
    detail: 'Add real-time scheduling so patients can book without calling.',
    recovers: 3100,
    doneByDefault: true,
    effortWeeks: 2,
  },
  {
    id: 'booking-flow',
    label: 'Improve booking flow',
    detail: 'Collapse the form to two steps and surface same-day slots.',
    recovers: 2600,
    doneByDefault: false,
    effortWeeks: 1,
  },
  {
    id: 'compress-images',
    label: 'Compress website images',
    detail: 'Serve modern formats and lazy-load below the fold.',
    recovers: 540,
    doneByDefault: false,
    effortWeeks: 1,
  },
  {
    id: 'faq-content',
    label: 'Add FAQ content',
    detail: 'Publish treatment FAQs to capture long-tail informational search.',
    recovers: 880,
    doneByDefault: false,
    effortWeeks: 2,
  },
]

export function formatCAD(value: number) {
  const abs = Math.abs(Math.round(value))
  return `${value < 0 ? '−' : ''}$${abs.toLocaleString('en-CA')}`
}

// --- Before vs After (P7) --------------------------------------------------

export type ComparisonRow = {
  label: string
  /** Current, leaking monthly value (CAD). */
  before: number
  /** Projected monthly value after executing the roadmap (CAD). */
  after: number
  /** Shared bar scale so rows are visually comparable. */
  max: number
  /** true = higher is good (recovered revenue), false = higher is bad (leak). */
  positive: boolean
}

export type Comparison = {
  rows: ComparisonRow[]
  /** Revenue captured today, before recovery. */
  capturedBefore: number
  /** Revenue captured after executing the full roadmap. */
  capturedAfter: number
}

/**
 * Derives a before/after comparison from the client's total monthly leak.
 * "Recoverable" is the sum of every roadmap task; the split across the three
 * leak categories mirrors the weighting used elsewhere in the portal.
 */
export function buildComparison(totalLeak: number): Comparison {
  const recoverable = ROADMAP_TASKS.reduce((sum, t) => sum + t.recovers, 0)
  const captured = Math.round(totalLeak * 1.9)

  const rows: ComparisonRow[] = [
    {
      label: 'Monthly revenue leak',
      before: Math.round(totalLeak),
      after: Math.max(0, Math.round(totalLeak - recoverable)),
      max: Math.round(totalLeak),
      positive: false,
    },
    {
      label: 'Revenue captured / mo',
      before: captured,
      after: captured + recoverable,
      max: captured + recoverable,
      positive: true,
    },
    {
      label: 'Bookings recovered / mo',
      before: 0,
      after: recoverable,
      max: recoverable,
      positive: true,
    },
  ]

  return {
    rows,
    capturedBefore: captured,
    capturedAfter: captured + recoverable,
  }
}
