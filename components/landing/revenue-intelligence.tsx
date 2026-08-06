'use client'

import { Check, Gauge, Route, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ConfidenceGauge } from '@/components/landing/confidence-gauge'
import { DigitalPosition } from '@/components/landing/digital-position'
import { RevenueJourney } from '@/components/landing/revenue-journey'
import { useInView } from '@/hooks/use-in-view'
import { CONFIDENCE_SCORE, CONFIDENCE_SOURCES, POSITION } from '@/lib/revenue-intelligence'

export function RevenueIntelligence() {
  const [ref, active] = useInView<HTMLDivElement>({ threshold: 0.25 })

  return (
    <section ref={ref} className="border-b border-border">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <div className="flex flex-col gap-4">
          <Badge variant="outline" className="w-fit gap-2 font-mono text-[0.7rem] tracking-[0.16em] uppercase">
            <Gauge className="size-3" />
            Revenue intelligence
          </Badge>
          <h2 className="max-w-3xl font-serif text-4xl font-normal leading-[1.1] tracking-tight text-balance sm:text-5xl">
            Not a report. A living diagnostic that scores, maps, and prices every leak.
          </h2>
          <p className="max-w-2xl text-lg text-muted-foreground leading-relaxed text-pretty">
            Six independent signals are cross-checked into a single confidence-scored picture of
            where revenue leaves your funnel — and how you rank against the field.
          </p>
        </div>

        {/* Confidence + Position */}
        <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-2">
          <div className="flex flex-col gap-6 bg-card p-6 sm:p-8">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[0.7rem] tracking-[0.16em] text-muted-foreground uppercase">
                Diagnostic confidence
              </span>
              <p className="text-sm text-muted-foreground">
                Weighted across every source we measure.
              </p>
            </div>
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
              <ConfidenceGauge value={CONFIDENCE_SCORE} active={active} />
              <ul className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                {CONFIDENCE_SOURCES.map((source) => (
                  <li key={source} className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="size-3.5 shrink-0 text-recover" />
                    {source}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col bg-card p-6 sm:p-8">
            <DigitalPosition active={active} />
          </div>
        </div>

        {/* Digital Revenue Journey */}
        <div className="mt-10 flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <Route className="size-4 text-primary" />
            <h3 className="font-mono text-[0.72rem] tracking-[0.16em] text-muted-foreground uppercase">
              Digital revenue journey
            </h3>
          </div>
          <RevenueJourney />
        </div>

        {/* Credibility footer */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-6">
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="size-4 text-muted-foreground" />
            Compared against{' '}
            <span className="font-semibold text-foreground tabular">{POSITION.comparedAgainst}</span>{' '}
            similar businesses
          </span>
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span className="relative flex size-1.5">
              <span className="absolute inset-0 rounded-full bg-recover animate-leak-flash" />
            </span>
            Updated daily
          </span>
        </div>
      </div>
    </section>
  )
}
