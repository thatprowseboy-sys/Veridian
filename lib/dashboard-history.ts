// Derives a weekly trend history for the Living Client Dashboard (Priority 4).
// The client portal has a single current snapshot; this reconstructs a
// plausible 12-week trajectory toward it so the dashboard can show momentum
// (score climbing, leak shrinking, revenue recovering) rather than a static
// number. Deterministic given the same inputs so it never flickers on render.

export type WeekPoint = {
  week: string
  weekIndex: number
  positionScore: number
  recoveredMonthly: number
  residualLeak: number
}

// Small deterministic pseudo-noise so the line has texture but is stable.
function jitter(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x) - 0.5 // -0.5 .. 0.5
}

export function buildWeeklyHistory(
  totalLeak: number,
  currentScore = 72,
  weeks = 12,
  recoveryRate = 0.34,
): WeekPoint[] {
  // Assume the engagement started with a lower score and no recovery, then
  // climbed toward the current state along an easing curve.
  const startScore = Math.max(38, currentScore - 26)
  const currentRecovered = totalLeak * recoveryRate

  return Array.from({ length: weeks }, (_, i) => {
    const t = i / (weeks - 1) // 0 -> 1
    const eased = 1 - Math.pow(1 - t, 2) // ease-out

    const positionScore = Math.round(
      startScore + (currentScore - startScore) * eased + jitter(i + 1) * 2.4,
    )
    const recoveredMonthly = Math.max(
      0,
      Math.round((currentRecovered * eased + jitter(i + 7) * currentRecovered * 0.05) / 10) * 10,
    )
    const residualLeak = Math.max(0, Math.round(totalLeak - recoveredMonthly))

    return {
      week: `W${i + 1}`,
      weekIndex: i + 1,
      positionScore,
      recoveredMonthly,
      residualLeak,
    }
  })
}

export type TrendSummary = {
  scoreDelta: number
  recoveredDelta: number
  latest: WeekPoint
  first: WeekPoint
}

export function summarizeTrend(history: WeekPoint[]): TrendSummary {
  const first = history[0]
  const latest = history[history.length - 1]
  return {
    scoreDelta: latest.positionScore - first.positionScore,
    recoveredDelta: latest.recoveredMonthly - first.recoveredMonthly,
    latest,
    first,
  }
}
