// Shared analytical core for the Revenue Simulator (Priority 2) and the AI
// Opportunity Engine (Priority 3). Both take the same four leaks and reason
// about how much is recoverable, how hard it is, and in what order to act.

export type LeakKey = 'maps' | 'brand' | 'booking' | 'pixel'

export type LeakInput = {
  key: LeakKey
  label: string
  /** Modeled monthly loss in CAD for this leak. */
  monthlyLoss: number
}

type Recoverability = {
  /** Share of the leak that is realistically recoverable (0-1). */
  ceiling: number
  /** Relative effort to capture it, 1 (easy) - 5 (hard). */
  effort: number
  /** Weeks until the fix reaches full effect. */
  rampWeeks: number
  /** One-time setup investment in CAD, used for payback math. */
  setupCost: number
  /** Confidence in the estimate (0-1). */
  confidence: number
  fix: string
}

// Per-leak recovery characteristics. Booking friction is the classic
// quick win; brand poaching is cheap but competitor-reactive; maps is the
// biggest prize but slowest to move; pixel is trivial but small.
const PROFILE: Record<LeakKey, Recoverability> = {
  booking: {
    ceiling: 0.82,
    effort: 1,
    rampWeeks: 2,
    setupCost: 1200,
    confidence: 0.9,
    fix: 'Collapse the booking flow to two steps and add same-day slots.',
  },
  brand: {
    ceiling: 0.74,
    effort: 2,
    rampWeeks: 3,
    setupCost: 1800,
    confidence: 0.82,
    fix: 'Run defensive brand-term ads and reclaim the branded SERP.',
  },
  pixel: {
    ceiling: 0.68,
    effort: 1,
    rampWeeks: 1,
    setupCost: 600,
    confidence: 0.86,
    fix: 'Install server-side conversion tracking and rebuild audiences.',
  },
  maps: {
    ceiling: 0.61,
    effort: 4,
    rampWeeks: 10,
    setupCost: 4200,
    confidence: 0.71,
    fix: 'Optimize the Business Profile and build local ranking signals.',
  },
}

export type Opportunity = {
  key: LeakKey
  label: string
  fix: string
  monthlyLoss: number
  recoverableMonthly: number
  annualRecoverable: number
  effort: number
  rampWeeks: number
  setupCost: number
  confidence: number
  /** Composite 0-100 priority score. Higher = act sooner. */
  score: number
  /** Whole months to recoup setup cost from recovered revenue. */
  paybackMonths: number
  tier: 'now' | 'next' | 'later'
}

/**
 * Score = recoverable value, discounted by effort, ramp time and confidence,
 * normalized to 0-100. This is what lets the engine rank fixes by ROI rather
 * than raw dollars, so a cheap fast win can outrank a bigger slow one.
 */
export function buildOpportunities(leaks: LeakInput[]): Opportunity[] {
  const scored = leaks.map((leak) => {
    const p = PROFILE[leak.key]
    const recoverableMonthly = leak.monthlyLoss * p.ceiling
    const effortPenalty = 1 - (p.effort - 1) * 0.12 // 1.0 down to ~0.52
    const rampPenalty = 1 - Math.min(p.rampWeeks / 26, 0.5) // slower = lower
    const rawScore = recoverableMonthly * effortPenalty * rampPenalty * p.confidence

    return {
      key: leak.key,
      label: leak.label,
      fix: p.fix,
      monthlyLoss: leak.monthlyLoss,
      recoverableMonthly,
      annualRecoverable: recoverableMonthly * 12,
      effort: p.effort,
      rampWeeks: p.rampWeeks,
      setupCost: p.setupCost,
      confidence: p.confidence,
      rawScore,
      paybackMonths:
        recoverableMonthly > 0 ? Math.max(1, Math.ceil(p.setupCost / recoverableMonthly)) : 99,
    }
  })

  const maxRaw = Math.max(...scored.map((s) => s.rawScore), 1)

  return scored
    .map(({ rawScore, ...rest }) => {
      const score = Math.round((rawScore / maxRaw) * 100)
      const tier: Opportunity['tier'] = score >= 70 ? 'now' : score >= 40 ? 'next' : 'later'
      return { ...rest, score, tier }
    })
    .sort((a, b) => b.score - a.score)
}

export type Scenario = {
  totalMonthlyLoss: number
  recoveredMonthly: number
  recoveredAnnual: number
  residualMonthly: number
  recoveryRate: number
  blendedRampWeeks: number
  totalSetupCost: number
  paybackMonths: number
}

/**
 * Roll a set of selected fixes (optionally scaled by an execution-quality
 * factor 0-1) into a single scenario outcome for the simulator.
 */
export function buildScenario(
  opportunities: Opportunity[],
  selectedKeys: LeakKey[],
  execution: number,
): Scenario {
  const totalMonthlyLoss = opportunities.reduce((sum, o) => sum + o.monthlyLoss, 0)
  const selected = opportunities.filter((o) => selectedKeys.includes(o.key))

  const recoveredMonthly = selected.reduce((sum, o) => sum + o.recoverableMonthly * execution, 0)
  const totalSetupCost = selected.reduce((sum, o) => sum + o.setupCost, 0)

  // Ramp is weighted by each fix's recoverable size (bigger fixes dominate).
  const rampWeight = selected.reduce((sum, o) => sum + o.recoverableMonthly, 0)
  const blendedRampWeeks =
    rampWeight > 0
      ? selected.reduce((sum, o) => sum + o.rampWeeks * o.recoverableMonthly, 0) / rampWeight
      : 0

  return {
    totalMonthlyLoss,
    recoveredMonthly,
    recoveredAnnual: recoveredMonthly * 12,
    residualMonthly: Math.max(0, totalMonthlyLoss - recoveredMonthly),
    recoveryRate: totalMonthlyLoss > 0 ? recoveredMonthly / totalMonthlyLoss : 0,
    blendedRampWeeks,
    totalSetupCost,
    paybackMonths:
      recoveredMonthly > 0 ? Math.max(1, Math.ceil(totalSetupCost / recoveredMonthly)) : 0,
  }
}
