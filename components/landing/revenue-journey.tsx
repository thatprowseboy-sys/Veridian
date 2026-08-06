'use client'

import * as React from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { JOURNEY_STAGES } from '@/lib/revenue-intelligence'

/** Maps a 0-1 leak intensity to a card tint. */
function leakBackground(leak: number) {
  return `color-mix(in oklab, var(--leak) ${Math.round(leak * 26)}%, var(--card))`
}

function severity(leak: number) {
  if (leak >= 0.6) return 'High leak'
  if (leak >= 0.35) return 'Moderate'
  return 'Healthy'
}

export function RevenueJourney() {
  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch lg:gap-1.5">
      {JOURNEY_STAGES.map((s, i) => {
        const last = i === JOURNEY_STAGES.length - 1
        return (
          <React.Fragment key={s.stage}>
            <div
              className="flex flex-1 flex-col justify-between gap-4 rounded-lg border border-border p-4"
              style={{ background: leakBackground(s.leak) }}
            >
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[0.64rem] tracking-[0.14em] text-muted-foreground uppercase">
                  {severity(s.leak)}
                </span>
                <span className="text-sm font-semibold text-foreground">{s.stage}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span
                  className={cn(
                    'text-lg font-semibold tabular',
                    s.leak >= 0.35 ? 'text-leak' : 'text-foreground',
                  )}
                >
                  {'$'}
                  {s.dollars.toLocaleString('en-CA')}
                </span>
                <span className="h-1 w-full overflow-hidden rounded-full bg-border">
                  <span
                    className="block h-full rounded-full bg-leak"
                    style={{ width: `${Math.round(s.leak * 100)}%` }}
                  />
                </span>
              </div>
            </div>
            {!last ? (
              <div className="flex items-center justify-center lg:px-0.5">
                <ArrowRight className="size-4 shrink-0 rotate-90 text-muted-foreground lg:rotate-0" />
              </div>
            ) : null}
          </React.Fragment>
        )
      })}
    </div>
  )
}
